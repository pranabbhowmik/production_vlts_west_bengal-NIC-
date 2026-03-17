import React, {
  useState,
  useEffect,
  useRef,
  Suspense,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import "../styles/Dashboard.css";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";
import { AlertTriangle, Split, Unplug, Clock, PauseCircle } from "lucide-react";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  ArcElement,
  BarElement,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
);

const Pie = React.lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Pie })),
);
const Bar = React.lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Bar })),
);
const Line = React.lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Line })),
);

// ─── Skeleton Loaders ─────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton-icon" />
    <div className="skeleton-text">
      <div className="skeleton-line short" />
      <div className="skeleton-line long" />
    </div>
  </div>
);
const SkeletonChart = ({ height = 200 }) => (
  <div className="skeleton-chart" style={{ height }} />
);
const SkeletonDistrictItem = () => (
  <div className="skeleton-district-item">
    <div className="skeleton-line medium" />
    <div className="skeleton-line short" />
  </div>
);

// ─── Intersection Observer Hook ───────────────────────────────────────────────
function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, ...options },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return [ref, inView];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function convertDateFormat(dateString) {
  if (!dateString || typeof dateString !== "string") return null;
  const parts = dateString.split("-");
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  if (year.length !== 4 || month.length !== 2 || day.length !== 2) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== parseInt(year, 10) ||
    date.getMonth() + 1 !== parseInt(month, 10) ||
    date.getDate() !== parseInt(day, 10)
  )
    return null;
  return `${day}-${month}-${year}`;
}

const formatDateForInput = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};
const getToday = () => formatDateForInput(new Date());
const getYesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateForInput(d);
};
const getWeekFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - 6);
  return formatDateForInput(d);
};
const getMonthFrom = () => {
  const d = new Date();
  d.setDate(d.getDate() - 29);
  return formatDateForInput(d);
};

// ─── SearchFilter ─────────────────────────────────────────────────────────────
const SearchFilter = React.memo(
  ({
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    activePeriod,
    onPeriodChange,
    onSubmit,
    loading,
  }) => (
    <div className="filter-section">
      <div className="filter-title">
        <span>📊</span> Search Filter
      </div>
      <div className="period-tabs">
        {["today", "yesterday", "week", "month"].map((p) => (
          <button
            key={p}
            className={`period-tab ${activePeriod === p ? "active" : ""}`}
            onClick={() => onPeriodChange(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
      <div className="date-inputs">
        <div className="date-group">
          <label>From Date</label>
          <input
            type="date"
            className="date-input"
            value={fromDate}
            max={toDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="date-group">
          <label>To Date</label>
          <input
            type="date"
            className="date-input"
            value={toDate}
            min={fromDate}
            max={getToday()}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>
      <button className="apply-btn" onClick={onSubmit} disabled={loading}>
        {loading ? "Loading..." : "Submit"}
      </button>
    </div>
  ),
);

// ─── NotifCard ────────────────────────────────────────────────────────────────
const NotifCard = React.memo(({ icon, value, label, onClick, isLoading }) => (
  <div
    onClick={onClick}
    style={{
      cursor: "pointer",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      padding: "10px 6px",
      minHeight: "72px",
      borderRadius: "10px",
      background: "var(--card-bg, #f9fafb)",
      border: "1px solid var(--border-color, #e5e7eb)",
      transition: "box-shadow 0.15s ease, transform 0.15s ease",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.10)";
      e.currentTarget.style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.transform = "translateY(0)";
    }}
  >
    {icon && (
      <div
        style={{
          fontSize: "18px",
          marginBottom: "4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
    )}
    <div style={{ fontWeight: 700, fontSize: "15px", lineHeight: "1.2" }}>
      {isLoading ? (
        <div
          className="skeleton-line short"
          style={{ margin: "0 auto", height: 16 }}
        />
      ) : (
        value
      )}
    </div>
    <div
      style={{
        fontSize: "11px",
        color: "#374151",
        lineHeight: "1.3",
        marginTop: "2px",
        wordBreak: "break-word",
      }}
    >
      {label}
    </div>
  </div>
));

// ─── Chart builder ────────────────────────────────────────────────────────────
const buildTripChartData = (labels, completed, dayIndex) => {
  if (dayIndex === null) {
    return {
      labels,
      datasets: [
        {
          label: "Trips Completed",
          data: completed,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59,130,246,0.12)",
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "#3b82f6",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  }
  return {
    labels: [labels[dayIndex]],
    datasets: [
      {
        label: `Trips on ${labels[dayIndex]}`,
        data: [completed[dayIndex]],
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245,158,11,0.18)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#f59e0b",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const navigate = useNavigate();

  // Prevent duplicate API calls (React StrictMode / double-invoke guard)
  const initFetchedRef = useRef(false);

  // ── Lazy section refs ─────────────────────────────────────────────────────
  const [districtTruckRef, districtTruckInView] = useInView();
  const [districtVehicleRef, districtVehicleInView] = useInView();
  const [tripSummaryChartRef, tripSummaryChartInView] = useInView();
  const [vehicleOverviewChartRef, vehicleOverviewChartInView] = useInView();

  // ── Filter state ──────────────────────────────────────────────────────────
  const today = getToday();
  const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [activePeriod, setActivePeriod] = useState("today");
  const [tripFromDate, setTripFromDate] = useState(today);
  const [tripToDate, setTripToDate] = useState(today);
  const [tripActivePeriod, setTripActivePeriod] = useState("today");
  const [alertFromDate, setAlertFromDate] = useState(today);
  const [alertToDate, setAlertToDate] = useState(today);
  const [alertActivePeriod, setAlertActivePeriod] = useState("today");
  const [districtOptions, setDistrictOptions] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  // ── Loading state ─────────────────────────────────────────────────────────
  const [loading, setLoading] = useState({
    vehicleStats: true,
    global: true,
    vehicleOverview: true,
    notifications: true,
  });

  // ── Data state ────────────────────────────────────────────────────────────
  const [vehicleStats, setVehicleStats] = useState({
    total: 0,
    online: 0,
    offline: 0,
    moving: 0,
    parking: 0,
    trucksheetcount: 0,
  });
  const [notificationStats, setNotificationStats] = useState({
    total_notifications: 0,
    total_abnormal_delays: 0,
    total_deviations: 0,
    total_force_uninstalls: 0,
    total_idle_time: 0,
    total_excessive_stoppage: 0,
    paddy_notifications: 0,
    cmr_notifications: 0,
    pds_notifications: 0,
  });
  const [registrationTrendData, setRegistrationTrendData] = useState({
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Registrations",
        data: [0, 0, 0, 0, 0, 0, 0],
        borderColor: "#7c3aed",
        backgroundColor: "rgba(124, 58, 237, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  });
  const [truckSheetStats, setTruckSheetStats] = useState({
    total_trips: 0,
    running: 0,
    completed: 0,
    on_eta: 0,
    delayed: 0,
    paddy: 0,
    cmr: 0,
    pds: 0,
  });
  const [tripTrendData, setTripTrendData] = useState({
    labels: [],
    datasets: [],
  });
  const [rawTripTrend, setRawTripTrend] = useState({ labels: [], series: {} });
  const [selectedTripDay, setSelectedTripDay] = useState(null);
  const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
  const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);
  const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
  const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

  // ── API Calls (all wrapped in useCallback) ────────────────────────────────
  const fetchDistrictList = useCallback(async () => {
    try {
      const response = await api.get("district/list");
      if (response.data) {
        const list = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];
        setDistrictOptions(list.map((d) => ({ value: d.id, label: d.name })));
      }
    } catch (err) {
      console.error("Error fetching districts:", err);
    }
  }, []);

  const fetchNotificationCounts = useCallback(async (startStr, endStr) => {
    setLoading((prev) => ({ ...prev, notifications: true }));
    try {
      const token = localStorage.getItem("accessToken") || "";
      const url = `https://vltsfs.wb.gov.in/vflsapi/api/v1/all_dashboard_notifications?from_date=${startStr}&to_date=${endStr}`;
      const response = await fetch(url, { headers: { Authorization: token } });
      const json = await response.json();
      if (json?.status === "success" && json?.data) {
        const d = json.data;
        setNotificationStats({
          total_notifications: d.total_notifications ?? 0,
          total_abnormal_delays: d.total_abnormal_delays ?? 0,
          total_deviations: d.total_deviations ?? 0,
          total_force_uninstalls: d.total_force_uninstalls ?? 0,
          total_idle_time: d.total_idle_time ?? 0,
          total_excessive_stoppage: d.total_excessive_stoppage ?? 0,
          paddy_notifications: d.paddy_notifications ?? 0,
          cmr_notifications: d.cmr_notifications ?? 0,
          pds_notifications: d.pds_notifications ?? 0,
        });
      }
    } catch (err) {
      console.error("fetchNotificationCounts error:", err);
    } finally {
      setLoading((prev) => ({ ...prev, notifications: false }));
    }
  }, []);

  const fetchVehicleStats = useCallback(async () => {
    setLoading((prev) => ({ ...prev, vehicleStats: true }));
    try {
      const response = await api.get("vehicle/dashboard");
      if (response.data?.status === "success") {
        const d = response.data.data;
        setVehicleStats({
          total: d.total_vehicles ?? 0,
          online: d.online_vehicles ?? 0,
          offline: d.offline_vehicles ?? 0,
          moving: d.moving_vehicles ?? 0,
          parking: d.parking_vehicles ?? 0,
          trucksheetcount: d.trucksheet_count ?? 0,
        });
        const trend = d.weekly_registration_trend || {};
        const labels =
          trend.labels?.length > 0
            ? trend.labels
            : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const registeredData =
          trend.series?.registered?.length > 0
            ? trend.series.registered
            : [0, 0, 0, 0, 0, 0, 0];
        setRegistrationTrendData({
          labels,
          datasets: [
            {
              label: "Registrations",
              data: registeredData,
              borderColor: "#7c3aed",
              backgroundColor: "rgba(124, 58, 237, 0.12)",
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#7c3aed",
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
            },
          ],
        });
      }
    } catch (err) {
      console.error("fetchVehicleStats error:", err);
    } finally {
      setLoading((prev) => ({ ...prev, vehicleStats: false }));
    }
  }, []);

  const fetchGlobalData = useCallback(async (startStr, endStr) => {
    setLoading((prev) => ({ ...prev, global: true }));
    const params = {
      from_date: `${startStr}T00:00:00`,
      to_date: `${endStr}T23:59:59`,
    };
    try {
      const [summaryRes, tsDistrictRes] = await Promise.all([
        api.get("vehicle/dashboard_trucksheets", { params }),
        api.get("vehicle/trucksheet_district_overview/", { params }),
      ]);
      if (summaryRes.data?.status === "success") {
        const d = summaryRes.data.data || {};
        setTruckSheetStats({
          total_trips: d.total_trips ?? 0,
          running: d.running ?? 0,
          completed: d.completed ?? 0,
          on_eta: d.on_eta ?? 0,
          delayed: d.delayed ?? 0,
          paddy: d.paddy ?? 0,
          cmr: d.cmr ?? 0,
          pds: d.pds ?? 0,
        });
        const trend = d.weekly_trip_trend || {};
        const tLabels = trend.labels || [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri",
          "Sat",
          "Sun",
        ];
        const tCompleted = trend.series?.completed || [0, 0, 0, 0, 0, 0, 0];
        setRawTripTrend({ labels: tLabels, series: { completed: tCompleted } });
        setSelectedTripDay(null);
        setTripTrendData(buildTripChartData(tLabels, tCompleted, null));
      }
      if (tsDistrictRes.data?.status === "success") {
        const d = tsDistrictRes.data.data || {};
        setTruckSheetDistricts(d.districts || []);
        setTruckSheetTotalDistricts(d.total_districts || 0);
      }
    } catch (err) {
      console.error("Error fetching global data:", err);
    } finally {
      setLoading((prev) => ({ ...prev, global: false }));
    }
  }, []);

  const fetchVehicleOverviewData = useCallback(
    async (startStr, endStr, districtId) => {
      setLoading((prev) => ({ ...prev, vehicleOverview: true }));
      const params = {
        from_date: `${startStr}T00:00:00`,
        to_date: `${endStr}T23:59:59`,
      };
      try {
        const response = await api.get("vehicle/district_vehicles_overview", {
          params,
        });
        if (response.data?.status === "success") {
          const d = response.data.data || {};
          const allDistricts = d.districts || [];
          setVehicleDistrictData(allDistricts);
          setVehicleTotalDistricts(d.total_districts || 0);
          if (districtId) {
            const filtered = allDistricts.filter(
              (item) => item.district_id === districtId,
            );
            setVehicleDistrictChartOnly(
              filtered.length > 0 ? filtered : allDistricts,
            );
          } else {
            setVehicleDistrictChartOnly(allDistricts);
          }
        }
      } catch (err) {
        console.error("Error fetching vehicle overview:", err);
      } finally {
        setLoading((prev) => ({ ...prev, vehicleOverview: false }));
      }
    },
    [],
  );

  // ── Init — single effect, guarded against StrictMode double-invoke ─────────
  useEffect(() => {
    // Guard: skip if already initialised (React 18 StrictMode runs effects twice in dev)
    if (initFetchedRef.current) return;
    initFetchedRef.current = true;

    const todayStr = getToday();
    // State is already initialised to today in useState declarations above,
    // so no need to call setFromDate/setToDate etc. here.

    // Fire all independent requests in parallel — zero sequential waterfalls
    Promise.all([
      fetchDistrictList(),
      fetchVehicleStats(),
      fetchGlobalData(todayStr, todayStr),
      fetchVehicleOverviewData(todayStr, todayStr, null),
      fetchNotificationCounts(todayStr, todayStr),
    ]);

    // Vehicle stats polling every 30 s
    const interval = setInterval(() => fetchVehicleStats(), 30000);
    return () => clearInterval(interval);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Period Helpers ────────────────────────────────────────────────────────
  const getPeriodDates = (period) => {
    if (period === "today") return { fd: getToday(), td: getToday() };
    if (period === "yesterday")
      return { fd: getYesterday(), td: getYesterday() };
    if (period === "week") return { fd: getWeekFrom(), td: getToday() };
    if (period === "month") return { fd: getMonthFrom(), td: getToday() };
    return { fd: getToday(), td: getToday() };
  };
  const handlePeriodChange = (p) => {
    setActivePeriod(p);
    const { fd, td } = getPeriodDates(p);
    setFromDate(fd);
    setToDate(td);
  };
  const handleTripPeriodChange = (p) => {
    setTripActivePeriod(p);
    const { fd, td } = getPeriodDates(p);
    setTripFromDate(fd);
    setTripToDate(td);
  };
  const handleAlertPeriodChange = (p) => {
    setAlertActivePeriod(p);
    const { fd, td } = getPeriodDates(p);
    setAlertFromDate(fd);
    setAlertToDate(td);
  };

  // ── Submit Handlers ───────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (fromDate && toDate) {
      fetchGlobalData(fromDate, toDate);
      fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
    } else alert("Please select dates");
  };
  const handleTripSubmit = () => {
    if (tripFromDate && tripToDate) fetchGlobalData(tripFromDate, tripToDate);
    else alert("Please select dates");
  };
  const handleAlertSubmit = () => {
    if (alertFromDate && alertToDate)
      fetchNotificationCounts(alertFromDate, alertToDate);
    else alert("Please select dates");
  };
  const handleDistrictChange = (option) => {
    setSelectedDistrict(option);
    if (fromDate && toDate)
      fetchVehicleOverviewData(fromDate, toDate, option?.value);
  };

  // ── Navigation ────────────────────────────────────────────────────────────
  const navigateToTrips = (filterType) => {
    let url = `/trips?fromDate=${tripFromDate}&toDate=${tripToDate}`;
    if (filterType === "running") url += "&status=running";
    if (filterType === "completed") url += "&status=completed";
    if (filterType === "on_eta") url += "&reached_time=eta";
    if (filterType === "delayed")
      url += "&status=completed&reached_time=delayed";
    navigate(url);
  };
  const navigateToTripsByStage = (stageKey) =>
    navigate(
      `/trips?fromDate=${tripFromDate}&toDate=${tripToDate}&stage_key=${stageKey}`,
    );
  const navigateToVehicles = (code, onlineStatus) =>
    navigate(
      `/vehicles?fromDate=${fromDate}&toDate=${toDate}&districtId=${code}${onlineStatus ? `&online_status=${onlineStatus}` : ""}`,
    );
  const navigateToTripPage = (districtId, status) =>
    navigate(
      `/trips?fromDate=${tripFromDate}&toDate=${tripToDate}&districtId=${districtId}${status ? `&status=${status}` : ""}`,
    );
  const navigateToNotifications = (alertType, notificationType) => {
    const params = new URLSearchParams();
    params.set("fromDate", alertFromDate);
    params.set("toDate", alertToDate);
    if (alertType) params.set("alertType", alertType);
    if (notificationType) params.set("notification_type", notificationType);
    navigate(`/all-notifications?${params.toString()}`);
  };

  // ── Select Styles ─────────────────────────────────────────────────────────
  const customSelectStyles = {
    control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
    valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
    input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
    indicatorsContainer: (p) => ({ ...p, height: 28 }),
    dropdownIndicator: (p) => ({ ...p, padding: 3 }),
    option: (p) => ({
      ...p,
      fontSize: 12,
      padding: "4px 8px",
      lineHeight: "16px",
    }),
    menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
    menuList: (p) => ({
      ...p,
      maxHeight: 120,
      paddingTop: 0,
      paddingBottom: 0,
    }),
  };

  // ── Chart Options ─────────────────────────────────────────────────────────
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { usePointStyle: true, padding: 20 },
      },
      tooltip: {
        backgroundColor: "rgba(255,255,255,0.95)",
        titleColor: "#111827",
        bodyColor: "#6b7280",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: "#f3f4f6" } },
    },
  };
  const registrationChartOptions = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 16,
          color: "#7c3aed",
          font: { size: 11 },
        },
      },
      tooltip: {
        ...commonOptions.plugins.tooltip,
        callbacks: { label: (ctx) => ` ${ctx.parsed.y} vehicle(s) registered` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: {
        grid: { color: "#f3f4f6" },
        ticks: {
          stepSize: 1,
          font: { size: 11 },
          callback: (val) => (Number.isInteger(val) ? val : null),
        },
        beginAtZero: true,
      },
    },
  };

  // ── Chart Data (memoised) ─────────────────────────────────────────────────
  const vehicleStatusData = React.useMemo(
    () => ({
      labels: ["Total", "Online", "Offline"],
      datasets: [
        {
          data: [vehicleStats.total, vehicleStats.online, vehicleStats.offline],
          backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
          borderWidth: 0,
        },
      ],
    }),
    [vehicleStats.total, vehicleStats.online, vehicleStats.offline],
  );

  const districtChartData = React.useMemo(
    () => ({
      labels: truckSheetDistricts.map((d) => d.district_name),
      datasets: [
        {
          label: "Total Trucksheets",
          data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
          backgroundColor: "#3b82f6",
          borderRadius: 6,
        },
      ],
    }),
    [truckSheetDistricts],
  );

  const vehicleDistrictChartData = React.useMemo(
    () => ({
      labels: vehicleDistrictChartOnly.map((d) => d.district_name),
      datasets: [
        {
          label: "Online",
          data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
          backgroundColor: "#16a34a",
        },
        {
          label: "Offline",
          data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
          backgroundColor: "#dc2626",
        },
        {
          label: "Total Vehicles",
          data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
          backgroundColor: "#2663dc",
        },
      ],
    }),
    [vehicleDistrictChartOnly],
  );

  const alertsPieData = React.useMemo(
    () => ({
      labels: [
        "Diversions",
        "Abnormal Delays",
        "Idle Time",
        "Excessive Stoppage",
      ],
      datasets: [
        {
          data: [
            notificationStats.total_deviations,
            notificationStats.total_abnormal_delays,
            notificationStats.total_idle_time,
            notificationStats.total_excessive_stoppage,
          ],
          backgroundColor: ["#0059ce", "#fb923c", "#f59e0b", "#8b5cf6"],
          borderWidth: 0,
        },
      ],
    }),
    [notificationStats],
  );

  // ── Card Data ─────────────────────────────────────────────────────────────
  const vehicleCards = [
    {
      key: "total",
      label: "Total Vehicles",
      value: vehicleStats.total,
      icon: "🚗",
      type: "total",
    },
    {
      key: "online",
      label: "Online",
      value: vehicleStats.online,
      icon: "🟢",
      type: "online",
    },
    {
      key: "offline",
      label: "Offline",
      value: vehicleStats.offline,
      icon: "🔴",
      type: "offline",
    },
    {
      key: "trucksheetcount",
      label: "Total Challans",
      value: vehicleStats.trucksheetcount,
      icon: "🧾",
      type: "trucksheetcount",
    },
  ];
  const tripCards = [
    {
      key: "total_trips",
      label: "Total Trips",
      value: truckSheetStats.total_trips,
      filterType: null,
    },
    {
      key: "running",
      label: "Running",
      value: truckSheetStats.running,
      filterType: "running",
    },
    {
      key: "completed",
      label: "Completed",
      value: truckSheetStats.completed,
      filterType: "completed",
    },
    {
      key: "on_eta",
      label: "On ETA",
      value: truckSheetStats.on_eta,
      filterType: "on_eta",
    },
    {
      key: "delayed",
      label: "Delayed",
      value: truckSheetStats.delayed,
      filterType: "delayed",
    },
  ];
  const commodityCards = [
    {
      key: "paddy",
      label: "Paddy",
      value: truckSheetStats.paddy,
      stageKey: 1005,
    },
    { key: "cmr", label: "CMR", value: truckSheetStats.cmr, stageKey: 1006 },
    { key: "pds", label: "PDS", value: truckSheetStats.pds, stageKey: 1007 },
  ];

  // ── Trip day select ───────────────────────────────────────────────────────
  const handleTripDaySelect = (idx) => {
    const next = selectedTripDay === idx ? null : idx;
    setSelectedTripDay(next);
    setTripTrendData(
      buildTripChartData(
        rawTripTrend.labels,
        rawTripTrend.series.completed || [],
        next,
      ),
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-container pb-5">
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Vehicle Dashboard</h1>
            <p className="typing-text">Real-time monitoring and analytics</p>
          </div>
          <div className="header-actions">
            <div className="date-display">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content mb-10">
        {/* ══ ROW 1 ════════════════════════════════════════════════════════ */}
        <div
          className="dashboard-top-row"
          style={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          {/* ── LEFT: Vehicle Details ─────────────────────────────────────── */}
          <div
            className="dashboard-top-col"
            style={{ flex: "1 1 240px", minWidth: "220px" }}
          >
            <div className="section-card" style={{ height: "100%" }}>
              <div className="section-card-header text-center">
                Vehicle Details
              </div>
              <div
                className="quick-stats"
                style={{ flexDirection: "column", gap: "8px" }}
              >
                {loading.vehicleStats
                  ? [1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)
                  : vehicleCards.map((card) => (
                      <div
                        key={card.key}
                        className={`stat-card ${card.type}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          if (card.key === "total") navigate("/vehicles");
                          else if (
                            card.key === "online" ||
                            card.key === "offline"
                          )
                            navigate(`/monitoring?status=${card.key}`);
                          else if (card.key === "trucksheetcount")
                            navigate("/trips?showAll=true");
                        }}
                      >
                        <div className="stat-content">
                          <div className="stat-icon">{card.icon}</div>
                          <div className="stat-info">
                            <div className="stat-number">{card.value}</div>
                            <div className="stat-label">{card.label}</div>
                          </div>
                        </div>
                      </div>
                    ))}
              </div>

              {/* Vehicle Status Pie */}
              <div className="chart-container" style={{ marginTop: "12px" }}>
                <div className="chart-header">
                  <div className="chart-title">Vehicle Status Distribution</div>
                </div>
                <div className="chart-wrapper" style={{ height: "200px" }}>
                  {loading.vehicleStats ? (
                    <SkeletonChart height={200} />
                  ) : (
                    <Suspense fallback={<SkeletonChart height={200} />}>
                      <Pie
                        data={vehicleStatusData}
                        options={{ ...commonOptions, scales: undefined }}
                      />
                    </Suspense>
                  )}
                </div>
              </div>

              {/* Weekly Registrations */}
              <div className="chart-container" style={{ marginTop: "12px" }}>
                <div className="chart-header">
                  <div className="chart-title">
                    Weekly Registrations Trend
                    <span
                      style={{
                        marginLeft: "8px",
                        fontSize: "10px",
                        fontWeight: 400,
                        color: "#7c3aed",
                        background: "rgba(124,58,237,0.08)",
                        borderRadius: "99px",
                        padding: "2px 8px",
                      }}
                    >
                      Last 7 days
                    </span>
                  </div>
                </div>
                <div className="chart-wrapper" style={{ height: "180px" }}>
                  {loading.vehicleStats ? (
                    <SkeletonChart height={180} />
                  ) : (
                    <Suspense fallback={<SkeletonChart height={180} />}>
                      <Line
                        data={registrationTrendData}
                        options={registrationChartOptions}
                      />
                    </Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── MIDDLE: Trips ─────────────────────────────────────────────── */}
          <div
            className="dashboard-top-col"
            style={{ flex: "2 1 360px", minWidth: "300px" }}
          >
            <div className="section-card" style={{ height: "100%" }}>
              <div className="section-card-header text-center">Trips</div>
              <SearchFilter
                fromDate={tripFromDate}
                toDate={tripToDate}
                setFromDate={setTripFromDate}
                setToDate={setTripToDate}
                activePeriod={tripActivePeriod}
                onPeriodChange={handleTripPeriodChange}
                onSubmit={handleTripSubmit}
                loading={loading.global}
              />
              <div
                className="filter-section text-center"
                style={{ marginTop: "12px" }}
              >
                <div className="filter-title">
                  <span>🚛</span> Trip Summary
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "center",
                    marginBottom: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  {loading.global
                    ? [1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="trip-stat-card"
                          style={{ flex: "1 1 80px", minWidth: "70px" }}
                        >
                          <div
                            className="skeleton-line short"
                            style={{ margin: "8px auto" }}
                          />
                          <div
                            className="skeleton-line medium"
                            style={{ margin: "4px auto" }}
                          />
                        </div>
                      ))
                    : commodityCards.map((c) => (
                        <div
                          key={c.key}
                          className="trip-stat-card"
                          style={{
                            flex: "1 1 80px",
                            minWidth: "70px",
                            cursor: "pointer",
                          }}
                          onClick={() => navigateToTripsByStage(c.stageKey)}
                        >
                          <div className="trip-stat-content">
                            <div className="trip-stat-info">
                              <div className="trip-stat-number">{c.value}</div>
                              <div className="trip-stat-label">{c.label}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                </div>
                <div className="trip-cards-grid text-center">
                  {loading.global
                    ? [1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)
                    : tripCards.map((card, i) => (
                        <div
                          key={i}
                          className="trip-stat-card"
                          style={{ cursor: "pointer" }}
                          onClick={() => navigateToTrips(card.filterType)}
                        >
                          <div className="trip-stat-content">
                            <div className="trip-stat-info">
                              <div className="trip-stat-number">
                                {card.value}
                              </div>
                              <div className="trip-stat-label">
                                {card.label}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                </div>
              </div>

              {/* Weekly Trip Trend */}
              <div className="chart-container" style={{ marginTop: "12px" }}>
                <div
                  className="chart-header"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <div className="chart-title" style={{ marginBottom: 0 }}>
                    Weekly Trip Trend
                  </div>
                  <div
                    style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}
                  >
                    {(rawTripTrend.labels.length > 0
                      ? rawTripTrend.labels
                      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                    ).map((label, idx) => {
                      const isActive = selectedTripDay === idx;
                      const dayValue =
                        rawTripTrend.series?.completed?.[idx] ?? 0;
                      return (
                        <button
                          key={idx}
                          title={`${label}: ${dayValue} trip(s)`}
                          onClick={() => handleTripDaySelect(idx)}
                          style={{
                            padding: "3px 8px",
                            fontSize: "11px",
                            fontWeight: isActive ? 700 : 500,
                            borderRadius: "99px",
                            border: isActive
                              ? "1.5px solid #f59e0b"
                              : "1.5px solid #e5e7eb",
                            background: isActive
                              ? "rgba(245,158,11,0.15)"
                              : "transparent",
                            color: isActive ? "#b45309" : "#6b7280",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            lineHeight: "1.4",
                          }}
                        >
                          {`${idx + 1}d`}
                          {dayValue > 0 && (
                            <span
                              style={{
                                marginLeft: "3px",
                                background: isActive ? "#f59e0b" : "#e5e7eb",
                                color: isActive ? "#fff" : "#374151",
                                borderRadius: "99px",
                                padding: "0 4px",
                                fontSize: "10px",
                                fontWeight: 700,
                              }}
                            >
                              {dayValue}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {selectedTripDay !== null && (
                      <button
                        onClick={() => handleTripDaySelect(selectedTripDay)}
                        style={{
                          padding: "3px 8px",
                          fontSize: "11px",
                          fontWeight: 600,
                          borderRadius: "99px",
                          border: "1.5px solid #3b82f6",
                          background: "rgba(59,130,246,0.1)",
                          color: "#1d4ed8",
                          cursor: "pointer",
                        }}
                      >
                        All
                      </button>
                    )}
                  </div>
                </div>
                {selectedTripDay !== null && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      margin: "6px 0 4px",
                      fontSize: "11px",
                      color: "#92400e",
                      background: "rgba(245,158,11,0.08)",
                      border: "1px solid rgba(245,158,11,0.3)",
                      borderRadius: "8px",
                      padding: "4px 10px",
                    }}
                  >
                    <span>📅</span>
                    <strong>
                      {rawTripTrend.labels[selectedTripDay]} (Day{" "}
                      {selectedTripDay + 1})
                    </strong>
                    — {rawTripTrend.series?.completed?.[selectedTripDay] ?? 0}{" "}
                    trip(s) completed
                  </div>
                )}
                <div className="chart-wrapper" style={{ height: "180px" }}>
                  {loading.global ? (
                    <SkeletonChart height={180} />
                  ) : (
                    <Suspense fallback={<SkeletonChart height={180} />}>
                      <Line
                        data={tripTrendData}
                        options={{
                          ...commonOptions,
                          plugins: {
                            ...commonOptions.plugins,
                            tooltip: {
                              ...commonOptions.plugins.tooltip,
                              callbacks: {
                                label: (ctx) =>
                                  ` ${ctx.parsed.y} trip(s) completed`,
                              },
                            },
                          },
                          scales: {
                            x: { grid: { display: false } },
                            y: {
                              grid: { color: "#f3f4f6" },
                              beginAtZero: true,
                              ticks: {
                                stepSize: 1,
                                callback: (v) =>
                                  Number.isInteger(v) ? v : null,
                              },
                            },
                          },
                        }}
                      />
                    </Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Alerts ─────────────────────────────────────────────── */}
          <div
            className="dashboard-top-col"
            style={{ flex: "2 1 360px", minWidth: "300px" }}
          >
            <div className="section-card" style={{ height: "100%" }}>
              <div className="section-card-header text-center">Alerts</div>
              <SearchFilter
                fromDate={alertFromDate}
                toDate={alertToDate}
                setFromDate={setAlertFromDate}
                setToDate={setAlertToDate}
                activePeriod={alertActivePeriod}
                onPeriodChange={handleAlertPeriodChange}
                onSubmit={handleAlertSubmit}
                loading={loading.notifications}
              />
              <div className="filter-section" style={{ marginTop: "12px" }}>
                <div className="filter-title">
                  <span>🔔</span> All Notifications
                </div>

                {/* Total Notifications */}
                <div style={{ marginTop: "8px", marginBottom: "8px" }}>
                  <div
                    onClick={() => navigateToNotifications(null, "all")}
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      padding: "10px 16px",
                      borderRadius: "10px",
                      background: "var(--card-bg, #f9fafb)",
                      border: "1px solid var(--border-color, #e5e7eb)",
                      transition: "box-shadow 0.15s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.boxShadow =
                        "0 2px 8px rgba(0,0,0,0.10)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.boxShadow = "none")
                    }
                  >
                    <AlertTriangle className="text-primary" size={20} />
                    {loading.notifications ? (
                      <div
                        className="skeleton-line short"
                        style={{ width: 40, height: 18 }}
                      />
                    ) : (
                      <span style={{ fontWeight: 700, fontSize: "16px" }}>
                        {notificationStats.total_notifications}
                      </span>
                    )}
                    <span style={{ fontSize: "13px", color: "#374151" }}>
                      Total Notifications
                    </span>
                  </div>
                </div>

                {/* Paddy | CMR | PDS */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <NotifCard
                    label="Paddy Notification"
                    value={notificationStats.paddy_notifications}
                    isLoading={loading.notifications}
                    onClick={() => navigateToNotifications(null, "paddy")}
                  />
                  <NotifCard
                    label="CMR Notification"
                    value={notificationStats.cmr_notifications}
                    isLoading={loading.notifications}
                    onClick={() => navigateToNotifications(null, "cmr")}
                  />
                  <NotifCard
                    label="PDS Notification"
                    value={notificationStats.pds_notifications}
                    isLoading={loading.notifications}
                    onClick={() => navigateToNotifications(null, "pds")}
                  />
                </div>

                {/* Route Diversions | Forceful Uninstall | Abnormal Delays */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <NotifCard
                    icon={<Split size={18} className="text-primary" />}
                    label="Route Diversions"
                    value={notificationStats.total_deviations}
                    isLoading={loading.notifications}
                    onClick={() => navigateToNotifications("diverted", null)}
                  />
                  <NotifCard
                    icon={<Unplug size={18} className="text-danger" />}
                    label="Forceful Uninstall"
                    value={notificationStats.total_force_uninstalls}
                    isLoading={loading.notifications}
                    onClick={() =>
                      navigateToNotifications("forcefull_uninstall", null)
                    }
                  />
                  <NotifCard
                    icon={<AlertTriangle size={18} className="text-warning" />}
                    label="Abnormal Delays"
                    value={notificationStats.total_abnormal_delays}
                    isLoading={loading.notifications}
                    onClick={() =>
                      navigateToNotifications("abnormal_delay", null)
                    }
                  />
                </div>

                {/* Idle Time | Excessive Stoppage */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "8px",
                  }}
                >
                  <NotifCard
                    icon={<Clock size={18} style={{ color: "#f59e0b" }} />}
                    label="Idle Time Alerts"
                    value={notificationStats.total_idle_time}
                    isLoading={loading.notifications}
                    onClick={() => navigateToNotifications("idle_time", null)}
                  />
                  <NotifCard
                    icon={
                      <PauseCircle size={18} style={{ color: "#8b5cf6" }} />
                    }
                    label="Excessive Stoppage"
                    value={notificationStats.total_excessive_stoppage}
                    isLoading={loading.notifications}
                    onClick={() =>
                      navigateToNotifications("excessive_stoppage", null)
                    }
                  />
                </div>
              </div>

              {/* Alerts Pie */}
              <div className="chart-container" style={{ marginTop: "12px" }}>
                <div className="chart-header">
                  <div className="chart-title">Alerts Chart</div>
                </div>
                <div style={{ height: "220px", position: "relative" }}>
                  {loading.notifications ? (
                    <SkeletonChart height={220} />
                  ) : (
                    <Suspense fallback={<SkeletonChart height={220} />}>
                      <Pie
                        data={alertsPieData}
                        options={{
                          ...commonOptions,
                          scales: undefined,
                          plugins: {
                            ...commonOptions.plugins,
                            legend: {
                              position: "bottom",
                              labels: {
                                usePointStyle: true,
                                padding: 10,
                                font: { size: 10 },
                              },
                            },
                          },
                        }}
                      />
                    </Suspense>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* end ROW 1 */}

        {/* ══ District Trucksheets ══════════════════════════════════════════ */}
        <div
          ref={districtTruckRef}
          className="district-list-container"
          style={{ marginTop: "12px" }}
        >
          <div className="filter-title">
            <span>🗺️</span> District Trucksheets{" "}
            <span className="district-count">({truckSheetTotalDistricts})</span>
          </div>
          <div className="district-list-scroll">
            {!districtTruckInView || loading.global ? (
              [1, 2, 3, 4, 5].map((i) => <SkeletonDistrictItem key={i} />)
            ) : truckSheetDistricts.length > 0 ? (
              truckSheetDistricts.map((d, idx) => (
                <div key={idx} className="district-item">
                  <div className="district-info">
                    <div className="district-name">{d.district_name}</div>
                    <div className="district-vehicles">
                      {d.total_trucksheets ?? 0} sheets
                    </div>
                  </div>
                  <div className="district-stats">
                    <div
                      className="district-stat online"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigateToTripPage(d.district_code, "running")
                      }
                    >
                      <div className="district-number text-warning">
                        {d.running ?? 0}
                      </div>
                      <div className="district-label">Running</div>
                    </div>
                    <div
                      className="district-stat offline"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigateToTripPage(d.district_code, "completed")
                      }
                    >
                      <div className="district-number text-success">
                        {d.completed ?? 0}
                      </div>
                      <div className="district-label">Completed</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data-message small">
                No trucksheet data found
              </div>
            )}
          </div>
        </div>

        {/* ══ District Vehicles ═════════════════════════════════════════════ */}
        <div
          ref={districtVehicleRef}
          className="district-list-container"
          style={{ marginTop: "12px", marginBottom: "20px" }}
        >
          <div className="filter-title">
            <span>🚘</span> District Vehicles{" "}
            <span className="district-count">({vehicleTotalDistricts})</span>
          </div>
          <div className="district-list-scroll">
            {!districtVehicleInView || loading.vehicleOverview ? (
              [1, 2, 3, 4, 5].map((i) => <SkeletonDistrictItem key={i} />)
            ) : vehicleDistrictData.length > 0 ? (
              vehicleDistrictData.map((d, idx) => (
                <div key={idx} className="district-item">
                  <div className="district-info">
                    <div className="district-name">{d.district_name}</div>
                    <div
                      className="district-vehicles"
                      style={{ color: "#6b7280" }}
                    >
                      Total: {d.total_vehicles}
                    </div>
                  </div>
                  <div className="district-stats">
                    <div
                      className="district-stat online"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigateToVehicles(d.district_code, "online")
                      }
                    >
                      <div className="district-number text-success">
                        {d.online ?? 0}
                      </div>
                      <div className="district-label">Online</div>
                    </div>
                    <div
                      className="district-stat offline"
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        navigateToVehicles(d.district_code, "offline")
                      }
                    >
                      <div className="district-number text-danger">
                        {d.offline ?? 0}
                      </div>
                      <div className="district-label">Offline</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data-message small">No vehicle data found</div>
            )}
          </div>
        </div>

        {/* ══ District-wise Trip Summary ════════════════════════════════════ */}
        <div
          ref={tripSummaryChartRef}
          className="section-card"
          style={{ marginBottom: "16px" }}
        >
          <div className="section-card-header">District-wise Trip Summary</div>
          <div
            className="chart-container"
            style={{ margin: 0, border: "none", boxShadow: "none" }}
          >
            <div className="chart-header">
              <div className="section-subtitle badge bg-success text-white rounded-pill">
                {convertDateFormat(tripFromDate)} –{" "}
                {convertDateFormat(tripToDate)}
              </div>
            </div>
            <div className="chart-wrapper" style={{ height: "320px" }}>
              {!tripSummaryChartInView || loading.global ? (
                <SkeletonChart height={320} />
              ) : (
                <Suspense fallback={<SkeletonChart height={320} />}>
                  <Bar data={districtChartData} options={commonOptions} />
                </Suspense>
              )}
            </div>
          </div>
        </div>

        {/* ══ District Vehicle Status Overview ══════════════════════════════ */}
        <div
          ref={vehicleOverviewChartRef}
          className="section-card"
          style={{ marginBottom: "16px" }}
        >
          <div className="section-card-header">
            District Vehicle Status Overview
          </div>
          <div
            className="chart-container"
            style={{ margin: 0, border: "none", boxShadow: "none" }}
          >
            <div className="chart-header">
              <div className="section-subtitle badge bg-success text-white rounded-pill">
                {convertDateFormat(fromDate)} – {convertDateFormat(toDate)}
              </div>
            </div>
            <div className="row d-flex justify-content-center mb-2">
              <div className="col-sm-4">
                <label className="fs-12">Select District</label>
                <div className="district-select-wrapper">
                  <Select
                    options={districtOptions}
                    value={selectedDistrict}
                    onChange={handleDistrictChange}
                    placeholder="Filter by District"
                    isClearable
                    className="react-select-container"
                    classNamePrefix="react-select"
                    styles={customSelectStyles}
                  />
                </div>
              </div>
            </div>
            <div className="chart-wrapper" style={{ height: "320px" }}>
              {!vehicleOverviewChartInView || loading.vehicleOverview ? (
                <SkeletonChart height={320} />
              ) : (
                <Suspense fallback={<SkeletonChart height={320} />}>
                  <Bar
                    data={vehicleDistrictChartData}
                    options={commonOptions}
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <style>{`
        .section-card { background: var(--card-bg, #fff); border: 1px solid var(--border-color, #e5e7eb); border-radius: 12px; padding: 16px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); overflow: hidden; }
        .section-card-header { font-size: 16px; font-weight: 700; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid var(--border-color, #e5e7eb); color: var(--text-primary, #111827); }
        @keyframes shimmer { 0% { background-position: -468px 0; } 100% { background-position: 468px 0; } }
        .skeleton-card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: #f3f4f6; border: 1px solid #e5e7eb; }
        .skeleton-icon { width: 36px; height: 36px; border-radius: 8px; background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%); background-size: 468px 100%; animation: shimmer 1.4s ease-in-out infinite; flex-shrink: 0; }
        .skeleton-text { flex: 1; display: flex; flex-direction: column; gap: 6px; }
        .skeleton-line { height: 10px; border-radius: 6px; background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%); background-size: 468px 100%; animation: shimmer 1.4s ease-in-out infinite; }
        .skeleton-line.short  { width: 40%; }
        .skeleton-line.medium { width: 60%; }
        .skeleton-line.long   { width: 80%; }
        .skeleton-chart { border-radius: 10px; background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%); background-size: 468px 100%; animation: shimmer 1.4s ease-in-out infinite; width: 100%; }
        .skeleton-district-item { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
        @media (max-width: 768px) { .dashboard-top-row { flex-direction: column !important; } .dashboard-top-col { flex: 1 1 100% !important; min-width: 100% !important; } }
        @media (max-width: 480px) { .section-card { padding: 10px; } .section-card-header { font-size: 14px; } }
      `}</style>
    </div>
  );
};

export default Dashboard;
