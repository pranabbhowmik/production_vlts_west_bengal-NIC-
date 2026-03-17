/////////////////////////////////////
////////////////////////////////////
//!!!!!!!!Server Code!!!!!!!!!!!!!!!
// import React, { useState, useEffect } from "react";
// import { Pie, Bar, Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// } from "chart.js";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import "../styles/Dashboard.css";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";

// ChartJS.register(
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler
// );

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);
//   // -------------------------
//   // State: Dates & Period
//   // -------------------------
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [activePeriod, setActivePeriod] = useState("today");

//   // -------------------------
//   // State: Filters
//   // -------------------------
//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [selectedDistrict, setSelectedDistrict] = useState(null);

//   // -------------------------
//   // State: Data & Loading
//   // -------------------------
//   const [loading, setLoading] = useState({
//     vehicleStats: false,
//     global: false, // For Trip Summary, Trends, Trucksheet Data
//     vehicleOverview: false, // Specific for Vehicle Status Overview section
//   });

//   // 1. Top Section: Real-time Vehicle Stats
//   const [vehicleStats, setVehicleStats] = useState({
//     total: 0,
//     online: 0,
//     offline: 0,
//     moving: 0,
//     parking: 0,
//     trucksheetcount: 0,
//   });

//   // 2. Global Data (Trip Summary, Trend, Trucksheet List)
//   const [truckSheetStats, setTruckSheetStats] = useState({
//     total_trips: 0,
//     running: 0,
//     completed: 0,
//     on_eta: 0,
//     delayed: 0,
//   });
//   const [tripTrendData, setTripTrendData] = useState({
//     labels: [],
//     datasets: [],
//   });
//   const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
//   const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);

//   // 3. Specific Section Data (Vehicle Overview - Affected by District Filter)
//   const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
//   const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

//   // -------------------------
//   // Helpers
//   // -------------------------
//   const formatDateForInput = (d) => {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const getToday = () => formatDateForInput(new Date());

//   const getYesterday = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return formatDateForInput(d);
//   };

//   const getWeekFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 6);
//     return formatDateForInput(d);
//   };

//   const getMonthFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 29);
//     return formatDateForInput(d);
//   };

//   // -------------------------
//   // Initial Load
//   // -------------------------
//   useEffect(() => {
//     const today = getToday();
//     setFromDate(today);
//     setToDate(today);

//     // 1. Fetch Static/Realtime Data
//     fetchDistrictList();
//     fetchVehicleStats();

//     // 2. Fetch Dashboard Data (Both Global and Specific)
//     fetchGlobalData(today, today);
//     fetchVehicleOverviewData(today, today, null);

//     // 3. Auto Refresh Realtime Stats
//     const interval = setInterval(() => {
//       fetchVehicleStats();
//     }, 30000);

//     return () => clearInterval(interval);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // -------------------------
//   // API Calls
//   // -------------------------

//   // 1. Fetch District Dropdown List
//   const fetchDistrictList = async () => {
//     try {
//       const response = await api.get("district/list");
//       if (response.data) {
//         const list = Array.isArray(response.data)
//           ? response.data
//           : response.data.data || [];
//         const options = list.map((d) => ({ value: d.id, label: d.name }));
//         setDistrictOptions(options);
//       }
//     } catch (err) {
//       console.error("Error fetching districts:", err);
//     }
//   };

//   // 2. Real-time Vehicle Stats
//   const fetchVehicleStats = async () => {
//     try {
//       const response = await api.get("vehicle/dashboard");
//       if (response.data && response.data.status === "success") {
//         const d = response.data.data;
//         setVehicleStats({
//           total: d.total_vehicles ?? 0,
//           online: d.online_vehicles ?? 0,
//           offline: d.offline_vehicles ?? 0,
//           moving: d.moving_vehicles ?? 0,
//           parking: d.parking_vehicles ?? 0,
//           trucksheetcount: d.trucksheet_count ?? 0,
//         });
//       }
//     } catch (err) {
//       console.error("fetchVehicleStats error:", err);
//     }
//   };

//   // 3. GLOBAL DATA (Ignores District Filter)
//   // Fetches: Trip Summary Cards, Weekly Trend, Trucksheet Sidebar/Chart
//   const fetchGlobalData = async (startStr, endStr) => {
//     setLoading((prev) => ({ ...prev, global: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     try {
//       const [summaryRes, tsDistrictRes] = await Promise.all([
//         api.get("vehicle/dashboard_trucksheets", { params }),
//         api.get("vehicle/trucksheet_district_overview/", { params }),
//       ]);

//       // Process Trip Summary & Trend
//       if (summaryRes.data?.status === "success") {
//         const d = summaryRes.data.data || {};
//         setTruckSheetStats({
//           total_trips: d.total_trips ?? 0,
//           running: d.running ?? 0,
//           completed: d.completed ?? 0,
//           on_eta: d.on_eta ?? 0,
//           delayed: d.delayed ?? 0,
//         });

//         const trend = d.weekly_trip_trend || {};
//         setTripTrendData({
//           labels: trend.labels || [
//             "Mon",
//             "Tue",
//             "Wed",
//             "Thu",
//             "Fri",
//             "Sat",
//             "Sun",
//           ],
//           datasets: [
//             {
//               label: "Trips Completed",
//               data: trend.series?.completed || [0, 0, 0, 0, 0, 0, 0],
//               borderColor: "#3b82f6",
//               backgroundColor: "rgba(59, 130, 246, 0.1)",
//               fill: true,
//               tension: 0.4,
//             },
//           ],
//         });
//       }

//       // Process Trucksheet Districts
//       if (tsDistrictRes.data?.status === "success") {
//         const d = tsDistrictRes.data.data || {};
//         setTruckSheetDistricts(d.districts || []);
//         setTruckSheetTotalDistricts(d.total_districts || 0);
//       }
//     } catch (err) {
//       console.error("Error fetching global data:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, global: false }));
//     }
//   };

//   // 4. SPECIFIC DATA (Uses District Filter)
//   // Fetches: District Vehicle Overview Chart & Vehicle Sidebar List
//   const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
//     setLoading((prev) => ({ ...prev, vehicleOverview: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     if (districtId) {
//       params.districtId = districtId;
//     }

//     try {
//       const response = await api.get("vehicle/district_vehicles_overview", {
//         params,
//       });
//       if (response.data?.status === "success") {
//         const d = response.data.data || {};
//         // Sidebar always gets full data (unfiltered)
//         setVehicleDistrictData(d.districts || []);
//         setVehicleTotalDistricts(d.total_districts || 0);

//         // CHART should show filtered or full data depending on district selection
//         if (districtId) {
//           // Filtered
//           setVehicleDistrictChartOnly(
//             (d.districts || []).filter(
//               (item) => item.district_id === districtId
//             )
//           );
//         } else {
//           // No filter → full list
//           setVehicleDistrictChartOnly(d.districts || []);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching vehicle overview:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, vehicleOverview: false }));
//     }
//   };

//   // -------------------------
//   // Handlers
//   // -------------------------

//   // Date/Period Change: Resets data for ALL sections
//   const handlePeriodChange = (period) => {
//     setActivePeriod(period);
//     let fd = "",
//       td = getToday();

//     if (period === "today") {
//       fd = getToday();
//       td = getToday();
//     } else if (period === "yesterday") {
//       fd = getYesterday();
//       td = getYesterday();
//     } else if (period === "week") {
//       fd = getWeekFrom();
//       td = getToday();
//     } else if (period === "month") {
//       fd = getMonthFrom();
//       td = getToday();
//     }

//     setFromDate(fd);
//     setToDate(td);
//   };

//   // Submit Button: Fetches ALL sections based on dates + current district selection
//   const handleSubmit = () => {
//     if (fromDate && toDate) {
//       fetchGlobalData(fromDate, toDate);
//       fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   // District Change: Updates ONLY the Vehicle Overview Section
//   const handleDistrictChange = (option) => {
//     setSelectedDistrict(option);
//     if (fromDate && toDate) {
//       fetchVehicleOverviewData(fromDate, toDate, option?.value);
//     }
//   };

//   // -------------------------
//   // Styles & Charts
//   // -------------------------
//   const customSelectStyles = {
//     control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
//     valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//     indicatorsContainer: (p) => ({ ...p, height: 28 }),
//     dropdownIndicator: (p) => ({ ...p, padding: 3 }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px",
//       lineHeight: "16px",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   const commonOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "bottom",
//         labels: { usePointStyle: true, padding: 20 },
//       },
//       tooltip: {
//         backgroundColor: "rgba(255,255,255,0.95)",
//         titleColor: "#111827",
//         bodyColor: "#6b7280",
//         borderColor: "#e5e7eb",
//         borderWidth: 1,
//         cornerRadius: 8,
//         displayColors: true,
//       },
//     },
//     scales: {
//       x: { grid: { display: false } },
//       y: { grid: { color: "#f3f4f6" } },
//     },
//   };

//   // Chart Data Constructions
//   const vehicleStatusData = {
//     labels: ["Total", "Online", "Offline"],
//     datasets: [
//       {
//         data: [
//           vehicleStats.total,
//           vehicleStats.online,
//           vehicleStats.offline,
//           // vehicleStats.trucksheetcount,
//         ],
//         backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
//         borderWidth: 0,
//       },
//     ],
//   };

//   const districtChartData = {
//     labels: truckSheetDistricts.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Total Trucksheets",
//         data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
//         backgroundColor: "#3b82f6",
//         borderRadius: 6,
//       },
//     ],
//   };

//   const vehicleDistrictChartData = {
//     labels: vehicleDistrictChartOnly.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Online",
//         data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
//         backgroundColor: "#16a34a",
//       },
//       {
//         label: "Offline",
//         data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
//         backgroundColor: "#dc2626",
//       },
//       {
//         label: "Total Vehicles",
//         data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
//         backgroundColor: "#2663dc",
//       },
//     ],
//   };

//   const vehicleCards = [
//     {
//       key: "total",
//       label: "Total Vehicles",
//       value: vehicleStats.total,
//       icon: "🚗",
//       type: "total",
//     },
//     {
//       key: "online",
//       label: "Online",
//       value: vehicleStats.online,
//       icon: "🟢",
//       type: "online",
//     },
//     {
//       key: "offline",
//       label: "Offline",
//       value: vehicleStats.offline,
//       icon: "🔴",
//       type: "offline",
//     },
//     {
//       key: "trucksheetcount",
//       label: "Truckchit's",
//       value: vehicleStats.trucksheetcount,
//       icon: "📋",
//       type: "trucksheetcount",
//     },
//   ];

//   const tripCards = [
//     {
//       key: "total",
//       label: "Total Trips",
//       value: truckSheetStats.total_trips,
//       icon: "📋",
//     },
//     {
//       key: "running",
//       label: "Running",
//       value: truckSheetStats.running,
//       icon: "🔄",
//     },
//     {
//       key: "completed",
//       label: "Completed",
//       value: truckSheetStats.completed,
//       icon: "✅",
//     },
//     {
//       key: "on_eta",
//       label: "On ETA",
//       value: truckSheetStats.on_eta,
//       icon: "⏱️",
//     },
//     {
//       key: "delayed",
//       label: "Delayed",
//       value: truckSheetStats.delayed,
//       icon: "⚠️",
//     },
//   ];

//   // -------------------------
//   // Render
//   // -------------------------
//   return (
//     <div className="dashboard-container pb-5">
//       <div className="dashboard-header">
//         <div className="header-content">
//           <div className="header-title">
//             <h1>Vehicle Dashboard</h1>
//             <p className="typing-text">Real-time monitoring and analytics</p>
//           </div>
//           <div className="header-actions">
//             <div className="date-display">
//               {new Date().toLocaleDateString("en-US", {
//                 weekday: "long",
//                 year: "numeric",
//                 month: "long",
//                 day: "numeric",
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="dashboard-content mb-10">
//         {/* Top Cards */}
//         <div className="quick-stats">
//           {vehicleCards.map((card) => (
//             <div
//               key={card.key}
//               className={`stat-card ${card.type}`}
//               onClick={() => {
//                 if (card.key === "total") navigate("/vehicles");
//                 else if (card.key === "online" || card.key === "offline")
//                   navigate("/monitoring");
//                 else if (card.key === "trucksheetcount") navigate("/trips");
//               }}
//               style={{ cursor: "pointer" }}
//             >
//               <div className="stat-content">
//                 <div className="stat-icon">{card.icon}</div>
//                 <div className="stat-info">
//                   <div className="stat-number">{card.value}</div>
//                   <div className="stat-label">{card.label}</div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="dashboard-grid">
//           <div className="charts-section">
//             {/* 1. Vehicle Pie Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Vehicle Status Distribution</div>
//               </div>
//               <div className="chart-wrapper">
//                 <Pie data={vehicleStatusData} options={commonOptions} />
//               </div>
//             </div>

//             {/* 2. Weekly Trend Line Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Weekly Trip Trend</div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   <Line data={tripTrendData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 3. District Trip Summary (Global) */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">District-wise Trip Summary</div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {fromDate} - {toDate}
//                 </div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar data={districtChartData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 4. District Vehicle Overview (Specific with Filter) */}

//             <div className="row d-flex justify-content-center">
//               <div className="col-sm-4">
//                 <label htmlFor="" className="fs-12">Select District </label>
//                 <div style={{ width: "240px" }}>
//                   <Select
//                     options={districtOptions}
//                     value={selectedDistrict}
//                     onChange={handleDistrictChange}
//                     placeholder="Filter by District"
//                     isClearable
//                     className="react-select-container"
//                     classNamePrefix="react-select"
//                     styles={customSelectStyles}
//                   />
//                 </div>
//               </div>
//             </div>
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">
//                   District Vehicle Status Overview
//                 </div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {fromDate} - {toDate}
//                 </div>
//               </div>
//               {/* Dropdown Filter (Affects only this section) */}

//               <div className="chart-wrapper">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar
//                     data={vehicleDistrictChartData}
//                     options={commonOptions}
//                   />
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Sidebar */}
//           <div className="sidebar">
//             <div className="filter-section">
//               <div className="filter-title">
//                 <span>📊</span> Search Filter
//               </div>
//               <div className="period-tabs">
//                 {["today", "yesterday", "week", "month"].map((p) => (
//                   <button
//                     key={p}
//                     className={`period-tab ${
//                       activePeriod === p ? "active" : ""
//                     }`}
//                     onClick={() => handlePeriodChange(p)}
//                   >
//                     {p.charAt(0).toUpperCase() + p.slice(1)}
//                   </button>
//                 ))}
//               </div>
//               <div className="date-inputs">
//                 <div className="date-group">
//                   <label>From Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={fromDate}
//                     onChange={(e) => {
//                       setFromDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//                 <div className="date-group">
//                   <label>To Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={toDate}
//                     onChange={(e) => {
//                       setToDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//               </div>
//               <button
//                 className="apply-btn"
//                 onClick={handleSubmit}
//                 disabled={loading.global || loading.vehicleOverview}
//               >
//                 {loading.global ? "Loading..." : "Submit"}
//               </button>
//             </div>

//             <div className="filter-section text-center">
//               <div className="filter-title">
//                 <span>🚛</span> Trip Summary
//               </div>
//               <div className="trip-cards-grid text-center">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   tripCards.map((card, i) => (
//                     <div key={i} className="trip-stat-card">
//                       <div className="trip-stat-content">
//                         <div className="trip-stat-info">
//                           <div className="trip-stat-number">{card.value}</div>
//                           <div className="trip-stat-label">{card.label}</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* Sidebar List: Trucksheet Overview (Global) */}
//             <div className="district-list-container">
//               <div className="filter-title">
//                 <span>🗺️</span> District Trucksheets{" "}
//                 <span className="district-count">
//                   ({truckSheetTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : truckSheetDistricts.length > 0 ? (
//                   truckSheetDistricts.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div className="district-vehicles">
//                           {d.total_trucksheets ?? 0} sheets
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div className="district-stat online">
//                           <div className="district-number text-warning">
//                             {d.running ?? 0}
//                           </div>
//                           <div className="district-label">Run</div>
//                         </div>
//                         <div className="district-stat offline">
//                           <div className="district-number text-success">
//                             {d.completed ?? 0}
//                           </div>
//                           <div className="district-label">Done</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No trucksheet data found
//                   </div>
//                 )}
//               </div>
//             </div>
//             {/* Sidebar List: Vehicle Overview (Specific with Filter) */}
//             <div
//               className="district-list-container"
//               style={{ marginBottom: "20px" }}
//             >
//               <div className="filter-title">
//                 <span>🚘</span> District Vehicles{" "}
//                 <span className="district-count">
//                   ({vehicleTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : vehicleDistrictData.length > 0 ? (
//                   vehicleDistrictData.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div
//                           className="district-vehicles"
//                           style={{ color: "#6b7280" }}
//                         >
//                           Total: {d.total_vehicles}
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div className="district-stat online">
//                           <div className="district-number text-success">
//                             {d.online ?? 0}
//                           </div>
//                           <div className="district-label">Online</div>
//                         </div>
//                         <div className="district-stat offline">
//                           <div className="district-number text-danger">
//                             {d.offline ?? 0}
//                           </div>
//                           <div className="district-label">Offline</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No vehicle data found
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// };

// export default Dashboard;
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// --------------04/12/2025----------------------

// import React, { useState, useEffect } from "react";
// import { Pie, Bar, Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// } from "chart.js";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import "../styles/Dashboard.css";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import { AlertTriangle, ClockAlert, Split, Unplug } from "lucide-react";

// ChartJS.register(
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// );

// function convertDateFormat(dateString) {
//   if (!dateString || typeof dateString !== "string") {
//     return null;
//   }

//   const parts = dateString.split("-");
//   if (parts.length !== 3) {
//     return null;
//   }

//   const [year, month, day] = parts;
//   if (year.length !== 4 || month.length !== 2 || day.length !== 2) {
//     return null;
//   }

//   // Optional: Validate if it's a valid date
//   const date = new Date(year, month - 1, day);
//   if (
//     date.getFullYear() !== parseInt(year, 10) ||
//     date.getMonth() + 1 !== parseInt(month, 10) ||
//     date.getDate() !== parseInt(day, 10)
//   ) {
//     return null;
//   }

//   return `${day}-${month}-${year}`;
// }

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);
//   // -------------------------
//   // State: Dates & Period
//   // -------------------------
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [activePeriod, setActivePeriod] = useState("today");

//   // -------------------------
//   // State: Filters
//   // -------------------------
//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [selectedDistrict, setSelectedDistrict] = useState(null);

//   // -------------------------
//   // State: Data & Loading
//   // -------------------------
//   const [loading, setLoading] = useState({
//     vehicleStats: false,
//     global: false, // For Trip Summary, Trends, Trucksheet Data
//     vehicleOverview: false, // Specific for Vehicle Status Overview section
//   });

//   // 1. Top Section: Real-time Vehicle Stats
//   const [vehicleStats, setVehicleStats] = useState({
//     total: 0,
//     online: 0,
//     offline: 0,
//     moving: 0,
//     parking: 0,
//     trucksheetcount: 0,
//   });

//   // 2. Global Data (Trip Summary, Trend, Trucksheet List)
//   const [truckSheetStats, setTruckSheetStats] = useState({
//     total_trips: 0,
//     running: 0,
//     completed: 0,
//     on_eta: 0,
//     delayed: 0,
//   });
//   const [tripTrendData, setTripTrendData] = useState({
//     labels: [],
//     datasets: [],
//   });
//   const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
//   const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);

//   // 3. Specific Section Data (Vehicle Overview - Affected by District Filter)
//   const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
//   const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

//   // -------------------------
//   // Helpers
//   // -------------------------
//   const formatDateForInput = (d) => {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const getToday = () => formatDateForInput(new Date());

//   const getYesterday = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return formatDateForInput(d);
//   };

//   const getWeekFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 6);
//     return formatDateForInput(d);
//   };

//   const getMonthFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 29);
//     return formatDateForInput(d);
//   };

//   // -------------------------
//   // Initial Load
//   // -------------------------
//   useEffect(() => {
//     const today = getToday();
//     setFromDate(today);
//     setToDate(today);

//     // 1. Fetch Static/Realtime Data
//     fetchDistrictList();
//     fetchVehicleStats();

//     // 2. Fetch Dashboard Data (Both Global and Specific)
//     fetchGlobalData(today, today);
//     fetchVehicleOverviewData(today, today, null);

//     // 3. Auto Refresh Realtime Stats
//     const interval = setInterval(() => {
//       fetchVehicleStats();
//     }, 30000);

//     return () => clearInterval(interval);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // -------------------------
//   // API Calls
//   // -------------------------

//   // 1. Fetch District Dropdown List
//   const fetchDistrictList = async () => {
//     try {
//       const response = await api.get("district/list");
//       if (response.data) {
//         const list = Array.isArray(response.data)
//           ? response.data
//           : response.data.data || [];
//         const options = list.map((d) => ({
//           value: d.id,
//           label: d.name,
//         }));
//         setDistrictOptions(options);
//       }
//     } catch (err) {
//       console.error("Error fetching districts:", err);
//     }
//   };
//   // 2. Real-time Vehicle Stats
//   const fetchVehicleStats = async () => {
//     try {
//       const response = await api.get("vehicle/dashboard");
//       if (response.data && response.data.status === "success") {
//         const d = response.data.data;
//         setVehicleStats({
//           total: d.total_vehicles ?? 0,
//           online: d.online_vehicles ?? 0,
//           offline: d.offline_vehicles ?? 0,
//           moving: d.moving_vehicles ?? 0,
//           parking: d.parking_vehicles ?? 0,
//           trucksheetcount: d.trucksheet_count ?? 0,
//         });
//       }
//     } catch (err) {
//       console.error("fetchVehicleStats error:", err);
//     }
//   };

//   // 3. GLOBAL DATA (Ignores District Filter)
//   // Fetches: Trip Summary Cards, Weekly Trend, Trucksheet Sidebar/Chart
//   const fetchGlobalData = async (startStr, endStr) => {
//     setLoading((prev) => ({ ...prev, global: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     try {
//       const [summaryRes, tsDistrictRes] = await Promise.all([
//         api.get("vehicle/dashboard_trucksheets", { params }),
//         api.get("vehicle/trucksheet_district_overview/", { params }),
//       ]);

//       // Process Trip Summary & Trend
//       if (summaryRes.data?.status === "success") {
//         const d = summaryRes.data.data || {};
//         setTruckSheetStats({
//           total_trips: d.total_trips ?? 0,
//           running: d.running ?? 0,
//           completed: d.completed ?? 0,
//           on_eta: d.on_eta ?? 0,
//           delayed: d.delayed ?? 0,
//         });

//         const trend = d.weekly_trip_trend || {};
//         setTripTrendData({
//           labels: trend.labels || [
//             "Mon",
//             "Tue",
//             "Wed",
//             "Thu",
//             "Fri",
//             "Sat",
//             "Sun",
//           ],
//           datasets: [
//             {
//               label: "Trips Completed",
//               data: trend.series?.completed || [0, 0, 0, 0, 0, 0, 0],
//               borderColor: "#3b82f6",
//               backgroundColor: "rgba(59, 130, 246, 0.1)",
//               fill: true,
//               tension: 0.4,
//             },
//           ],
//         });
//       }

//       // Process Trucksheet Districts
//       if (tsDistrictRes.data?.status === "success") {
//         const d = tsDistrictRes.data.data || {};
//         setTruckSheetDistricts(d.districts || []);
//         setTruckSheetTotalDistricts(d.total_districts || 0);
//       }
//     } catch (err) {
//       console.error("Error fetching global data:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, global: false }));
//     }
//   };

//   // 4. SPECIFIC DATA (Uses District Filter)
//   // Fetches: District Vehicle Overview Chart & Vehicle Sidebar List
//   const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
//     // Always show loading in both sidebar and chart
//     // setLoading((prev) => ({ ...prev, vehicleOverview: true }));

//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };

//     try {
//       const response = await api.get("vehicle/district_vehicles_overview", {
//         params,
//       });

//       if (response.data?.status === "success") {
//         const d = response.data.data || {};
//         const allDistricts = d.districts || [];

//         // 1. Sidebar → Always full list
//         setVehicleDistrictData(allDistricts);
//         setVehicleTotalDistricts(d.total_districts || 0);

//         // 2. Chart → Filtered or full
//         if (districtId) {
//           const filtered = allDistricts.filter(
//             (item) => item.district_id === districtId,
//           );
//           setVehicleDistrictChartOnly(
//             filtered.length > 0 ? filtered : allDistricts,
//           );
//         } else {
//           setVehicleDistrictChartOnly(allDistricts);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching vehicle overview:", err);
//       // Optional: show error state
//     } finally {
//       // This will ALWAYS run → loading spinner disappears reliably
//       setLoading((prev) => ({ ...prev, vehicleOverview: false }));
//     }
//   };

//   // -------------------------
//   // Handlers
//   // -------------------------

//   // Date/Period Change: Resets data for ALL sections
//   const handlePeriodChange = (period) => {
//     setActivePeriod(period);
//     let fd = "",
//       td = getToday();

//     if (period === "today") {
//       fd = getToday();
//       td = getToday();
//     } else if (period === "yesterday") {
//       fd = getYesterday();
//       td = getYesterday();
//     } else if (period === "week") {
//       fd = getWeekFrom();
//       td = getToday();
//     } else if (period === "month") {
//       fd = getMonthFrom();
//       td = getToday();
//     }

//     setFromDate(fd);
//     setToDate(td);
//   };

//   // Submit Button: Fetches ALL sections based on dates + current district selection
//   const handleSubmit = () => {
//     if (fromDate && toDate) {
//       fetchGlobalData(fromDate, toDate);
//       fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   // District Change: Updates ONLY the Vehicle Overview Section
//   const handleDistrictChange = (option) => {
//     setSelectedDistrict(option);
//     if (fromDate && toDate) {
//       fetchVehicleOverviewData(fromDate, toDate, option?.value);
//     }
//   };

//   // Navigation to Trips with filters
//   const navigateToTrips = (filterType) => {
//     let url = `/trips?fromDate=${fromDate}&toDate=${toDate}`;
//     switch (filterType) {
//       case "running":
//         url += "&status=running";
//         break;
//       case "completed":
//         url += "&status=completed";
//         break;
//       case "on_eta":
//         url += "&reached_time=eta";
//         break;
//       case "delayed":
//         url += "&status=completed&reached_time=delayed";
//         break;
//       // For total_trips, no additional filter
//       default:
//         break;
//     }
//     navigate(url);
//   };

//   // Navigation to Vehicles with filters
//   const navigateToVehicles = (code, onlineStatus) => {
//     let url = `/vehicles?fromDate=${fromDate}&toDate=${toDate}&districtId=${code}`;
//     if (onlineStatus) {
//       url += `&online_status=${onlineStatus}`;
//     }
//     navigate(url);
//   };

//   // Navigation to Vehicles with filters
//   const navigateToTripPage = (districtId, status) => {
//     let url = `/trips?fromDate=${fromDate}&toDate=${toDate}&districtId=${districtId}`;
//     if (status) {
//       url += `&status=${status}`;
//     }
//     navigate(url);
//   };

//   // -------------------------
//   // Styles & Charts
//   // -------------------------
//   const customSelectStyles = {
//     control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
//     valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//     indicatorsContainer: (p) => ({ ...p, height: 28 }),
//     dropdownIndicator: (p) => ({ ...p, padding: 3 }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px",
//       lineHeight: "16px",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   const commonOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "bottom",
//         labels: { usePointStyle: true, padding: 20 },
//       },
//       tooltip: {
//         backgroundColor: "rgba(255,255,255,0.95)",
//         titleColor: "#111827",
//         bodyColor: "#6b7280",
//         borderColor: "#e5e7eb",
//         borderWidth: 1,
//         cornerRadius: 8,
//         displayColors: true,
//       },
//     },
//     scales: {
//       x: { grid: { display: false } },
//       y: { grid: { color: "#f3f4f6" } },
//     },
//   };

//   // Chart Data Constructions
//   const vehicleStatusData = {
//     labels: ["Total", "Online", "Offline"],
//     datasets: [
//       {
//         data: [
//           vehicleStats.total,
//           vehicleStats.online,
//           vehicleStats.offline,
//           // vehicleStats.trucksheetcount,
//         ],
//         backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
//         borderWidth: 0,
//       },
//     ],
//   };

//   const districtChartData = {
//     labels: truckSheetDistricts.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Total Trucksheets",
//         data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
//         backgroundColor: "#3b82f6",
//         borderRadius: 6,
//       },
//     ],
//   };

//   const vehicleDistrictChartData = {
//     labels: vehicleDistrictChartOnly.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Online",
//         data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
//         backgroundColor: "#16a34a",
//       },
//       {
//         label: "Offline",
//         data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
//         backgroundColor: "#dc2626",
//       },
//       {
//         label: "Total Vehicles",
//         data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
//         backgroundColor: "#2663dc",
//       },
//     ],
//   };

//   const vehicleCards = [
//     {
//       key: "total",
//       label: "Total Vehicles",
//       value: vehicleStats.total,
//       icon: "🚗",
//       type: "total",
//     },
//     {
//       key: "online",
//       label: "Online",
//       value: vehicleStats.online,
//       icon: "🟢",
//       type: "online",
//     },
//     {
//       key: "offline",
//       label: "Offline",
//       value: vehicleStats.offline,
//       icon: "🔴",
//       type: "offline",
//     },
//     {
//       key: "trucksheetcount",
//       label: "Total Challans",
//       value: vehicleStats.trucksheetcount,
//       icon: (
//         <span className="fs-3 bg-primary bg-opacity-10 rounded px-2">🧾</span>
//       ),
//       type: "trucksheetcount",
//     },
//   ];
//   // Notificaltion Cards Data on Dashboard
//   const notificationCards = [
//     {
//       key: "total",
//       label: "Diversions",
//       value: 18,
//       icon: <Split className="text-primary" />,
//       type: "diversions",
//     },
//     {
//       key: "online",
//       label: "Abnormal delays",
//       value: 20,
//       icon: <ClockAlert className="text-warning" />,
//       type: "abnormal_delays",
//     },
//     {
//       key: "offline",
//       label: "Forcefull Unplugs",
//       value: 10,
//       icon: <Unplug className="text-danger" />,
//       type: "forcefull_unplugs",
//     },
//   ];

//   const tripCards = [
//     {
//       key: "total_trips",
//       label: "Total Trips",
//       value: truckSheetStats.total_trips,

//       filterType: null,
//     },
//     {
//       key: "running",
//       label: "Running",
//       value: truckSheetStats.running,

//       filterType: "running",
//     },
//     {
//       key: "completed",
//       label: "Completed",
//       value: truckSheetStats.completed,

//       filterType: "completed",
//     },
//     {
//       key: "on_eta",
//       label: "On ETA",
//       value: truckSheetStats.on_eta,

//       filterType: "on_eta",
//     },
//     {
//       key: "delayed",
//       label: "Delayed",
//       value: truckSheetStats.delayed,

//       filterType: "delayed",
//     },
//   ];

//   // -------------------------
//   // Render
//   // -------------------------
//   return (
//     <div className="dashboard-container pb-5">
//       <div className="dashboard-header">
//         <div className="header-content">
//           <div className="header-title">
//             <h1>Vehicle Dashboard</h1>
//             <p className="typing-text">Real-time monitoring and analytics</p>
//           </div>
//           <div className="header-actions">
//             <div className="date-display">
//               {new Date().toLocaleDateString("en-US", {
//                 weekday: "long",
//                 year: "numeric",
//                 month: "long",
//                 day: "numeric",
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="dashboard-content mb-10">
//         {/* Top Cards */}
//         <div className="quick-stats">
//           {vehicleCards.map((card) => (
//             <div
//               key={card.key}
//               className={`stat-card ${card.type}`}
//               onClick={() => {
//                 if (card.key === "total") navigate("/vehicles");
//                 else if (card.key === "online" || card.key === "offline")
//                   navigate(`/monitoring?status=${card.key}`);
//                 else if (card.key === "trucksheetcount")
//                   navigate("/trips?showAll=true");
//               }}
//               style={{ cursor: "pointer" }}
//             >
//               <div className="stat-content">
//                 <div className="stat-icon">{card.icon}</div>
//                 <div className="stat-info">
//                   <div className="stat-number">{card.value}</div>
//                   <div className="stat-label">{card.label}</div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//         <div className="quick-stats">
//           {notificationCards.map((card) => (
//             <div
//               key={card.key}
//               className={`stat-card ${card.type}`}
//               onClick={() => {
//                 if (card.key === "total") navigate("/all-notifications");
//                 else if (card.key === "online") navigate("/all-notifications");
//                 else if (card.key === "offline") navigate("/all-notifications");
//               }}
//               style={{ cursor: "pointer" }}
//             >
//               <div className="stat-content">
//                 <div className="stat-icon">{card.icon}</div>
//                 <div className="stat-info">
//                   <div className="stat-number">{card.value}</div>
//                   <div className="stat-label">{card.label}</div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="dashboard-grid">
//           <div className="charts-section">
//             {/* 1. Vehicle Pie Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Vehicle Status Distribution</div>
//               </div>
//               <div className="chart-wrapper">
//                 <Pie data={vehicleStatusData} options={commonOptions} />
//               </div>
//             </div>

//             {/* 2. Weekly Trend Line Chart */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">Weekly Trip Trend</div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   <Line data={tripTrendData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 3. District Trip Summary (Global) */}
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">District-wise Trip Summary</div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {convertDateFormat(fromDate)} - {convertDateFormat(toDate)}
//                 </div>
//               </div>
//               <div className="chart-wrapper">
//                 {loading.global ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar data={districtChartData} options={commonOptions} />
//                 )}
//               </div>
//             </div>

//             {/* 4. District Vehicle Overview (Specific with Filter) */}

//             <div className="row d-flex justify-content-center">
//               <div className="col-sm-4">
//                 <label htmlFor="" className="fs-12">
//                   Select District{" "}
//                 </label>
//                 <div className="district-select-wrapper">
//                   <Select
//                     options={districtOptions}
//                     value={selectedDistrict}
//                     onChange={handleDistrictChange}
//                     placeholder="Filter by District"
//                     isClearable
//                     className="react-select-container"
//                     classNamePrefix="react-select"
//                     styles={customSelectStyles}
//                   />
//                 </div>
//               </div>
//             </div>
//             <div className="chart-container">
//               <div className="chart-header">
//                 <div className="chart-title">
//                   District Vehicle Status Overview
//                 </div>
//                 <div className="section-subtitle badge bg-success text-white rounded-pill">
//                   {convertDateFormat(fromDate)} - {convertDateFormat(toDate)}
//                 </div>
//               </div>
//               {/* Dropdown Filter (Affects only this section) */}

//               <div className="chart-wrapper">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center p-5">Loading data...</div>
//                 ) : (
//                   <Bar
//                     data={vehicleDistrictChartData}
//                     options={commonOptions}
//                   />
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Sidebar */}
//           <div className="sidebar">
//             <div className="filter-section">
//               <div className="filter-title">
//                 <span>📊</span> Search Filter
//               </div>
//               <div className="period-tabs">
//                 {["today", "yesterday", "week", "month"].map((p) => (
//                   <button
//                     key={p}
//                     className={`period-tab ${
//                       activePeriod === p ? "active" : ""
//                     }`}
//                     onClick={() => handlePeriodChange(p)}
//                   >
//                     {p.charAt(0).toUpperCase() + p.slice(1)}
//                   </button>
//                 ))}
//               </div>
//               <div className="date-inputs">
//                 <div className="date-group">
//                   <label>From Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={fromDate}
//                     max={toDate}
//                     onChange={(e) => {
//                       setFromDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//                 <div className="date-group">
//                   <label>To Date</label>
//                   <input
//                     type="date"
//                     className="date-input"
//                     value={toDate}
//                     min={fromDate}
//                     max={getToday()}
//                     onChange={(e) => {
//                       setToDate(e.target.value);
//                       setActivePeriod("");
//                     }}
//                   />
//                 </div>
//               </div>
//               <button
//                 className="apply-btn"
//                 onClick={handleSubmit}
//                 disabled={loading.global || loading.vehicleOverview}
//               >
//                 {loading.global ? "Loading..." : "Submit"}
//               </button>
//             </div>

//             <div className="filter-section text-center">
//               <div className="filter-title">
//                 <span>🚛</span> Trip Summary
//               </div>
//               <div className="trip-cards-grid text-center">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : (
//                   tripCards.map((card, i) => (
//                     <div
//                       key={i}
//                       className="trip-stat-card"
//                       onClick={() => navigateToTrips(card.filterType)}
//                       style={{ cursor: "pointer" }}
//                     >
//                       <div className="trip-stat-content">
//                         <div className="trip-stat-info">
//                           <div className="trip-stat-number">{card.value}</div>
//                           <div className="trip-stat-label">{card.label}</div>
//                         </div>
//                         <div className="trip-icon">{card.icon}</div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>

//             {/* Sidebar List: Trucksheet Overview (Global) */}
//             <div className="district-list-container">
//               <div className="filter-title">
//                 <span>🗺️</span> District Trucksheets{" "}
//                 <span className="district-count">
//                   ({truckSheetTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.global ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : truckSheetDistricts.length > 0 ? (
//                   truckSheetDistricts.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div className="district-vehicles">
//                           {d.total_trucksheets ?? 0} sheets
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div
//                           className="district-stat online"
//                           style={{
//                             cursor: "pointer",
//                           }}
//                           onClick={() =>
//                             navigateToTripPage(d.district_code, "running")
//                           }
//                         >
//                           <div className="district-number text-warning">
//                             {d.running ?? 0}
//                           </div>
//                           <div className="district-label">Running</div>
//                         </div>
//                         <div
//                           className="district-stat offline"
//                           style={{
//                             cursor: "pointer",
//                           }}
//                           onClick={() =>
//                             navigateToTripPage(d.district_code, "completed")
//                           }
//                         >
//                           <div className="district-number text-success">
//                             {d.completed ?? 0}
//                           </div>
//                           <div className="district-label">Completed</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No trucksheet data found
//                   </div>
//                 )}
//               </div>
//             </div>
//             {/* Sidebar List: Vehicle Overview (Specific with Filter) */}
//             <div
//               className="district-list-container"
//               style={{ marginBottom: "20px" }}
//             >
//               <div className="filter-title">
//                 <span>🚘</span> District Vehicles{" "}
//                 <span className="district-count">
//                   ({vehicleTotalDistricts})
//                 </span>
//               </div>
//               <div className="district-list-scroll">
//                 {loading.vehicleOverview ? (
//                   <div className="text-center">
//                     <div
//                       className="spinner-border text-primary"
//                       role="status"
//                     />
//                   </div>
//                 ) : vehicleDistrictData.length > 0 ? (
//                   vehicleDistrictData.map((d, idx) => (
//                     <div key={idx} className="district-item">
//                       <div className="district-info">
//                         <div className="district-name">{d.district_name}</div>
//                         <div
//                           className="district-vehicles"
//                           style={{ color: "#6b7280" }}
//                         >
//                           Total: {d.total_vehicles}
//                         </div>
//                       </div>
//                       <div className="district-stats">
//                         <div
//                           className="district-stat online"
//                           style={{
//                             cursor: "pointer",
//                           }}
//                           onClick={() =>
//                             navigateToVehicles(d.district_code, "online")
//                           }
//                         >
//                           <div className="district-number text-success">
//                             {d.online ?? 0}
//                           </div>
//                           <div className="district-label">Online</div>
//                         </div>
//                         <div
//                           className="district-stat offline"
//                           style={{
//                             cursor: "pointer",
//                           }}
//                           onClick={() =>
//                             navigateToVehicles(d.district_code, "offline")
//                           }
//                         >
//                           <div className="district-number text-danger">
//                             {d.offline ?? 0}
//                           </div>
//                           <div className="district-label">Offline</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="no-data-message small">
//                     No vehicle data found
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// };

// export default Dashboard;
////////////////////////27-Feb-26////////////////////////
// import React, { useState, useEffect } from "react";
// import { Pie, Bar, Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// } from "chart.js";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import "../styles/Dashboard.css";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import { AlertTriangle, ClockAlert, Split, Unplug } from "lucide-react";

// ChartJS.register(
//   ArcElement,
//   BarElement,
//   LineElement,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   Tooltip,
//   Legend,
//   Filler,
// );

// function convertDateFormat(dateString) {
//   if (!dateString || typeof dateString !== "string") return null;
//   const parts = dateString.split("-");
//   if (parts.length !== 3) return null;
//   const [year, month, day] = parts;
//   if (year.length !== 4 || month.length !== 2 || day.length !== 2) return null;
//   const date = new Date(year, month - 1, day);
//   if (
//     date.getFullYear() !== parseInt(year, 10) ||
//     date.getMonth() + 1 !== parseInt(month, 10) ||
//     date.getDate() !== parseInt(day, 10)
//   )
//     return null;
//   return `${day}-${month}-${year}`;
// }

// const DashboardNew = () => {
//   const navigate = useNavigate();
//   const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);

//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");
//   const [activePeriod, setActivePeriod] = useState("today");

//   // Separate filter states for Trips and Alerts
//   const [tripFromDate, setTripFromDate] = useState("");
//   const [tripToDate, setTripToDate] = useState("");
//   const [tripActivePeriod, setTripActivePeriod] = useState("today");

//   const [alertFromDate, setAlertFromDate] = useState("");
//   const [alertToDate, setAlertToDate] = useState("");
//   const [alertActivePeriod, setAlertActivePeriod] = useState("today");

//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [selectedDistrict, setSelectedDistrict] = useState(null);

//   const [loading, setLoading] = useState({
//     vehicleStats: false,
//     global: false,
//     vehicleOverview: false,
//   });

//   const [vehicleStats, setVehicleStats] = useState({
//     total: 0,
//     online: 0,
//     offline: 0,
//     moving: 0,
//     parking: 0,
//     trucksheetcount: 0,
//   });

//   const [truckSheetStats, setTruckSheetStats] = useState({
//     total_trips: 0,
//     running: 0,
//     completed: 0,
//     on_eta: 0,
//     delayed: 0,
//   });
//   const [tripTrendData, setTripTrendData] = useState({
//     labels: [],
//     datasets: [],
//   });
//   const [truckSheetDistricts, setTruckSheetDistricts] = useState([]);
//   const [truckSheetTotalDistricts, setTruckSheetTotalDistricts] = useState(0);
//   const [vehicleDistrictData, setVehicleDistrictData] = useState([]);
//   const [vehicleTotalDistricts, setVehicleTotalDistricts] = useState(0);

//   const formatDateForInput = (d) => {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${yyyy}-${mm}-${dd}`;
//   };

//   const getToday = () => formatDateForInput(new Date());
//   const getYesterday = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 1);
//     return formatDateForInput(d);
//   };
//   const getWeekFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 6);
//     return formatDateForInput(d);
//   };
//   const getMonthFrom = () => {
//     const d = new Date();
//     d.setDate(d.getDate() - 29);
//     return formatDateForInput(d);
//   };

//   useEffect(() => {
//     const today = getToday();
//     setFromDate(today);
//     setToDate(today);
//     setTripFromDate(today);
//     setTripToDate(today);
//     setAlertFromDate(today);
//     setAlertToDate(today);
//     fetchDistrictList();
//     fetchVehicleStats();
//     fetchGlobalData(today, today);
//     fetchVehicleOverviewData(today, today, null);
//     const interval = setInterval(() => {
//       fetchVehicleStats();
//     }, 30000);
//     return () => clearInterval(interval);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const fetchDistrictList = async () => {
//     try {
//       const response = await api.get("district/list");
//       if (response.data) {
//         const list = Array.isArray(response.data)
//           ? response.data
//           : response.data.data || [];
//         setDistrictOptions(list.map((d) => ({ value: d.id, label: d.name })));
//       }
//     } catch (err) {
//       console.error("Error fetching districts:", err);
//     }
//   };

//   const fetchVehicleStats = async () => {
//     try {
//       const response = await api.get("vehicle/dashboard");
//       if (response.data && response.data.status === "success") {
//         const d = response.data.data;
//         setVehicleStats({
//           total: d.total_vehicles ?? 0,
//           online: d.online_vehicles ?? 0,
//           offline: d.offline_vehicles ?? 0,
//           moving: d.moving_vehicles ?? 0,
//           parking: d.parking_vehicles ?? 0,
//           trucksheetcount: d.trucksheet_count ?? 0,
//         });
//       }
//     } catch (err) {
//       console.error("fetchVehicleStats error:", err);
//     }
//   };

//   const fetchGlobalData = async (startStr, endStr) => {
//     setLoading((prev) => ({ ...prev, global: true }));
//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };
//     try {
//       const [summaryRes, tsDistrictRes] = await Promise.all([
//         api.get("vehicle/dashboard_trucksheets", { params }),
//         api.get("vehicle/trucksheet_district_overview/", { params }),
//       ]);
//       if (summaryRes.data?.status === "success") {
//         const d = summaryRes.data.data || {};
//         setTruckSheetStats({
//           total_trips: d.total_trips ?? 0,
//           running: d.running ?? 0,
//           completed: d.completed ?? 0,
//           on_eta: d.on_eta ?? 0,
//           delayed: d.delayed ?? 0,
//         });
//         const trend = d.weekly_trip_trend || {};
//         setTripTrendData({
//           labels: trend.labels || [
//             "Mon",
//             "Tue",
//             "Wed",
//             "Thu",
//             "Fri",
//             "Sat",
//             "Sun",
//           ],
//           datasets: [
//             {
//               label: "Trips Completed",
//               data: trend.series?.completed || [0, 0, 0, 0, 0, 0, 0],
//               borderColor: "#3b82f6",
//               backgroundColor: "rgba(59, 130, 246, 0.1)",
//               fill: true,
//               tension: 0.4,
//             },
//           ],
//         });
//       }
//       if (tsDistrictRes.data?.status === "success") {
//         const d = tsDistrictRes.data.data || {};
//         setTruckSheetDistricts(d.districts || []);
//         setTruckSheetTotalDistricts(d.total_districts || 0);
//       }
//     } catch (err) {
//       console.error("Error fetching global data:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, global: false }));
//     }
//   };

//   const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
//     const params = {
//       from_date: `${startStr}T00:00:00`,
//       to_date: `${endStr}T23:59:59`,
//     };
//     try {
//       const response = await api.get("vehicle/district_vehicles_overview", {
//         params,
//       });
//       if (response.data?.status === "success") {
//         const d = response.data.data || {};
//         const allDistricts = d.districts || [];
//         setVehicleDistrictData(allDistricts);
//         setVehicleTotalDistricts(d.total_districts || 0);
//         if (districtId) {
//           const filtered = allDistricts.filter(
//             (item) => item.district_id === districtId,
//           );
//           setVehicleDistrictChartOnly(
//             filtered.length > 0 ? filtered : allDistricts,
//           );
//         } else {
//           setVehicleDistrictChartOnly(allDistricts);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching vehicle overview:", err);
//     } finally {
//       setLoading((prev) => ({ ...prev, vehicleOverview: false }));
//     }
//   };

//   // Period change helpers
//   const getPeriodDates = (period) => {
//     let fd = "",
//       td = getToday();
//     if (period === "today") {
//       fd = getToday();
//       td = getToday();
//     } else if (period === "yesterday") {
//       fd = getYesterday();
//       td = getYesterday();
//     } else if (period === "week") {
//       fd = getWeekFrom();
//       td = getToday();
//     } else if (period === "month") {
//       fd = getMonthFrom();
//       td = getToday();
//     }
//     return { fd, td };
//   };

//   const handlePeriodChange = (period) => {
//     setActivePeriod(period);
//     const { fd, td } = getPeriodDates(period);
//     setFromDate(fd);
//     setToDate(td);
//   };

//   const handleTripPeriodChange = (period) => {
//     setTripActivePeriod(period);
//     const { fd, td } = getPeriodDates(period);
//     setTripFromDate(fd);
//     setTripToDate(td);
//   };

//   const handleAlertPeriodChange = (period) => {
//     setAlertActivePeriod(period);
//     const { fd, td } = getPeriodDates(period);
//     setAlertFromDate(fd);
//     setAlertToDate(td);
//   };

//   const handleSubmit = () => {
//     if (fromDate && toDate) {
//       fetchGlobalData(fromDate, toDate);
//       fetchVehicleOverviewData(fromDate, toDate, selectedDistrict?.value);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   const handleTripSubmit = () => {
//     if (tripFromDate && tripToDate) {
//       fetchGlobalData(tripFromDate, tripToDate);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   const handleAlertSubmit = () => {
//     if (alertFromDate && alertToDate) {
//       // Alert-specific API call would go here
//       console.log("Alert filter applied:", alertFromDate, alertToDate);
//     } else {
//       alert("Please select dates");
//     }
//   };

//   const handleDistrictChange = (option) => {
//     setSelectedDistrict(option);
//     if (fromDate && toDate) {
//       fetchVehicleOverviewData(fromDate, toDate, option?.value);
//     }
//   };

//   const navigateToTrips = (filterType) => {
//     let url = `/trips?fromDate=${tripFromDate}&toDate=${tripToDate}`;
//     switch (filterType) {
//       case "running":
//         url += "&status=running";
//         break;
//       case "completed":
//         url += "&status=completed";
//         break;
//       case "on_eta":
//         url += "&reached_time=eta";
//         break;
//       case "delayed":
//         url += "&status=completed&reached_time=delayed";
//         break;
//       default:
//         break;
//     }
//     navigate(url);
//   };

//   const navigateToVehicles = (code, onlineStatus) => {
//     let url = `/vehicles?fromDate=${fromDate}&toDate=${toDate}&districtId=${code}`;
//     if (onlineStatus) {
//       url += `&online_status=${onlineStatus}`;
//     }
//     navigate(url);
//   };

//   const navigateToTripPage = (districtId, status) => {
//     let url = `/trips?fromDate=${tripFromDate}&toDate=${tripToDate}&districtId=${districtId}`;
//     if (status) {
//       url += `&status=${status}`;
//     }
//     navigate(url);
//   };

//   const customSelectStyles = {
//     control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
//     valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//     indicatorsContainer: (p) => ({ ...p, height: 28 }),
//     dropdownIndicator: (p) => ({ ...p, padding: 3 }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px",
//       lineHeight: "16px",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   const commonOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: "bottom",
//         labels: { usePointStyle: true, padding: 20 },
//       },
//       tooltip: {
//         backgroundColor: "rgba(255,255,255,0.95)",
//         titleColor: "#111827",
//         bodyColor: "#6b7280",
//         borderColor: "#e5e7eb",
//         borderWidth: 1,
//         cornerRadius: 8,
//         displayColors: true,
//       },
//     },
//     scales: {
//       x: { grid: { display: false } },
//       y: { grid: { color: "#f3f4f6" } },
//     },
//   };

//   const vehicleStatusData = {
//     labels: ["Total", "Online", "Offline"],
//     datasets: [
//       {
//         data: [vehicleStats.total, vehicleStats.online, vehicleStats.offline],
//         backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
//         borderWidth: 0,
//       },
//     ],
//   };

//   const districtChartData = {
//     labels: truckSheetDistricts.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Total Trucksheets",
//         data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
//         backgroundColor: "#3b82f6",
//         borderRadius: 6,
//       },
//     ],
//   };

//   const vehicleDistrictChartData = {
//     labels: vehicleDistrictChartOnly.map((d) => d.district_name),
//     datasets: [
//       {
//         label: "Online",
//         data: vehicleDistrictChartOnly.map((d) => d.online ?? 0),
//         backgroundColor: "#16a34a",
//       },
//       {
//         label: "Offline",
//         data: vehicleDistrictChartOnly.map((d) => d.offline ?? 0),
//         backgroundColor: "#dc2626",
//       },
//       {
//         label: "Total Vehicles",
//         data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
//         backgroundColor: "#2663dc",
//       },
//     ],
//   };

//   const vehicleCards = [
//     {
//       key: "total",
//       label: "Total Vehicles",
//       value: vehicleStats.total,
//       icon: "🚗",
//       type: "total",
//     },
//     {
//       key: "online",
//       label: "Online",
//       value: vehicleStats.online,
//       icon: "🟢",
//       type: "online",
//     },
//     {
//       key: "offline",
//       label: "Offline",
//       value: vehicleStats.offline,
//       icon: "🔴",
//       type: "offline",
//     },
//     {
//       key: "trucksheetcount",
//       label: "Total Challans",
//       value: vehicleStats.trucksheetcount,
//       icon: (
//         <span className="fs-3 bg-primary bg-opacity-10 rounded px-2">🧾</span>
//       ),
//       type: "trucksheetcount",
//     },
//   ];

//   const notificationCards = [
//     {
//       key: "diversions",
//       label: "Diversions",
//       value: 18,
//       icon: <Split className="text-primary" />,
//       type: "diversions",
//     },
//     {
//       key: "abnormal_delays",
//       label: "Abnormal delays",
//       value: 20,
//       icon: <ClockAlert className="text-warning" />,
//       type: "abnormal_delays",
//     },
//     {
//       key: "forcefull_unplugs",
//       label: "Forcefull Unplugs",
//       value: 10,
//       icon: <Unplug className="text-danger" />,
//       type: "forcefull_unplugs",
//     },
//     {
//       key: "idle_time_alerts",
//       label: "Idle Time Alerts",
//       value: 5,
//       icon: <AlertTriangle className="text-warning" />,
//       type: "idle_time_alerts",
//     },
//     {
//       key: "abnormal_stoppage",
//       label: "Abnormal Stoppage",
//       value: 7,
//       icon: <AlertTriangle className="text-danger" />,
//       type: "abnormal_stoppage",
//     },
//   ];

//   const tripCards = [
//     {
//       key: "total_trips",
//       label: "Total Trips",
//       value: truckSheetStats.total_trips,
//       filterType: null,
//     },
//     {
//       key: "running",
//       label: "Running",
//       value: truckSheetStats.running,
//       filterType: "running",
//     },
//     {
//       key: "completed",
//       label: "Completed",
//       value: truckSheetStats.completed,
//       filterType: "completed",
//     },
//     {
//       key: "on_eta",
//       label: "On ETA",
//       value: truckSheetStats.on_eta,
//       filterType: "on_eta",
//     },
//     {
//       key: "delayed",
//       label: "Delayed",
//       value: truckSheetStats.delayed,
//       filterType: "delayed",
//     },
//   ];

//   // Static commodity counts (Paddy, CMR, PDS)
//   const commodityCards = [
//     { key: "paddy", label: "Paddy", value: 42 },
//     { key: "cmr", label: "CMR", value: 31 },
//     { key: "pds", label: "PDS", value: 27 },
//   ];

//   // Reusable SearchFilter component
//   const SearchFilter = ({
//     fromDate,
//     toDate,
//     setFromDate,
//     setToDate,
//     activePeriod,
//     onPeriodChange,
//     onSubmit,
//     loading,
//   }) => (
//     <div className="filter-section">
//       <div className="filter-title">
//         <span>📊</span> Search Filter
//       </div>
//       <div className="period-tabs">
//         {["today", "yesterday", "week", "month"].map((p) => (
//           <button
//             key={p}
//             className={`period-tab ${activePeriod === p ? "active" : ""}`}
//             onClick={() => onPeriodChange(p)}
//           >
//             {p.charAt(0).toUpperCase() + p.slice(1)}
//           </button>
//         ))}
//       </div>
//       <div className="date-inputs">
//         <div className="date-group">
//           <label>From Date</label>
//           <input
//             type="date"
//             className="date-input"
//             value={fromDate}
//             max={toDate}
//             onChange={(e) => {
//               setFromDate(e.target.value);
//             }}
//           />
//         </div>
//         <div className="date-group">
//           <label>To Date</label>
//           <input
//             type="date"
//             className="date-input"
//             value={toDate}
//             min={fromDate}
//             max={getToday()}
//             onChange={(e) => {
//               setToDate(e.target.value);
//             }}
//           />
//         </div>
//       </div>
//       <button className="apply-btn" onClick={onSubmit} disabled={loading}>
//         {loading ? "Loading..." : "Submit"}
//       </button>
//     </div>
//   );

//   return (
//     <div className="dashboard-container pb-5">
//       {/* Header */}
//       <div className="dashboard-header">
//         <div className="header-content">
//           <div className="header-title">
//             <h1>Vehicle Dashboard</h1>
//             <p className="typing-text">Real-time monitoring and analytics</p>
//           </div>
//           <div className="header-actions">
//             <div className="date-display">
//               {new Date().toLocaleDateString("en-US", {
//                 weekday: "long",
//                 year: "numeric",
//                 month: "long",
//                 day: "numeric",
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="dashboard-content mb-10">
//         {/* ── ROW 1: Three Columns (Vehicle Details | Trips | Alerts) ── */}
//         <div
//           className="dashboard-top-row"
//           style={{
//             display: "flex",
//             gap: "16px",
//             flexWrap: "wrap",
//             marginBottom: "16px",
//           }}
//         >
//           {/* ── LEFT: Vehicle Details ── */}
//           <div
//             className="dashboard-top-col"
//             style={{ flex: "1 1 240px", minWidth: "220px" }}
//           >
//             <div className="section-card" style={{ height: "100%" }}>
//               <div className="section-card-header">Vehicle Details</div>
//               {/* Vehicle Stat Cards */}
//               <div
//                 className="quick-stats"
//                 style={{ flexDirection: "column", gap: "8px" }}
//               >
//                 {vehicleCards.map((card) => (
//                   <div
//                     key={card.key}
//                     className={`stat-card ${card.type}`}
//                     onClick={() => {
//                       if (card.key === "total") navigate("/vehicles");
//                       else if (card.key === "online" || card.key === "offline")
//                         navigate(`/monitoring?status=${card.key}`);
//                       else if (card.key === "trucksheetcount")
//                         navigate("/trips?showAll=true");
//                     }}
//                     style={{ cursor: "pointer" }}
//                   >
//                     <div className="stat-content">
//                       <div className="stat-icon">{card.icon}</div>
//                       <div className="stat-info">
//                         <div className="stat-number">{card.value}</div>
//                         <div className="stat-label">{card.label}</div>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//               {/* Vehicle Status Distribution Pie */}
//               <div className="chart-container" style={{ marginTop: "12px" }}>
//                 <div className="chart-header">
//                   <div className="chart-title">Vehicle Status Distribution</div>
//                 </div>
//                 <div className="chart-wrapper" style={{ height: "200px" }}>
//                   <Pie
//                     data={vehicleStatusData}
//                     options={{ ...commonOptions, scales: undefined }}
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* ── MIDDLE: Trips ── */}
//           <div
//             className="dashboard-top-col"
//             style={{ flex: "2 1 360px", minWidth: "300px" }}
//           >
//             <div className="section-card" style={{ height: "100%" }}>
//               <div className="section-card-header">Trips</div>

//               {/* Trips Search Filter */}
//               <SearchFilter
//                 fromDate={tripFromDate}
//                 toDate={tripToDate}
//                 setFromDate={setTripFromDate}
//                 setToDate={setTripToDate}
//                 activePeriod={tripActivePeriod}
//                 onPeriodChange={handleTripPeriodChange}
//                 onSubmit={handleTripSubmit}
//                 loading={loading.global}
//               />

//               {/* Trip Summary */}
//               <div
//                 className="filter-section text-center"
//                 style={{ marginTop: "12px" }}
//               >
//                 <div className="filter-title">
//                   <span>🚛</span> Trip Summary
//                 </div>

//                 {/* Commodity Counts: Paddy | CMR | PDS */}
//                 <div
//                   style={{
//                     display: "flex",
//                     gap: "8px",
//                     justifyContent: "center",
//                     marginBottom: "10px",
//                     flexWrap: "wrap",
//                   }}
//                 >
//                   {commodityCards.map((c) => (
//                     <div
//                       key={c.key}
//                       className="trip-stat-card"
//                       style={{
//                         flex: "1 1 80px",
//                         minWidth: "70px",
//                         cursor: "pointer",
//                       }}
//                     >
//                       <div className="trip-stat-content">
//                         <div className="trip-stat-info">
//                           <div className="trip-stat-number">{c.value}</div>
//                           <div className="trip-stat-label">{c.label}</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Trip Stats Grid */}
//                 <div className="trip-cards-grid text-center">
//                   {loading.global ? (
//                     <div className="text-center">
//                       <div
//                         className="spinner-border text-primary"
//                         role="status"
//                       />
//                     </div>
//                   ) : (
//                     tripCards.map((card, i) => (
//                       <div
//                         key={i}
//                         className="trip-stat-card"
//                         onClick={() => navigateToTrips(card.filterType)}
//                         style={{ cursor: "pointer" }}
//                       >
//                         <div className="trip-stat-content">
//                           <div className="trip-stat-info">
//                             <div className="trip-stat-number">{card.value}</div>
//                             <div className="trip-stat-label">{card.label}</div>
//                           </div>
//                           <div className="trip-icon">{card.icon}</div>
//                         </div>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               </div>

//               {/* Weekly Trip Trend */}
//               <div className="chart-container" style={{ marginTop: "12px" }}>
//                 <div className="chart-header">
//                   <div className="chart-title">Weekly Trip Trend</div>
//                 </div>
//                 <div className="chart-wrapper" style={{ height: "180px" }}>
//                   {loading.global ? (
//                     <div className="text-center">
//                       <div
//                         className="spinner-border text-primary"
//                         role="status"
//                       />
//                     </div>
//                   ) : (
//                     <Line data={tripTrendData} options={commonOptions} />
//                   )}
//                 </div>
//               </div>

//               {/* District Trucksheets List */}
//               <div
//                 className="district-list-container"
//                 style={{ marginTop: "12px" }}
//               >
//                 <div className="filter-title">
//                   <span>🗺️</span> District Trucksheets{" "}
//                   <span className="district-count">
//                     ({truckSheetTotalDistricts})
//                   </span>
//                 </div>
//                 <div className="district-list-scroll">
//                   {loading.global ? (
//                     <div className="text-center">
//                       <div
//                         className="spinner-border text-primary"
//                         role="status"
//                       />
//                     </div>
//                   ) : truckSheetDistricts.length > 0 ? (
//                     truckSheetDistricts.map((d, idx) => (
//                       <div key={idx} className="district-item">
//                         <div className="district-info">
//                           <div className="district-name">{d.district_name}</div>
//                           <div className="district-vehicles">
//                             {d.total_trucksheets ?? 0} sheets
//                           </div>
//                         </div>
//                         <div className="district-stats">
//                           <div
//                             className="district-stat online"
//                             style={{ cursor: "pointer" }}
//                             onClick={() =>
//                               navigateToTripPage(d.district_code, "running")
//                             }
//                           >
//                             <div className="district-number text-warning">
//                               {d.running ?? 0}
//                             </div>
//                             <div className="district-label">Running</div>
//                           </div>
//                           <div
//                             className="district-stat offline"
//                             style={{ cursor: "pointer" }}
//                             onClick={() =>
//                               navigateToTripPage(d.district_code, "completed")
//                             }
//                           >
//                             <div className="district-number text-success">
//                               {d.completed ?? 0}
//                             </div>
//                             <div className="district-label">Completed</div>
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="no-data-message small">
//                       No trucksheet data found
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* ── RIGHT: Alerts ── */}
//           <div
//             className="dashboard-top-col"
//             style={{ flex: "2 1 360px", minWidth: "300px" }}
//           >
//             <div className="section-card" style={{ height: "100%" }}>
//               <div className="section-card-header">Alerts</div>

//               {/* Alerts Search Filter */}
//               <SearchFilter
//                 fromDate={alertFromDate}
//                 toDate={alertToDate}
//                 setFromDate={setAlertFromDate}
//                 setToDate={setAlertToDate}
//                 activePeriod={alertActivePeriod}
//                 onPeriodChange={handleAlertPeriodChange}
//                 onSubmit={handleAlertSubmit}
//                 loading={false}
//               />

//               {/* All Notifications */}
//               <div className="filter-section" style={{ marginTop: "12px" }}>
//                 <div className="filter-title">
//                   <span>🔔</span> All- Notifications
//                 </div>
//                 <div
//                   style={{
//                     display: "flex",
//                     flexWrap: "wrap",
//                     gap: "8px",
//                     marginTop: "8px",
//                   }}
//                 >
//                   {notificationCards.map((card) => (
//                     <div
//                       key={card.key}
//                       className={`stat-card ${card.type}`}
//                       onClick={() => navigate("/all-notifications")}
//                       style={{
//                         cursor: "pointer",
//                         flex: "1 1 120px",
//                         minWidth: "110px",
//                       }}
//                     >
//                       <div className="stat-content">
//                         <div className="stat-icon">{card.icon}</div>
//                         <div className="stat-info">
//                           <div className="stat-number">{card.value}</div>
//                           <div className="stat-label">{card.label}</div>
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Weekly Alerts Chart placeholder (2 pie charts) */}
//               <div className="chart-container" style={{ marginTop: "12px" }}>
//                 <div className="chart-header">
//                   <div className="chart-title">Weekly Alerts Chart</div>
//                 </div>
//                 <div style={{ display: "flex", gap: "16px", height: "180px" }}>
//                   <div>
//                     <Pie
//                       data={{
//                         labels: ["Diversions", "Delays", "Unplugs"],
//                         datasets: [
//                           {
//                             data: [18, 20, 10],
//                             backgroundColor: [
//                               "#0059ceff",
//                               "#f59e0b",
//                               "#dc2626",
//                             ],
//                             borderWidth: 0,
//                           },
//                         ],
//                       }}
//                       options={{ ...commonOptions, scales: undefined }}
//                     />
//                   </div>
//                   <div>
//                     <Pie
//                       data={{
//                         labels: ["Idle Alerts", "Abnormal Stoppage"],
//                         datasets: [
//                           {
//                             data: [5, 7],
//                             backgroundColor: ["#f59e0b", "#ef4444"],
//                             borderWidth: 0,
//                           },
//                         ],
//                       }}
//                       options={{ ...commonOptions, scales: undefined }}
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* District Vehicles List */}
//               <div
//                 className="district-list-container"
//                 style={{ marginTop: "12px", marginBottom: "20px" }}
//               >
//                 <div className="filter-title">
//                   <span>🚘</span> District Vehicles{" "}
//                   <span className="district-count">
//                     ({vehicleTotalDistricts})
//                   </span>
//                 </div>
//                 <div className="district-list-scroll">
//                   {loading.vehicleOverview ? (
//                     <div className="text-center">
//                       <div
//                         className="spinner-border text-primary"
//                         role="status"
//                       />
//                     </div>
//                   ) : vehicleDistrictData.length > 0 ? (
//                     vehicleDistrictData.map((d, idx) => (
//                       <div key={idx} className="district-item">
//                         <div className="district-info">
//                           <div className="district-name">{d.district_name}</div>
//                           <div
//                             className="district-vehicles"
//                             style={{ color: "#6b7280" }}
//                           >
//                             Total: {d.total_vehicles}
//                           </div>
//                         </div>
//                         <div className="district-stats">
//                           <div
//                             className="district-stat online"
//                             style={{ cursor: "pointer" }}
//                             onClick={() =>
//                               navigateToVehicles(d.district_code, "online")
//                             }
//                           >
//                             <div className="district-number text-success">
//                               {d.online ?? 0}
//                             </div>
//                             <div className="district-label">Online</div>
//                           </div>
//                           <div
//                             className="district-stat offline"
//                             style={{ cursor: "pointer" }}
//                             onClick={() =>
//                               navigateToVehicles(d.district_code, "offline")
//                             }
//                           >
//                             <div className="district-number text-danger">
//                               {d.offline ?? 0}
//                             </div>
//                             <div className="district-label">Offline</div>
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="no-data-message small">
//                       No vehicle data found
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ── ROW 2: District-wise Trip Summary (Full Width) ── */}
//         <div className="section-card" style={{ marginBottom: "16px" }}>
//           <div className="section-card-header">District-wise Trip Summary</div>
//           <div
//             className="chart-container"
//             style={{ margin: 0, border: "none", boxShadow: "none" }}
//           >
//             <div className="chart-header">
//               {/* <div className="chart-title">District-wise Trip Summary</div> */}
//               <div className="section-subtitle badge bg-success text-white rounded-pill">
//                 {convertDateFormat(tripFromDate)} -{" "}
//                 {convertDateFormat(tripToDate)}
//               </div>
//             </div>
//             <div className="chart-wrapper" style={{ height: "320px" }}>
//               {loading.global ? (
//                 <div className="text-center p-5">Loading data...</div>
//               ) : (
//                 <Bar data={districtChartData} options={commonOptions} />
//               )}
//             </div>
//           </div>
//         </div>

//         {/* ── ROW 3: District Vehicle Status Overview (Full Width) ── */}
//         <div className="section-card" style={{ marginBottom: "16px" }}>
//           <div className="section-card-header">
//             District Vehicle Status Overview
//           </div>
//           <div
//             className="chart-container"
//             style={{ margin: 0, border: "none", boxShadow: "none" }}
//           >
//             <div className="chart-header">
//               {/* <div className="chart-title">
//                 District Vehicle Status Overview
//               </div> */}
//               <div className="section-subtitle badge bg-success text-white rounded-pill">
//                 {convertDateFormat(fromDate)} - {convertDateFormat(toDate)}
//               </div>
//             </div>
//             {/* District Filter */}
//             <div className="row d-flex justify-content-center mb-2">
//               <div className="col-sm-4">
//                 <label className="fs-12">Select District</label>
//                 <div className="district-select-wrapper">
//                   <Select
//                     options={districtOptions}
//                     value={selectedDistrict}
//                     onChange={handleDistrictChange}
//                     placeholder="Filter by District"
//                     isClearable
//                     className="react-select-container"
//                     classNamePrefix="react-select"
//                     styles={customSelectStyles}
//                   />
//                 </div>
//               </div>
//             </div>
//             <div className="chart-wrapper" style={{ height: "320px" }}>
//               {loading.vehicleOverview ? (
//                 <div className="text-center p-5">Loading data...</div>
//               ) : (
//                 <Bar data={vehicleDistrictChartData} options={commonOptions} />
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       <Footer />

//       {/* Inline responsive styles */}
//       <style>{`
//         .section-card {
//           background: var(--card-bg, #fff);
//           border: 1px solid var(--border-color, #e5e7eb);
//           border-radius: 12px;
//           padding: 16px;
//           box-shadow: 0 1px 4px rgba(0,0,0,0.06);
//           overflow: hidden;
//         }
//         .section-card-header {
//           font-size: 16px;
//           font-weight: 700;
//           margin-bottom: 14px;
//           padding-bottom: 10px;
//           border-bottom: 1px solid var(--border-color, #e5e7eb);
//           color: var(--text-primary, #111827);
//         }
//         @media (max-width: 768px) {
//           .dashboard-top-row {
//             flex-direction: column !important;
//           }
//           .dashboard-top-col {
//             flex: 1 1 100% !important;
//             min-width: 100% !important;
//           }
//         }
//         @media (max-width: 480px) {
//           .section-card {
//             padding: 10px;
//           }
//           .section-card-header {
//             font-size: 14px;
//           }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default DashboardNew;

import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import "../styles/Dashboard.css";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";
import { AlertTriangle, Split, Unplug, Clock, PauseCircle } from "lucide-react";

// ─── Lazy load Chart.js ───────────────────────────────────────────────────────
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

// ─── Lazy chart components ────────────────────────────────────────────────────
const Pie = lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Pie })),
);
const Bar = lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Bar })),
);
const Line = lazy(() =>
  import("react-chartjs-2").then((m) => ({ default: m.Line })),
);

// ─── Skeleton Loaders ────────────────────────────────────────────────────────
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
  }, []);
  return [ref, inView];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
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

// ─── SearchFilter ─────────────────────────────────────────────────────────────
const SearchFilter = ({
  fromDate,
  toDate,
  setFromDate,
  setToDate,
  activePeriod,
  onPeriodChange,
  onSubmit,
  loading,
  getToday,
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
);

// ─── Reusable Notification Stat Card ─────────────────────────────────────────
const NotifCard = ({ icon, value, label, onClick, isLoading }) => (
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
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const navigate = useNavigate();

  // ── Lazy section refs ─────────────────────────────────────────────────────
  const [districtTruckRef, districtTruckInView] = useInView();
  const [districtVehicleRef, districtVehicleInView] = useInView();
  const [tripSummaryChartRef, tripSummaryChartInView] = useInView();
  const [vehicleOverviewChartRef, vehicleOverviewChartInView] = useInView();

  // ── Filter state ──────────────────────────────────────────────────────────
  const [vehicleDistrictChartOnly, setVehicleDistrictChartOnly] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [activePeriod, setActivePeriod] = useState("today");
  const [tripFromDate, setTripFromDate] = useState("");
  const [tripToDate, setTripToDate] = useState("");
  const [tripActivePeriod, setTripActivePeriod] = useState("today");
  const [alertFromDate, setAlertFromDate] = useState("");
  const [alertToDate, setAlertToDate] = useState("");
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

  // ── Updated notification stats to match API response ──────────────────────
  const [notificationStats, setNotificationStats] = useState({
    total_notifications: 0,
    total_abnormal_delays: 0,
    total_deviations: 0,
    total_force_uninstalls: 0, // updated key from API
    total_idle_time: 0, // NEW field from API
    total_excessive_stoppage: 0, // NEW field from API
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

  // ── Date Helpers ──────────────────────────────────────────────────────────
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

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const today = getToday();
    setFromDate(today);
    setToDate(today);
    setTripFromDate(today);
    setTripToDate(today);
    setAlertFromDate(today);
    setAlertToDate(today);
    fetchDistrictList();
    fetchVehicleStats();
    fetchGlobalData(today, today);
    fetchVehicleOverviewData(today, today, null);
    fetchNotificationCounts(today, today);
    const interval = setInterval(() => fetchVehicleStats(), 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── API Calls ─────────────────────────────────────────────────────────────
  const fetchDistrictList = async () => {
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
  };

  // ── Updated fetchNotificationCounts — maps all new API fields ─────────────
  const fetchNotificationCounts = async (startStr, endStr) => {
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
          total_force_uninstalls: d.total_force_uninstalls ?? 0, // updated key
          total_idle_time: d.total_idle_time ?? 0, // NEW
          total_excessive_stoppage: d.total_excessive_stoppage ?? 0, // NEW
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
  };

  const fetchVehicleStats = async () => {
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
  };

  const fetchGlobalData = async (startStr, endStr) => {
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
  };

  const fetchVehicleOverviewData = async (startStr, endStr, districtId) => {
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
  };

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

  /**
   * Navigate to AllNotifications.
   * @param {string|null} alertType         - "diverted" | "abnormal_delay" | "forcefull_uninstall" | "idle_time" | "excessive_stoppage" | null
   * @param {string|null} notificationType  - "paddy" | "cmr" | "pds" | "all" | null
   */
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

  // ── Chart Data ────────────────────────────────────────────────────────────
  const vehicleStatusData = {
    labels: ["Total", "Online", "Offline"],
    datasets: [
      {
        data: [vehicleStats.total, vehicleStats.online, vehicleStats.offline],
        backgroundColor: ["#0059ceff", "#16a34a", "#dc2626"],
        borderWidth: 0,
      },
    ],
  };
  const districtChartData = {
    labels: truckSheetDistricts.map((d) => d.district_name),
    datasets: [
      {
        label: "Total Trucksheets",
        data: truckSheetDistricts.map((d) => d.total_trucksheets ?? 0),
        backgroundColor: "#3b82f6",
        borderRadius: 6,
      },
    ],
  };
  const vehicleDistrictChartData = {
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
      // {
      //   label: "Total Vehicles",
      //   data: vehicleDistrictChartOnly.map((d) => d.total_vehicles ?? 0),
      //   backgroundColor: "#2663dc",
      // },
    ],
  };
  const alertsPieData = {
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
  };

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

  // ── Trip chart builder ────────────────────────────────────────────────────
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
        {/* ══ ROW 1: Vehicle Details | Trips | Alerts ══════════════════════ */}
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

              {/* Stat Cards */}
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
                getToday={getToday}
              />

              <div
                className="filter-section text-center"
                style={{ marginTop: "12px" }}
              >
                <div className="filter-title">
                  <span>🚛</span> Trip Summary
                </div>

                {/* Commodity — Paddy | CMR | PDS */}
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
                          title={`View ${c.label} trips (stage_key=${c.stageKey})`}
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

                {/* Trip status cards */}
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
                getToday={getToday}
              />

              <div className="filter-section" style={{ marginTop: "12px" }}>
                <div className="filter-title">
                  <span>🔔</span> All Notifications
                </div>

                {/* ── Total Notifications ── */}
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

                {/* ── Row 2: Paddy | CMR | PDS ── */}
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

                {/* ── Row 3: Route Diversions | Forceful Uninstall | Abnormal Delays ── */}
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

                {/* ── Row 4: Idle Time Alerts | Excessive Stoppage (NEW) ── */}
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

              {/* Alerts Pie — updated to include Idle Time & Excessive Stoppage */}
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

        {/* ══ District Trucksheets (lazy on scroll) ════════════════════════ */}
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

        {/* ══ District Vehicles (lazy on scroll) ═══════════════════════════ */}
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

        {/* ══ District-wise Trip Summary (lazy on scroll) ═══════════════════ */}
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

        {/* ══ District Vehicle Status Overview (lazy on scroll) ════════════ */}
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
      {/* end dashboard-content */}

      <Footer />

      {/* ── Inline CSS ────────────────────────────────────────────────────── */}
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
