// // FILE: src/Pages/AllNotifications.jsx
// // ─── npm install react-paginate ───────────────────────────────────────────────
// import React, {
//   useState,
//   useEffect,
//   useMemo,
//   useCallback,
//   useRef,
// } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import ReactPaginate from "react-paginate";
// import api from "../Apicalling/api";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import { jsPDF } from "jspdf";
// import autoTable from "jspdf-autotable";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { BiErrorCircle, BiRefresh, BiLoaderAlt } from "react-icons/bi";
// import { FaBellSlash } from "react-icons/fa";
// import Select from "react-select";

// // ─── Helpers ─────────────────────────────────────────────────────────────────
// const getTodayDateString = () => new Date().toISOString().split("T")[0];
// const pad2 = (n) => String(n).padStart(2, "0");

// const formatDisplayDateTime = (s) => {
//   if (!s) return "N/A";
//   const d = new Date(s);
//   if (isNaN(d)) return "N/A";
//   const year = d.getFullYear();
//   const yy = String(year % 100).padStart(2, "0");
//   const month = pad2(d.getMonth() + 1);
//   const date = pad2(d.getDate());
//   const hours = d.getHours();
//   const minutes = pad2(d.getMinutes());
//   const ampm = hours >= 12 ? "PM" : "AM";
//   const displayHours = hours % 12 || 12;
//   return `${date}-${month}-${yy} ${displayHours}:${minutes}${ampm}`;
// };

// const dayStartT = (dateStr) => {
//   if (!dateStr) return null;
//   return `${dateStr}T00:00:00`;
// };

// const dayEndT = (dateStr) => {
//   if (!dateStr) return null;
//   return `${dateStr}T23:59:59`;
// };

// const getToday = () => new Date().toISOString().split("T")[0];

// // ─── Determine mode from alertType ───────────────────────────────────────────
// // "diverted"        → use trucksheet/list?diverted=true
// // "abnormal_delay"  → use trucksheet/list?abnormal_delay=true
// // null / other      → use trucksheet/list (total notifications — always TRUCKSHEET_COLS)
// const getMode = (alertType) => {
//   if (alertType === "diverted") return "diverted";
//   if (alertType === "abnormal_delay") return "abnormal_delay";
//   // All other cases (including null / total notifications) use trucksheet list
//   return "trucksheet";
// };

// // ─── Shared Select Styles ─────────────────────────────────────────────────────
// const customSelectStyles = {
//   control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
//   valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
//   indicatorsContainer: (p) => ({ ...p, height: 28 }),
//   dropdownIndicator: (p) => ({ ...p, padding: 3 }),
//   option: (p) => ({
//     ...p,
//     fontSize: 12,
//     padding: "4px 8px",
//     lineHeight: "16px",
//   }),
//   menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//   menuList: (p) => ({ ...p, maxHeight: 120, paddingTop: 0, paddingBottom: 0 }),
//   noOptionsMessage: (p) => ({ ...p, fontSize: 12 }),
//   loadingMessage: (p) => ({ ...p, fontSize: 12 }),
//   singleValue: (p) => ({
//     ...p,
//     fontSize: 12,
//     color: "#212529",
//     overflow: "hidden",
//     textOverflow: "ellipsis",
//     whiteSpace: "nowrap",
//   }),
//   placeholder: (p) => ({ ...p, fontSize: 12, color: "#6c757d" }),
//   input: (p) => ({ ...p, margin: 0, fontSize: 12, color: "#212529" }),
// };

// // ─── Alert Type Options ───────────────────────────────────────────────────────
// const alertTypeOptions = [
//   { value: "diverted", label: "Route Diversions" },
//   { value: "abnormal_delay", label: "Abnormal Delays" },
//   { value: "Idle Time Alerts", label: "Idle Time Alerts" },
//   { value: "Abnormal Stoppage", label: "Abnormal Stoppage" },
//   { value: "ForceFull Unplugs", label: "ForceFull Unplugs" },
// ];

// // ─── Column config — always TRUCKSHEET_COLS for all modes ────────────────────
// const TRUCKSHEET_COLS = [
//   { key: "challanNo", label: "Challan No" },
//   { key: "vehicleNo", label: "Vehicle No" },
//   { key: "sourceLocation", label: "Source" },
//   { key: "destinationLocation", label: "Destination" },
//   { key: "item", label: "Item" },
//   { key: "qty", label: "Qty" },
//   { key: "route_distance", label: "Route Dist (km)" },
//   { key: "total_kms", label: "Total Km" },
//   { key: "total_duration_hours", label: "Duration (hrs)" },
//   { key: "start_time", label: "Start Time" },
//   { key: "reach_time", label: "Reach Time" },
//   { key: "status", label: "Status" },
// ];

// // NOTE: DEVIATION_COLS is intentionally removed — all modes now use TRUCKSHEET_COLS
// // const DEVIATION_COLS = [ ... ];

// // ─── Async search hook ────────────────────────────────────────────────────────
// const useAsyncSearch = (fetchFn, delay = 1000) => {
//   const [options, setOptions] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [inputValue, setInputValue] = useState("");
//   const timerRef = useRef(null);
//   const abortRef = useRef(null);

//   const onInputChange = useCallback(
//     (value, { action }) => {
//       if (["set-value", "menu-close", "input-blur"].includes(action)) {
//         setInputValue("");
//         if (timerRef.current) clearTimeout(timerRef.current);
//         setIsLoading(false);
//         return;
//       }
//       if (action !== "input-change") return;
//       setInputValue(value);
//       if (timerRef.current) clearTimeout(timerRef.current);
//       if (!value?.trim()) {
//         setOptions([]);
//         setIsLoading(false);
//         return;
//       }
//       setIsLoading(true);
//       timerRef.current = setTimeout(async () => {
//         if (abortRef.current) abortRef.current.abort();
//         abortRef.current = new AbortController();
//         try {
//           const results = await fetchFn(value.trim(), abortRef.current.signal);
//           setOptions(results);
//         } catch (err) {
//           if (err.name !== "AbortError") {
//             console.error(err);
//             setOptions([]);
//           }
//         } finally {
//           setIsLoading(false);
//         }
//       }, delay);
//     },
//     [fetchFn, delay],
//   );

//   useEffect(
//     () => () => {
//       if (timerRef.current) clearTimeout(timerRef.current);
//       if (abortRef.current) abortRef.current.abort();
//     },
//     [],
//   );

//   const noOptionsMessage = useCallback(
//     ({ inputValue: iv }) =>
//       iv?.trim() ? "No results found" : "Type to search…",
//     [],
//   );

//   return { options, isLoading, onInputChange, inputValue, noOptionsMessage };
// };

// // ─── Fetch helpers ────────────────────────────────────────────────────────────
// const fetchVehicleOptions = async (query, signal) => {
//   const res = await api.get(
//     `/minimal-dropdown?q=${encodeURIComponent(query)}`,
//     { signal },
//   );
//   if (res.data?.status === "success" && Array.isArray(res.data.data)) {
//     return res.data.data.map((item) => ({
//       value: item.vehicleNo || item.value || item,
//       label: item.vehicleNo || item.label || item,
//     }));
//   }
//   return [];
// };

// const fetchChallanOptions = async (query, signal) => {
//   const res = await api.get(
//     `/trucksheet_names/dropdown?q=${encodeURIComponent(query)}`,
//     { signal },
//   );
//   if (res.data?.status === "success" && Array.isArray(res.data.data)) {
//     return res.data.data.map((name) => ({ value: name, label: name }));
//   }
//   return [];
// };

// // ─── Main Component ───────────────────────────────────────────────────────────
// const AllNotifications = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   // ── Parse URL params (set by Dashboard on click) ──
//   const urlParams = useMemo(
//     () => new URLSearchParams(location.search),
//     [location.search],
//   );
//   const initFromDate = urlParams.get("fromDate") || getToday();
//   const initToDate = urlParams.get("toDate") || getToday();
//   const initAlertType = urlParams.get("alertType") || null;

//   // ── Filter state ──
//   const [fromDate, setFromDate] = useState(initFromDate);
//   const [toDate, setToDate] = useState(initToDate);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [selectedChallanNo, setSelectedChallanNo] = useState(null);
//   const [selectedStageKey, setSelectedStageKey] = useState(null);
//   const [selectedAlertType, setSelectedAlertType] = useState(
//     alertTypeOptions.find((o) => o.value === initAlertType) || null,
//   );

//   // ── District filter state (new) ──
//   const [selectedDistrict, setSelectedDistrict] = useState(null);
//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [districtLoading, setDistrictLoading] = useState(true);

//   // ── Stage options ──
//   const [stageOptions, setStageOptions] = useState([]);
//   const [stageLoading, setStageLoading] = useState(true);

//   // ── Data & pagination state ──
//   const [rows, setRows] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [page, setPage] = useState(1); // 1-indexed
//   const [totalItems, setTotalItems] = useState(0);
//   const [totalPages, setTotalPages] = useState(1);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
//   const PAGE_SIZE = 10;

//   // ── Current mode — always resolves to a trucksheet-based mode ──
//   const mode = getMode(selectedAlertType?.value);

//   // ── Always use TRUCKSHEET_COLS ──
//   const columns = TRUCKSHEET_COLS;

//   // ── Async search hooks ──
//   const vehicleSearch = useAsyncSearch(fetchVehicleOptions, 800);
//   const challanSearch = useAsyncSearch(fetchChallanOptions, 800);

//   // ── Fetch districts ──
//   const fetchDistrictData = useCallback(async () => {
//     setDistrictLoading(true);
//     try {
//       const response = await api.get("/district/list");
//       if (Array.isArray(response.data)) {
//         setDistrictOptions(
//           response.data.map((d) => ({
//             value: d.code, // districtId uses code (matches trucksheet districtId)
//             label: d.name,
//           })),
//         );
//       }
//     } catch (e) {
//       console.error("Error fetching district data:", e);
//       setDistrictOptions([]);
//     } finally {
//       setDistrictLoading(false);
//     }
//   }, []);

//   // ── Fetch stages ──
//   const fetchStages = useCallback(async () => {
//     setStageLoading(true);
//     try {
//       const res = await api.get("/stages");
//       if (res.data?.status === "success" && Array.isArray(res.data.data)) {
//         setStageOptions(
//           res.data.data.map((s) => ({
//             value: s.stage_key,
//             label: `${s.description} (${s.name})`,
//           })),
//         );
//       }
//     } catch (e) {
//       console.error("Error fetching stages:", e);
//     } finally {
//       setStageLoading(false);
//     }
//   }, []);

//   // ─────────────────────────────────────────────────────────────────────────────
//   // ── Unified fetch: ALL modes now use trucksheet/list ─────────────────────────
//   // ─────────────────────────────────────────────────────────────────────────────
//   const fetchTrucksheetList = useCallback(
//     async ({
//       alertTypeVal,
//       fromDate: f,
//       toDate: t,
//       vehicleNo,
//       challanNo,
//       stageKey,
//       districtId,
//       pageNum,
//     }) => {
//       setLoading(true);
//       setError(null);
//       try {
//         const params = new URLSearchParams();

//         // ── Mode-specific flags ──
//         if (alertTypeVal === "diverted") params.append("diverted", "true");
//         if (alertTypeVal === "abnormal_delay")
//           params.append("abnormal_delay", "true");

//         if (f) params.append("fromdate", dayStartT(f));
//         if (t) params.append("todate", dayEndT(t));
//         if (vehicleNo) params.append("vehicleNo", vehicleNo);
//         if (challanNo) params.append("challanNo", challanNo);
//         if (stageKey) params.append("stage_key", stageKey);
//         if (districtId) params.append("districtId", districtId);

//         params.append("page", pageNum);
//         params.append("size", PAGE_SIZE);
//         params.append("status", "completed");

//         const token = localStorage.getItem("accessToken") || "";
//         const res = await fetch(
//           `https://vltsfs.wb.gov.in/vflsapi/api/v1/trucksheet/list?${params.toString()}`,
//           { headers: { Authorization: token } },
//         );
//         const json = await res.json();

//         if (json?.status === "success") {
//           setRows(json.data || []);
//           const pg = json.pagination || {};
//           setTotalItems(pg.total_items || json.data?.length || 0);
//           setTotalPages(pg.total_pages || 1);
//           setPage(pageNum);
//         } else {
//           setError("Unexpected response format");
//         }
//       } catch (err) {
//         console.error("fetchTrucksheetList error:", err);
//         setError("Failed to fetch data. Please check your connection.");
//         toast.error("Failed to fetch data.");
//       } finally {
//         setLoading(false);
//       }
//     },
//     [PAGE_SIZE],
//   );

//   // ── Unified fetch dispatcher ──────────────────────────────────────────────
//   const fetchData = useCallback(
//     (overrides = {}) => {
//       const alertTypeVal =
//         overrides.alertTypeVal ?? selectedAlertType?.value ?? null;
//       fetchTrucksheetList({
//         fromDate: overrides.fromDate ?? fromDate,
//         toDate: overrides.toDate ?? toDate,
//         vehicleNo: overrides.vehicleNo ?? selectedVehicle,
//         challanNo: overrides.challanNo ?? selectedChallanNo,
//         stageKey: overrides.stageKey ?? selectedStageKey,
//         districtId: overrides.districtId ?? selectedDistrict,
//         alertTypeVal,
//         pageNum: overrides.pageNum ?? 1,
//       });
//     },
//     [
//       selectedAlertType,
//       fromDate,
//       toDate,
//       selectedVehicle,
//       selectedChallanNo,
//       selectedStageKey,
//       selectedDistrict,
//       fetchTrucksheetList,
//     ],
//   );

//   // ── Init: fetch on mount with URL params ──────────────────────────────────
//   useEffect(() => {
//     fetchDistrictData();
//     fetchStages();
//     fetchTrucksheetList({
//       fromDate: initFromDate,
//       toDate: initToDate,
//       vehicleNo: null,
//       challanNo: null,
//       stageKey: null,
//       districtId: null,
//       alertTypeVal: initAlertType,
//       pageNum: 1,
//     });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ── Local search & sort (on current page data) ────────────────────────────
//   const processedRows = useMemo(() => {
//     let data = [...rows];
//     const s = searchTerm.trim().toLowerCase();
//     if (s) {
//       data = data.filter((r) =>
//         columns.some((col) =>
//           String(r[col.key] ?? "")
//             .toLowerCase()
//             .includes(s),
//         ),
//       );
//     }
//     if (sortConfig.key) {
//       data.sort((a, b) => {
//         let aVal = a[sortConfig.key];
//         let bVal = b[sortConfig.key];
//         const isDate = ["start_time", "reach_time", "timestamp"].includes(
//           sortConfig.key,
//         );
//         if (isDate) {
//           aVal = aVal ? new Date(aVal) : 0;
//           bVal = bVal ? new Date(bVal) : 0;
//         } else if (typeof aVal !== "number") {
//           aVal = String(aVal ?? "").toLowerCase();
//           bVal = String(bVal ?? "").toLowerCase();
//         }
//         if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
//         if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
//         return 0;
//       });
//     }
//     return data;
//   }, [rows, searchTerm, sortConfig, columns]);

//   // ── Handlers ──────────────────────────────────────────────────────────────
//   const handleSubmit = () => {
//     if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
//       return toast.error("From date cannot be after To date.");
//     }
//     fetchData({ pageNum: 1 });
//   };

//   const handleReset = () => {
//     setFromDate(getToday());
//     setToDate(getToday());
//     setSelectedVehicle(null);
//     setSelectedChallanNo(null);
//     setSelectedStageKey(null);
//     setSelectedAlertType(null);
//     setSelectedDistrict(null);
//     setSearchTerm("");
//     fetchTrucksheetList({
//       fromDate: getToday(),
//       toDate: getToday(),
//       vehicleNo: null,
//       challanNo: null,
//       stageKey: null,
//       districtId: null,
//       alertTypeVal: null,
//       pageNum: 1,
//     });
//   };

//   const handleSort = (key) => {
//     setSortConfig((prev) => ({
//       key,
//       direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
//     }));
//   };

//   const getSortIcon = (key) => {
//     if (sortConfig.key !== key)
//       return <span style={{ color: "#adb5bd" }}>↕</span>;
//     return sortConfig.direction === "asc" ? "↑" : "↓";
//   };

//   // react-paginate returns 0-indexed
//   const handlePageClick = ({ selected }) => {
//     const nextPage = selected + 1;
//     fetchData({ pageNum: nextPage });
//   };

//   // ── View Route ──────────────────────────────────────────────────────────
//   const handleViewRoute = (tripId, sheet) => {
//     sessionStorage.setItem(`trip_${tripId}`, JSON.stringify(sheet));
//     window.open(`/tripreport?tripId=${encodeURIComponent(tripId)}`, "_blank");
//   };

//   // ── Export ────────────────────────────────────────────────────────────────
//   const handleExportExcel = () => {
//     const dataToExport = processedRows.map((r, i) => ({
//       "S.No": i + 1,
//       "Challan No": r.challanNo || "N/A",
//       "Vehicle No": r.vehicleNo || "N/A",
//       Source: r.sourceLocation || "N/A",
//       Destination: r.destinationLocation || "N/A",
//       Item: r.item || "N/A",
//       Qty: r.qty ?? "N/A",
//       "Route Dist (km)": r.route_distance ?? "N/A",
//       "Total Km": r.total_kms ?? "N/A",
//       "Duration (hrs)": r.total_duration_hours ?? "N/A",
//       "Start Time": formatDisplayDateTime(r.start_time),
//       "Reach Time": formatDisplayDateTime(r.reach_time),
//       Status: r.status || "N/A",
//     }));
//     const ws = XLSX.utils.json_to_sheet(dataToExport);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Notifications");
//     const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//     saveAs(new Blob([buf]), `Notifications_${getTodayDateString()}.xlsx`);
//   };

//   const handleExportPDF = () => {
//     try {
//       const doc = new jsPDF("l", "pt", "a4");
//       const pdfColumns = [
//         "S.No",
//         "Challan No",
//         "Vehicle No",
//         "Source",
//         "Destination",
//         "Item",
//         "Qty",
//         "Route Dist",
//         "Start Time",
//         "Reach Time",
//         "Status",
//       ];
//       const rows_pdf = processedRows.map((r, i) => [
//         i + 1,
//         r.challanNo || "N/A",
//         r.vehicleNo || "N/A",
//         (r.sourceLocation || "N/A").substring(0, 25),
//         (r.destinationLocation || "N/A").substring(0, 25),
//         r.item || "N/A",
//         r.qty ?? "N/A",
//         r.route_distance ?? "N/A",
//         formatDisplayDateTime(r.start_time),
//         formatDisplayDateTime(r.reach_time),
//         r.status || "N/A",
//       ]);

//       const modeLabel =
//         mode === "diverted"
//           ? "Route Diversions"
//           : mode === "abnormal_delay"
//             ? "Abnormal Delays"
//             : "Notifications";
//       doc.text(`${modeLabel} Report`, 40, 30);
//       autoTable(doc, {
//         head: [pdfColumns],
//         body: rows_pdf,
//         startY: 50,
//         styles: { fontSize: 7.5 },
//       });
//       doc.save(`${modeLabel}_${getTodayDateString()}.pdf`);
//     } catch (e) {
//       console.error("PDF Export Error:", e);
//       toast.error("Failed to export PDF.");
//     }
//   };

//   // ── Derived UI values ────────────────────────────────────────────────────
//   const startItem = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
//   const endItem = Math.min(page * PAGE_SIZE, totalItems);

//   const modeLabel =
//     mode === "diverted"
//       ? "Route Diversions"
//       : mode === "abnormal_delay"
//         ? "Abnormal Delays"
//         : "All Notifications";

//   const modeBadgeColor =
//     mode === "diverted"
//       ? "#0d6efd"
//       : mode === "abnormal_delay"
//         ? "#fd7e14"
//         : "#6c757d";

//   // ─── Render ───────────────────────────────────────────────────────────────
//   return (
//     <div className="dashboard-container">
//       <div className="p-3 mb-5">
//         <ToastContainer
//           position="top-right"
//           autoClose={3000}
//           hideProgressBar={false}
//         />

//         {/* ── Page Header ── */}
//         <div className="d-flex align-items-center gap-2 mb-3">
//           <h5 className="mb-0 fw-bold">Notifications</h5>
//           <span
//             className="badge rounded-pill px-3 py-1"
//             style={{ background: modeBadgeColor, fontSize: 12 }}
//           >
//             {modeLabel}
//           </span>
//           {totalItems > 0 && (
//             <span
//               className="badge bg-secondary rounded-pill px-2 py-1"
//               style={{ fontSize: 11 }}
//             >
//               {totalItems} records
//             </span>
//           )}
//         </div>

//         {/* ── Error Banner ── */}
//         {error && (
//           <div
//             className="alert alert-danger d-flex align-items-center gap-2 mb-3"
//             style={{ fontSize: 13 }}
//           >
//             <BiErrorCircle className="fs-5" />
//             <span>{error}</span>
//             <button
//               className="btn btn-sm btn-danger ms-auto"
//               onClick={() => fetchData({ pageNum: 1 })}
//             >
//               <BiRefresh className="me-1" /> Retry
//             </button>
//           </div>
//         )}

//         {/* ── Filter Bar ── */}
//         <div className="row mb-3 g-2 align-items-end p-3 border rounded bg-light">
//           {/* Alert Type */}
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold mb-1">Alert Type</label>
//             <Select
//               options={alertTypeOptions}
//               value={selectedAlertType}
//               onChange={(opt) => setSelectedAlertType(opt)}
//               isClearable
//               placeholder="All"
//               styles={customSelectStyles}
//               classNamePrefix="alert-type-select"
//             />
//           </div>

//           {/* Challan Type (Stage) */}
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold mb-1">
//               Challan Type
//             </label>
//             <Select
//               options={stageOptions}
//               value={
//                 stageOptions.find((o) => o.value === selectedStageKey) || null
//               }
//               onChange={(opt) => setSelectedStageKey(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={customSelectStyles}
//               classNamePrefix="stage-key-select"
//               isLoading={stageLoading}
//             />
//           </div>

//           {/* Challan No */}
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold mb-1">Challan No</label>
//             <Select
//               options={challanSearch.options}
//               value={
//                 selectedChallanNo
//                   ? { value: selectedChallanNo, label: selectedChallanNo }
//                   : null
//               }
//               onChange={(opt) => setSelectedChallanNo(opt?.value ?? null)}
//               onInputChange={challanSearch.onInputChange}
//               inputValue={challanSearch.inputValue}
//               isLoading={challanSearch.isLoading}
//               isClearable
//               isSearchable
//               filterOption={null}
//               placeholder="Type to search…"
//               noOptionsMessage={challanSearch.noOptionsMessage}
//               loadingMessage={() => "Searching…"}
//               styles={customSelectStyles}
//               classNamePrefix="challan-select"
//             />
//           </div>

//           {/* Vehicle No */}
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold mb-1">Vehicle No</label>
//             <Select
//               options={vehicleSearch.options}
//               value={
//                 selectedVehicle
//                   ? { value: selectedVehicle, label: selectedVehicle }
//                   : null
//               }
//               onChange={(opt) => setSelectedVehicle(opt?.value ?? null)}
//               onInputChange={vehicleSearch.onInputChange}
//               inputValue={vehicleSearch.inputValue}
//               isLoading={vehicleSearch.isLoading}
//               isClearable
//               isSearchable
//               filterOption={null}
//               placeholder="Type to search…"
//               noOptionsMessage={vehicleSearch.noOptionsMessage}
//               loadingMessage={() => "Searching…"}
//               styles={customSelectStyles}
//               classNamePrefix="vehicle-select"
//             />
//           </div>

//           {/* District (new) */}
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold mb-1">District</label>
//             <Select
//               options={districtOptions}
//               value={
//                 districtOptions.find((o) => o.value === selectedDistrict) ||
//                 null
//               }
//               onChange={(opt) => setSelectedDistrict(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={customSelectStyles}
//               classNamePrefix="district-select"
//               isLoading={districtLoading}
//             />
//           </div>

//           {/* Buttons */}
//           <div className="col-md-auto d-flex gap-1">
//             <button
//               className="btn btn-primary btn-sm"
//               onClick={handleSubmit}
//               disabled={loading}
//               style={{ whiteSpace: "nowrap" }}
//             >
//               {loading ? (
//                 <>
//                   <BiLoaderAlt className="spin me-1" />
//                   Searching…
//                 </>
//               ) : (
//                 "Submit"
//               )}
//             </button>
//             <button
//               className="btn btn-secondary btn-sm"
//               onClick={handleReset}
//               title="Reset filters"
//             >
//               <i className="bx bx-reset" />
//             </button>
//           </div>
//         </div>

//         {/* ── Table Card ── */}
//         <div className="card p-3">
//           {/* Toolbar */}
//           <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
//             <button
//               className="btn btn-success btn-sm"
//               onClick={handleExportExcel}
//               disabled={loading || totalItems === 0}
//             >
//               <i className="bx bxs-spreadsheet me-1" /> Excel
//             </button>
//             <button
//               className="btn btn-danger btn-sm"
//               onClick={handleExportPDF}
//               disabled={loading || totalItems === 0}
//             >
//               <i className="bx bxs-file-pdf me-1" /> PDF
//             </button>
//             <button
//               className="btn btn-outline-secondary btn-sm ms-1"
//               onClick={() => fetchData({ pageNum: page })}
//               title="Refresh"
//             >
//               <BiRefresh />
//             </button>
//             <div className="ms-auto" style={{ minWidth: 210 }}>
//               <input
//                 type="text"
//                 className="form-control form-control-sm"
//                 placeholder="Search current page…"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//               />
//             </div>
//           </div>

//           {/* Table */}
//           <div className="table-responsive">
//             <table
//               className="table table-bordered table-striped table-hover mb-0"
//               style={{ fontSize: 12 }}
//             >
//               <thead className="table-dark">
//                 <tr>
//                   <th style={{ width: 40 }}>#</th>
//                   {columns.map((col) => (
//                     <th
//                       key={col.key}
//                       style={{ cursor: "pointer", whiteSpace: "nowrap" }}
//                       onClick={() => handleSort(col.key)}
//                     >
//                       {col.label} {getSortIcon(col.key)}
//                     </th>
//                   ))}
//                   <th style={{ width: 60 }}>Track</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length + 2}
//                       className="text-center py-5"
//                     >
//                       <BiLoaderAlt
//                         className="spin text-primary"
//                         style={{ fontSize: 32 }}
//                       />
//                       <div className="mt-2 text-muted" style={{ fontSize: 13 }}>
//                         Loading…
//                       </div>
//                     </td>
//                   </tr>
//                 ) : processedRows.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan={columns.length + 2}
//                       className="text-center py-5 text-muted"
//                     >
//                       <FaBellSlash style={{ fontSize: 28, marginBottom: 8 }} />
//                       <div style={{ fontSize: 13 }}>No notifications found</div>
//                     </td>
//                   </tr>
//                 ) : (
//                   processedRows.map((item, i) => {
//                     const tripId = item.trip_id || item.id;
//                     const rowNum = (page - 1) * PAGE_SIZE + i + 1;

//                     return (
//                       <tr key={item.id || i}>
//                         <td>{rowNum}</td>

//                         {/* ── Always render TRUCKSHEET_COLS ── */}
//                         <td>{item.challanNo || "N/A"}</td>
//                         <td>{item.vehicleNo || "N/A"}</td>
//                         <td
//                           title={item.sourceLocation}
//                           style={{
//                             maxWidth: 140,
//                             overflow: "hidden",
//                             textOverflow: "ellipsis",
//                             whiteSpace: "nowrap",
//                           }}
//                         >
//                           {item.sourceLocation || "N/A"}
//                         </td>
//                         <td
//                           title={item.destinationLocation}
//                           style={{
//                             maxWidth: 140,
//                             overflow: "hidden",
//                             textOverflow: "ellipsis",
//                             whiteSpace: "nowrap",
//                           }}
//                         >
//                           {item.destinationLocation || "N/A"}
//                         </td>
//                         <td>{item.item || "N/A"}</td>
//                         <td>{item.qty ?? "N/A"}</td>
//                         <td>{item.route_distance ?? "N/A"}</td>
//                         <td>
//                           {item.total_kms === 99999.99 ? (
//                             <span className="text-muted">—</span>
//                           ) : (
//                             (item.total_kms ?? "N/A")
//                           )}
//                         </td>
//                         <td>
//                           {item.total_duration_hours?.toFixed(2) ?? "N/A"}
//                         </td>
//                         <td style={{ whiteSpace: "nowrap" }}>
//                           {formatDisplayDateTime(item.start_time)}
//                         </td>
//                         <td style={{ whiteSpace: "nowrap" }}>
//                           {formatDisplayDateTime(item.reach_time)}
//                         </td>
//                         <td>
//                           <span
//                             className={`badge ${
//                               item.status === "completed"
//                                 ? "bg-success"
//                                 : item.status === "running"
//                                   ? "bg-warning text-dark"
//                                   : "bg-secondary"
//                             }`}
//                           >
//                             {item.status || "N/A"}
//                           </span>
//                         </td>

//                         {/* ── Track button ── */}
//                         <td className="text-center">
//                           <button
//                             className="btn btn-sm btn-outline-primary"
//                             title={`View Route: ${tripId}`}
//                             onClick={() => handleViewRoute(tripId, item)}
//                           >
//                             <i className="bx bx-map-alt" />
//                           </button>
//                         </td>
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* ── Pagination footer ── */}
//           {!loading && totalItems > 0 && (
//             <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 pt-2 border-top gap-2">
//               <div className="text-muted" style={{ fontSize: 12 }}>
//                 Showing <strong>{startItem}</strong> –{" "}
//                 <strong>{endItem}</strong> of <strong>{totalItems}</strong>{" "}
//                 entries
//               </div>

//               {totalPages > 1 && (
//                 <ReactPaginate
//                   pageCount={totalPages}
//                   pageRangeDisplayed={3}
//                   marginPagesDisplayed={1}
//                   forcePage={page - 1}
//                   onPageChange={handlePageClick}
//                   containerClassName="pagination pagination-sm mb-0"
//                   pageClassName="page-item"
//                   pageLinkClassName="page-link"
//                   previousClassName="page-item"
//                   previousLinkClassName="page-link"
//                   nextClassName="page-item"
//                   nextLinkClassName="page-link"
//                   breakClassName="page-item"
//                   breakLinkClassName="page-link"
//                   activeClassName="active"
//                   disabledClassName="disabled"
//                   previousLabel="‹ Prev"
//                   nextLabel="Next ›"
//                   breakLabel="…"
//                 />
//               )}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ── Spinner animation ── */}
//       <style>{`
//         @keyframes spin { to { transform: rotate(360deg); } }
//         .spin { display: inline-block; animation: spin 0.8s linear infinite; }
//         .fs-12 { font-size: 12px; }
//         .fs-13 { font-size: 13px; }
//       `}</style>
//     </div>
//   );
// };

// export default AllNotifications;

// FILE: src/Pages/AllNotifications.jsx
// ─── npm install react-paginate ───────────────────────────────────────────────
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ReactPaginate from "react-paginate";
import api from "../Apicalling/api";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { BiErrorCircle, BiRefresh, BiLoaderAlt } from "react-icons/bi";
import { FaBellSlash } from "react-icons/fa";
import Select from "react-select";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const getTodayDateString = () => new Date().toISOString().split("T")[0];
const pad2 = (n) => String(n).padStart(2, "0");

const formatDisplayDateTime = (s) => {
  if (!s) return "-";
  const d = new Date(s);
  if (isNaN(d)) return "N/A";
  const yy = String(d.getFullYear() % 100).padStart(2, "0");
  const month = pad2(d.getMonth() + 1);
  const date = pad2(d.getDate());
  const hours = d.getHours();
  const mins = pad2(d.getMinutes());
  const ampm = hours >= 12 ? "PM" : "AM";
  return `${date}-${month}-${yy} ${hours % 12 || 12}:${mins}${ampm}`;
};

const dayStartT = (dateStr) => (dateStr ? `${dateStr}T00:00:00` : null);
const dayEndT = (dateStr) => (dateStr ? `${dateStr}T23:59:59` : null);
const getToday = () => new Date().toISOString().split("T")[0];

// ─── Mode resolver ─────────────────────────────────────────────────────────────
// alertType:        "diverted" | "abnormal_delay" | "forcefull_uninstall" | "idle_time" | "excessive_stoppage" | null
// notificationType: "paddy"   | "cmr"             | "pds" | "all" | null
const getMode = (alertType, notificationType) => {
  if (alertType === "diverted") return "diverted";
  if (alertType === "abnormal_delay") return "abnormal_delay";
  if (alertType === "forcefull_uninstall") return "forcefull_uninstall";
  if (alertType === "idle_time") return "idle_time";
  if (alertType === "excessive_stoppage") return "excessive_stoppage";
  if (notificationType === "paddy") return "paddy";
  if (notificationType === "cmr") return "cmr";
  if (notificationType === "pds") return "pds";
  if (notificationType === "all") return "all";
  return "all";
};

// ─── Mode → display label & badge colour ─────────────────────────────────────
const MODE_META = {
  diverted: { label: "Route Diversions", color: "#0d6efd" },
  abnormal_delay: { label: "Abnormal Delays", color: "#fd7e14" },
  forcefull_uninstall: { label: "Forceful Uninstalls", color: "#dc2626" },
  idle_time: { label: "Idle Time Alerts", color: "#f59e0b" },
  excessive_stoppage: { label: "Excessive Stoppage", color: "#8b5cf6" },
  paddy: { label: "Paddy Notifications", color: "#16a34a" },
  cmr: { label: "CMR Notifications", color: "#7c3aed" },
  pds: { label: "PDS Notifications", color: "#0891b2" },
  all: { label: "All Notifications", color: "#6c757d" },
};

// ─── Shared Select Styles ─────────────────────────────────────────────────────
const customSelectStyles = {
  control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
  valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
  indicatorsContainer: (p) => ({ ...p, height: 28 }),
  dropdownIndicator: (p) => ({ ...p, padding: 3 }),
  option: (p) => ({
    ...p,
    fontSize: 12,
    padding: "4px 8px",
    lineHeight: "16px",
  }),
  menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
  menuList: (p) => ({ ...p, maxHeight: 120, paddingTop: 0, paddingBottom: 0 }),
  noOptionsMessage: (p) => ({ ...p, fontSize: 12 }),
  loadingMessage: (p) => ({ ...p, fontSize: 12 }),
  singleValue: (p) => ({
    ...p,
    fontSize: 12,
    color: "#212529",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  }),
  placeholder: (p) => ({ ...p, fontSize: 12, color: "#6c757d" }),
  input: (p) => ({ ...p, margin: 0, fontSize: 12, color: "#212529" }),
};

// ─── Alert Type dropdown options (includes all 5 types) ──────────────────────
const alertTypeOptions = [
  { value: "diverted", label: "Route Diversions" },
  { value: "abnormal_delay", label: "Abnormal Delays" },
  { value: "forcefull_uninstall", label: "Forceful Uninstalls" },
  { value: "idle_time", label: "Idle Time Alerts" },
  { value: "excessive_stoppage", label: "Excessive Stoppage" },
];

// ─── Notification Type dropdown options ───────────────────────────────────────
const notificationTypeOptions = [
  { value: "paddy", label: "Paddy" },
  { value: "cmr", label: "CMR" },
  { value: "pds", label: "PDS" },
];

// ─── Table columns ────────────────────────────────────────────────────────────
const TRUCKSHEET_COLS = [
  { key: "challanNo", label: "Challan No" },
  { key: "vehicleNo", label: "Vehicle No" },
  { key: "sourceLocation", label: "Source" },
  { key: "destinationLocation", label: "Destination" },
  { key: "item", label: "Item" },
  { key: "qty", label: "Qty" },
  { key: "route_distance", label: "Route Dist (km)" },
  { key: "start_time", label: "Start Time" },
  { key: "reach_time", label: "Reach Time" },
  { key: "status", label: "Status" },
];

// ─── Async search hook ────────────────────────────────────────────────────────
const useAsyncSearch = (fetchFn, delay = 800) => {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  const onInputChange = useCallback(
    (value, { action }) => {
      if (["set-value", "menu-close", "input-blur"].includes(action)) {
        setInputValue("");
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsLoading(false);
        return;
      }
      if (action !== "input-change") return;
      setInputValue(value);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (!value?.trim()) {
        setOptions([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      timerRef.current = setTimeout(async () => {
        if (abortRef.current) abortRef.current.abort();
        abortRef.current = new AbortController();
        try {
          const results = await fetchFn(value.trim(), abortRef.current.signal);
          setOptions(results);
        } catch (err) {
          if (err.name !== "AbortError") {
            console.error(err);
            setOptions([]);
          }
        } finally {
          setIsLoading(false);
        }
      }, delay);
    },
    [fetchFn, delay],
  );

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    },
    [],
  );

  const noOptionsMessage = useCallback(
    ({ inputValue: iv }) =>
      iv?.trim() ? "No results found" : "Type to search…",
    [],
  );

  return { options, isLoading, onInputChange, inputValue, noOptionsMessage };
};

// ─── Fetch helpers ────────────────────────────────────────────────────────────
const fetchVehicleOptions = async (query, signal) => {
  const res = await api.get(
    `/minimal-dropdown?q=${encodeURIComponent(query)}`,
    { signal },
  );
  if (res.data?.status === "success" && Array.isArray(res.data.data))
    return res.data.data.map((item) => ({
      value: item.vehicleNo || item.value || item,
      label: item.vehicleNo || item.label || item,
    }));
  return [];
};

const fetchChallanOptions = async (query, signal) => {
  const res = await api.get(
    `/trucksheet_names/dropdown?q=${encodeURIComponent(query)}`,
    { signal },
  );
  if (res.data?.status === "success" && Array.isArray(res.data.data))
    return res.data.data.map((name) => ({ value: name, label: name }));
  return [];
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AllNotifications = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ── Parse URL params ──────────────────────────────────────────────────────
  const urlParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  );
  const initFromDate = urlParams.get("fromDate") || getToday();
  const initToDate = urlParams.get("toDate") || getToday();
  const initAlertType = urlParams.get("alertType") || null;
  const initNotifType = urlParams.get("notification_type") || null;

  // ── Filter state ──────────────────────────────────────────────────────────
  const [fromDate, setFromDate] = useState(initFromDate);
  const [toDate, setToDate] = useState(initToDate);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedChallanNo, setSelectedChallanNo] = useState(null);
  const [selectedStageKey, setSelectedStageKey] = useState(null);
  const [selectedAlertType, setSelectedAlertType] = useState(
    alertTypeOptions.find((o) => o.value === initAlertType) || null,
  );
  const [selectedNotifType, setSelectedNotifType] = useState(
    notificationTypeOptions.find((o) => o.value === initNotifType) || null,
  );

  // ── District ──────────────────────────────────────────────────────────────
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [districtLoading, setDistrictLoading] = useState(true);

  // ── Stages ────────────────────────────────────────────────────────────────
  const [stageOptions, setStageOptions] = useState([]);
  const [stageLoading, setStageLoading] = useState(true);

  // ── Data ──────────────────────────────────────────────────────────────────
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const PAGE_SIZE = 10;

  // ── Derived mode ──────────────────────────────────────────────────────────
  const mode = getMode(selectedAlertType?.value, selectedNotifType?.value);
  const columns = TRUCKSHEET_COLS;

  // ── Async search ──────────────────────────────────────────────────────────
  const vehicleSearch = useAsyncSearch(fetchVehicleOptions, 800);
  const challanSearch = useAsyncSearch(fetchChallanOptions, 800);

  // ── Fetch districts ───────────────────────────────────────────────────────
  const fetchDistrictData = useCallback(async () => {
    setDistrictLoading(true);
    try {
      const response = await api.get("/district/list");
      if (Array.isArray(response.data))
        setDistrictOptions(
          response.data.map((d) => ({ value: d.code, label: d.name })),
        );
    } catch (e) {
      console.error("Error fetching district data:", e);
      setDistrictOptions([]);
    } finally {
      setDistrictLoading(false);
    }
  }, []);

  // ── Fetch stages ──────────────────────────────────────────────────────────
  const fetchStages = useCallback(async () => {
    setStageLoading(true);
    try {
      const res = await api.get("/stages");
      if (res.data?.status === "success" && Array.isArray(res.data.data))
        setStageOptions(
          res.data.data.map((s) => ({
            value: s.stage_key,
            label: `${s.description} (${s.name})`,
          })),
        );
    } catch (e) {
      console.error("Error fetching stages:", e);
    } finally {
      setStageLoading(false);
    }
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // ── Core fetch: always uses trucksheet/list ───────────────────────────────
  //
  //  Mode mapping → query params:
  //    all                → notification_type=all
  //    diverted           → diverted=true
  //    abnormal_delay     → abnormal_delay=true
  //    forcefull_uninstall→ forcefull_uninstall=true
  //    idle_time          → idle_time=true
  //    excessive_stoppage → excessive_stoppage=true   (also idle_time=true per API spec)
  //    paddy/cmr/pds      → notification_type=paddy|cmr|pds
  // ─────────────────────────────────────────────────────────────────────────
  const fetchTrucksheetList = useCallback(
    async ({
      alertTypeVal,
      notifTypeVal,
      fromDate: f,
      toDate: t,
      vehicleNo,
      challanNo,
      stageKey,
      districtId,
      pageNum,
    }) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();

        // ── Mode-specific flags ────────────────────────────────────────────
        if (alertTypeVal === "diverted") {
          params.append("diverted", "true");
        } else if (alertTypeVal === "abnormal_delay") {
          params.append("abnormal_delay", "true");
        } else if (alertTypeVal === "forcefull_uninstall") {
          // Forceful Uninstall
          params.append("forcefull_uninstall", "true");
        } else if (alertTypeVal === "idle_time") {
          // Idle Time
          params.append("idle_time", "true");
        } else if (alertTypeVal === "excessive_stoppage") {
          // Excessive Stoppage — API requires both flags per spec
          params.append("idle_time", "true");
          params.append("excessive_stoppage", "true");
        } else if (notifTypeVal && notifTypeVal !== "all") {
          // Paddy / CMR / PDS
          params.append("notification_type", notifTypeVal);
        } else {
          // All notifications (default)
          params.append("notification_type", "all");
        }

        // ── Common filters ────────────────────────────────────────────────
        if (f) params.append("fromdate", dayStartT(f));
        if (t) params.append("todate", dayEndT(t));
        if (vehicleNo) params.append("vehicleNo", vehicleNo);
        if (challanNo) params.append("challanNo", challanNo);
        if (stageKey) params.append("stage_key", stageKey);
        if (districtId) params.append("districtId", districtId);

        params.append("page", pageNum);
        params.append("size", PAGE_SIZE);

        const token = localStorage.getItem("accessToken") || "";
        const res = await fetch(
          `https://vltsfs.wb.gov.in/vflsapi/api/v1/trucksheet/list?${params.toString()}`,
          { headers: { Authorization: token } },
        );
        const json = await res.json();

        if (json?.status === "success") {
          setRows(json.data || []);
          const pg = json.pagination || {};
          setTotalItems(pg.total_items || json.data?.length || 0);
          setTotalPages(pg.total_pages || 1);
          setPage(pageNum);
        } else {
          setError("Unexpected response format");
        }
      } catch (err) {
        console.error("fetchTrucksheetList error:", err);
        setError("Failed to fetch data. Please check your connection.");
        toast.error("Failed to fetch data.");
      } finally {
        setLoading(false);
      }
    },
    [PAGE_SIZE],
  );

  // ── Dispatcher ────────────────────────────────────────────────────────────
  const fetchData = useCallback(
    (overrides = {}) => {
      fetchTrucksheetList({
        alertTypeVal:
          overrides.alertTypeVal ?? selectedAlertType?.value ?? null,
        notifTypeVal:
          overrides.notifTypeVal ?? selectedNotifType?.value ?? null,
        fromDate: overrides.fromDate ?? fromDate,
        toDate: overrides.toDate ?? toDate,
        vehicleNo: overrides.vehicleNo ?? selectedVehicle,
        challanNo: overrides.challanNo ?? selectedChallanNo,
        stageKey: overrides.stageKey ?? selectedStageKey,
        districtId: overrides.districtId ?? selectedDistrict,
        pageNum: overrides.pageNum ?? 1,
      });
    },
    [
      selectedAlertType,
      selectedNotifType,
      fromDate,
      toDate,
      selectedVehicle,
      selectedChallanNo,
      selectedStageKey,
      selectedDistrict,
      fetchTrucksheetList,
    ],
  );

  // ── Mount ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchDistrictData();
    fetchStages();
    fetchTrucksheetList({
      alertTypeVal: initAlertType,
      notifTypeVal: initNotifType,
      fromDate: initFromDate,
      toDate: initToDate,
      vehicleNo: null,
      challanNo: null,
      stageKey: null,
      districtId: null,
      pageNum: 1,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Local filter & sort ───────────────────────────────────────────────────
  const processedRows = useMemo(() => {
    let data = [...rows];
    const s = searchTerm.trim().toLowerCase();
    if (s)
      data = data.filter((r) =>
        columns.some((col) =>
          String(r[col.key] ?? "")
            .toLowerCase()
            .includes(s),
        ),
      );
    if (sortConfig.key) {
      data.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        const isDate = ["start_time", "reach_time", "timestamp"].includes(
          sortConfig.key,
        );
        if (isDate) {
          aVal = aVal ? new Date(aVal) : 0;
          bVal = bVal ? new Date(bVal) : 0;
        } else if (typeof aVal !== "number") {
          aVal = String(aVal ?? "").toLowerCase();
          bVal = String(bVal ?? "").toLowerCase();
        }
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [rows, searchTerm, sortConfig, columns]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (fromDate && toDate && new Date(fromDate) > new Date(toDate))
      return toast.error("From date cannot be after To date.");
    fetchData({ pageNum: 1 });
  };

  const handleReset = () => {
    setFromDate(getToday());
    setToDate(getToday());
    setSelectedVehicle(null);
    setSelectedChallanNo(null);
    setSelectedStageKey(null);
    setSelectedAlertType(null);
    setSelectedNotifType(null);
    setSelectedDistrict(null);
    setSearchTerm("");
    fetchTrucksheetList({
      alertTypeVal: null,
      notifTypeVal: null,
      fromDate: getToday(),
      toDate: getToday(),
      vehicleNo: null,
      challanNo: null,
      stageKey: null,
      districtId: null,
      pageNum: 1,
    });
  };

  const handleSort = (key) =>
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  const getSortIcon = (key) => {
    if (sortConfig.key !== key)
      return <span style={{ color: "#adb5bd" }}>↕</span>;
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };
  const handlePageClick = ({ selected }) =>
    fetchData({ pageNum: selected + 1 });

  // ── View Route ────────────────────────────────────────────────────────────
  const handleViewRoute = (tripId, sheet) => {
    sessionStorage.setItem(`trip_${tripId}`, JSON.stringify(sheet));
    window.open(`/tripreport?tripId=${encodeURIComponent(tripId)}`, "_blank");
  };

  // ── Export ────────────────────────────────────────────────────────────────
  const handleExportExcel = () => {
    const dataToExport = processedRows.map((r, i) => ({
      "S.No": i + 1,
      "Challan No": r.challanNo || "N/A",
      "Vehicle No": r.vehicleNo || "N/A",
      Source: r.sourceLocation || "N/A",
      Destination: r.destinationLocation || "N/A",
      Item: r.item || "N/A",
      Qty: r.qty ?? "N/A",
      "Route Dist (km)": r.route_distance ?? "N/A",
      "Start Time": formatDisplayDateTime(r.start_time),
      "Reach Time": formatDisplayDateTime(r.reach_time),
      Status: r.status || "N/A",
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Notifications");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `Notifications_${getTodayDateString()}.xlsx`);
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF("l", "pt", "a4");
      const pdfCols = [
        "S.No",
        "Challan No",
        "Vehicle No",
        "Source",
        "Destination",
        "Item",
        "Qty",
        "Route Dist",
        "Start Time",
        "Reach Time",
        "Status",
      ];
      const rows_pdf = processedRows.map((r, i) => [
        i + 1,
        r.challanNo || "N/A",
        r.vehicleNo || "N/A",
        (r.sourceLocation || "N/A").substring(0, 25),
        (r.destinationLocation || "N/A").substring(0, 25),
        r.item || "N/A",
        r.qty ?? "N/A",
        r.route_distance ?? "N/A",
        formatDisplayDateTime(r.start_time),
        formatDisplayDateTime(r.reach_time),
        r.status || "N/A",
      ]);
      const { label } = MODE_META[mode] || MODE_META.all;
      doc.text(`${label} Report`, 40, 30);
      autoTable(doc, {
        head: [pdfCols],
        body: rows_pdf,
        startY: 50,
        styles: { fontSize: 7.5 },
      });
      doc.save(`${label}_${getTodayDateString()}.pdf`);
    } catch (e) {
      console.error("PDF Export Error:", e);
      toast.error("Failed to export PDF.");
    }
  };

  // ── Derived UI ────────────────────────────────────────────────────────────
  const startItem = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalItems);
  const { label: modeLabel, color: modeBadgeColor } =
    MODE_META[mode] || MODE_META.all;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-container">
      <div className="p-3 mb-5">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
        />

        {/* ── Header ── */}
        <div className="d-flex align-items-center gap-2 mb-3">
          <h5 className="mb-0 fw-bold">Notifications</h5>
          <span
            className="badge rounded-pill px-3 py-1"
            style={{ background: modeBadgeColor, fontSize: 12 }}
          >
            {modeLabel}
          </span>
          {totalItems > 0 && (
            <span
              className="badge bg-secondary rounded-pill px-2 py-1"
              style={{ fontSize: 11 }}
            >
              {totalItems} records
            </span>
          )}
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <div
            className="alert alert-danger d-flex align-items-center gap-2 mb-3"
            style={{ fontSize: 13 }}
          >
            <BiErrorCircle className="fs-5" />
            <span>{error}</span>
            <button
              className="btn btn-sm btn-danger ms-auto"
              onClick={() => fetchData({ pageNum: 1 })}
            >
              <BiRefresh className="me-1" /> Retry
            </button>
          </div>
        )}

        {/* ── Filter Bar ── */}
        <div className="row mb-3 g-2 align-items-end p-3 border rounded bg-light">
          {/* Alert Type (includes all 5 types now) */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">Alert Type</label>
            <Select
              options={alertTypeOptions}
              value={selectedAlertType}
              onChange={(opt) => {
                setSelectedAlertType(opt);
                if (opt) setSelectedNotifType(null);
              }}
              isClearable
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="alert-type-select"
            />
          </div>

          {/* Notification Type (Paddy / CMR / PDS) */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">
              Challan Type
            </label>
            <Select
              options={notificationTypeOptions}
              value={selectedNotifType}
              onChange={(opt) => {
                setSelectedNotifType(opt);
                if (opt) setSelectedAlertType(null);
              }}
              isClearable
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="notif-type-select"
            />
          </div>

          {/* Challan No */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">Challan No</label>
            <Select
              options={challanSearch.options}
              value={
                selectedChallanNo
                  ? { value: selectedChallanNo, label: selectedChallanNo }
                  : null
              }
              onChange={(opt) => setSelectedChallanNo(opt?.value ?? null)}
              onInputChange={challanSearch.onInputChange}
              inputValue={challanSearch.inputValue}
              isLoading={challanSearch.isLoading}
              isClearable
              isSearchable
              filterOption={null}
              placeholder="Type to search…"
              noOptionsMessage={challanSearch.noOptionsMessage}
              loadingMessage={() => "Searching…"}
              styles={customSelectStyles}
              classNamePrefix="challan-select"
            />
          </div>

          {/* Vehicle No */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">Vehicle No</label>
            <Select
              options={vehicleSearch.options}
              value={
                selectedVehicle
                  ? { value: selectedVehicle, label: selectedVehicle }
                  : null
              }
              onChange={(opt) => setSelectedVehicle(opt?.value ?? null)}
              onInputChange={vehicleSearch.onInputChange}
              inputValue={vehicleSearch.inputValue}
              isLoading={vehicleSearch.isLoading}
              isClearable
              isSearchable
              filterOption={null}
              placeholder="Type to search…"
              noOptionsMessage={vehicleSearch.noOptionsMessage}
              loadingMessage={() => "Searching…"}
              styles={customSelectStyles}
              classNamePrefix="vehicle-select"
            />
          </div>

          {/* District */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">District</label>
            <Select
              options={districtOptions}
              value={
                districtOptions.find((o) => o.value === selectedDistrict) ||
                null
              }
              onChange={(opt) => setSelectedDistrict(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="district-select"
              isLoading={districtLoading}
            />
          </div>

          {/* Date From */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate}
              max={toDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          {/* Date To */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold mb-1">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate}
              min={fromDate}
              max={getToday()}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          {/* Buttons */}
          <div className="col-md-auto d-flex gap-1">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSubmit}
              disabled={loading}
              style={{ whiteSpace: "nowrap" }}
            >
              {loading ? (
                <>
                  <BiLoaderAlt className="spin me-1" />
                  Searching…
                </>
              ) : (
                "Submit"
              )}
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleReset}
              title="Reset filters"
            >
              <i className="bx bx-reset" />
            </button>
          </div>
        </div>

        {/* ── Table Card ── */}
        <div className="card p-3">
          {/* Toolbar */}
          <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
            {/* <button
              className="btn btn-success btn-sm"
              onClick={handleExportExcel}
              disabled={loading || totalItems === 0}
            >
              <i className="bx bxs-spreadsheet me-1" /> Excel
            </button> */}
            {/* <button
              className="btn btn-danger btn-sm"
              onClick={handleExportPDF}
              disabled={loading || totalItems === 0}
            >
              <i className="bx bxs-file-pdf me-1" /> PDF
            </button> */}
            {/* <button
              className="btn btn-outline-secondary btn-sm ms-1"
              onClick={() => fetchData({ pageNum: page })}
              title="Refresh"
            >
              <BiRefresh />
            </button> */}
            <div className="ms-auto" style={{ minWidth: 210 }}>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search current page…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table
              className="table table-bordered table-striped table-hover mb-0"
              style={{ fontSize: 12 }}
            >
              <thead className="table-dark">
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      style={{ cursor: "pointer", whiteSpace: "nowrap" }}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label} {getSortIcon(col.key)}
                    </th>
                  ))}
                  <th style={{ width: 60 }}>Track</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={columns.length + 2}
                      className="text-center py-5"
                    >
                      <BiLoaderAlt
                        className="spin text-primary"
                        style={{ fontSize: 32 }}
                      />
                      <div className="mt-2 text-muted" style={{ fontSize: 13 }}>
                        Loading…
                      </div>
                    </td>
                  </tr>
                ) : processedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length + 2}
                      className="text-center py-5 text-muted"
                    >
                      <FaBellSlash style={{ fontSize: 28, marginBottom: 8 }} />
                      <div style={{ fontSize: 13 }}>No notifications found</div>
                    </td>
                  </tr>
                ) : (
                  processedRows.map((item, i) => {
                    const tripId = item.trip_id || item.id;
                    const rowNum = (page - 1) * PAGE_SIZE + i + 1;
                    return (
                      <tr key={item.id || i}>
                        <td>{rowNum}</td>
                        <td>{item.challanNo || "N/A"}</td>
                        <td>{item.vehicleNo || "N/A"}</td>
                        <td
                          title={item.sourceLocation}
                          style={{
                            maxWidth: 140,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.sourceLocation || "N/A"}
                        </td>
                        <td
                          title={item.destinationLocation}
                          style={{
                            maxWidth: 140,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.destinationLocation || "N/A"}
                        </td>
                        <td>{item.item || "N/A"}</td>
                        <td>{item.qty ?? "N/A"}</td>
                        <td>{item.route_distance ?? "N/A"}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {formatDisplayDateTime(item.start_time)}
                        </td>
                        <td
                          style={{ whiteSpace: "nowrap", textAlign: "center" }}
                        >
                          {formatDisplayDateTime(item.reach_time)}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              item.status === "completed"
                                ? "bg-success"
                                : item.status === "running"
                                  ? "bg-warning text-dark"
                                  : "bg-secondary"
                            }`}
                          >
                            {item.status || "N/A"}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title={`View Route: ${tripId}`}
                            onClick={() => handleViewRoute(tripId, item)}
                          >
                            <i className="bx bx-map-alt" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {!loading && totalItems > 0 && (
            <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 pt-2 border-top gap-2">
              <div className="text-muted" style={{ fontSize: 12 }}>
                Showing <strong>{startItem}</strong> –{" "}
                <strong>{endItem}</strong> of <strong>{totalItems}</strong>{" "}
                entries
              </div>
              {totalPages > 1 && (
                <ReactPaginate
                  pageCount={totalPages}
                  pageRangeDisplayed={3}
                  marginPagesDisplayed={1}
                  forcePage={page - 1}
                  onPageChange={handlePageClick}
                  containerClassName="pagination pagination-sm mb-0"
                  pageClassName="page-item"
                  pageLinkClassName="page-link"
                  previousClassName="page-item"
                  previousLinkClassName="page-link"
                  nextClassName="page-item"
                  nextLinkClassName="page-link"
                  breakClassName="page-item"
                  breakLinkClassName="page-link"
                  activeClassName="active"
                  disabledClassName="disabled"
                  previousLabel="‹ Prev"
                  nextLabel="Next ›"
                  breakLabel="…"
                />
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { display: inline-block; animation: spin 0.8s linear infinite; }
        .fs-12 { font-size: 12px; }
        .fs-13 { font-size: 13px; }
      `}</style>
    </div>
  );
};

export default AllNotifications;
