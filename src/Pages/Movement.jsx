import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "boxicons/css/boxicons.min.css";
import { formatInTimeZone } from "date-fns-tz";
import api from "../Apicalling/api";
import Footer from "../Components/Footer";
import "../styles/Monitoring.css";

// ── Icons (same as Monitoring) ────────────────────────────────────────────────
import online from "../assets/images/icon-library/A_4.png";
import stop from "../assets/images/icon-library/A_1.png";
import truckSrc from "../assets/images/icon-library/icon.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ── Static Leaflet icons ──────────────────────────────────────────────────────
const onlineIcon = L.icon({
  iconUrl: online,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});
const stopIcon = L.icon({
  iconUrl: stop,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// ── Constants ─────────────────────────────────────────────────────────────────
const API_GPS = "https://vltsfs.wb.gov.in/vflsservice/api";
const POLL_MS = 20000;
const TRAIL_MAX = 400;
const LOOKBACK_MIN = 30;
const LIMIT = 20;

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatIST = (d) =>
  formatInTimeZone(d, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
const pad2 = (n) => String(n).padStart(2, "0");

const fmtDT = (s) => {
  if (!s) return "—";
  const d = new Date(s.includes("T") ? s : s.replace(" ", "T"));
  if (isNaN(d)) return "—";
  const h = d.getHours(),
    ap = h >= 12 ? "PM" : "AM";
  return (
    `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()} ` +
    `${pad2(h % 12 || 12)}:${pad2(d.getMinutes())} ${ap}`
  );
};

const isOnline = (lastUpdate) => {
  if (!lastUpdate) return false;
  return (Date.now() - new Date(lastUpdate).getTime()) / 1000 <= 120;
};

const debounce = (fn, ms) => {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// stable colour per vehicle for trails
const PALETTE = [
  "#6366f1",
  "#f59e0b",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#a855f7",
  "#84cc16",
  "#ef4444",
  "#0ea5e9",
  "#d946ef",
  "#22c55e",
];
const _cc = {},
  _ci = { v: 0 };
const trailColour = (n) => {
  if (!_cc[n]) _cc[n] = PALETTE[_ci.v++ % PALETTE.length];
  return _cc[n];
};

// rotating truck icon for trail heads
const makeTruckIcon = (dir = 0) =>
  L.divIcon({
    html: `<div style="transform:rotate(${dir}deg);width:34px;height:34px;
                     display:flex;align-items:center;justify-content:center;">
           <img src="${truckSrc}" style="width:30px;height:30px;
                filter:drop-shadow(0 2px 5px rgba(0,0,0,.6));"/>
         </div>`,
    className: "custom-truck-marker",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -20],
  });

// ── MapController ─────────────────────────────────────────────────────────────
const MapController = ({
  mapType,
  isSidebarVisible,
  leftWidth,
  isResizing,
}) => {
  const map = useMap();
  const layers = useRef({});

  if (!layers.current.street) {
    layers.current = {
      street: L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "" },
      ),
      satellite: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "" },
      ),
      voyager: L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        { attribution: "" },
      ),
    };
  }

  useEffect(() => {
    Object.values(layers.current).forEach(
      (l) => map.hasLayer(l) && map.removeLayer(l),
    );
    layers.current[mapType]?.addTo(map);
  }, [mapType, map]);

  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 80);
    return () => clearTimeout(t);
  }, [isSidebarVisible, leftWidth, map]);

  useEffect(() => {
    const fn = debounce(() => map.invalidateSize(), 150);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, [map]);

  return null;
};

// ── Pagination ────────────────────────────────────────────────────────────────
const Pagination = ({ currentPage, totalPages, totalItems, onPageChange }) => {
  if (totalPages <= 1) return null;
  const start = (currentPage - 1) * LIMIT + 1;
  const end = Math.min(currentPage * LIMIT, totalItems);

  // build page number list with ellipsis
  const getPages = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    )
      pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const btnBase = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 30,
    height: 30,
    padding: "0 8px",
    border: "1px solid #dee2e6",
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    background: "#fff",
    color: "#495057",
    transition: "all .15s ease",
    lineHeight: 1,
    userSelect: "none",
  };
  const activeBtn = {
    ...btnBase,
    background: "#00a938",
    borderColor: "#00a938",
    color: "#fff",
    fontWeight: 700,
  };
  const disabledBtn = {
    ...btnBase,
    background: "#f8f9fa",
    color: "#adb5bd",
    cursor: "not-allowed",
    borderColor: "#e9ecef",
  };
  const ellipsis = {
    ...btnBase,
    cursor: "default",
    border: "none",
    background: "transparent",
    color: "#6c757d",
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 12px",
        borderTop: "1px solid #e9ecef",
        background: "#f8f9fa",
        flexShrink: 0,
        flexWrap: "wrap",
        gap: 6,
      }}
    >
      {/* entries info */}
      <span style={{ fontSize: 11, color: "#6c757d", whiteSpace: "nowrap" }}>
        Showing{" "}
        <strong style={{ color: "#343a40" }}>
          {start}–{end}
        </strong>{" "}
        of <strong style={{ color: "#343a40" }}>{totalItems}</strong> entries
      </span>

      {/* page buttons */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          flexWrap: "wrap",
        }}
      >
        {/* Prev */}
        <button
          style={currentPage === 1 ? disabledBtn : btnBase}
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          onMouseEnter={(e) => {
            if (currentPage !== 1) {
              e.currentTarget.style.background = "#e9ecef";
              e.currentTarget.style.borderColor = "#adb5bd";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== 1) {
              e.currentTarget.style.background = "#fff";
              e.currentTarget.style.borderColor = "#dee2e6";
            }
          }}
        >
          ‹ Prev
        </button>

        {/* Page numbers */}
        {getPages().map((p, i) =>
          p === "..." ? (
            <span key={`ellipsis-${i}`} style={ellipsis}>
              …
            </span>
          ) : (
            <button
              key={p}
              style={p === currentPage ? activeBtn : btnBase}
              onClick={() => p !== currentPage && onPageChange(p)}
              onMouseEnter={(e) => {
                if (p !== currentPage) {
                  e.currentTarget.style.background = "#e9ecef";
                  e.currentTarget.style.borderColor = "#adb5bd";
                }
              }}
              onMouseLeave={(e) => {
                if (p !== currentPage) {
                  e.currentTarget.style.background = "#fff";
                  e.currentTarget.style.borderColor = "#dee2e6";
                }
              }}
            >
              {p}
            </button>
          ),
        )}

        {/* Next */}
        <button
          style={currentPage === totalPages ? disabledBtn : btnBase}
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          onMouseEnter={(e) => {
            if (currentPage !== totalPages) {
              e.currentTarget.style.background = "#e9ecef";
              e.currentTarget.style.borderColor = "#adb5bd";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== totalPages) {
              e.currentTarget.style.background = "#fff";
              e.currentTarget.style.borderColor = "#dee2e6";
            }
          }}
        >
          Next ›
        </button>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const Movement = () => {
  // ── vehicle list state ────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  // ── select-all mode: show trails for ALL online vehicles ──────────────────
  const [selectAllMode, setSelectAllMode] = useState(false);
  const [allOnlineVehicles, setAllOnlineVehicles] = useState([]); // [{name,lat,lng,...}]
  const [isLoadingAll, setIsLoadingAll] = useState(false);

  // ── trail state ───────────────────────────────────────────────────────────
  // { [vehicleNo]: { points:[[lat,lng]], lastPos, direction, speed, ignition, lastUpdate, moving } }
  const [trails, setTrails] = useState({});
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const [fetchingNow, setFetchingNow] = useState(false);

  // ── map/sidebar state ─────────────────────────────────────────────────────
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(40);
  const [isResizing, setIsResizing] = useState(false);
  const [mapType, setMapType] = useState("street");
  const [followVehicle, setFollowVehicle] = useState(null);
  const [hoveredVehicle, setHoveredVehicle] = useState(null);

  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const intervalRef = useRef(null);
  const lastTsRef = useRef({}); // { [vehicleNo]: ISO }
  const currentPageVRef = useRef([]); // online vehicleNos on current page

  const [apiToken, setApiToken] = useState("");

  // ── token ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const ud = JSON.parse(localStorage.getItem("userData") || "{}");
      if (ud?.api_token) setApiToken(ud.api_token);
    } catch {}
  }, []);

  // ── debounce search ───────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(searchQuery);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // ── fetch vehicle list (tracking API) ────────────────────────────────────
  const fetchVehicles = useCallback(
    async (isInit = false, page = currentPage) => {
      if (isInit) setIsLoading(true);
      try {
        const params = { page, limit: LIMIT };
        if (debouncedQ) params.search = debouncedQ;

        const r = await api.get("vehicle_tracking/tracking", { params });
        if (r.data?.status !== "success" || !r.data?.data) return;

        const { pagination, grouped } = r.data.data;

        if (pagination) {
          setTotalItems(pagination.total_items);
          setTotalPages(pagination.total_pages);
        }

        // flatten grouped → flat vehicle list (same as Monitoring processApiData)
        const list = [];
        for (const [groupName, grp] of Object.entries(grouped || {})) {
          if (!Array.isArray(grp.devices)) continue;
          for (const dev of grp.devices) {
            const td = dev.tracking_history?.[0];
            let status = "Offline";
            if (td?.msg_timestamp) {
              const diff =
                (Date.now() - new Date(td.msg_timestamp).getTime()) / 1000;
              if (diff <= 120) status = td.speed > 0 ? "Online" : "Parking";
            }
            list.push({
              id: dev.id,
              name: dev.name,
              group: groupName,
              status,
              lat: td?.position_latitude
                ? parseFloat(td.position_latitude)
                : null,
              lng: td?.position_longitude
                ? parseFloat(td.position_longitude)
                : null,
              lastUpdate: td?.msg_timestamp || null,
              speed: td?.speed ?? 0,
              ignition: td?.ignition,
            });
          }
        }

        // sort: Online → Parking → Offline
        list.sort((a, b) => {
          const o = { Online: 1, Parking: 2, Offline: 3 };
          return (
            (o[a.status] || 4) - (o[b.status] || 4) ||
            a.name.localeCompare(b.name)
          );
        });

        setVehicles(list);

        // record which online vehicles are on this page for trail polling
        const onlineNames = list
          .filter((v) => v.status === "Online" || v.status === "Parking")
          .map((v) => v.name);
        currentPageVRef.current = onlineNames;
      } catch (e) {
        console.error("fetchVehicles", e);
      } finally {
        if (isInit) setIsLoading(false);
      }
    },
    [currentPage, debouncedQ],
  );

  useEffect(() => {
    fetchVehicles(currentPage === 1);
    const t = setInterval(() => fetchVehicles(false, currentPage), 30000);
    return () => clearInterval(t);
  }, [fetchVehicles]);

  // ── fetch GPS trails for current page's online vehicles ───────────────────
  const fetchTrails = useCallback(async () => {
    const names = currentPageVRef.current;
    if (!apiToken || !names.length) return;
    setFetchingNow(true);

    const now = new Date();
    const fallback = new Date(now.getTime() - LOOKBACK_MIN * 60 * 1000);

    const results = await Promise.allSettled(
      names.map(async (vno) => {
        const from = lastTsRef.current[vno]
          ? new Date(new Date(lastTsRef.current[vno]).getTime() + 1000)
          : fallback;
        const res = await fetch(`${API_GPS}/get-client-messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Token-ID": apiToken,
          },
          body: JSON.stringify({
            vehicle_no: vno,
            limit: 0,
            from_datetime: formatIST(from),
            to_datetime: formatIST(now),
          }),
        });
        if (!res.ok) throw new Error(`${res.status}`);
        return { vno, data: await res.json() };
      }),
    );

    const updates = {};
    for (const r of results) {
      if (r.status !== "fulfilled") continue;
      const { vno, data } = r.value;
      if (!Array.isArray(data.data) || !data.data.length) continue;

      const pts = data.data
        .filter((p) => p.latitude && p.longitude)
        .sort((a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp));
      if (!pts.length) continue;

      const latest = pts[pts.length - 1];
      lastTsRef.current[vno] = latest.msg_timestamp;

      updates[vno] = {
        newPoints: pts.map((p) => [
          parseFloat(p.latitude),
          parseFloat(p.longitude),
        ]),
        lastPos: [parseFloat(latest.latitude), parseFloat(latest.longitude)],
        direction: parseFloat(latest.direction) || 0,
        speed: parseFloat(latest.speed) || 0,
        ignition:
          latest.ignition === 1 || latest.ignition === "1" ? "On" : "Off",
        lastUpdate: latest.msg_timestamp,
        moving: (parseFloat(latest.speed) || 0) > 0,
      };
    }

    if (Object.keys(updates).length) {
      setTrails((prev) => {
        const next = { ...prev };
        for (const [vno, u] of Object.entries(updates)) {
          const old = prev[vno] || { points: [] };
          const merged = [...old.points, ...u.newPoints].slice(-TRAIL_MAX);
          next[vno] = { ...old, ...u, points: merged };
        }
        return next;
      });
      setLastFetchTime(new Date());

      // follow mode
      if (followVehicle && updates[followVehicle] && mapRef.current) {
        const pos = updates[followVehicle].lastPos;
        const map = mapRef.current;
        if (map.distance(map.getCenter(), L.latLng(pos)) > 60)
          map.panTo(pos, { animate: true, duration: 1 });
      }
    }
    setFetchingNow(false);
  }, [apiToken, followVehicle]);

  // ── fetch ALL online vehicles across all pages (for select-all mode) ──────
  const fetchAllOnlineVehicles = useCallback(async () => {
    setIsLoadingAll(true);
    try {
      // fetch page 1 first to get total_pages
      const r1 = await api.get("vehicle_tracking/tracking", {
        params: { page: 1, limit: 200 },
      });
      if (r1.data?.status !== "success") return;
      const { pagination: pg1, grouped: g1 } = r1.data.data;
      const totalPg = pg1?.total_pages || 1;

      const flatten = (grouped) => {
        const list = [];
        for (const [groupName, grp] of Object.entries(grouped || {})) {
          if (!Array.isArray(grp.devices)) continue;
          for (const dev of grp.devices) {
            const td = dev.tracking_history?.[0];
            if (!td?.msg_timestamp) continue;
            const diff =
              (Date.now() - new Date(td.msg_timestamp).getTime()) / 1000;
            if (diff > 120) continue; // skip offline
            list.push({
              id: dev.id,
              name: dev.name,
              group: groupName,
              status: td.speed > 0 ? "Online" : "Parking",
              lat: td.position_latitude
                ? parseFloat(td.position_latitude)
                : null,
              lng: td.position_longitude
                ? parseFloat(td.position_longitude)
                : null,
              lastUpdate: td.msg_timestamp,
              speed: td.speed ?? 0,
              ignition: td.ignition,
            });
          }
        }
        return list;
      };

      let all = flatten(g1);

      // fetch remaining pages in parallel (batches of 5)
      if (totalPg > 1) {
        const pages = Array.from({ length: totalPg - 1 }, (_, i) => i + 2);
        const BATCH = 5;
        for (let i = 0; i < pages.length; i += BATCH) {
          const batch = pages.slice(i, i + BATCH);
          const results = await Promise.allSettled(
            batch.map((p) =>
              api.get("vehicle_tracking/tracking", {
                params: { page: p, limit: 200 },
              }),
            ),
          );
          for (const r of results) {
            if (r.status === "fulfilled" && r.value.data?.status === "success")
              all = all.concat(flatten(r.value.data.data.grouped));
          }
        }
      }

      setAllOnlineVehicles(all);
      currentPageVRef.current = all.map((v) => v.name);
    } catch (e) {
      console.error("fetchAllOnline", e);
    } finally {
      setIsLoadingAll(false);
    }
  }, []);

  // ── toggle select-all mode ─────────────────────────────────────────────────
  const handleSelectAllToggle = async () => {
    if (selectAllMode) {
      // turn OFF — go back to current page mode
      setSelectAllMode(false);
      setAllOnlineVehicles([]);
      setTrails({});
      lastTsRef.current = {};
      clearInterval(intervalRef.current);
      // restore current page vehicles
      const onlineNames = vehicles
        .filter((v) => v.status === "Online" || v.status === "Parking")
        .map((v) => v.name);
      currentPageVRef.current = onlineNames;
      setTimeout(() => {
        fetchTrails();
        intervalRef.current = setInterval(fetchTrails, POLL_MS);
      }, 300);
    } else {
      // turn ON — fetch all online vehicles
      setSelectAllMode(true);
      setTrails({});
      lastTsRef.current = {};
      clearInterval(intervalRef.current);
      await fetchAllOnlineVehicles();
      // polling restarts via useEffect below
    }
  };

  // ── when selectAllMode activates and allOnlineVehicles loads, start polling ─
  useEffect(() => {
    if (!selectAllMode || !apiToken || !allOnlineVehicles.length) return;
    fetchTrails();
    intervalRef.current = setInterval(fetchTrails, POLL_MS);
    return () => clearInterval(intervalRef.current);
  }, [selectAllMode, allOnlineVehicles, apiToken, fetchTrails]);

  // ── start trail polling when token ready (normal page mode) ───────────────
  useEffect(() => {
    if (!apiToken || selectAllMode) return;
    const init = setTimeout(fetchTrails, 2000);
    intervalRef.current = setInterval(fetchTrails, POLL_MS);
    return () => {
      clearTimeout(init);
      clearInterval(intervalRef.current);
    };
  }, [apiToken, fetchTrails, selectAllMode]);

  // ── when page changes: clear old trails, restart ──────────────────────────
  const handlePageChange = (page) => {
    if (selectAllMode) return; // ignore page changes in select-all mode
    setCurrentPage(page);
    setTrails({});
    lastTsRef.current = {};
    setFollowVehicle(null);
    clearInterval(intervalRef.current);
    setTimeout(() => {
      fetchTrails();
      intervalRef.current = setInterval(fetchTrails, POLL_MS);
    }, 1200);
  };

  // ── sidebar resizer ───────────────────────────────────────────────────────
  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX,
      cw = containerRef.current.offsetWidth,
      startW = cw * (leftWidth / 100);
    const onMove = (ev) =>
      setLeftWidth(
        Math.max(28, Math.min(55, ((startW + ev.clientX - startX) / cw) * 100)),
      );
    const onUp = () => {
      setIsResizing(false);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  // ── pan to vehicle on row click ───────────────────────────────────────────
  const handleRowClick = (v) => {
    if (!mapRef.current) return;
    const trail = trails[v.name];
    const pos = trail?.lastPos
      ? trail.lastPos
      : v.lat && v.lng
        ? [v.lat, v.lng]
        : null;
    if (pos) mapRef.current.setView(pos, 15, { animate: true });
  };

  // ── derived ───────────────────────────────────────────────────────────────
  const displayVehicles = selectAllMode ? allOnlineVehicles : vehicles;
  const onlineCount = vehicles.filter((v) => v.status === "Online").length;
  const parkingCount = vehicles.filter((v) => v.status === "Parking").length;
  const trailCount = Object.values(trails).filter(
    (t) => t.points.length > 1,
  ).length;
  const movingCount = Object.values(trails).filter((t) => t.moving).length;

  const statusDot = (status) =>
    status === "Online"
      ? "#22c55e"
      : status === "Parking"
        ? "#f59e0b"
        : "#ef4444";

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @keyframes mvp { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(1.4)} }
        .mv-dot-online { animation: mvp 1.6s ease-in-out infinite; }
        .mv-row { transition: background .1s; }
        .mv-row:hover { background: #f0fdf4 !important; cursor: pointer; }
        .mv-row-follow { background: #dcfce7 !important; }
        .mv-row-hovered { background: #f0fdf4 !important; }
        .mv-selectall-btn { transition: all .2s; }
        .mv-selectall-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.2); }
      `}</style>

      <div
        className="monitoring-container"
        style={{ height: "100vh", overflow: "hidden" }}
      >
        <div
          ref={containerRef}
          className="d-flex main-content-wrapper"
          style={{ height: "calc(100vh - 60px)", position: "relative" }}
        >
          {/* ════════════════════ SIDEBAR ════════════════════ */}
          {isSidebarVisible && (
            <div
              className="sidebar-container"
              style={{
                width: `${leftWidth}%`,
                minWidth: 300,
                transition: isResizing ? "none" : "width 0.2s ease",
                background: "#fff",
                borderRight: "1px solid #dee2e6",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {/* ── Page header ── */}
              <div
                style={{
                  padding: "10px 14px 9px",
                  background: "linear-gradient(135deg,#00a938 0%,#007a28 100%)",
                  flexShrink: 0,
                }}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <i
                      className="bx bx-transfer-alt"
                      style={{ fontSize: 20, color: "#fff" }}
                    />
                    <div>
                      <h6
                        style={{
                          margin: 0,
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: 14,
                        }}
                      >
                        Vehicle Movement
                      </h6>
                      <small
                        style={{ color: "rgba(255,255,255,.75)", fontSize: 10 }}
                      >
                        {selectAllMode
                          ? `All online vehicles · ${allOnlineVehicles.length} tracked · 20 s refresh`
                          : "Live GPS trails for current page · 20 s refresh"}
                      </small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {fetchingNow && (
                      <i
                        className="bx bx-refresh bx-spin"
                        style={{ color: "#fff", fontSize: 15 }}
                      />
                    )}
                    <span className="d-flex align-items-center gap-1">
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: "#4ade80",
                          display: "inline-block",
                          animation: "mvp 1.6s ease-in-out infinite",
                        }}
                      />
                      <span
                        style={{
                          color: "#dcfce7",
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        LIVE
                      </span>
                    </span>
                  </div>
                </div>

                {/* ── Select All toggle button ── */}
                <div style={{ marginTop: 8 }}>
                  <button
                    className="mv-selectall-btn"
                    onClick={handleSelectAllToggle}
                    disabled={isLoadingAll}
                    style={{
                      width: "100%",
                      padding: "7px 12px",
                      border: "none",
                      borderRadius: 8,
                      cursor: isLoadingAll ? "wait" : "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                      background: selectAllMode
                        ? "rgba(239,68,68,.18)"
                        : "rgba(255,255,255,.18)",
                      color: "#fff",
                      backdropFilter: "blur(4px)",
                      border: selectAllMode
                        ? "1px solid rgba(239,68,68,.5)"
                        : "1px solid rgba(255,255,255,.3)",
                    }}
                  >
                    {isLoadingAll ? (
                      <>
                        <i className="bx bx-loader-alt bx-spin" />
                        Loading all online vehicles…
                      </>
                    ) : selectAllMode ? (
                      <>
                        <i className="bx bx-x-circle" />
                        Stop — Back to Page View
                        <span
                          style={{
                            background: "rgba(239,68,68,.3)",
                            borderRadius: 10,
                            padding: "1px 7px",
                            fontSize: 10,
                          }}
                        >
                          {allOnlineVehicles.length} vehicles
                        </span>
                      </>
                    ) : (
                      <>
                        <i className="bx bx-select-multiple" />
                        Show All Online Vehicles
                        <span
                          style={{
                            background: "rgba(255,255,255,.2)",
                            borderRadius: 10,
                            padding: "1px 7px",
                            fontSize: 10,
                          }}
                        >
                          {onlineCount + parkingCount} on this page
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ── Stats row ── */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4,1fr)",
                  flexShrink: 0,
                  borderBottom: "1px solid #e9ecef",
                }}
              >
                {[
                  {
                    label: "Total",
                    value: selectAllMode
                      ? allOnlineVehicles.length
                      : totalItems,
                    color: "#3b82f6",
                  },
                  {
                    label: "Online",
                    value: selectAllMode
                      ? allOnlineVehicles.filter((v) => v.status === "Online")
                          .length
                      : onlineCount,
                    color: "#22c55e",
                  },
                  { label: "Moving", value: movingCount, color: "#8b5cf6" },
                  { label: "Trails", value: trailCount, color: "#f59e0b" },
                ].map((s) => (
                  <div
                    key={s.label}
                    style={{
                      padding: "8px 4px",
                      textAlign: "center",
                      borderRight: "1px solid #e9ecef",
                      borderTop: `3px solid ${s.color}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: s.color,
                        lineHeight: 1,
                      }}
                    >
                      {s.value}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "#6c757d",
                        marginTop: 2,
                        textTransform: "uppercase",
                        letterSpacing: ".4px",
                      }}
                    >
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* ── Search (hidden in select-all mode) ── */}
              {!selectAllMode && (
                <div
                  style={{
                    padding: "7px 10px",
                    borderBottom: "1px solid #e9ecef",
                    flexShrink: 0,
                    background: "#f8f9fa",
                  }}
                >
                  <div className="input-group input-group-sm">
                    <span
                      className="input-group-text"
                      style={{ background: "#fff", borderRight: "none" }}
                    >
                      <i className="bx bx-search" style={{ fontSize: 13 }} />
                    </span>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Search vehicles..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ borderLeft: "none", fontSize: 12 }}
                    />
                    {searchQuery && (
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setSearchQuery("")}
                      >
                        <i className="bx bx-x" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ── Select-all mode info banner ── */}
              {selectAllMode && (
                <div
                  style={{
                    padding: "7px 12px",
                    borderBottom: "1px solid #e9ecef",
                    flexShrink: 0,
                    background: "#fef9c3",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <i
                    className="bx bx-info-circle"
                    style={{ color: "#a16207", fontSize: 14 }}
                  />
                  <span style={{ fontSize: 11, color: "#a16207" }}>
                    Showing all <strong>{allOnlineVehicles.length}</strong>{" "}
                    online/parked vehicles. Trails update every 20 s.
                  </span>
                </div>
              )}

              {/* ── Table ── */}
              <div style={{ overflowY: "auto", flex: 1 }}>
                {isLoading || isLoadingAll ? (
                  <div
                    className="d-flex justify-content-center align-items-center"
                    style={{ height: "40vh" }}
                  >
                    <div className="text-center">
                      <div
                        className="spinner-border text-success"
                        style={{ width: "2rem", height: "2rem" }}
                        role="status"
                      />
                      <div
                        style={{ fontSize: 11, color: "#6c757d", marginTop: 8 }}
                      >
                        {isLoadingAll
                          ? "Fetching all online vehicles…"
                          : "Loading vehicles…"}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table
                      className="table table-hover align-middle vehicle-table mb-0"
                      style={{ fontSize: 12 }}
                    >
                      <thead>
                        <tr>
                          <th
                            style={{
                              padding: "7px 10px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                              width: "7%",
                            }}
                          >
                            Status
                          </th>
                          <th
                            style={{
                              padding: "7px 6px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                            }}
                          >
                            Vehicle No
                          </th>
                          <th
                            style={{
                              padding: "7px 6px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                            }}
                          >
                            Group
                          </th>
                          <th
                            style={{
                              padding: "7px 6px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                            }}
                          >
                            Speed
                          </th>
                          <th
                            style={{
                              padding: "7px 6px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                            }}
                          >
                            Trail
                          </th>
                          <th
                            style={{
                              padding: "7px 6px",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#495057",
                            }}
                          >
                            📍
                          </th>
                        </tr>
                      </thead>
                      <tbody className="table-body">
                        {displayVehicles.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="text-center py-4"
                              style={{ color: "#adb5bd", fontSize: 12 }}
                            >
                              No vehicles found
                            </td>
                          </tr>
                        ) : (
                          displayVehicles.map((v) => {
                            const trail = trails[v.name];
                            const colour = trailColour(v.name);
                            const isFollow = followVehicle === v.name;
                            const hasTrail = trail?.points?.length > 1;
                            const isHovered = hoveredVehicle === v.name;
                            return (
                              <tr
                                key={v.id}
                                className={`mv-row vehicle-row ${isFollow ? "mv-row-follow" : ""} ${isHovered ? "mv-row-hovered" : ""}`}
                                onClick={() => handleRowClick(v)}
                                onMouseEnter={() => setHoveredVehicle(v.name)}
                                onMouseLeave={() => setHoveredVehicle(null)}
                              >
                                {/* Status dot */}
                                <td style={{ padding: "7px 10px" }}>
                                  <span
                                    style={{
                                      width: 10,
                                      height: 10,
                                      borderRadius: "50%",
                                      background: statusDot(v.status),
                                      display: "inline-block",
                                      boxShadow: `0 0 5px ${statusDot(v.status)}55`,
                                      ...(v.status === "Online"
                                        ? {
                                            animation:
                                              "mvp 1.6s ease-in-out infinite",
                                          }
                                        : {}),
                                    }}
                                    title={v.status}
                                  />
                                </td>

                                {/* Vehicle name + trail swatch */}
                                <td style={{ padding: "7px 6px" }}>
                                  <div className="d-flex align-items-center gap-1">
                                    {hasTrail && (
                                      <span
                                        style={{
                                          width: 8,
                                          height: 8,
                                          borderRadius: 2,
                                          background: colour,
                                          display: "inline-block",
                                          flexShrink: 0,
                                        }}
                                      />
                                    )}
                                    <span
                                      style={{ fontWeight: 600, fontSize: 11 }}
                                    >
                                      {v.name}
                                    </span>
                                  </div>
                                </td>

                                {/* Group */}
                                <td
                                  style={{
                                    padding: "7px 6px",
                                    maxWidth: 100,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    fontSize: 11,
                                    color: "#6c757d",
                                  }}
                                  title={v.group}
                                >
                                  {v.group || "—"}
                                </td>

                                {/* Speed */}
                                <td
                                  style={{
                                    padding: "7px 6px",
                                    fontWeight: 600,
                                    fontSize: 11,
                                    color: trail?.moving
                                      ? "#16a34a"
                                      : "#9ca3af",
                                  }}
                                >
                                  {trail
                                    ? `${trail.speed} km/h`
                                    : v.speed
                                      ? `${v.speed} km/h`
                                      : "—"}
                                </td>

                                {/* Trail badge */}
                                <td style={{ padding: "7px 6px" }}>
                                  {hasTrail ? (
                                    <span
                                      style={{
                                        fontSize: 9,
                                        fontWeight: 600,
                                        padding: "1px 6px",
                                        borderRadius: 10,
                                        background: "#ede9fe",
                                        color: "#7c3aed",
                                      }}
                                    >
                                      {trail.points.length} pts
                                    </span>
                                  ) : (
                                    <span
                                      style={{ fontSize: 9, color: "#d1d5db" }}
                                    >
                                      {v.status === "Online" ||
                                      v.status === "Parking"
                                        ? "loading…"
                                        : "—"}
                                    </span>
                                  )}
                                </td>

                                {/* Follow pin */}
                                <td style={{ padding: "7px 6px" }}>
                                  <button
                                    className="btn p-0"
                                    title={
                                      isFollow
                                        ? "Stop following"
                                        : "Follow on map"
                                    }
                                    style={{
                                      fontSize: 15,
                                      lineHeight: 1,
                                      background: "none",
                                      border: "none",
                                      color: isFollow ? "#00a938" : "#9ca3af",
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFollowVehicle(
                                        isFollow ? null : v.name,
                                      );
                                      handleRowClick(v);
                                    }}
                                  >
                                    <i
                                      className={`bx ${isFollow ? "bxs-map" : "bx-map"}`}
                                    />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ── Pagination (hidden in select-all mode) ── */}
              {!isLoading && !selectAllMode && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  onPageChange={handlePageChange}
                />
              )}

              {/* ── Footer: map type ── */}
              <div
                style={{
                  padding: "6px 12px",
                  borderTop: "1px solid #e9ecef",
                  flexShrink: 0,
                  background: "#f8f9fa",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: 10, color: "#6c757d" }}>Map:</span>
                {[
                  ["street", "Street"],
                  ["satellite", "Satellite"],
                  ["voyager", "Voyager"],
                ].map(([v, l]) => (
                  <button
                    key={v}
                    onClick={() => setMapType(v)}
                    style={{
                      fontSize: 10,
                      padding: "2px 8px",
                      borderRadius: 12,
                      border: "1px solid",
                      cursor: "pointer",
                      borderColor: mapType === v ? "#00a938" : "#dee2e6",
                      background: mapType === v ? "#00a938" : "#fff",
                      color: mapType === v ? "#fff" : "#495057",
                    }}
                  >
                    {l}
                  </button>
                ))}
                {lastFetchTime && (
                  <span
                    className="ms-auto"
                    style={{ fontSize: 10, color: "#9ca3af" }}
                  >
                    ⟳ {lastFetchTime.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Resizer */}
          {isSidebarVisible && (
            <div
              className="resizer-line"
              onMouseDown={handleMouseDown}
              style={{ cursor: "col-resize" }}
            />
          )}

          {/* ════════════════════ MAP ════════════════════ */}
          <div
            style={{
              width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
              height: "100%",
              transition: isResizing ? "none" : "width 0.2s ease",
              position: "relative",
            }}
          >
            <MapContainer
              center={[22.5726, 88.3639]}
              zoom={7}
              style={{ height: "100%", width: "100%" }}
              ref={mapRef}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MapController
                mapType={mapType}
                isSidebarVisible={isSidebarVisible}
                leftWidth={leftWidth}
                isResizing={isResizing}
              />

              {/* ── All vehicle markers (from tracking API) ── */}
              {!isLoading &&
                !isLoadingAll &&
                displayVehicles.map((v) => {
                  if (!v.lat || !v.lng) return null;
                  const trail = trails[v.name];
                  // If we have a live trail position, use it; else use tracking API position
                  const pos = trail?.lastPos || [v.lat, v.lng];
                  const icon = trail
                    ? makeTruckIcon(trail.direction || 0)
                    : v.status === "Offline"
                      ? stopIcon
                      : onlineIcon;

                  return (
                    <Marker
                      key={v.id}
                      position={pos}
                      icon={icon}
                      zIndexOffset={trail?.moving ? 1000 : 0}
                    >
                      <Popup minWidth={200}>
                        <div style={{ fontSize: 13 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 14,
                              marginBottom: 8,
                              borderBottom: "1px solid #e9ecef",
                              paddingBottom: 6,
                            }}
                          >
                            🚚 {v.name}
                          </div>
                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "collapse",
                            }}
                          >
                            <tbody>
                              {[
                                ["Status", v.status],
                                ["Group", v.group || "—"],
                                [
                                  "Speed",
                                  trail
                                    ? `${trail.speed} km/h`
                                    : `${v.speed || 0} km/h`,
                                ],
                                [
                                  "Ignition",
                                  trail?.ignition ||
                                    (v.ignition === 1 ? "On" : "Off"),
                                ],
                                [
                                  "Trail",
                                  trail
                                    ? `${trail.points.length} pts`
                                    : "Loading…",
                                ],
                                [
                                  "Updated",
                                  fmtDT(trail?.lastUpdate || v.lastUpdate),
                                ],
                              ].map(([k, vl]) => (
                                <tr key={k}>
                                  <td
                                    style={{
                                      fontWeight: 600,
                                      padding: "2px 8px 2px 0",
                                      color: "#555",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {k}
                                  </td>
                                  <td
                                    style={{
                                      padding: "2px 0",
                                      color:
                                        k === "Status"
                                          ? statusDot(v.status)
                                          : "inherit",
                                      fontWeight: k === "Status" ? 600 : 400,
                                    }}
                                  >
                                    {vl}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <button
                            className="btn btn-success btn-sm w-100 mt-2"
                            style={{ fontSize: 11 }}
                            onClick={() =>
                              setFollowVehicle(
                                followVehicle === v.name ? null : v.name,
                              )
                            }
                          >
                            <i
                              className={`bx ${followVehicle === v.name ? "bx-map-pin" : "bxs-map-pin"} me-1`}
                            />
                            {followVehicle === v.name
                              ? "Stop Following"
                              : "Follow Vehicle"}
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

              {/* ── GPS trail polylines ── */}
              {Object.entries(trails).map(([vno, trail]) =>
                trail.points.length > 1 ? (
                  <Polyline
                    key={`trail-${vno}`}
                    positions={trail.points}
                    color={trailColour(vno)}
                    weight={3}
                    opacity={0.8}
                  />
                ) : null,
              )}
            </MapContainer>

            {/* ── Live badge ── */}
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                zIndex: 1000,
                background: "rgba(0,0,0,.62)",
                borderRadius: 8,
                padding: "5px 12px",
                color: "#fff",
                fontSize: 11,
                display: "flex",
                alignItems: "center",
                gap: 6,
                backdropFilter: "blur(4px)",
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#4ade80",
                  display: "inline-block",
                  animation: "mvp 1.6s ease-in-out infinite",
                }}
              />
              Page {selectAllMode ? "All" : currentPage} ·{" "}
              {displayVehicles.length} vehicles · {movingCount} moving
              {fetchingNow && (
                <span style={{ color: "#fbbf24" }}> · updating…</span>
              )}
            </div>

            {/* ── Trail info chip ── */}
            {trailCount > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  zIndex: 1000,
                  background: "rgba(139,92,246,.85)",
                  borderRadius: 8,
                  padding: "5px 12px",
                  color: "#fff",
                  fontSize: 11,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  backdropFilter: "blur(4px)",
                }}
              >
                <i className="bx bx-route" />
                {trailCount} trail{trailCount !== 1 ? "s" : ""} active
              </div>
            )}

            {/* ── Follow badge ── */}
            {followVehicle && (
              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 1000,
                  background: "#00a938",
                  borderRadius: 20,
                  padding: "6px 16px",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 2px 12px rgba(0,169,56,.4)",
                }}
              >
                <i className="bx bxs-map" />
                Following: {followVehicle}
                <button
                  onClick={() => setFollowVehicle(null)}
                  style={{
                    background: "rgba(255,255,255,.25)",
                    border: "none",
                    borderRadius: "50%",
                    width: 20,
                    height: 20,
                    color: "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>

        <Footer
          onToggleSidebar={() => setIsSidebarVisible((p) => !p)}
          isSidebarVisible={isSidebarVisible}
        />
      </div>
    </>
  );
};

export default Movement;
