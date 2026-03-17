// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import autoTable from "jspdf-autotable";
// import jsPDF from "jspdf";
// import Footer from "../Components/Footer";
// import "../styles/Tripdetails.css";

// // Helper Functions
// const getTodayDateString = () => new Date().toISOString().split("T")[0];

// const formatDate = (dateString) => {
//     if (!dateString) return "-";
//     try {
//         const d = new Date(dateString);
//         const yyyy = d.getFullYear();
//         const mm = String(d.getMonth() + 1).padStart(2, "0");
//         const dd = String(d.getDate()).padStart(2, "0");
//         return `${dd}-${mm}-${yyyy}`;
//     } catch {
//         return "-";
//     }
// };

// const formatDateTime = (dateString) => {
//     if (!dateString) return "-";
//     try {
//         const d = new Date(dateString);
//         const yyyy = d.getFullYear();
//         const mm = String(d.getMonth() + 1).padStart(2, "0");
//         const dd = String(d.getDate()).padStart(2, "0");
//         const hh = String(d.getHours()).padStart(2, "0");
//         const mi = String(d.getMinutes()).padStart(2, "0");
//         const ss = String(d.getSeconds()).padStart(2, "0");
//         return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
//     } catch {
//         return "-";
//     }
// };

// const formatDistance = (distance) => {
//     if (!distance) return "-";
//     // Assuming raw value is in meters; convert to km and round to 2 decimals
//     const km = (parseFloat(distance) / 1000).toFixed(2);
//     return `${km} km`;
// };

// const createUniqueOptions = (data, key) => {
//     if (!Array.isArray(data)) return [];
//     return [
//         ...new Map(
//             data
//                 .filter((item) => item[key] != null)
//                 .map((item) => [
//                     item[key],
//                     { value: item[key], label: item[key] },
//                 ])
//         ).values(),
//     ];
// };

// const TripDetails = () => {
//     const navigate = useNavigate();

//     const [fromDate, setFromDate] = useState(getTodayDateString());
//     const [toDate, setToDate] = useState(getTodayDateString());
//     const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
//     const [selectedVehicle, setSelectedVehicle] = useState(null);
//     const [selectedSource, setSelectedSource] = useState(null);
//     const [selectedDestination, setSelectedDestination] = useState(null);
//     const [searchTerm, setSearchTerm] = useState("");

//     const [sheets, setSheets] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState(null);

//     const [truckSheetOptions, setTruckSheetOptions] = useState([]);
//     const [vehicleOptions, setVehicleOptions] = useState([]);
//     const [sourceOptions, setSourceOptions] = useState([]);
//     const [destinationOptions, setDestinationOptions] = useState([]);

//     const [page, setPage] = useState(1);
//     const limit = 10;

//     // Fetch Data
//     const fetchFilteredTruckSheets = useCallback(async (filters) => {
//         setLoading(true);
//         setError(null);
//         try {
//             const params = new URLSearchParams();
//             if (filters.challanNo)
//                 params.append("challanNo", filters.challanNo);
//             if (filters.vehicleNo)
//                 params.append("vehicleNo", filters.vehicleNo);
//             if (filters.sourceId) params.append("sourceId", filters.sourceId);
//             if (filters.destinationId)
//                 params.append("destinationId", filters.destinationId);
//             if (filters.fromDate)
//                 params.append("fromdate", `${filters.fromDate}T00:00:00`);
//             if (filters.toDate)
//                 params.append("todate", `${filters.toDate}T23:59:59`);

//             const response = await api.get(
//                 `/trucksheet/list?${params.toString()}`
//             );
//             if (
//                 response.data?.status === "success" &&
//                 Array.isArray(response.data.data)
//             ) {
//                 setSheets(response.data.data);
//             } else {
//                 throw new Error(
//                     response.data?.message || "Invalid response format."
//                 );
//             }
//         } catch (e) {
//             setError(e.message || "Failed to fetch data.");
//             setSheets([]);
//         } finally {
//             setLoading(false);
//         }
//     }, []);

//     const fetchInitialDropdowns = useCallback(async () => {
//         try {
//             const response = await api.get("/trucksheet/list");
//             if (
//                 response.data?.status === "success" &&
//                 Array.isArray(response.data.data)
//             ) {
//                 const allData = response.data.data;
//                 setTruckSheetOptions(createUniqueOptions(allData, "challanNo"));
//                 setVehicleOptions(createUniqueOptions(allData, "vehicleNo"));
//                 setSourceOptions(createUniqueOptions(allData, "sourceId"));
//                 setDestinationOptions(
//                     createUniqueOptions(allData, "destinationId")
//                 );
//             }
//         } catch (e) {
//             // ignore
//         }
//     }, []);

//     useEffect(() => {
//         fetchFilteredTruckSheets({
//             fromDate: getTodayDateString(),
//             toDate: getTodayDateString(),
//         });
//         fetchInitialDropdowns();
//     }, [fetchFilteredTruckSheets, fetchInitialDropdowns]);

//     const handleSubmitClick = () => {
//         setPage(1);
//         fetchFilteredTruckSheets({
//             fromDate,
//             toDate,
//             challanNo: selectedTruckSheet,
//             vehicleNo: selectedVehicle,
//             sourceId: selectedSource,
//             destinationId: selectedDestination,
//         });
//     };

//     const handleResetClick = () => {
//         setFromDate(getTodayDateString());
//         setToDate(getTodayDateString());
//         setSelectedTruckSheet(null);
//         setSelectedVehicle(null);
//         setSelectedSource(null);
//         setSelectedDestination(null);
//         setSearchTerm("");
//         setPage(1);
//         fetchFilteredTruckSheets({
//             fromDate: getTodayDateString(),
//             toDate: getTodayDateString(),
//         });
//     };

//     const handleViewRoute = (challanNo, sheet) => {
//         navigate("/tripreport", { state: { challanNo, sheet } });
//     };

//     // Search & Pagination
//     const searchedSheets = useMemo(() => {
//         if (!searchTerm.trim()) return sheets;
//         const lower = searchTerm.toLowerCase();
//         return sheets.filter((s) =>
//             Object.values(s).some((v) =>
//                 String(v).toLowerCase().includes(lower)
//             )
//         );
//     }, [sheets, searchTerm]);

//     const paginatedSheets = useMemo(() => {
//         const start = (page - 1) * limit;
//         return searchedSheets.slice(start, start + limit);
//     }, [searchedSheets, page]);

//     const totalItems = searchedSheets.length;
//     const totalPages = Math.ceil(totalItems / limit);
//     const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
//     const endItem = Math.min(page * limit, totalItems);

//     // Excel Export (with start/end/status)
//     const handleExportExcel = () => {
//         const dataToExport = searchedSheets.map((sheet, index) => {
//             const status = sheet.reach_time ? "close" : "running";
//             return {
//                 "S.No": index + 1,
//                 "Truck Sheet No": sheet.challanNo,
//                 "Vehicle No": sheet.vehicleNo,

//                 "Source ID": sheet.sourceId,
//                 "Source Location": sheet.sourceLocation || "-",

//                 "Destination ID": sheet.destinationId,
//                 "Destination Location": sheet.destinationLocation || "-",

//                 "Trip Start Time": formatDateTime(sheet.start_time),
//                 "Trip End Time": formatDateTime(sheet.reach_time),
//                 Status: status,

//                 ETA: sheet.eta || "-",
//                 "Route Distance (KM)": formatDistance(sheet.route_distance),

//                 Item: sheet.item,
//                 Quantity: sheet.qty,
//                 "Driver Name": sheet.driverName,
//                 "Driver No": sheet.driverNo,
//                 "Created At": formatDate(sheet.created_at),
//             };
//         });

//         const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
//         saveAs(
//             new Blob([
//                 XLSX.write(workbook, { bookType: "xlsx", type: "array" }),
//             ]),
//             `TruckSheets_${getTodayDateString()}.xlsx`
//         );
//     };

//     // PDF Export (with start/end/status)
//     const handleExportPDF = () => {
//         const doc = new jsPDF({
//             orientation: "landscape",
//             unit: "pt",
//             format: "a4",
//         });
//         doc.setFontSize(14);
//         doc.text("Truck Sheet Details Report", 40, 40);

//         const headers = [
//             [
//                 "S.No",
//                 "Challan No",
//                 "Vehicle No",
//                 "Source ID",
//                 "Source Location",
//                 "Destination ID",
//                 "Destination Location",
//                 "Trip Start Time",
//                 "Trip End Time",
//                 "Status",
//                 "ETA",
//                 "Route Dist",
//                 "Item",
//                 "Qty",
//                 "Driver Name",
//                 "Driver No",
//                 "Created At",
//             ],
//         ];

//         const rows = searchedSheets.map((sheet, i) => {
//             const status = sheet.reach_time ? "close" : "running";
//             return [
//                 i + 1,
//                 sheet.challanNo,
//                 sheet.vehicleNo,
//                 sheet.sourceId,
//                 sheet.sourceLocation || "-",
//                 sheet.destinationId,
//                 sheet.destinationLocation || "-",
//                 formatDateTime(sheet.start_time),
//                 formatDateTime(sheet.reach_time),
//                 status,
//                 sheet.eta || "-",
//                 formatDistance(sheet.route_distance),
//                 sheet.item,
//                 sheet.qty,
//                 sheet.driverName,
//                 sheet.driverNo,
//                 formatDate(sheet.created_at),
//             ];
//         });

//         autoTable(doc, {
//             head: headers,
//             body: rows,
//             startY: 60,
//             styles: { fontSize: 8, cellPadding: 3 },
//             headStyles: { fillColor: [0, 169, 56] },
//             columnStyles: { 0: { cellWidth: 24 } },
//         });

//         doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
//     };

//     return (
//         <div className="dashboard-container mb-5">
//             <div className="p-3 mb-5">
//                 {/* Filter Section */}
//                 <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             From Date
//                         </label>
//                         <input
//                             type="date"
//                             className="form-control form-control-sm"
//                             value={fromDate}
//                             onChange={(e) => setFromDate(e.target.value)}
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             To Date
//                         </label>
//                         <input
//                             type="date"
//                             className="form-control form-control-sm"
//                             value={toDate}
//                             onChange={(e) => setToDate(e.target.value)}
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Challan No
//                         </label>
//                         <Select
//                             options={truckSheetOptions}
//                             value={truckSheetOptions.find(
//                                 (o) => o.value === selectedTruckSheet
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedTruckSheet(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable menu */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 160,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="challan-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Vehicle No
//                         </label>
//                         <Select
//                             options={vehicleOptions}
//                             value={vehicleOptions.find(
//                                 (o) => o.value === selectedVehicle
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedVehicle(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",

//                                     /* very thin scrollbar */
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="vehicle-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Source ID
//                         </label>
//                         <Select
//                             options={sourceOptions}
//                             value={sourceOptions.find(
//                                 (o) => o.value === selectedSource
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedSource(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Smaller option text */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="source-select"
//                         />
//                     </div>

//                     <div className="col-md-2">
//                         <label className="form-label fs-12 fw-bold">
//                             Destination ID
//                         </label>
//                         <Select
//                             options={destinationOptions}
//                             value={destinationOptions.find(
//                                 (o) => o.value === selectedDestination
//                             )}
//                             onChange={(opt) =>
//                                 setSelectedDestination(opt?.value ?? null)
//                             }
//                             isClearable
//                             isSearchable
//                             placeholder="All"
//                             styles={{
//                                 control: (p) => ({
//                                     ...p,
//                                     minHeight: 30,
//                                     height: 30,
//                                     paddingBottom: 30,
//                                     fontSize: 12,
//                                 }),

//                                 /* Scrollable dropdown */
//                                 menuList: (base) => ({
//                                     ...base,
//                                     maxHeight: 150,
//                                     overflowY: "auto",
//                                     scrollbarWidth: "thin",
//                                     scrollbarColor: "#c1c1c1 transparent",
//                                 }),

//                                 /* Small option font */
//                                 option: (base) => ({
//                                     ...base,
//                                     fontSize: 14,
//                                     padding: "4px 8px",
//                                 }),

//                                 menu: (base) => ({
//                                     ...base,
//                                     zIndex: 9999,
//                                 }),
//                             }}
//                             classNamePrefix="destination-select"
//                         />
//                     </div>

//                     <div className="col-md-1 d-flex gap-1 align-items-end mt-4">
//                         <button
//                             className="btn btn-primary btn-sm w-100"
//                             onClick={handleSubmitClick}
//                             disabled={loading}
//                         >
//                             {loading ? "Searching..." : "Submit"}
//                         </button>
//                     </div>

//                     <div className="col-md-1 d-flex gap-1 align-items-end mt-4">
//                         <button
//                             className="btn btn-secondary btn-sm w-100"
//                             onClick={handleResetClick}
//                         >
//                             Reset
//                         </button>
//                     </div>
//                 </div>

//                 {/* Export & Search */}
//                 <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
//                     <div className="d-flex justify-content-between align-items-center mb-2">
//                         <div className="d-flex gap-2">
//                             <button
//                                 onClick={handleExportExcel}
//                                 className="btn btn-success btn-sm me-2"
//                                 disabled={
//                                     loading || searchedSheets.length === 0
//                                 }
//                             >
//                                 Excel
//                             </button>
//                             <button
//                                 onClick={handleExportPDF}
//                                 className="btn btn-danger btn-sm"
//                                 disabled={
//                                     loading || searchedSheets.length === 0
//                                 }
//                             >
//                                 PDF
//                             </button>
//                         </div>

//                         <div className="d-flex gap-2">
//                             <div style={{ minWidth: 200 }}>
//                                 <input
//                                     type="text"
//                                     className="form-control form-control-sm"
//                                     placeholder="Search ..."
//                                     value={searchTerm}
//                                     onChange={(e) => {
//                                         setSearchTerm(e.target.value);
//                                         setPage(1);
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </div>

//                     {/* Table */}
//                     <div className="card1">
//                         <div className="table-responsive">
//                             <table className="table table-bordered table-striped table-hover">
//                                 <thead className="table-dark">
//                                     <tr>
//                                         <th>S.No</th>
//                                         <th>Challan No</th>
//                                         <th>Vehicle No</th>

//                                         <th>Source ID</th>
//                                         <th>Source Location</th>

//                                         <th>Destination ID</th>
//                                         <th>Destination Location</th>

//                                         <th>Trip Start Time</th>
//                                         <th>Trip End Time</th>
//                                         <th>Status</th>

//                                         <th>ETA Duration </th>
//                                         <th>ETA Distance</th>

//                                         <th>Item</th>
//                                         <th>Qty (Mt)</th>
//                                         <th>Driver Name</th>
//                                         <th>Driver No</th>
//                                         <th>Created At</th>
//                                         <th>Route</th>
//                                     </tr>
//                                 </thead>

//                                 <tbody>
//                                     {loading ? (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4"
//                                             >
//                                                 <img
//                                                     src={LoaderGif}
//                                                     alt="Loading..."
//                                                     style={{ height: "40px" }}
//                                                 />
//                                             </td>
//                                         </tr>
//                                     ) : error ? (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4 text-danger"
//                                             >
//                                                 Error: {error}
//                                             </td>
//                                         </tr>
//                                     ) : paginatedSheets.length > 0 ? (
//                                         paginatedSheets.map((sheet, index) => {
//                                             const status = sheet.reach_time
//                                                 ? "close"
//                                                 : "running";
//                                             return (
//                                                 <tr key={sheet.id || index}>
//                                                     <td>
//                                                         {(page - 1) * limit +
//                                                             index +
//                                                             1}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.challanNo || "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.vehicleNo || "-"}
//                                                     </td>

//                                                     <td>
//                                                         {sheet.sourceId ?? "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.sourceLocation ||
//                                                             "-"}
//                                                     </td>

//                                                     <td>
//                                                         {sheet.destinationId ??
//                                                             "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.destinationLocation ||
//                                                             "-"}
//                                                     </td>

//                                                     <td>
//                                                         {formatDateTime(
//                                                             sheet.start_time
//                                                         )}
//                                                     </td>
//                                                     <td>
//                                                         {formatDateTime(
//                                                             sheet.reach_time
//                                                         )}
//                                                     </td>
//                                                     <td>
//                                                         <span
//                                                             className={`badge ${
//                                                                 status ===
//                                                                 "running"
//                                                                     ? "bg-success"
//                                                                     : "bg-danger"
//                                                             }`}
//                                                             style={{
//                                                                 textTransform:
//                                                                     "capitalize",
//                                                             }}
//                                                         >
//                                                             {status}
//                                                         </span>
//                                                     </td>

//                                                     <td>{sheet.eta || "-"}</td>
//                                                     <td>
//                                                         {formatDistance(
//                                                             sheet.route_distance
//                                                         )}
//                                                     </td>

//                                                     <td>{sheet.item || "-"}</td>
//                                                     <td>{sheet.qty ?? "-"}</td>
//                                                     <td>
//                                                         {sheet.driverName ||
//                                                             "-"}
//                                                     </td>
//                                                     <td>
//                                                         {sheet.driverNo || "-"}
//                                                     </td>
//                                                     <td>
//                                                         {formatDate(
//                                                             sheet.created_at
//                                                         )}
//                                                     </td>

//                                                     <td>
//                                                         <button
//                                                             className="btn btn-sm btn-outline-primary"
//                                                             title="View Route"
//                                                             onClick={() =>
//                                                                 handleViewRoute(
//                                                                     sheet.challanNo,
//                                                                     sheet
//                                                                 )
//                                                             }
//                                                         >
//                                                             <i className="bx bx-map-alt"></i>
//                                                         </button>
//                                                     </td>
//                                                 </tr>
//                                             );
//                                         })
//                                     ) : (
//                                         <tr>
//                                             <td
//                                                 colSpan="18"
//                                                 className="text-center py-4"
//                                             >
//                                                 No records found.
//                                             </td>
//                                         </tr>
//                                     )}
//                                 </tbody>
//                             </table>
//                         </div>
//                     </div>

//                     {/* Pagination */}
//                     {!loading && totalItems > 0 && (
//                         <div className="d-flex justify-content-between align-items-center mt-3">
//                             <div className="text-muted fs-13">
//                                 Showing {startItem} to {endItem} of {totalItems}{" "}
//                                 entries
//                             </div>
//                             <div className="d-flex justify-content-center">
//                                 <div className="btn-group" role="group">
//                                     <button
//                                         className="btn btn-outline-primary btn-sm"
//                                         disabled={page === 1}
//                                         onClick={() => setPage((p) => p - 1)}
//                                     >
//                                         Previous
//                                     </button>
//                                     {Array.from({
//                                         length: Math.min(totalPages, 5),
//                                     }).map((_, i) => {
//                                         const pno = i + 1;
//                                         return (
//                                             <button
//                                                 key={pno}
//                                                 className={`btn btn-sm ${
//                                                     pno === page
//                                                         ? "btn-primary"
//                                                         : "btn-outline-primary"
//                                                 }`}
//                                                 onClick={() => setPage(pno)}
//                                             >
//                                                 {pno}
//                                             </button>
//                                         );
//                                     })}
//                                     <button
//                                         className="btn btn-outline-primary btn-sm"
//                                         disabled={page === totalPages}
//                                         onClick={() => setPage((p) => p + 1)}
//                                     >
//                                         Next
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     )}
//                 </div>
//             </div>

//             <Footer />
//         </div>
//     );
// };

// export default TripDetails;

// -------------------------------------------------------
// !!!!!!!!!!!!!!!!!!!!! BAckup cpde !!!!!!!!!!!!!!!!!!!!!
// ------------------------------------------------------
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import autoTable from "jspdf-autotable";
// import jsPDF from "jspdf";
// import Footer from "../Components/Footer";
// import "../styles/Tripdetails.css";

// // Helper Functions
// const getTodayDateString = () => new Date().toISOString().split("T")[0];

// const formatDate = (dateString) => {
//   if (!dateString) return "-";
//   try {
//     const d = new Date(dateString);
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     return `${dd}-${mm}-${yyyy}`;
//   } catch {
//     return "-";
//   }
// };

// const formatDateTime = (dateString) => {
//   if (!dateString) return "-";
//   try {
//     const d = new Date(dateString);
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     const hh = String(d.getHours()).padStart(2, "0");
//     const mi = String(d.getMinutes()).padStart(2, "0");
//     const ss = String(d.getSeconds()).padStart(2, "0");
//     return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
//   } catch {
//     return "-";
//   }
// };

// const formatDistance = (distance) => {
//   if (!distance) return "-";
//   // Assuming raw value is in meters; convert to km and round to 2 decimals
//   const km = (parseFloat(distance) / 1000).toFixed(2);
//   return `${km} km`;
// };

// const createUniqueOptions = (data, key) => {
//   if (!Array.isArray(data)) return [];
//   return [
//     ...new Map(
//       data
//         .filter((item) => item[key] != null)
//         .map((item) => [item[key], { value: item[key], label: item[key] }])
//     ).values(),
//   ];
// };
// const formatToHHMMSS = (hours) => {
//   if (hours == null || isNaN(hours)) return "-";

//   // Convert hours to total seconds
//   const totalSeconds = Math.round(hours * 3600);

//   const h = Math.floor(totalSeconds / 3600);
//   const m = Math.floor((totalSeconds % 3600) / 60);
//   const s = totalSeconds % 60;

//   const hh = String(h).padStart(1, "0"); // You want 0:02:50 (not 00:02:50)
//   const mm = String(m).padStart(2, "0");
//   const ss = String(s).padStart(2, "0");

//   return `${hh}:${mm}:${ss}`;
// };

// const TripDetails = () => {
//   const navigate = useNavigate();

//   const [fromDate, setFromDate] = useState(getTodayDateString());
//   const [toDate, setToDate] = useState(getTodayDateString());
//   const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [selectedSource, setSelectedSource] = useState(null);
//   const [selectedDestination, setSelectedDestination] = useState(null);
//   const [selectedStatus, setSelectedStatus] = useState(null);
//   const [selectedReachTime, setSelectedReachTime] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   const [sheets, setSheets] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const [truckSheetOptions, setTruckSheetOptions] = useState([]);
//   const [vehicleOptions, setVehicleOptions] = useState([]);
//   const [sourceOptions, setSourceOptions] = useState([]);
//   const [destinationOptions, setDestinationOptions] = useState([]);

//   // Static options for new filters
//   const statusOptions = [
//     { value: "running", label: "Running" },
//     { value: "completed", label: "Completed" },
//   ];

//   const reachTimeOptions = [
//     { value: "delayed", label: "Delayed" },
//     { value: "eta", label: "On ETA" },
//   ];

//   const [page, setPage] = useState(1);
//   const limit = 10;

//   // Fetch Data
//   const fetchFilteredTruckSheets = useCallback(async (filters) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const params = new URLSearchParams();
//       if (filters.challanNo) params.append("challanNo", filters.challanNo);
//       if (filters.vehicleNo) params.append("vehicleNo", filters.vehicleNo);
//       if (filters.sourceId) params.append("sourceId", filters.sourceId);
//       if (filters.destinationId)
//         params.append("destinationId", filters.destinationId);
//       // Removed status param for client-side filtering
//       if (filters.reachedTime)
//         params.append("reached_time", filters.reachedTime);
//       if (filters.fromDate)
//         params.append("fromdate", `${filters.fromDate}T00:00:00`);
//       if (filters.toDate) params.append("todate", `${filters.toDate}T23:59:59`);

//       const response = await api.get(`/trucksheet/list?${params.toString()}`);
//       if (
//         response.data?.status === "success" &&
//         Array.isArray(response.data.data)
//       ) {
//         setSheets(response.data.data);
//       } else {
//         throw new Error(response.data?.message || "Invalid response format.");
//       }
//     } catch (e) {
//       setError(e.message || "Failed to fetch data.");
//       setSheets([]);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const fetchInitialDropdowns = useCallback(async () => {
//     try {
//       const response = await api.get("/trucksheet/list");
//       if (
//         response.data?.status === "success" &&
//         Array.isArray(response.data.data)
//       ) {
//         const allData = response.data.data;
//         setTruckSheetOptions(createUniqueOptions(allData, "challanNo"));
//         setVehicleOptions(createUniqueOptions(allData, "vehicleNo"));
//         setSourceOptions(createUniqueOptions(allData, "sourceId"));
//         setDestinationOptions(createUniqueOptions(allData, "destinationId"));
//       }
//     } catch (e) {
//       // ignore
//     }
//   }, []);

//   useEffect(() => {
//     fetchFilteredTruckSheets({
//       fromDate: getTodayDateString(),
//       toDate: getTodayDateString(),
//     });
//     fetchInitialDropdowns();
//   }, [fetchFilteredTruckSheets, fetchInitialDropdowns]);

//   const handleSubmitClick = () => {
//     setPage(1);
//     fetchFilteredTruckSheets({
//       fromDate,
//       toDate,
//       challanNo: selectedTruckSheet,
//       vehicleNo: selectedVehicle,
//       sourceId: selectedSource,
//       destinationId: selectedDestination,
//       // status not passed to API
//       reachedTime: selectedReachTime,
//     });
//   };

//   const handleResetClick = () => {
//     setFromDate(getTodayDateString());
//     setToDate(getTodayDateString());
//     setSelectedTruckSheet(null);
//     setSelectedVehicle(null);
//     setSelectedSource(null);
//     setSelectedDestination(null);
//     setSelectedStatus(null);
//     setSelectedReachTime(null);
//     setSearchTerm("");
//     setPage(1);
//     fetchFilteredTruckSheets({
//       fromDate: getTodayDateString(),
//       toDate: getTodayDateString(),
//     });
//   };

//   const handleViewRoute = (challanNo, sheet) => {
//     navigate("/tripreport", { state: { challanNo, sheet } });
//   };

//   // Client-side filtering for status
//   const statusFilteredSheets = useMemo(() => {
//     let filtered = sheets;
//     if (selectedStatus) {
//       const targetCompleted = selectedStatus === "completed";
//       filtered = filtered.filter((sheet) => {
//         const sheetCompleted = !!sheet.reach_time;
//         return sheetCompleted === targetCompleted;
//       });
//     }
//     return filtered;
//   }, [sheets, selectedStatus]);

//   // Search & Pagination
//   const searchedSheets = useMemo(() => {
//     let data = statusFilteredSheets;
//     if (!searchTerm.trim()) return data;
//     const lower = searchTerm.toLowerCase();
//     return data.filter((s) =>
//       Object.values(s).some((v) => String(v).toLowerCase().includes(lower))
//     );
//   }, [statusFilteredSheets, searchTerm]);

//   const paginatedSheets = useMemo(() => {
//     const start = (page - 1) * limit;
//     return searchedSheets.slice(start, start + limit);
//   }, [searchedSheets, page]);

//   const totalItems = searchedSheets.length;
//   const totalPages = Math.ceil(totalItems / limit);
//   const startItem = totalItems > 0 ? (page - 1) * limit + 1 : 0;
//   const endItem = Math.min(page * limit, totalItems);

//   // Excel Export (with start/end/status)
//   const handleExportExcel = () => {
//     const dataToExport = searchedSheets.map((sheet, index) => {
//       const status = sheet.reach_time ? "Completed" : "Running";
//       return {
//         "S.No": index + 1,
//         "Challan No": sheet.challanNo,
//         "Vehicle No": sheet.vehicleNo,

//         "Source ID": sheet.sourceId,
//         "Source Location": sheet.sourceLocation || "-",

//         "Destination ID": sheet.destinationId,
//         "Destination Location": sheet.destinationLocation || "-",

//         "Trip Start Time": formatDateTime(sheet.start_time),
//         "Trip End Time": formatDateTime(sheet.reach_time),

//         Status: status,

//         "ETA Duration": sheet.eta || "-",
//         "ETA Distance": formatDistance(sheet.route_distance),

//         "Total Distance (KM's)": sheet.total_kms,
//         "Total Duration (Hours)	": sheet.total_duration_hours,

//         Item: sheet.item,
//         Quantity: sheet.qty,
//         "Driver Name": sheet.driverName,
//         "Driver No": sheet.driverNo,
//         // "Created At": formatDate(sheet.created_at),
//       };
//     });

//     const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "TruckSheets");
//     saveAs(
//       new Blob([XLSX.write(workbook, { bookType: "xlsx", type: "array" })]),
//       `TruckSheets_${getTodayDateString()}.xlsx`
//     );
//   };

//   // PDF Export (with start/end/status)
//   const handleExportPDF = () => {
//     const doc = new jsPDF({
//       orientation: "landscape",
//       unit: "pt",
//       format: "a4",
//     });

//     doc.setFontSize(14);
//     doc.text("Truck Sheet Details Report", 40, 40);

//     const headers = [
//       [
//         "S.No",
//         "Challan No",
//         "Vehicle No",

//         "Source ID",
//         "Source Location",

//         "Destination ID",
//         "Destination Location",

//         "Trip Start Time",
//         "Trip End Time",
//         "Status",

//         "ETA Duration",
//         "ETA Distance",
//         "Total Distance (KM's)",
//         "Total Duration (Hours)",

//         "Item",
//         "Qty (Mt)",
//         "Driver Name",
//         "Driver No",
//       ],
//     ];

//     const rows = searchedSheets.map((sheet, index) => {
//       const status = sheet.reach_time ? "Completed" : "Running";

//       return [
//         index + 1,
//         sheet.challanNo,
//         sheet.vehicleNo,

//         sheet.sourceId,
//         sheet.sourceLocation || "-",

//         sheet.destinationId,
//         sheet.destinationLocation || "-",

//         formatDateTime(sheet.start_time),
//         formatDateTime(sheet.reach_time),

//         status,

//         sheet.eta || "-",
//         formatDistance(sheet.route_distance),

//         sheet.total_kms,
//         sheet.total_duration_hours,

//         sheet.item,
//         sheet.qty,
//         sheet.driverName,
//         sheet.driverNo,
//       ];
//     });

//     autoTable(doc, {
//       head: headers,
//       body: rows,
//       startY: 60,
//       styles: { fontSize: 8, cellPadding: 3 },
//       headStyles: { fillColor: [0, 169, 56] },
//       columnStyles: { 0: { cellWidth: 24 } },
//     });

//     doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
//   };

//   return (
//     <div className="dashboard-container mb-5">
//       <div className="p-3 mb-5">
//         {/* Filter Section */}
//         <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">From Date</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">To Date</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Challan No</label>
//             <Select
//               options={truckSheetOptions}
//               value={truckSheetOptions.find(
//                 (o) => o.value === selectedTruckSheet
//               )}
//               onChange={(opt) => setSelectedTruckSheet(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable menu */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 160,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="challan-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Vehicle No</label>
//             <Select
//               options={vehicleOptions}
//               value={vehicleOptions.find((o) => o.value === selectedVehicle)}
//               onChange={(opt) => setSelectedVehicle(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",

//                   /* very thin scrollbar */
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="vehicle-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Source ID</label>
//             <Select
//               options={sourceOptions}
//               value={sourceOptions.find((o) => o.value === selectedSource)}
//               onChange={(opt) => setSelectedSource(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Smaller option text */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="source-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Destination ID</label>
//             <Select
//               options={destinationOptions}
//               value={destinationOptions.find(
//                 (o) => o.value === selectedDestination
//               )}
//               onChange={(opt) => setSelectedDestination(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="destination-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Status</label>
//             <Select
//               options={statusOptions}
//               value={statusOptions.find((o) => o.value === selectedStatus)}
//               onChange={(opt) => setSelectedStatus(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="status-select"
//             />
//           </div>

//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Reach Time</label>
//             <Select
//               options={reachTimeOptions}
//               value={reachTimeOptions.find(
//                 (o) => o.value === selectedReachTime
//               )}
//               onChange={(opt) => setSelectedReachTime(opt?.value ?? null)}
//               isClearable
//               isSearchable
//               placeholder="All"
//               styles={{
//                 control: (p) => ({
//                   ...p,
//                   minHeight: 30,
//                   height: 30,
//                   paddingBottom: 30,
//                   fontSize: 12,
//                 }),

//                 /* Scrollable dropdown */
//                 menuList: (base) => ({
//                   ...base,
//                   maxHeight: 150,
//                   overflowY: "auto",
//                   scrollbarWidth: "thin",
//                   scrollbarColor: "#c1c1c1 transparent",
//                 }),

//                 /* Small option font */
//                 option: (base) => ({
//                   ...base,
//                   fontSize: 14,
//                   padding: "4px 8px",
//                 }),

//                 menu: (base) => ({
//                   ...base,
//                   zIndex: 9999,
//                 }),
//               }}
//               classNamePrefix="reach-time-select"
//             />
//           </div>

//           <div className="col-md-1 d-flex gap-1 align-items-end mt-5 pb-2">
//             <button
//               className="btn btn-primary btn-sm w-100"
//               onClick={handleSubmitClick}
//               disabled={loading}
//             >
//               {loading ? "Searching..." : "Submit"}
//             </button>
//           </div>

//           <div className="col-md-1 d-flex gap-1 align-items-end mt-5 pb-2">
//             <button
//               className="btn btn-secondary btn-sm "
//               onClick={handleResetClick}
//             >
//               <i className="bx bx-reset"></i>
//             </button>
//           </div>
//         </div>

//         {/* Export & Search */}
//         <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
//           <div className="d-flex justify-content-between align-items-center mb-2">
//             <div className="d-flex gap-2">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm me-2"
//                 disabled={loading || searchedSheets.length === 0}
//               >
//                 Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm"
//                 disabled={loading || searchedSheets.length === 0}
//               >
//                 PDF
//               </button>
//             </div>

//             <div className="d-flex gap-2">
//               <div style={{ minWidth: 200 }}>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search ..."
//                   value={searchTerm}
//                   onChange={(e) => {
//                     setSearchTerm(e.target.value);
//                     setPage(1);
//                   }}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Table */}
//           <div className="card1">
//             <div className="table-responsive">
//               <table className="table table-bordered table-striped table-hover mb-0">
//                 <thead className="table-dark">
//                   <tr>
//                     <th>S.No</th>
//                     <th>Challan No</th>
//                     <th>Vehicle No</th>

//                     <th>Source ID</th>
//                     <th>Source Location</th>

//                     <th>Destination ID</th>
//                     <th>Destination Location</th>

//                     <th>Trip Start Time</th>
//                     <th>Trip End Time</th>
//                     <th>Status</th>

//                     <th>ETA Duration </th>
//                     <th>ETA Distance</th>
//                     <th>Total Distance (KM's)</th>
//                     <th>Total Duration (Hours) </th>

//                     <th>Item</th>
//                     <th>Qty (Mt)</th>
//                     <th>Driver Name</th>
//                     <th>Driver No</th>
//                     {/* <th>Created At</th> */}
//                     <th>Route</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4">
//                         <img
//                           src={LoaderGif}
//                           alt="Loading..."
//                           style={{ height: "40px" }}
//                         />
//                       </td>
//                     </tr>
//                   ) : error ? (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4 text-danger">
//                         Error: {error}
//                       </td>
//                     </tr>
//                   ) : paginatedSheets.length > 0 ? (
//                     paginatedSheets.map((sheet, index) => {
//                       const status = sheet.reach_time ? "Completed" : "Running";
//                       return (
//                         <tr key={sheet.id || index}>
//                           <td>{(page - 1) * limit + index + 1}</td>
//                           <td>{sheet.challanNo || "-"}</td>
//                           <td>{sheet.vehicleNo || "-"}</td>

//                           <td>{sheet.sourceId ?? "-"}</td>
//                           <td>{sheet.sourceLocation || "-"}</td>

//                           <td>{sheet.destinationId ?? "-"}</td>
//                           <td>{sheet.destinationLocation || "-"}</td>

//                           <td>{formatDateTime(sheet.start_time)}</td>
//                           <td>{formatDateTime(sheet.reach_time)}</td>
//                           <td>
//                             <span
//                               className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
//                               style={{
//                                 backgroundColor:
//                                   status === "Running" ? "#e6f4ea" : "#fdecea",
//                                 color:
//                                   status === "Running" ? "#b3261e" : "#188038",
//                                 fontSize: "12px",
//                                 fontWeight: 600,
//                               }}
//                             >
//                               <span
//                                 style={{
//                                   width: "8px",
//                                   height: "8px",
//                                   backgroundColor:
//                                     status === "Running"
//                                       ? "#b3261e"
//                                       : "#188038",
//                                   borderRadius: "50%",
//                                   marginRight: "6px",
//                                 }}
//                               ></span>
//                               {status}
//                             </span>
//                           </td>

//                           <td>{sheet.eta || "-"}</td>
//                           <td>{formatDistance(sheet.route_distance)}</td>

//                           <td>{sheet.total_kms || "-"}</td>
//                           <td>{formatToHHMMSS(sheet.total_duration_hours)}</td>

//                           <td>{sheet.item || "-"}</td>
//                           <td>{sheet.qty ?? "-"}</td>
//                           <td>{sheet.driverName || "-"}</td>
//                           <td>{sheet.driverNo || "-"}</td>
//                           {/* <td>
//                                                         {formatDate(
//                                                             sheet.created_at
//                                                         )}
//                                                     </td> */}

//                           <td>
//                             <button
//                               className="btn btn-sm btn-outline-primary"
//                               title="View Route"
//                               onClick={() =>
//                                 handleViewRoute(sheet.challanNo, sheet)
//                               }
//                             >
//                               <i className="bx bx-map-alt"></i>
//                             </button>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   ) : (
//                     <tr>
//                       <td colSpan="19" className="text-center py-4">
//                         No records found.
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Pagination */}
//           {!loading && totalItems > 0 && (
//             <div className="d-flex justify-content-between align-items-center mt-3">
//               <div className="text-muted fs-13">
//                 Showing {startItem} to {endItem} of {totalItems} entries
//               </div>
//               <div className="d-flex justify-content-center">
//                 <div className="btn-group" role="group">
//                   <button
//                     className="btn btn-outline-primary btn-sm"
//                     disabled={page === 1}
//                     onClick={() => setPage((p) => p - 1)}
//                   >
//                     Previous
//                   </button>
//                   {Array.from({
//                     length: Math.min(totalPages, 5),
//                   }).map((_, i) => {
//                     const pno = i + 1;
//                     return (
//                       <button
//                         key={pno}
//                         className={`btn btn-sm ${
//                           pno === page ? "btn-primary" : "btn-outline-primary"
//                         }`}
//                         onClick={() => setPage(pno)}
//                       >
//                         {pno}
//                       </button>
//                     );
//                   })}
//                   <button
//                     className="btn btn-outline-primary btn-sm"
//                     disabled={page === totalPages}
//                     onClick={() => setPage((p) => p + 1)}
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer />
//     </div>
//   );
// };

// export default TripDetails;

///////////////////////////////////////
// !!!!!!!!!!!!!!!!!04/12/2025!!!!!!!!!
//////////////////////////////////////

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "../Apicalling/api";
import LoaderGif from "../assets/images/loading.gif";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import Footer from "../Components/Footer";
import "../styles/Tripdetails.css";
import { toast } from "react-toastify";

// Helper Functions
const getTodayDateString = () => new Date().toISOString().split("T")[0];
const formatDate = (dateString) => {
  if (!dateString) return "-";
  try {
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${dd}-${mm}-${yyyy}`;
  } catch {
    return "-";
  }
};
const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  try {
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${dd}-${mm}-${yyyy} ${hh}:${mi}:${ss}`;
  } catch {
    return "-";
  }
};
const formatDistance = (distance) => {
  if (!distance) return "-";
  const km = parseFloat(distance).toFixed(2);
  return `${km} km`;
};
const createUniqueOptions = (data, key) => {
  if (!Array.isArray(data)) return [];
  return [
    ...new Map(
      data
        .filter((item) => item[key] != null)
        .map((item) => [item[key], { value: item[key], label: item[key] }]),
    ).values(),
  ];
};
const formatToHHMMSS = (hours) => {
  if (hours == null || isNaN(hours)) return "-";
  const totalSeconds = Math.round(hours * 3600);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const hh = String(h).padStart(1, "0");
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
};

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
  menuList: (p) => ({
    ...p,
    maxHeight: 120,
    paddingTop: 0,
    paddingBottom: 0,
  }),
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
  placeholder: (p) => ({
    ...p,
    fontSize: 12,
    color: "#6c757d",
  }),
  input: (p) => ({
    ...p,
    margin: 0,
    fontSize: 12,
    color: "#212529",
  }),
};

// ─── Custom hook: debounced async Select ────────────────────────────────────
const useAsyncSearch = (fetchFn, delay = 1000, resetKey = null) => {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    setOptions([]);
    setInputValue("");
    setIsLoading(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (abortRef.current) abortRef.current.abort();
  }, [resetKey]);

  const onInputChange = useCallback(
    (value, { action }) => {
      if (
        action === "set-value" ||
        action === "menu-close" ||
        action === "input-blur"
      ) {
        setInputValue("");
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsLoading(false);
        return;
      }

      if (action !== "input-change") return;

      setInputValue(value);

      if (timerRef.current) clearTimeout(timerRef.current);

      if (!value || !value.trim()) {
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
            console.error("Async search error:", err);
            setOptions([]);
          }
        } finally {
          setIsLoading(false);
        }
      }, delay);
    },
    [fetchFn, delay],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const noOptionsMessage = useCallback(
    ({ inputValue: iv }) =>
      iv && iv.trim() ? "No results found" : "Type to search…",
    [],
  );

  return { options, isLoading, onInputChange, inputValue, noOptionsMessage };
};

const fetchVehicleOptions = async (query, signal) => {
  const response = await api.get(
    `/minimal-dropdown?q=${encodeURIComponent(query)}`,
    { signal },
  );
  if (
    response.data?.status === "success" &&
    Array.isArray(response.data.data)
  ) {
    return response.data.data.map((item) => ({
      value: item.vehicleNo || item.value || item,
      label: item.vehicleNo || item.label || item,
    }));
  }
  return [];
};

const fetchGeofenceOptions = async (query, signal) => {
  const response = await api.get(
    `/geofence/dropdown/sources?q=${encodeURIComponent(query)}`,
    { signal },
  );
  if (
    response.data?.status === "success" &&
    Array.isArray(response.data.data)
  ) {
    return response.data.data.map((item) => ({
      value: item.centerId ?? item.id ?? item.value,
      label: `${item.centerName ?? item.name ?? item.label} (${item.centerId ?? item.id ?? item.value})`,
    }));
  }
  return [];
};

const fetchChallanOptions = async (query, signal, stageKey = null) => {
  let url = `/trucksheet_names/dropdown?q=${encodeURIComponent(query)}`;
  if (stageKey) url += `&stageKey=${encodeURIComponent(stageKey)}`;

  const response = await api.get(url, { signal });
  if (
    response.data?.status === "success" &&
    Array.isArray(response.data.data)
  ) {
    return response.data.data.map((name) => ({
      value: name,
      label: name,
    }));
  }
  return [];
};

// ─── View More Modal Component ───────────────────────────────────────────────
const ViewMoreModal = ({ sheet, onClose }) => {
  if (!sheet) return null;

  const DetailRow = ({ label, value }) => (
    <div
      style={{
        display: "flex",
        borderBottom: "1px solid #f0f0f0",
        padding: "8px 0",
      }}
    >
      <span
        style={{
          minWidth: "180px",
          fontWeight: 600,
          fontSize: "12px",
          color: "#555",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <span
        style={{ fontSize: "13px", color: "#212529", wordBreak: "break-word" }}
      >
        {value || "-"}
      </span>
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.45)",
          zIndex: 1050,
          backdropFilter: "blur(2px)",
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1055,
          width: "min(92vw, 680px)",
          maxHeight: "85vh",
          backgroundColor: "#fff",
          borderRadius: "12px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            background: "#00A938",
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div>
            <h6
              style={{
                color: "#fff",
                margin: 0,
                fontWeight: 700,
                fontSize: "15px",
              }}
            >
              Trip Details
            </h6>
            <small
              style={{ color: "rgba(255,255,255,0.75)", fontSize: "12px" }}
            >
              Challan No:{" "}
              <strong style={{ color: "#fff" }}>
                {sheet.challanNo || "-"}
              </strong>
              &nbsp;&nbsp;|&nbsp;&nbsp; Trip ID:{" "}
              <strong style={{ color: "#fff" }}>{sheet.trip_id || "-"}</strong>
            </small>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: "6px",
              color: "#fff",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "16px",
              lineHeight: 1,
              flexShrink: 0,
            }}
            title="Close"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ overflowY: "auto", padding: "20px", flex: 1 }}>
          {/* Section: Location Info */}
          {/* Section: Location Info */}
          <div style={{ marginBottom: "20px" }}>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                color: "#00A938",
                borderLeft: "3px solid #00A938",
                paddingLeft: "8px",
                marginBottom: "10px",
              }}
            >
              Location Information
            </div>
            <DetailRow
              label="Source ID"
              value={sheet.sourceId != null ? String(sheet.sourceId) : "-"}
            />
            <DetailRow label="Source Location" value={sheet.sourceLocation} />
            <DetailRow
              label="Destination ID"
              value={
                sheet.destinationId != null ? String(sheet.destinationId) : "-"
              }
            />
            <DetailRow
              label="Destination Location"
              value={sheet.destinationLocation}
            />
          </div>

          {/* Section: Trip Metrics */}
          <div style={{ marginBottom: "20px" }}>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                color: "#00A938",
                borderLeft: "3px solid #00A938",
                paddingLeft: "8px",
                marginBottom: "10px",
              }}
            >
              Trip Metrics
            </div>
            <DetailRow label="ETA Duration" value={sheet.eta} />
            <DetailRow
              label="ETA Distance"
              value={formatDistance(sheet.route_distance)}
            />
            <DetailRow
              label="Total Distance (KMs)"
              value={sheet.total_kms ? `${sheet.total_kms} km` : "-"}
            />
            <DetailRow
              label="Total Duration (Hours)"
              value={formatToHHMMSS(sheet.total_duration_hours)}
            />
          </div>

          {/* Section: Cargo & Driver */}
          <div style={{ marginBottom: "20px" }}>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                color: "#00A938",
                borderLeft: "3px solid #00A938",
                paddingLeft: "8px",
                marginBottom: "10px",
              }}
            >
              Cargo & Driver
            </div>
            <DetailRow label="Item" value={sheet.item} />
            <DetailRow
              label="Quantity (Mt)"
              value={sheet.qty != null ? String(sheet.qty) : "-"}
            />
            <DetailRow label="Driver Name" value={sheet.driverName} />
            <DetailRow label="Driver No" value={sheet.driverNo} />
          </div>

          {/* Section: Manual Closure */}
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                color: "#00A938",
                borderLeft: "3px solid #00A938",
                paddingLeft: "8px",
                marginBottom: "10px",
              }}
            >
              Manual Closure
            </div>
            {sheet.is_manually_closed ? (
              <>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    background: "#fdecea",
                    border: "1px solid #f5c2c7",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    marginBottom: "10px",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#b3261e",
                  }}
                >
                  <span style={{ fontSize: "14px" }}>⚠</span> Manually Closed
                </div>
                <DetailRow
                  label="Manual Close Reason"
                  value={sheet.manual_closure_reason}
                />
                <DetailRow
                  label="Manually Closed By"
                  value={sheet.manual_closed_by_name}
                />
              </>
            ) : (
              <div
                style={{ fontSize: "13px", color: "#888", fontStyle: "italic" }}
              >
                Not manually closed
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid #e9ecef",
            display: "flex",
            justifyContent: "flex-end",
            flexShrink: 0,
            backgroundColor: "#f8f9fa",
          }}
        >
          <button
            onClick={onClose}
            className="btn btn-secondary btn-sm"
            style={{ minWidth: "80px" }}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const TripDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [selectedTruckSheet, setSelectedTruckSheet] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedReachTime, setSelectedReachTime] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedStageKey, setSelectedStageKey] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sheets, setSheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // ── View More Modal state ──
  const [viewMoreSheet, setViewMoreSheet] = useState(null);

  // ── FIX: track whether initial mount fetch has already been done ──
  const isInitialized = useRef(false);

  // ── Async search hooks for the 4 debounced dropdowns ──
  const vehicleSearch = useAsyncSearch(fetchVehicleOptions, 1000);
  const sourceSearch = useAsyncSearch(fetchGeofenceOptions, 1000);
  const destinationSearch = useAsyncSearch(fetchGeofenceOptions, 1000);

  const fetchChallanOptionsWithStage = useCallback(
    (query, signal) => fetchChallanOptions(query, signal, selectedStageKey),
    [selectedStageKey],
  );

  const challanSearch = useAsyncSearch(
    fetchChallanOptionsWithStage,
    1000,
    selectedStageKey,
  );

  // ── Synchronous dropdown states (district, stage) ──
  const [districtOptions, setDistrictOptions] = useState([]);
  const [stageOptions, setStageOptions] = useState([]);
  const [districtLoading, setDistrictLoading] = useState(true);
  const [stageLoading, setStageLoading] = useState(true);

  // Static options
  const statusOptions = [
    { value: "running", label: "Running" },
    { value: "completed", label: "Completed" },
  ];
  const reachTimeOptions = [
    { value: "delayed", label: "Delayed" },
    { value: "eta", label: "On ETA" },
  ];

  const pageSize = 10;

  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  useEffect(() => {
    setSelectedTruckSheet(null);
  }, [selectedStageKey]);

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return "↕";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  // ── Data fetch ──────────────────────────────────────────────────────────────
  const fetchFilteredTruckSheets = useCallback(
    async (filters, page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.append("page", page.toString());
        params.append("size", pageSize.toString());

        if (filters.challanNo) params.append("challanNo", filters.challanNo);
        if (filters.vehicleNo) params.append("vehicleNo", filters.vehicleNo);
        if (filters.sourceId) params.append("sourceId", filters.sourceId);
        if (filters.destinationId)
          params.append("destinationId", filters.destinationId);
        if (filters.status) params.append("status", filters.status);
        if (filters.reachedTime)
          params.append("reached_time", filters.reachedTime);
        if (filters.districtId) params.append("districtId", filters.districtId);
        if (filters.stageKey) params.append("stage_key", filters.stageKey);
        if (filters.search && filters.search.trim())
          params.append("search", filters.search);
        if (filters.fromDate)
          params.append("fromdate", `${filters.fromDate}T00:00:00`);
        if (filters.toDate)
          params.append("todate", `${filters.toDate}T23:59:59`);

        const response = await api.get(`/trucksheet/list?${params.toString()}`);
        if (
          response.data?.status === "success" &&
          Array.isArray(response.data.data)
        ) {
          setSheets(response.data.data);
          setTotalCount(
            response.data.pagination?.total_items || response.data.total || 0,
          );
        } else {
          throw new Error(response.data?.message || "Invalid response format.");
        }
      } catch (e) {
        console.error("Error fetching truck sheets:", e);
        setError(e.message || "Failed to fetch data.");
        setSheets([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [pageSize],
  );

  // ── Static dropdowns ────────────────────────────────────────────────────────
  const fetchDistrictData = useCallback(async () => {
    setDistrictLoading(true);
    try {
      const response = await api.get("/district/list");
      if (Array.isArray(response.data)) {
        setDistrictOptions(
          response.data.map((d) => ({
            value: d.code,
            label: d.name,
          })),
        );
      }
    } catch (e) {
      console.error("Error fetching district data:", e);
      setDistrictOptions([]);
    } finally {
      setDistrictLoading(false);
    }
  }, []);

  const fetchStages = useCallback(async () => {
    setStageLoading(true);
    try {
      const response = await api.get("/stages");
      if (
        response.data?.status === "success" &&
        Array.isArray(response.data.data)
      ) {
        setStageOptions(
          response.data.data.map((s) => ({
            value: s.stage_key,
            label: `${s.description}(${s.name})`,
          })),
        );
      }
    } catch (e) {
      console.error("Error fetching stages:", e);
      setStageOptions([]);
    } finally {
      setStageLoading(false);
    }
  }, []);

  // ── Init ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchDistrictData();
    fetchStages();
  }, [fetchDistrictData, fetchStages]);

  useEffect(() => {
    const fromParam = searchParams.get("fromDate");
    const toParam = searchParams.get("toDate");
    const statusParam = searchParams.get("status");
    const reachedTimeParam = searchParams.get("reached_time");
    const districtParam = searchParams.get("districtId");
    const stageKeyParam = searchParams.get("stage_key");
    const showAllParam = searchParams.get("showAll");
    const isShowAll = showAllParam === "true";

    let initialFrom = null;
    let initialTo = null;
    if (!isShowAll) {
      initialFrom = fromParam || getTodayDateString();
      initialTo = toParam || getTodayDateString();
    }

    const initialStatus = statusParam || null;
    const initialReachTime = reachedTimeParam || null;
    const initialDistrict = districtParam ? parseInt(districtParam, 10) : null;
    const initialStageKey = stageKeyParam || null;

    setFromDate(initialFrom);
    setToDate(initialTo);
    setSelectedStatus(initialStatus);
    setSelectedReachTime(initialReachTime);
    setSelectedDistrict(initialDistrict);
    setSelectedStageKey(initialStageKey);

    if (!isInitialized.current) {
      isInitialized.current = true;
      fetchFilteredTruckSheets(
        {
          fromDate: initialFrom,
          toDate: initialTo,
          status: initialStatus,
          reachedTime: initialReachTime,
          districtId: initialDistrict,
          stageKey: initialStageKey,
          search: "",
        },
        1,
      );
    }
  }, [searchParams, fetchFilteredTruckSheets]);

  // ── Pagination ──────────────────────────────────────────────────────────────
  const handlePageChange = useCallback(
    (newPage) => {
      setCurrentPage(newPage);
      fetchFilteredTruckSheets(
        {
          fromDate,
          toDate,
          challanNo: selectedTruckSheet,
          vehicleNo: selectedVehicle,
          sourceId: selectedSource,
          destinationId: selectedDestination,
          status: selectedStatus,
          reachedTime: selectedReachTime,
          districtId: selectedDistrict,
          stageKey: selectedStageKey,
          search: searchTerm,
        },
        newPage,
      );
    },
    [
      fetchFilteredTruckSheets,
      fromDate,
      toDate,
      selectedTruckSheet,
      selectedVehicle,
      selectedSource,
      selectedDestination,
      selectedStatus,
      selectedReachTime,
      selectedDistrict,
      selectedStageKey,
      searchTerm,
    ],
  );

  const handleSubmitClick = () => {
    setCurrentPage(1);

    const newParams = new URLSearchParams(searchParams);
    if (fromDate) newParams.set("fromDate", fromDate);
    else newParams.delete("fromDate");
    if (toDate) newParams.set("toDate", toDate);
    else newParams.delete("toDate");
    if (selectedStatus) newParams.set("status", selectedStatus);
    else newParams.delete("status");
    if (selectedReachTime) newParams.set("reached_time", selectedReachTime);
    else newParams.delete("reached_time");
    if (selectedDistrict) newParams.set("districtId", selectedDistrict);
    else newParams.delete("districtId");
    if (selectedStageKey) newParams.set("stage_key", selectedStageKey);
    else newParams.delete("stage_key");
    if (!fromDate && !toDate) newParams.set("showAll", "true");
    else newParams.delete("showAll");
    setSearchParams(newParams);

    fetchFilteredTruckSheets(
      {
        fromDate,
        toDate,
        challanNo: selectedTruckSheet,
        vehicleNo: selectedVehicle,
        sourceId: selectedSource,
        destinationId: selectedDestination,
        status: selectedStatus,
        reachedTime: selectedReachTime,
        districtId: selectedDistrict,
        stageKey: selectedStageKey,
        search: searchTerm,
      },
      1,
    );
  };

  const handleResetClick = () => {
    const isShowAll = searchParams.get("showAll") === "true";
    setSelectedTruckSheet(null);
    setSelectedVehicle(null);
    setSelectedSource(null);
    setSelectedDestination(null);
    setSelectedStatus(null);
    setSelectedReachTime(null);
    setSelectedDistrict(null);
    setSelectedStageKey(null);
    setSearchTerm("");
    setCurrentPage(1);

    let newParams;
    if (isShowAll) {
      setFromDate(null);
      setToDate(null);
      newParams = new URLSearchParams();
      newParams.set("showAll", "true");
      fetchFilteredTruckSheets({ search: "" }, 1);
    } else {
      const today = getTodayDateString();
      setFromDate(today);
      setToDate(today);
      newParams = new URLSearchParams();
      newParams.set("fromDate", today);
      newParams.set("toDate", today);
      fetchFilteredTruckSheets(
        { fromDate: today, toDate: today, search: "" },
        1,
      );
    }
    setSearchParams(newParams);
  };

  // AFTER
  const handleViewRoute = (tripId, sheet) => {
    sessionStorage.setItem(`trip_${tripId}`, JSON.stringify(sheet));
    window.open(`/tripreport?tripId=${encodeURIComponent(tripId)}`, "_blank");
  };

  // ── Sorting ─────────────────────────────────────────────────────────────────
  const sortedSheets = useMemo(() => {
    let sortableItems = [...sheets];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key])
          return sortConfig.direction === "asc" ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key])
          return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [sheets, sortConfig]);

  const totalPages = Math.ceil(totalCount / pageSize);
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  const getPageNumbers = useMemo(() => {
    const maxVisible = 5;
    const pages = [];
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      let start = Math.max(1, currentPage - Math.floor((maxVisible - 1) / 2));
      let end = Math.min(totalPages, start + maxVisible - 1);
      if (end - start + 1 < maxVisible)
        start = Math.max(1, end - maxVisible + 1);
      for (let i = start; i <= end; i++) pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  // ── Export ──────────────────────────────────────────────────────────────────
  const handleExportExcel = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (fromDate) params.append("fromdate", `${fromDate}T00:00:00`);
      if (toDate) params.append("todate", `${toDate}T23:59:59`);
      if (selectedTruckSheet) params.append("challanNo", selectedTruckSheet);
      if (selectedVehicle) params.append("vehicleNo", selectedVehicle);
      if (selectedSource) params.append("sourceId", selectedSource);
      if (selectedDestination)
        params.append("destinationId", selectedDestination);
      if (selectedStatus) params.append("status", selectedStatus);
      if (selectedReachTime) params.append("reached_time", selectedReachTime);
      if (selectedDistrict) params.append("districtId", selectedDistrict);
      if (selectedStageKey) params.append("stage_key", selectedStageKey);
      if (searchTerm && searchTerm.trim()) params.append("search", searchTerm);

      const response = await api.get(
        `/trucksheet/trucksheet/export-excel?${params.toString()}`,
        { responseType: "blob" },
      );

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, `TruckSheets_${getTodayDateString()}.xlsx`);
    } catch (e) {
      console.error("Export failed:", e);
      toast.error("Failed to export Excel. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });
    doc.setFontSize(14);
    doc.text("Truck Sheet Details Report", 40, 40);
    const headers = [
      [
        "S.No",
        "Challan No",
        "Trip ID",
        "Vehicle No",
        "Source ID",
        "Source Location",
        "Destination ID",
        "Destination Location",
        "Trip Start Time",
        "Trip End Time",
        "Status",
        "ETA Duration",
        "ETA Distance",
        "Total Distance (KM's)",
        "Total Duration (Hours)",
        "Item",
        "Qty (Mt)",
        "Driver Name",
        "Driver No",
        "Manual Close Reason",
        "Manually Closed By",
        "Route",
      ],
    ];
    const rows = sortedSheets.map((sheet, index) => [
      index + 1,
      sheet.challanNo,
      sheet.trip_id || "-",
      sheet.vehicleNo,
      sheet.sourceId,
      sheet.sourceLocation || "-",
      sheet.destinationId,
      sheet.destinationLocation || "-",
      formatDateTime(sheet.start_time),
      formatDateTime(sheet.reach_time),
      sheet.status,
      sheet.eta || "-",
      formatDistance(sheet.route_distance),
      sheet.total_kms,
      sheet.total_duration_hours,
      sheet.item,
      sheet.qty,
      sheet.driverName,
      sheet.driverNo,
      sheet.is_manually_closed ? sheet.manual_closure_reason || "-" : "-",
      sheet.is_manually_closed ? sheet.manual_closed_by_name || "-" : "-",
    ]);
    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 60,
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [0, 169, 56] },
      columnStyles: { 0: { cellWidth: 24 } },
    });
    doc.save(`TruckSheets_${getTodayDateString()}.pdf`);
  };

  // ── Row render ──────────────────────────────────────────────────────────────
  const renderPaginatedRows = useMemo(() => {
    if (sortedSheets.length === 0) return [];
    const rows = [];
    let i = 0;
    while (i < sortedSheets.length) {
      const currentSheet = sortedSheets[i];
      const vehicleNo = currentSheet.vehicleNo ?? "unknown";
      const sourceId = currentSheet.sourceId ?? "unknown";
      const stageKey = currentSheet.stage_key ?? "unknown";
      const startTime = currentSheet.start_time ?? "unknown";
      const groupKey = `${vehicleNo}-${sourceId}-${stageKey}-${startTime}`;

      let groupSize = 0;
      for (let j = i; j < sortedSheets.length; j++) {
        const nextSheet = sortedSheets[j];
        const nextKey = `${nextSheet.vehicleNo ?? "unknown"}-${nextSheet.sourceId ?? "unknown"}-${nextSheet.stage_key ?? "unknown"}-${nextSheet.start_time ?? "unknown"}`;
        if (nextKey === groupKey) groupSize++;
        else break;
      }

      const statusFirst = currentSheet.status;
      rows.push(
        <tr key={`group-${groupKey}-first-${currentSheet.id || i}`}>
          <td>{startItem + i}</td>
          <td>{currentSheet.challanNo || "-"}</td>
          <td rowSpan={groupSize}>{currentSheet.trip_id || "-"}</td>
          <td>{currentSheet.vehicleNo || "-"}</td>
          <td>{currentSheet.sourceId ?? "-"}</td>
          <td>{currentSheet.destinationId ?? "-"}</td>
          <td>{formatDateTime(currentSheet.start_time)}</td>
          <td>{formatDateTime(currentSheet.reach_time)}</td>
          <td>
            <div className="d-flex flex-column align-items-start gap-1">
              <span
                className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
                style={{
                  backgroundColor:
                    statusFirst === "running" ? "#fff4e5" : "#e6f4ea",
                  color: statusFirst === "running" ? "#b3261e" : "#188038",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    backgroundColor:
                      statusFirst === "running" ? "#b3261e" : "#188038",
                    borderRadius: "50%",
                    marginRight: "6px",
                  }}
                />
                {statusFirst === "running" ? "Running" : "Completed"}
              </span>
              {/* {currentSheet.is_manually_closed && (
                <span
                  className="d-inline-flex align-items-center gap-1 rounded"
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    padding: "2px 6px",
                    color: "#b3261e",
                    backgroundColor: "#fdecea",
                    border: "1px solid #f5c2c7",
                  }}
                >
                  Manually Closed
                </span>
              )} */}
            </div>
          </td>
          {/* Actions */}
          <td rowSpan={groupSize}>
            <div className="d-flex flex-column gap-1 align-items-center">
              <button
                className="btn btn-sm btn-outline-primary"
                title="View Route"
                onClick={() =>
                  handleViewRoute(currentSheet.trip_id, currentSheet)
                }
              >
                <i className="bx bx-map-alt"></i>
              </button>
            </div>
          </td>
          <td>
            <div className="d-flex flex-column gap-1 align-items-center">
              <button
                className="btn btn-sm btn-outline-info"
                onClick={() => setViewMoreSheet(currentSheet)}
                style={{
                  width: "30px",
                  height: "30px",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
                onMouseEnter={(e) => {
                  const tip = e.currentTarget.querySelector(".vmore-tip");
                  if (tip) tip.style.opacity = "1";
                }}
                onMouseLeave={(e) => {
                  const tip = e.currentTarget.querySelector(".vmore-tip");
                  if (tip) tip.style.opacity = "0";
                }}
              >
                <i className="bx bx-info-circle" style={{ fontSize: "15px" }} />
                <span
                  className="vmore-tip"
                  style={{
                    position: "absolute",
                    bottom: "110%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    backgroundColor: "#333",
                    color: "#fff",
                    fontSize: "11px",
                    padding: "3px 8px",
                    borderRadius: "4px",
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                    opacity: 0,
                    transition: "opacity 0.15s ease",
                    zIndex: 9999,
                  }}
                >
                  View More
                </span>
              </button>
            </div>
          </td>
        </tr>,
      );

      for (let k = 1; k < groupSize; k++) {
        const subSheet = sortedSheets[i + k];
        const statusSub = subSheet.status;
        rows.push(
          <tr key={`group-${groupKey}-sub-${k}-${subSheet.id || i + k}`}>
            <td>{startItem + i + k}</td>
            <td>{subSheet.challanNo || "-"}</td>
            <td>{subSheet.vehicleNo || "-"}</td>
            <td>{subSheet.sourceId ?? "-"}</td>
            <td>{subSheet.destinationId ?? "-"}</td>
            <td>{formatDateTime(subSheet.start_time)}</td>
            <td>{formatDateTime(subSheet.reach_time)}</td>
            <td>
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center px-2 py-1 rounded-pill"
                  style={{
                    backgroundColor:
                      statusSub === "running" ? "#fff4e5" : "#e6f4ea",
                    color: statusSub === "running" ? "#b3261e" : "#188038",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      backgroundColor:
                        statusSub === "running" ? "#b3261e" : "#188038",
                      borderRadius: "50%",
                      marginRight: "6px",
                    }}
                  />
                  {statusSub === "running" ? "Running" : "Completed"}
                </span>
                {subSheet.is_manually_closed && (
                  <span
                    title="Manually closed"
                    style={{
                      fontSize: "16px",
                      color: "#b3261e",
                    }}
                  >
                    ⚠
                  </span>
                )}
              </div>
            </td>
            {/* No action cell — covered by rowSpan of the first row */}
          </tr>,
        );
      }
      i += groupSize;
    }
    return rows;
  }, [sortedSheets, startItem, handleViewRoute]);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-container mb-5">
      <div className="p-3 mb-5">
        {/* ── Filter Bar ── */}
        <div className="row mb-3 g-2 align-items-center justify-content-start p-3 border rounded bg-light">
          {/* From Date */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate || ""}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          {/* To Date */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate || ""}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          {/* Challan Type (Stage) - static */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Challan Type</label>
            <Select
              options={stageOptions}
              value={
                stageOptions.find((o) => o.value === selectedStageKey) || null
              }
              onChange={(opt) => setSelectedStageKey(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="stage-key-select"
              isLoading={stageLoading}
            />
          </div>

          {/* Challan No */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Challan No</label>
            <Select
              options={challanSearch.options}
              value={
                selectedTruckSheet
                  ? { value: selectedTruckSheet, label: selectedTruckSheet }
                  : null
              }
              onChange={(opt) => setSelectedTruckSheet(opt?.value ?? null)}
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
            <label className="form-label fs-12 fw-bold">Vehicle No</label>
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

          {/* Source ID */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Source ID</label>
            <Select
              options={sourceSearch.options}
              value={
                selectedSource
                  ? sourceSearch.options.find(
                      (o) => o.value === selectedSource,
                    ) || {
                      value: selectedSource,
                      label: selectedSource,
                    }
                  : null
              }
              onChange={(opt) => setSelectedSource(opt?.value ?? null)}
              onInputChange={sourceSearch.onInputChange}
              inputValue={sourceSearch.inputValue}
              isLoading={sourceSearch.isLoading}
              isClearable
              isSearchable
              filterOption={null}
              placeholder="Type to search…"
              noOptionsMessage={sourceSearch.noOptionsMessage}
              loadingMessage={() => "Searching…"}
              styles={customSelectStyles}
              classNamePrefix="source-select"
            />
          </div>

          {/* Destination ID */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Destination ID</label>
            <Select
              options={destinationSearch.options}
              value={
                selectedDestination
                  ? destinationSearch.options.find(
                      (o) => o.value === selectedDestination,
                    ) || {
                      value: selectedDestination,
                      label: selectedDestination,
                    }
                  : null
              }
              onChange={(opt) => setSelectedDestination(opt?.value ?? null)}
              onInputChange={destinationSearch.onInputChange}
              inputValue={destinationSearch.inputValue}
              isLoading={destinationSearch.isLoading}
              isClearable
              isSearchable
              filterOption={null}
              placeholder="Type to search…"
              noOptionsMessage={destinationSearch.noOptionsMessage}
              loadingMessage={() => "Searching…"}
              styles={customSelectStyles}
              classNamePrefix="destination-select"
            />
          </div>

          {/* District */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">District</label>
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

          {/* Status */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Status</label>
            <Select
              options={statusOptions}
              value={
                statusOptions.find((o) => o.value === selectedStatus) || null
              }
              onChange={(opt) => setSelectedStatus(opt?.value ?? null)}
              isClearable
              isSearchable
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="status-select"
            />
          </div>

          {/* Reach Time */}
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Reach Time</label>
            <Select
              options={reachTimeOptions}
              value={
                reachTimeOptions.find((o) => o.value === selectedReachTime) ||
                null
              }
              onChange={(opt) => setSelectedReachTime(opt?.value ?? null)}
              isClearable
              isSearchable
              isDisabled={selectedStatus === "running"}
              placeholder="All"
              styles={customSelectStyles}
              classNamePrefix="reach-time-select"
            />
          </div>

          {/* Submit / Reset */}
          <div className="col-md-2 d-flex gap-1 align-items-end mt-3">
            <button
              className="btn btn-primary btn-sm mt-4"
              onClick={handleSubmitClick}
              disabled={loading}
            >
              {loading ? "Searching..." : "Submit"}
            </button>
            <button
              className="btn btn-secondary btn-sm mt-4 me-1"
              onClick={handleResetClick}
            >
              <i className="bx bx-reset"></i>
            </button>
          </div>
        </div>

        {/* ── Table Card ── */}
        <div className="row g-2 mb-3 p-3 bg-light rounded border mb-10">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex gap-2">
              <button
                onClick={handleExportExcel}
                className="btn btn-success btn-sm me-2"
                disabled={loading || sortedSheets.length === 0}
              >
                <i className="bx bxs-spreadsheet me-1"></i> Excel
              </button>
            </div>
          </div>

          <div className="card1">
            <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>S.No</th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("challanNo")}
                    >
                      Challan No {getSortIndicator("challanNo")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("trip_id")}
                    >
                      Trip ID {getSortIndicator("trip_id")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("vehicleNo")}
                    >
                      Vehicle No {getSortIndicator("vehicleNo")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("sourceId")}
                    >
                      Source ID {getSortIndicator("sourceId")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("destinationId")}
                    >
                      Destination ID {getSortIndicator("destinationId")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("start_time")}
                    >
                      Trip Start Time {getSortIndicator("start_time")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("reach_time")}
                    >
                      Trip End Time {getSortIndicator("reach_time")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("status")}
                    >
                      Status {getSortIndicator("status")}
                    </th>
                    <th>Track</th>
                    <th>Info</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="text-center py-4">
                        <img
                          src={LoaderGif}
                          alt="Loading..."
                          style={{ height: "40px" }}
                        />
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={10} className="text-center py-4 text-danger">
                        Error: {error}
                      </td>
                    </tr>
                  ) : sortedSheets.length > 0 ? (
                    renderPaginatedRows
                  ) : (
                    <tr>
                      <td colSpan={10} className="text-center py-4">
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {!loading && totalCount > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div className="text-muted fs-13">
                {totalCount === 0
                  ? "No items"
                  : `Showing ${startItem} to ${endItem} of ${totalCount} entries`}
              </div>
              {totalPages > 1 && (
                <div className="d-flex justify-content-center">
                  <div
                    className="btn-group"
                    role="group"
                    aria-label="Pagination Buttons"
                  >
                    <button
                      className="btn btn-outline-primary btn-sm"
                      disabled={currentPage === 1}
                      onClick={() =>
                        handlePageChange(Math.max(1, currentPage - 1))
                      }
                    >
                      Previous
                    </button>
                    {[1, 2].map(
                      (pno) =>
                        pno <= totalPages && (
                          <button
                            key={pno}
                            className={`btn btn-sm ${pno === currentPage ? "btn-primary" : "btn-outline-primary"}`}
                            onClick={() => handlePageChange(pno)}
                          >
                            {pno}
                          </button>
                        ),
                    )}
                    {totalPages > 4 && currentPage > 3 && (
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled
                      >
                        ...
                      </button>
                    )}
                    {getPageNumbers.slice(2, -2).map((pno) => (
                      <button
                        key={pno}
                        className={`btn btn-sm ${pno === currentPage ? "btn-primary" : "btn-outline-primary"}`}
                        onClick={() => handlePageChange(pno)}
                      >
                        {pno}
                      </button>
                    ))}
                    {totalPages > 4 && currentPage < totalPages - 2 && (
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled
                      >
                        ...
                      </button>
                    )}
                    {[totalPages - 1, totalPages].map(
                      (pno) =>
                        pno > 2 && (
                          <button
                            key={pno}
                            className={`btn btn-sm ${pno === currentPage ? "btn-primary" : "btn-outline-primary"}`}
                            onClick={() => handlePageChange(pno)}
                          >
                            {pno}
                          </button>
                        ),
                    )}
                    <button
                      className="btn btn-outline-primary btn-sm"
                      disabled={currentPage === totalPages}
                      onClick={() =>
                        handlePageChange(Math.min(totalPages, currentPage + 1))
                      }
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── View More Modal ── */}
      {viewMoreSheet && (
        <ViewMoreModal
          sheet={viewMoreSheet}
          onClose={() => setViewMoreSheet(null)}
        />
      )}

      <Footer />
    </div>
  );
};

export default TripDetails;
