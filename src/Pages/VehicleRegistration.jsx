//*  another way of solving excel\

// import React, { useState, useEffect, useMemo } from "react";
// import Select from "react-select";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import LoaderGif from "../assets/images/loading.gif";
// import api from "../Apicalling/api";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { jsPDF } from "jspdf";
// import autoTable from "jspdf-autotable";
// import Footer from "../Components/Footer";

// const getTodayDateString = () => new Date().toISOString().split("T")[0];
// const pad2 = (n) => String(n).padStart(2, "0");
// const formatDisplayDateTime = (s) => {
//   if (!s) return "N/A";
//   const d = new Date(s);
//   if (isNaN(d)) return "N/A";
//   return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(
//     d.getDate()
//   )} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
// };
// const toParamT = (date) =>
//   `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
//     date.getDate()
//   )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(
//     date.getSeconds()
//   )}`;
// const dayStartT = (dateStr) => {
//   const d = new Date(dateStr);
//   d.setHours(0, 0, 0, 0);
//   return toParamT(d);
// };
// const dayEndT = (dateStr) => {
//   const d = new Date(dateStr);
//   d.setHours(23, 59, 59, 999);
//   return toParamT(d);
// };

// const VehicleRegistration = () => {
//   // State variables...
//   const [fromDate, setFromDate] = useState(getTodayDateString());
//   const [toDate, setToDate] = useState(getTodayDateString());
//   const [selectedVehicleRegNo, setSelectedVehicleRegNo] = useState(null);
//   const [selectedDistrictId, setSelectedDistrictId] = useState(null);
//   const [allVehicles, setAllVehicles] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [vehicleRegNoOptions, setVehicleRegNoOptions] = useState([]);
//   const [districtNameOptions, setDistrictNameOptions] = useState([]);
//   const [deviceTypeOptions, setDeviceTypeOptions] = useState([]);
//   const [page, setPage] = useState(1);
//   const limit = 10;
//   const [isAccordionOpen, setIsAccordionOpen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [formData, setFormData] = useState({
//     id: null,
//     vehicleNo: "",
//     imeiNo: "",
//     deviceType: "",
//     district: "",
//     districtId: "",
//     driverName: "",
//     driverNo: "",
//     phoneNumber: "",
//     license: "",
//   });
//   const [formLoading, setFormLoading] = useState(false);
//   const [apiToken, setApiToken] = useState("");
//   const [sortConfig, setSortConfig] = useState({
//     key: "created_at",
//     direction: "desc",
//   });
//   const [districtLoading, setDistrictLoading] = useState(false);

//   // API Fetching... (no changes here, same as previous correct version)
//   const fetchVehicles = async ({
//     token,
//     fromDate: f,
//     toDate: t,
//     vehicleNo,
//     districtId,
//   }) => {
//     // if (!token) {
//     //   toast.error("API Token not available. Please re-login.");
//     //   setLoading(false);
//     //   return;
//     // }
//     setLoading(true);
//     setError("");
//     try {
//       const params = new URLSearchParams();
//       // params.append("token", token);
//       params.append("fromdate", dayStartT(f));
//       params.append("todate", dayEndT(t));
//       if (vehicleNo) params.append("vehicleNo", vehicleNo);
//       if (districtId) {
//         const distOption = districtNameOptions.find(
//           (o) => o.value === districtId
//         );
//         if (distOption) params.append("district", distOption.label);
//       }
//       const res = await api.get(`vehicle/list?${params.toString()}`);
//       if (res.data.status === "success" && Array.isArray(res.data.data)) {
//         setAllVehicles(
//           res.data.data.sort(
//             (a, b) => new Date(b.created_at) - new Date(a.created_at)
//           )
//         );
//       } else {
//         throw new Error(res.data.message || "Invalid response from server");
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message || err.message || "Failed to load vehicles"
//       );
//       setAllVehicles([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const initialize = async () => {
//       setLoading(true);
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       const token = userData?.api_token;
//       if (token) {
//         setApiToken(token);}
//       try {
//         await Promise.all([
//           api.get("district/list").then((res) => {
//             if (Array.isArray(res.data))
//               setDistrictNameOptions(
//                 res.data.map((d) => ({ value: d.id, label: d.name }))
//               );
//           }),
//           api.get("vehicle_names").then((res) => {
//             if (res.data?.status === "success" && Array.isArray(res.data.data))
//               setVehicleRegNoOptions(
//                 res.data.data
//                   .filter(Boolean)
//                   .map((no) => ({ value: no.vehicleNo, label: no.vehicleNo }))
//               );
//           }),
//           import("../data/deviceTypeOptions.json").then((mod) => {
//             const dt = mod?.default ?? [];
//             if (dt.length > 0)
//               setDeviceTypeOptions(
//                 dt.map((item) =>
//                   typeof item === "string" ? { value: item, label: item } : item
//                 )
//               );
//           }),
//         ]);
//         await fetchVehicles({
//           token,
//           fromDate: getTodayDateString(),
//           toDate: getTodayDateString(),
//         });
//       } catch (err) {
//         toast.error("Failed to load initial page data.");
//         setError("Could not load initial data.");
//       }
//       // } else {
//       //   // toast.error("User API token not found. Please log in again.");
//       //   // setError("Authentication token is missing.");
//       // }
//       setLoading(false);
//     };
//     initialize();
//   }, []);

//   // Memoized data processing
//   const districtIdToName = useMemo(
//     () =>
//       districtNameOptions.reduce(
//         (acc, d) => ({ ...acc, [d.value]: d.label }),
//         {}
//       ),
//     [districtNameOptions]
//   );

//   const searchedVehicles = useMemo(() => {
//     const s = searchTerm.trim().toLowerCase();
//     if (!s) return allVehicles;
//     return allVehicles.filter((v) =>
//       [
//         v.vehicleNo,
//         v.imeiNo,
//         v.deviceType,
//         v.district,
//         v.driverName,
//         v.driverNo,
//         v.license,
//       ].some((val) =>
//         String(val || "")
//           .toLowerCase()
//           .includes(s)
//       )
//     );
//   }, [allVehicles, searchTerm]);

//   // *** FIX: Re-introduced sorting logic ***
//   const sortedVehicles = useMemo(() => {
//     let sortableItems = [...searchedVehicles];
//     if (sortConfig.key !== null) {
//       sortableItems.sort((a, b) => {
//         if (a[sortConfig.key] < b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? -1 : 1;
//         }
//         if (a[sortConfig.key] > b[sortConfig.key]) {
//           return sortConfig.direction === "asc" ? 1 : -1;
//         }
//         return 0;
//       });
//     }
//     return sortableItems;
//   }, [searchedVehicles, sortConfig]);

//   // Pagination now works on sorted and searched data
//   const totalItems = sortedVehicles.length;
//   const totalPages = Math.max(1, Math.ceil(totalItems / limit));
//   const paginatedVehicles = useMemo(
//     () => sortedVehicles.slice((page - 1) * limit, page * limit),
//     [sortedVehicles, page, limit]
//   );
//   const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
//   const endItem = Math.min(page * limit, totalItems);

//   // Form handlers... (no changes here)
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     if (name === "phoneNumber" || name === "driverNo") {
//       setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "") }));
//     } else {
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     }
//   };
//   const handleSelectChange = (name, option) =>
//     setFormData((prev) => ({ ...prev, [name]: option ? option.value : "" }));
//   const handleDistrictSelect = (option) =>
//     setFormData((prev) => ({
//       ...prev,
//       districtId: option ? String(option.value) : "",
//       district: option ? option.label : "",
//     }));

//   const validateForm = () => {
//     if (!formData.vehicleNo?.trim()) {
//       toast.error("Vehicle No is required");
//       return false;
//     }
//     if (!/^\d{15,}$/.test(formData.imeiNo?.trim())) {
//       toast.error("IMEI No must be 15 digits");
//       return false;
//     }
//     if (!formData.deviceType) {
//       toast.error("Device Type is required");
//       return false;
//     }
//     if (!formData.districtId) {
//       toast.error("District is required");
//       return false;
//     }
//     if (!/^\d{10}$/.test(formData.phoneNumber?.trim())) {
//       toast.error("Phone Number must be 10 digits");
//       return false;
//     }
//     return true;
//   };

//   const handleFormSubmit = async () => {
//     if (!validateForm()) return;
//     setFormLoading(true);
//     try {
//       if (!apiToken)
//         throw new Error("API token not found. Please log in again.");

//       const payload = {
//         token: apiToken,
//         vehicleNo: formData.vehicleNo.trim(),
//         imeiNo: formData.imeiNo.trim(),
//         deviceType: formData.deviceType,
//         district: formData.district,
//         districtId: Number(formData.districtId),
//         driverName: formData.driverName?.trim() || "0",
//         driverNo: formData.driverNo?.trim() || "0",
//         phone_number: formData.phoneNumber.trim(),
//         license: formData.license?.trim() || "0",
//       };

//       const res = await api.post(
//         "vehicle",
//         formData.id ? { ...payload, id: formData.id } : payload
//       );

//       if (res.data.status === "success") {
//         toast.success(formData.id ? "Vehicle updated!" : "Vehicle registered!");
//         resetForm();
//         await handleApplyClick();
//       } else {
//         throw new Error(res.data.message || "An unknown error occurred.");
//       }
//     } catch (err) {
//       const errorMsg =
//         err?.response?.data?.detail || // API’s "detail" message (e.g. Duplicate IMEI)
//         err?.response?.data?.message || // Fallback for other APIs
//         err.message || // JavaScript Error object
//         "Save failed"; // Default

//       toast.error(errorMsg);
//     } finally {
//       setFormLoading(false);
//     }
//   };

//   const resetForm = () => {
//     setFormData({
//       id: null,
//       vehicleNo: "",
//       imeiNo: "",
//       deviceType: "",
//       district: "",
//       districtId: "",
//       driverName: "",
//       driverNo: "",
//       phoneNumber: "",
//       license: "",
//     });
//     setIsAccordionOpen(false);
//   };
//   const resetfilter = () => {
//     setFormData({
//       id: null,
//       vehicleNo: "",
//       district: "",
//       fromDate: "",
//       toDate: "",
//     });
//     setIsAccordionOpen(false);
//   };
//   const handleEdit = (vehicle) => {
//     setFormData({
//       id: vehicle.id,
//       vehicleNo: vehicle.vehicleNo || "",
//       imeiNo: vehicle.imeiNo || "",
//       deviceType: vehicle.deviceType || "",
//       district: vehicle.district || districtIdToName[vehicle.districtId] || "",
//       districtId: vehicle.districtId ? String(vehicle.districtId) : "",
//       driverName: vehicle.driverName || "",
//       driverNo: vehicle.driverNo || "",
//       phoneNumber: vehicle.phone_number || "",
//       license: vehicle.license || "",
//     });
//     setIsAccordionOpen(true);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleApplyClick = async () => {
//     if (!fromDate || !toDate)
//       return toast.error("Please select From and To dates");
//     if (new Date(fromDate) > new Date(toDate))
//       return toast.error("From date cannot be after To date");
//     await fetchVehicles({
//       // token: apiToken,
//       fromDate,
//       toDate,
//       vehicleNo: selectedVehicleRegNo,
//       districtId: selectedDistrictId,
//     });
//     setPage(1);
//   };

//   const handleSort = (key) => {
//     let direction = "asc";
//     if (sortConfig.key === key && sortConfig.direction === "asc") {
//       direction = "desc";
//     }
//     setSortConfig({ key, direction });
//   };

//   const getSortIndicator = (key) => {
//     if (sortConfig.key !== key) return "↕";
//     return sortConfig.direction === "asc" ? "↑" : "↓";
//   };

//   // === EXPORT FUNCTIONS (CORRECTED) ===
//   const handleExportExcel = () => {
//     // *** FIX: Use the sortedVehicles variable which has all filters applied ***
//     const dataToExport = sortedVehicles.map((v, i) => ({
//       "S.No": i + 1,
//       "Vehicle No": v.vehicleNo || "N/A",
//       "IMEI No": v.imeiNo || "N/A",
//       "Device Type": v.deviceType || "N/A",
//       District: v.district || districtIdToName[v.districtId] || "N/A",
//       "Created Date": formatDisplayDateTime(
//         v.created_at || v.createdAt || v.updated_at
//       ),
//     }));

//     const ws = XLSX.utils.json_to_sheet(dataToExport);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Vehicles");
//     const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//     saveAs(new Blob([buf]), `Vehicles_${getTodayDateString()}.xlsx`);
//   };

//   const handleExportPDF = () => {
//     try {
//       const doc = new jsPDF("l", "pt", "a4");
//       const columns = [
//         "S.No",
//         "Vehicle No",
//         "IMEI No",
//         "Device Type",
//         "District",
//         "Created Date",
//       ];

//       // *** FIX: Use the sortedVehicles variable which has all filters applied ***
//       const rows = sortedVehicles.map((v, i) => [
//         i + 1,
//         v.vehicleNo || "N/A",
//         v.imeiNo || "N/A",
//         v.deviceType || "N/A",
//         v.district || districtIdToName[v.districtId] || "N/A",
//         formatDisplayDateTime(v.created_at || v.createdAt || v.updated_at),
//       ]);

//       doc.text("Vehicles Report", 40, 30);
//       autoTable(doc, {
//         head: [columns],
//         body: rows,
//         startY: 40,
//         styles: { fontSize: 8 },
//       });
//       doc.save(`Vehicles_${getTodayDateString()}.pdf`);
//     } catch (e) {
//       console.error("PDF Export Error:", e);
//       toast.error("Failed to export PDF");
//     }
//   };

//   // const customSelectStyles = {
//   //   control: (p) => ({ ...p, minHeight: 30, height: 30, fontSize: 12 }),
//   //   valueContainer: (p) => ({ ...p, height: 30, padding: "0 6px" }),
//   //   input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
//   //   indicatorsContainer: (p) => ({ ...p, height: 30 }),
//   //   dropdownIndicator: (p) => ({ ...p, padding: 4 }),
//   //   option: (p) => ({ ...p, fontSize: 12, padding: "6px 10px" }),
//   //   menu: (p) => ({ ...p, zIndex: 9999 }),
//   // };

//   const customSelectStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: 28,
//       height: 28,
//       fontSize: 12,
//     }),
//     valueContainer: (p) => ({
//       ...p,
//       height: 28,
//       padding: "0 6px",
//     }),
//     input: (p) => ({
//       ...p,
//       margin: 0,
//       fontSize: 12,
//     }),
//     indicatorsContainer: (p) => ({
//       ...p,
//       height: 28,
//     }),
//     dropdownIndicator: (p) => ({
//       ...p,
//       padding: 3,
//     }),
//     option: (p) => ({
//       ...p,
//       fontSize: 12,
//       padding: "4px 8px", // reduced vertical padding
//       lineHeight: "16px", // tighter line spacing
//     }),
//     menu: (p) => ({
//       ...p,
//       zIndex: 9999,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120, // optional: limit menu height
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//   };

//   return (
//     <div className="dashboard-container ">
//       <div className=" p-3 mb-5">
//         <ToastContainer
//           position="top-right"
//           autoClose={3000}
//           hideProgressBar={false}
//         />

//         {/* Accordion Form */}
//         <div className="card1 shadow-sm border-0 mb-3">
//           {/* Card Header */}
//           <div
//             className="card-header py-2 px-3 bgs-primary d-flex justify-content-between align-items-center"
//             style={{
//               color: "#fff",
//               fontWeight: "600",
//               fontSize: "15px",
//               borderTopLeftRadius: "6px",
//               borderTopRightRadius: "6px",
//             }}
//           >
//             <div>
//               <i className="bx bx-car me-2"></i>
//               {formData.id ? "Edit Vehicle" : "Register New Vehicle"}
//             </div>
//             <div className="fs-12 text-warning fw-bold">
//               API Token: <span className="text-light">{apiToken}</span>
//             </div>
//           </div>

//           {/* Card Body */}
//           <div className="card-body p-3 bg-light rounded-bottom border-top">
//             <div className="row g-3">
//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Vehicle No <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="vehicleNo"
//                   className="form-control form-control-sm"
//                   value={formData.vehicleNo}
//                   onChange={handleInputChange}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   IMEI No <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="imeiNo"
//                   className="form-control form-control-sm"
//                   value={formData.imeiNo}
//                   onChange={handleInputChange}
//                   minLength="15"
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Device Type <span className="text-danger">*</span>
//                 </label>
//                 <Select
//                   options={deviceTypeOptions}
//                   value={
//                     deviceTypeOptions.find(
//                       (o) => o.value === formData.deviceType
//                     ) || null
//                   }
//                   onChange={(opt) => handleSelectChange("deviceType", opt)}
//                   isClearable
//                   placeholder="Select Device"
//                   styles={customSelectStyles}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   District <span className="text-danger">*</span>
//                 </label>
//                 <Select
//                   options={districtNameOptions}
//                   value={
//                     formData.districtId
//                       ? districtNameOptions.find(
//                           (o) => o.value === Number(formData.districtId)
//                         )
//                       : null
//                   }
//                   onChange={handleDistrictSelect}
//                   isClearable
//                   placeholder="Select District"
//                   styles={customSelectStyles}
//                 />
//               </div>

//               <div className="col-12 col-sm-6 col-md-4 col-lg-2">
//                 <label className="form-label fs-12 fw-bold">
//                   Phone Number <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   name="phoneNumber"
//                   className="form-control form-control-sm"
//                   value={formData.phoneNumber}
//                   onChange={handleInputChange}
//                   maxLength="10"
//                 />
//               </div>
//                <div className="col-12 col-sm-6 col-md-4 col-lg-2 d-flex gap-1 align-items-end">
//                 <div className=" d-flex justify-content-start gap-2 mt-4 align-items-center">
//                   {/* <button
//                     className="btn btn-outline-secondary btn-sm"
//                     onClick={resetForm}
//                   >
//                     Cancel
//                   </button> */}
//                   <button
//                     className="btn btn-primary btn-sm"
//                     onClick={handleFormSubmit}
//                     disabled={formLoading}
//                   >
//                     {formLoading
//                       ? "Saving..."
//                       : formData.id
//                       ? "Update"
//                       : "Register "}
//                   </button>
//                 </div>
//               </div>
//               {/* Buttons */}
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="row g-2 mb-3 p-3 bg-light rounded border d-flex">
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">Vehicle No</label>
//             <Select
//               options={vehicleRegNoOptions}
//               value={
//                 vehicleRegNoOptions.find(
//                   (o) => o.value === selectedVehicleRegNo
//                 ) || null
//               }
//               onChange={(opt) => {
//                 setSelectedVehicleRegNo(opt?.value ?? null);
//                 setPage(1);
//               }}
//               isClearable
//               styles={customSelectStyles}
//               placeholder="All"
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">District</label>
//             <Select
//               options={districtNameOptions}
//               value={
//                 selectedDistrictId
//                   ? districtNameOptions.find(
//                       (o) => o.value === selectedDistrictId
//                     ) || null
//                   : null
//               }
//               onChange={(opt) => {
//                 setSelectedDistrictId(opt?.value ?? null);
//                 setPage(1);
//               }}
//               isClearable
//               styles={customSelectStyles}
//               isLoading={districtLoading}
//               placeholder={districtLoading ? "Loading..." : "Select District"}
//               noOptionsMessage={() =>
//                 districtError ? "Failed to load districts" : "No options"
//               }
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">From</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//               max={getTodayDateString()}
//             />
//           </div>
//           <div className="col-md-2">
//             <label className="form-label fs-12 fw-bold">To</label>
//             <input
//               type="date"
//               className="form-control form-control-sm"
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//               max={getTodayDateString()}
//             />
//           </div>
//           <div className="col-md-1 d-flex gap-1 align-items-end">
//             {/* <button
//               className="btn btn-outline-secondary btn-sm"
//               onClick={resetfilter}
//             >
//               Cancel
//             </button> */}
//             <button
//               className="btn btn-primary btn-sm"
//               onClick={handleApplyClick}
//               disabled={loading}
//             >
//               Submit
//             </button>
//           </div>
//         </div>

//         {/* Search and Export Buttons */}

//         {/* Table */}
//         <div className="card mt-3">
//           <div className="d-flex justify-content-between align-items-center mb-2">
//             {/* <h5 className="mb-0">Registered Vehicles</h5> */}
//             <div className="d-flex gap-2">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm"
//                 disabled={loading || totalItems === 0}
//               >
//                 <i className="bx bxs-spreadsheet me-1"></i> Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm"
//                 disabled={loading || totalItems === 0}
//               >
//                 <i className="bx bxs-file-pdf me-1"></i> PDF
//               </button>
//             </div>

//             <div className="d-flex gap-2">
//               <div style={{ minWidth: 200 }}>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search..."
//                   value={searchTerm}
//                   onChange={(e) => {
//                     setSearchTerm(e.target.value);
//                     setPage(1);
//                   }}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="table-responsive">
//             <table className="table table-bordered table-striped table-hover mb-0">
//               <thead className="table-dark">
//                 <tr>
//                   <th>S.No</th>
//                   {/* FIX: Added sorting handlers */}
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("vehicleNo")}
//                   >
//                     Vehicle No {getSortIndicator("vehicleNo")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("imeiNo")}
//                   >
//                     IMEI No {getSortIndicator("imeiNo")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("deviceType")}
//                   >
//                     Device Type {getSortIndicator("deviceType")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("district")}
//                   >
//                     District {getSortIndicator("district")}
//                   </th>
//                   <th
//                     style={{ cursor: "pointer" }}
//                     onClick={() => handleSort("created_at")}
//                   >
//                     Created Date {getSortIndicator("created_at")}
//                   </th>
//                   {/* <th>Action</th> */}
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan="7" className="text-center py-4">
//                       <img
//                         src={LoaderGif}
//                         alt="Loading..."
//                         style={{ height: 40 }}
//                       />
//                     </td>
//                   </tr>
//                 ) : error ? (
//                   <tr>
//                     <td colSpan="7" className="text-center text-danger py-3">
//                       {error}
//                     </td>
//                   </tr>
//                 ) : totalItems === 0 ? (
//                   <tr>
//                     <td colSpan="7" className="text-center py-4 text-muted">
//                       No vehicles found
//                     </td>
//                   </tr>
//                 ) : (
//                   paginatedVehicles.map((v, i) => (
//                     <tr key={v.id}>
//                       <td>{(page - 1) * limit + i + 1}</td>
//                       <td>{v.vehicleNo}</td>
//                       <td>{v.imeiNo}</td>
//                       <td>{v.deviceType}</td>
//                       <td>{v.district || districtIdToName[v.districtId]}</td>
//                       <td>{
//                       // formatDisplayDateTime
//                       (v.created_at)}</td>
//                       {/* <td>
//                       <button
//                         className="btn btn-sm btn-warning"
//                         onClick={() => handleEdit(v)}
//                       >
//                         <i className="bx bx-edit"></i>
//                       </button>
//                     </td> */}
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//             <div className="d-flex justify-content-between align-items-center">
//               <div className="text-muted fs-13">
//                 {totalItems === 0
//                   ? "No items"
//                   : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
//               </div>

//               {totalItems > 0 && (
//                 <div className="d-flex justify-content-center mt-3">
//                   <div
//                     className="btn-group"
//                     role="group"
//                     aria-label="Pagination Buttons"
//                   >
//                     {/* Previous Button */}
//                     <button
//                       className="btn btn-outline-primary btn-sm"
//                       disabled={page === 1}
//                       onClick={() => setPage((p) => Math.max(1, p - 1))}
//                     >
//                       Previous
//                     </button>

//                     {/* First two pages */}
//                     {[1, 2].map(
//                       (pno) =>
//                         pno <= totalPages && (
//                           <button
//                             key={pno}
//                             className={`btn btn-sm ${
//                               pno === page
//                                 ? "btn-primary"
//                                 : "btn-outline-primary"
//                             }`}
//                             onClick={() => setPage(pno)}
//                           >
//                             {pno}
//                           </button>
//                         )
//                     )}

//                     {/* Ellipsis (if more than 4 pages) */}
//                     {totalPages > 4 && (
//                       <button
//                         className="btn btn-outline-secondary btn-sm"
//                         disabled
//                       >
//                         ...
//                       </button>
//                     )}

//                     {/* Last two pages */}
//                     {[totalPages - 1, totalPages].map(
//                       (pno) =>
//                         pno > 2 && (
//                           <button
//                             key={pno}
//                             className={`btn btn-sm ${
//                               pno === page
//                                 ? "btn-primary"
//                                 : "btn-outline-primary"
//                             }`}
//                             onClick={() => setPage(pno)}
//                           >
//                             {pno}
//                           </button>
//                         )
//                     )}

//                     {/* Next Button */}
//                     <button
//                       className="btn btn-outline-primary btn-sm"
//                       disabled={page === totalPages}
//                       onClick={() =>
//                         setPage((p) => Math.min(totalPages, p + 1))
//                       }
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Pagination */}

//       </div>

//         <br />
//         <br />
//       <Footer />
//     </div>
//   );
// };

// export default VehicleRegistration;

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import LoaderGif from "../assets/images/loading.gif";
import api from "../Apicalling/api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Footer from "../Components/Footer";
import { Eye, RefreshCcw, Download, X, SquarePen } from "lucide-react";

const getTodayDateString = () => new Date().toISOString().split("T")[0];
const pad2 = (n) => String(n).padStart(2, "0");

const formatDisplayDateTime = (s) => {
  if (!s) return "—";
  if (s.match(/^\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2}$/)) {
    return s.replace(/:\d{2}$/, "");
  }
  const d = new Date(s);
  if (isNaN(d)) return "—";
  return `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const toParamT = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;

const dayStartT = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return toParamT(d);
};

const dayEndT = (dateStr) => {
  const d = new Date(dateStr);
  d.setHours(23, 59, 59, 999);
  return toParamT(d);
};

const reasonOptions = [
  {
    value: "Breakdown/ Mechanical Failure of vehicle",
    label: "Breakdown/ Mechanical Failure of vehicle",
  },
  {
    value: "Wrong Lat-Long of the vehicle",
    label: "Wrong Lat-Long of the vehicle",
  },
  { value: "Device Malfunction", label: "Device Malfunction" },
  { value: "Network error", label: "Network error" },
  {
    value: "Trip completed with different vehicle",
    label: "Trip completed with different vehicle",
  },
  { value: "others", label: "others" },
];

// ────────────────────────────────────────────────
//   Certificate Preview Modal Component
// ────────────────────────────────────────────────
const CertificatePreviewModal = ({ url, vehicleNo, onClose }) => {
  const [downloading, setDownloading] = useState(false);

  // Detect if the URL points to a PDF
  const isPdf =
    url?.toLowerCase().includes(".pdf") ||
    url?.toLowerCase().includes("application/pdf");

  // Derive filename + extension from the URL (strips query params)
  const getFileInfo = () => {
    const cleanUrl = url.split("?")[0];
    const urlExt = cleanUrl.split(".").pop().toLowerCase();
    const ext = ["pdf", "jpg", "jpeg", "png"].includes(urlExt) ? urlExt : "pdf";
    const fileName = `Certificate_${vehicleNo || "document"}.${ext}`;
    return { ext, fileName };
  };

  const handleDownload = async (url, vehicleNo) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();

      const ext = blob.type.includes("pdf")
        ? "pdf"
        : blob.type.includes("png")
          ? "png"
          : "jpg";

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Certificate_${vehicleNo}.${ext}`;
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.7)", zIndex: 1055 }}
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
        role="document"
        style={{ maxWidth: "900px" }}
      >
        <div className="modal-content rounded-4 overflow-hidden">
          {/* Header */}
          <div
            className="modal-header py-2 px-4"
            style={{ backgroundColor: "#0faa3b", color: "#fff" }}
          >
            <h6 className="modal-title mb-0 fw-semibold d-flex align-items-center gap-2">
              <Eye size={16} />
              Certificate — {vehicleNo || "Vehicle"}
            </h6>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              title="Close"
            />
          </div>

          {/* Body — Document Viewer */}
          <div
            className="modal-body p-0"
            style={{ backgroundColor: "#f1f3f5", minHeight: "520px" }}
          >
            {isPdf ? (
              // PDF viewer using <iframe>
              <iframe
                src={url}
                title="Certificate PDF"
                width="100%"
                style={{ height: "520px", border: "none", display: "block" }}
              />
            ) : (
              // Image viewer
              <div
                className="d-flex align-items-center justify-content-center"
                style={{ minHeight: "520px", padding: "16px" }}
              >
                <img
                  src={url}
                  alt="Certificate"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "480px",
                    objectFit: "contain",
                    borderRadius: "8px",
                    boxShadow: "0 2px 16px rgba(0,0,0,0.15)",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
                {/* Fallback if image fails to load */}
                <div
                  className="text-muted d-none flex-column align-items-center gap-2"
                  style={{ fontSize: 14 }}
                >
                  <i className="bx bx-error-circle" style={{ fontSize: 40 }} />
                  <span>Unable to preview the document.</span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline-primary"
                  >
                    Open in new tab
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Footer — Download button */}
          <div
            className="modal-footer px-4 py-2 d-flex justify-content-between align-items-center"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <small className="text-muted" style={{ fontSize: 11 }}>
              {isPdf ? "PDF Document" : "Image Document"}
            </small>
            <div className="d-flex gap-2">
              <button className="btn btn-secondary btn-sm" onClick={onClose}>
                <X size={14} className="me-1" />
                Close
              </button>
              <button
                className="btn btn-success btn-sm px-3"
                onClick={() => handleDownload(vehicleNo)}
                disabled={downloading}
              >
                {downloading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-1"
                      role="status"
                      aria-hidden="true"
                    />
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download size={14} className="me-1" />
                    Download
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
//   IMEI Edit Modal Component
// ────────────────────────────────────────────────
const ImeiEditModal = ({ vehicle, apiToken, onClose, onSuccess }) => {
  const [newImei, setNewImei] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!/^\d{15,}$/.test(newImei.trim())) {
      toast.error("New IMEI must be at least 15 digits");
      return;
    }
    if (!reason.trim()) {
      toast.error("Update reason is required");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("iemi-update", {
        token: apiToken,
        vehicleNo: vehicle.vehicleNo,
        newImeiNo: newImei.trim(),
        reason: reason.trim(),
      });
      if (res.data.status === "success") {
        const { oldImei, newImei: updatedImei, blocklisted } = res.data.data;
        toast.success(
          `IMEI updated successfully! Old IMEI ${oldImei} has been blocklisted.`,
          { autoClose: 6000 },
        );
        onSuccess();
      } else {
        throw new Error(res.data.message || "Failed to update IMEI");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err.message || "Failed to update IMEI",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="modal-dialog modal-md modal-dialog-centered"
        role="document"
      >
        <div className="modal-content rounded-4 overflow-hidden">
          <div
            className="modal-header"
            style={{ backgroundColor: "#0faa3b", color: "#fff" }}
          >
            <h6 className="modal-title mb-0 fw-semibold">
              Update IMEI — {vehicle.vehicleNo}
            </h6>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            />
          </div>
          <div className="modal-body px-4 py-3">
            <div className="alert alert-secondary py-2 px-3 mb-3 fs-12">
              Current IMEI:{" "}
              <strong className="font-monospace">
                {vehicle.imeiNo || "—"}
              </strong>
            </div>
            <div className="form-group mb-3">
              <label className="form-label fs-12 fw-bold">
                New IMEI No <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={newImei}
                onChange={(e) => setNewImei(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter new IMEI (min 15 digits)"
                maxLength={20}
              />
            </div>
            <div className="form-group">
              <label className="form-label fs-12 fw-bold">
                Update Reason <span className="text-danger">*</span>
              </label>
              <textarea
                className="form-control"
                rows="3"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for IMEI update"
              />
            </div>
          </div>
          <div className="modal-footer px-4 py-2">
            <button
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn btn-warning btn-sm px-3"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Updating..." : "Update IMEI"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────
//   Manual Close Modal Component
// ────────────────────────────────────────────────
const ManualClose = ({ challanNo, onClose, onSuccess }) => {
  const [selectedReason, setSelectedReason] = useState(null);
  const [customReason, setCustomReason] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    let reason = "";
    if (selectedReason?.value === "others") {
      if (!customReason.trim()) {
        toast.error("Custom reason is required when 'others' is selected");
        return;
      }
      reason = customReason.trim();
    } else {
      if (!selectedReason) {
        toast.error("Please select a reason");
        return;
      }
      reason = selectedReason.value;
    }

    setLoading(true);
    try {
      const payload = { reason };
      const res = await api.post(
        `trucksheet/manual-close/${challanNo}`,
        payload,
      );
      if (res.data.status === "success") {
        toast.success(`Challan No ${challanNo} closed manually`);
        onSuccess();
      } else {
        throw new Error(res.data.message || "Failed to close challan");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err.message ||
          "Failed to close challan",
      );
    } finally {
      setLoading(false);
    }
  };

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
    menu: (p) => ({ ...p, zIndex: 9999 }),
    menuList: (p) => ({ ...p, maxHeight: 120 }),
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="modal-dialog modal-md modal-dialog-centered"
        role="document"
      >
        <div className="modal-content rounded-4 overflow-hidden">
          <div
            className="modal-header"
            style={{ backgroundColor: "#0faa3b", color: "#fff" }}
          >
            <h6 className="modal-title mb-0 fw-semibold">
              Manual Close Challan {challanNo}
            </h6>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            />
          </div>
          <div className="modal-body px-4 py-3" style={{ minHeight: "180px" }}>
            <div className="form-group">
              <label className="form-label fs-12 fw-bold">
                Select Reason <span className="text-danger">*</span>
              </label>
              <Select
                options={reasonOptions}
                value={selectedReason}
                onChange={setSelectedReason}
                isClearable={false}
                placeholder="Select a reason"
                styles={customSelectStyles}
              />
            </div>
            {selectedReason?.value === "others" && (
              <div className="form-group mt-3">
                <label className="form-label fs-12 fw-bold">
                  Custom Reason <span className="text-danger">*</span>
                </label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Enter custom reason for manual closure"
                />
              </div>
            )}
          </div>
          <div className="modal-footer px-4 py-2">
            <button
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn btn-warning btn-sm px-3"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Closing..." : "Confirm Manual Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const VehicleRegistration = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedVehicleRegNo, setSelectedVehicleRegNo] = useState(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [allVehicles, setAllVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoFilterLoading, setAutoFilterLoading] = useState(false);
  const [error, setError] = useState("");
  const [vehicleRegNoOptions, setVehicleRegNoOptions] = useState([]);
  const [districtNameOptions, setDistrictNameOptions] = useState([]);
  const [recheckLoadingId, setRecheckLoadingId] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [serverTotal, setServerTotal] = useState(0);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    id: null,
    vehicleNo: "",
    imeiNo: "",
    deviceType: "AIS140",
    district: "",
    districtId: "",
    driverName: "",
    driverNo: "",
    phoneNumber: "",
    license: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [apiToken, setApiToken] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "created_at",
    direction: "desc",
  });
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loggedUser, setLoggedUser] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [showTripModal, setShowTripModal] = useState(false);
  const [tripData, setTripData] = useState(null);
  const [showManualClose, setShowManualClose] = useState(false);
  const [canShowManualClose, setCanShowManualClose] = useState(false);
  const [canViewHistory, setCanViewHistory] = useState(false);

  // Certificate file state
  const [certificateFile, setCertificateFile] = useState(null);
  const certificateInputRef = useRef(null);

  // IMEI Edit Modal state
  const [showImeiModal, setShowImeiModal] = useState(false);
  const [imeiEditVehicle, setImeiEditVehicle] = useState(null);

  // ── Certificate Preview Modal state ──────────────────────────────────────
  const [showCertModal, setShowCertModal] = useState(false);
  const [certModalUrl, setCertModalUrl] = useState("");
  const [certModalVehicleNo, setCertModalVehicleNo] = useState("");

  const openCertModal = (url, vehicleNo) => {
    setCertModalUrl(url);
    setCertModalVehicleNo(vehicleNo);
    setShowCertModal(true);
  };

  const closeCertModal = () => {
    setShowCertModal(false);
    setCertModalUrl("");
    setCertModalVehicleNo("");
  };

  // ────────────────────────────────────────────────
  //   Check if user has View History role
  // ────────────────────────────────────────────────
  const checkViewHistoryRole = (userData) => {
    const allowedRoles = [
      "godown_inspector",
      "fci_inspector",
      "qc_inspector",
      "municipal inspector",
      "ddr",
      "distcont",
      "dmo",
    ];

    return (
      userData?.roles?.some((r) =>
        allowedRoles.includes(r.name.toLowerCase()),
      ) || false
    );
  };

  // ────────────────────────────────────────────────
  //   Fetch vehicles
  // ────────────────────────────────────────────────
  const fetchVehicles = async ({
    fromDate: f,
    toDate: t,
    vehicleNo,
    districtId,
    status,
    search,
    page,
    size,
  }) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("size", size);
      if (f) params.append("fromdate", dayStartT(f));
      if (t) params.append("todate", dayEndT(t));
      if (vehicleNo) params.append("vehicleNo", vehicleNo);
      if (search) params.append("search", search);
      if (districtId) {
        const distOption = districtNameOptions.find(
          (o) => o.value === districtId,
        );
        if (distOption) params.append("district", distOption.label);
      }
      if (status) params.append("online_status", status);

      const res = await api.get(`vehicle_new/list?${params.toString()}`);

      if (res.data.status === "success" && Array.isArray(res.data.data)) {
        setAllVehicles(res.data.data);
        setServerTotal(res.data.pagination.total_items || 0);
      } else {
        throw new Error(res.data.message || "Invalid response");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Failed to load vehicles",
      );
      setAllVehicles([]);
      setServerTotal(0);
    } finally {
      setLoading(false);
      setAutoFilterLoading(false);
    }
  };

  // ────────────────────────────────────────────────
  //   Initial load
  // ────────────────────────────────────────────────
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (userData) {
        setLoggedUser(userData);
        const allowed = ["admin", "oem", "oem-executive"];
        setIsAuthorized(
          userData.roles?.some((r) => allowed.includes(r.name.toLowerCase())) ||
            false,
        );
        setApiToken(userData?.api_token || "");
        setCanViewHistory(checkViewHistoryRole(userData));
      }

      try {
        const districtRes = await api.get("district/list");
        if (Array.isArray(districtRes.data)) {
          setDistrictNameOptions(
            districtRes.data.map((d) => ({
              value: Number(d.code),
              label: d.name,
              id: d.code,
            })),
          );
        }

        const vehicleNamesRes = await api.get("/vehicle_names");
        if (
          vehicleNamesRes.data?.status === "success" &&
          Array.isArray(vehicleNamesRes.data.data)
        ) {
          setVehicleRegNoOptions(
            vehicleNamesRes.data.data
              .filter(Boolean)
              .map((no) => ({ value: no.vehicleNo, label: no.vehicleNo })),
          );
        }

        const fromParam = searchParams.get("fromDate") || "";
        const toParam = searchParams.get("toDate") || "";
        const distId = searchParams.get("districtId");
        const statusParam = searchParams.get("online_status");
        const vehNo = searchParams.get("vehicleNo");
        const searchP = searchParams.get("search") || "";

        setFromDate(fromParam);
        setToDate(toParam);
        setSelectedDistrictId(distId ? Number(distId) : null);
        setSelectedStatus(statusParam || null);
        setSelectedVehicleRegNo(vehNo || null);
        setSearchTerm(searchP);

        await fetchVehicles({
          fromDate: fromParam,
          toDate: toParam,
          vehicleNo: vehNo,
          districtId: distId ? Number(distId) : null,
          status: statusParam,
          search: searchP,
          page: 1,
          size: pageSize,
        });

        setDataLoaded(true);
      } catch (err) {
        toast.error("Failed to load initial data");
        setError("Could not load initial data");
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    if (!dataLoaded) return;
    setPage(1);
  }, [
    dataLoaded,
    fromDate,
    toDate,
    selectedVehicleRegNo,
    selectedDistrictId,
    selectedStatus,
    searchTerm,
  ]);

  useEffect(() => {
    if (!dataLoaded) return;
    const timer = setTimeout(() => {
      setAutoFilterLoading(true);
      fetchVehicles({
        fromDate,
        toDate,
        vehicleNo: selectedVehicleRegNo,
        districtId: selectedDistrictId,
        status: selectedStatus,
        search: searchTerm.trim(),
        page,
        size: pageSize,
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [
    dataLoaded,
    fromDate,
    toDate,
    selectedVehicleRegNo,
    selectedDistrictId,
    selectedStatus,
    searchTerm,
    page,
  ]);

  // ────────────────────────────────────────────────
  //   Sorting
  // ────────────────────────────────────────────────
  const sortedVehicles = useMemo(() => {
    let items = [...allVehicles];
    if (!sortConfig.key) return items;

    items.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (
        [
          "created_at",
          "insurance_valid_until",
          "fitness_valid_until",
          "permit_valid_until",
        ].includes(sortConfig.key)
      ) {
        aVal = aVal ? new Date(aVal) : null;
        bVal = bVal ? new Date(bVal) : null;
        if (!aVal) return sortConfig.direction === "asc" ? 1 : -1;
        if (!bVal) return sortConfig.direction === "asc" ? -1 : 1;
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      }

      if (sortConfig.key === "capacity") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      }

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return items;
  }, [allVehicles, sortConfig]);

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

  // ────────────────────────────────────────────────
  //   Filter / form handlers
  // ────────────────────────────────────────────────
  const handleVehicleNoChange = (opt) =>
    setSelectedVehicleRegNo(opt?.value ?? null);
  const handleDistrictChange = (opt) =>
    setSelectedDistrictId(opt?.value ?? null);
  const handleStatusChange = (opt) => setSelectedStatus(opt?.value ?? null);

  const handleResetClick = () => {
    setFromDate("");
    setToDate("");
    setSelectedVehicleRegNo(null);
    setSelectedDistrictId(null);
    setSelectedStatus(null);
    setSearchTerm("");
    setPage(1);
    setSearchParams(new URLSearchParams());
  };

  const districtIdToName = useMemo(
    () =>
      districtNameOptions.reduce(
        (acc, d) => ({ ...acc, [d.value]: d.label }),
        {},
      ),
    [districtNameOptions],
  );

  const totalItems = serverTotal;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(startItem + pageSize - 1, totalItems);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "phoneNumber" || name === "driverNo") {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "") }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDistrictSelect = (option) =>
    setFormData((prev) => ({
      ...prev,
      districtId: option ? option.value : null,
      district: option ? option.label : "",
    }));

  const validateForm = () => {
    if (!formData.vehicleNo?.trim())
      return (toast.error("Vehicle No is required"), false);
    if (!/^\d{15,}$/.test(formData.imeiNo?.trim()))
      return (toast.error("IMEI No must be at least 15 digits"), false);
    if (!formData.deviceType)
      return (toast.error("Device Type is required"), false);
    if (!formData.districtId)
      return (toast.error("District is required"), false);
    if (!/^\d{10}$/.test(formData.phoneNumber?.trim()))
      return (toast.error("Phone Number must be 10 digits"), false);
    if (!formData.id && !certificateFile)
      return (toast.error("Certificate is required"), false);
    if (certificateFile) {
      const allowed = ["application/pdf", "image/jpeg", "image/jpg"];
      const ext = certificateFile.name.split(".").pop().toLowerCase();
      const allowedExt = ["pdf", "jpeg", "jpg", "png"];
      if (!allowed.includes(certificateFile.type) && !allowedExt.includes(ext))
        return (
          toast.error("Certificate must be a PDF, JPG, or JPEG file"),
          false
        );
    }
    return true;
  };

  const handleFormSubmit = async () => {
    if (!validateForm()) return;
    setFormLoading(true);
    try {
      if (!apiToken) throw new Error("API token missing");

      const payloadObj = {
        token: apiToken,
        vehicleNo: formData.vehicleNo.trim(),
        imeiNo: formData.imeiNo.trim(),
        deviceType: formData.deviceType,
        district: formData.district,
        districtId: Number(formData.districtId),
        driverName: formData.driverName?.trim() || "0",
        driverNo: formData.driverNo?.trim() || "0",
        phone_number: formData.phoneNumber.trim(),
        license: formData.license?.trim() || "0",
      };
      if (formData.id) payloadObj.id = formData.id;

      const fd = new FormData();
      fd.append("payload", JSON.stringify(payloadObj));

      if (certificateFile) {
        fd.append("certificate", certificateFile, certificateFile.name);
      }

      const res = await api.post("vehicle", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.status === "success") {
        toast.success(formData.id ? "Vehicle updated!" : "Vehicle registered!");
        resetForm();
        setPage(1);
        fetchVehicles({
          fromDate,
          toDate,
          vehicleNo: selectedVehicleRegNo,
          districtId: selectedDistrictId,
          status: selectedStatus,
          search: searchTerm.trim(),
          page: 1,
          size: pageSize,
        });
      } else {
        throw new Error(res.data.message || "Save failed");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Save failed");
    } finally {
      setFormLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      id: null,
      vehicleNo: "",
      imeiNo: "",
      deviceType: "AIS140",
      district: "",
      districtId: "",
      driverName: "",
      driverNo: "",
      phoneNumber: "",
      license: "",
    });
    setCertificateFile(null);
    if (certificateInputRef.current) certificateInputRef.current.value = "";
    setIsAccordionOpen(false);
  };

  const handleEdit = (vehicle) => {
    setFormData({
      id: vehicle.id,
      vehicleNo: vehicle.vehicleNo || "",
      imeiNo: vehicle.imeiNo || "",
      deviceType: vehicle.deviceType || "AIS140",
      district: vehicle.district || districtIdToName[vehicle.districtId] || "",
      districtId: vehicle.districtId ? String(vehicle.districtId) : "",
      driverName: vehicle.driverName || "",
      driverNo: vehicle.driverNo || "",
      phoneNumber: vehicle.phone_number || "",
      license: vehicle.license || "",
    });
    setCertificateFile(null);
    if (certificateInputRef.current) certificateInputRef.current.value = "";
    setIsAccordionOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRecheck = async (vehicle) => {
    try {
      const res = await api.get(
        `vehicle/last_trucksheet?vehicle_no=${vehicle.vehicleNo}`,
      );
      if (res.data.status === "success") {
        const data = res.data.data;
        setTripData(data);

        const userDistrictId = loggedUser?.districtId;
        const tripDestinationDistrictId = data?.destinationDistrictId;

        setCanShowManualClose(userDistrictId === tripDestinationDistrictId);
        setShowTripModal(true);
      } else {
        toast.error(res.data.message || "No active trip found");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err.message || "Failed to fetch trip",
      );
    }
  };

  const handleRenewValidity = async (vehicle) => {
    try {
      setRecheckLoadingId(vehicle.id);
      const accessToken = localStorage.getItem("accessToken");
      const res = await api.post("vehicle/renew-validity", {
        token: accessToken,
        vehicleNo: vehicle.vehicleNo,
      });

      if (res.data.status === "success") {
        toast.success(
          res.data.message ||
            `Vehicle ${vehicle.vehicleNo} validity renewed successfully!`,
        );
        fetchVehicles({
          fromDate,
          toDate,
          vehicleNo: selectedVehicleRegNo,
          districtId: selectedDistrictId,
          status: selectedStatus,
          search: searchTerm.trim(),
          page,
          size: pageSize,
        });
      } else {
        toast.error(res.data.message || "Failed to renew vehicle validity");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err.message ||
          "Failed to renew vehicle validity",
      );
    } finally {
      setRecheckLoadingId(null);
    }
  };

  const handleExportExcel = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (fromDate) params.append("fromdate", dayStartT(fromDate));
      if (toDate) params.append("todate", dayEndT(toDate));
      if (selectedVehicleRegNo)
        params.append("vehicleNo", selectedVehicleRegNo);
      if (selectedDistrictId) {
        const distOption = districtNameOptions.find(
          (o) => o.value === selectedDistrictId,
        );
        if (distOption) params.append("district", distOption.label);
      }
      if (selectedStatus) params.append("online_status", selectedStatus);
      if (searchTerm && searchTerm.trim())
        params.append("search", searchTerm.trim());

      const response = await api.get(
        `/vehicles/export-excel?${params.toString()}`,
        { responseType: "blob" },
      );

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(blob, `Vehicles_${getTodayDateString()}.xlsx`);
    } catch (e) {
      console.error("Export failed:", e);
      toast.error("Failed to export Excel. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF("l", "pt", "a4");
      const columns = [
        "S.No",
        "Vehicle No",
        "IMEI No",
        "Device Type",
        "Status",
        "District",
        "Created Date",
        "Capacity (Ton)",
        "Insurance valid",
        "Fitness valid",
        "Permit valid",
      ];
      const rows = sortedVehicles.map((v, i) => [
        i + 1,
        v.vehicleNo || "—",
        v.imeiNo || "—",
        v.deviceType || "—",
        v.online_status === "online"
          ? "Online"
          : v.online_status === "offline"
            ? "Offline"
            : "—",
        v.district || districtIdToName[v.districtId] || "—",
        formatDisplayDateTime(v.created_at),
        v.capacity ?? "—",
        formatDisplayDateTime(v.insurance_valid_until),
        formatDisplayDateTime(v.fitness_valid_until),
        formatDisplayDateTime(v.permit_valid_until),
      ]);
      doc.text("Vehicles Report", 40, 30);
      autoTable(doc, {
        head: [columns],
        body: rows,
        startY: 40,
        styles: { fontSize: 8 },
      });
      doc.save(`Vehicles_${getTodayDateString()}.pdf`);
    } catch (e) {
      toast.error("PDF export failed");
    }
  };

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
    menu: (p) => ({ ...p, zIndex: 9999 }),
    menuList: (p) => ({ ...p, maxHeight: 120 }),
  };

  const statusOptions = [
    { value: "online", label: "Online" },
    { value: "offline", label: "Offline" },
  ];

  const baseColSpan = 13 + (canViewHistory ? 1 : 0) + (isAuthorized ? 1 : 0);

  return (
    <div className="dashboard-container">
      <div className="p-3 mb-5">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
        />

        {/* Register / Edit Form */}
        {isAuthorized && (
          <div className="card1 shadow-sm border-0 mb-3">
            <div
              className="card-header py-2 px-3 bgs-primary d-flex justify-content-between align-items-center"
              style={{ color: "#fff", fontWeight: "600", fontSize: "15px" }}
            >
              <div>
                <i className="bx bx-car me-2"></i>
                {formData.id ? "Edit Vehicle" : "Register New Vehicle"}
              </div>
              <div className="fs-12 text-warning fw-bold">
                API Token: <span className="text-light">{apiToken}</span>
              </div>
            </div>
            <div className="card-body p-3 bg-light rounded-bottom border-top">
              <div className="row g-3">
                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    Vehicle No <span className="text-danger">*</span>
                  </label>
                  <input
                    name="vehicleNo"
                    className="form-control form-control-sm"
                    value={formData.vehicleNo}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    IMEI No <span className="text-danger">*</span>
                  </label>
                  <input
                    name="imeiNo"
                    className="form-control form-control-sm"
                    value={formData.imeiNo}
                    onChange={handleInputChange}
                    minLength="15"
                  />
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    Device Type <span className="text-danger">*</span>
                  </label>
                  <input
                    name="deviceType"
                    className="form-control form-control-sm"
                    value={formData.deviceType}
                    readOnly
                  />
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    District <span className="text-danger">*</span>
                  </label>
                  <Select
                    options={districtNameOptions}
                    value={
                      formData.districtId
                        ? districtNameOptions.find(
                            (o) => o.value === formData.districtId,
                          )
                        : null
                    }
                    onChange={handleDistrictSelect}
                    isClearable
                    placeholder="Select District"
                    styles={customSelectStyles}
                  />
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    Phone Number <span className="text-danger">*</span>
                  </label>
                  <input
                    name="phoneNumber"
                    className="form-control form-control-sm"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    maxLength="10"
                  />
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2">
                  <label className="form-label fs-12 fw-bold">
                    Certificate{" "}
                    {!formData.id && <span className="text-danger">*</span>}
                  </label>
                  <div className="input-group input-group-sm">
                    <input
                      ref={certificateInputRef}
                      type="file"
                      className="form-control form-control-sm"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files[0] || null;
                        if (file) {
                          const allowedExt = ["pdf", "jpeg", "jpg", "png"];
                          const ext = file.name.split(".").pop().toLowerCase();
                          if (!allowedExt.includes(ext)) {
                            toast.error(
                              "Only PDF, JPG, JPEG, files are allowed",
                            );
                            e.target.value = "";
                            return;
                          }
                        }
                        setCertificateFile(file);
                      }}
                      id="certificateUploadInput"
                    />
                    <label
                      htmlFor="certificateUploadInput"
                      className={`btn btn-sm d-flex align-items-center gap-1 ${
                        !formData.id && !certificateFile
                          ? "btn-outline-danger"
                          : "btn-outline-secondary"
                      }`}
                      style={{
                        cursor: "pointer",
                        fontSize: 12,
                        whiteSpace: "nowrap",
                      }}
                      title="Upload certificate (PDF / JPG / JPEG)"
                    >
                      <i className="bx bx-upload"></i> Upload
                    </label>
                    {certificateFile && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        title="Remove file"
                        onClick={() => {
                          setCertificateFile(null);
                          if (certificateInputRef.current)
                            certificateInputRef.current.value = "";
                        }}
                      >
                        <i className="bx bx-x"></i>
                      </button>
                    )}
                  </div>
                  {certificateFile ? (
                    <small
                      className="text-success mt-1 d-block text-truncate"
                      style={{ maxWidth: 160, fontSize: 10 }}
                      title={certificateFile.name}
                    >
                      <i className="bx bx-check-circle me-1"></i>
                      {certificateFile.name}
                    </small>
                  ) : (
                    <small
                      className={`mt-1 d-block ${!formData.id ? "text-danger" : "text-muted"}`}
                      style={{ fontSize: 10 }}
                    >
                      {!formData.id ? "Required — " : ""}PDF, JPG, or JPEG
                    </small>
                  )}
                </div>

                <div className="col-12 col-sm-6 col-md-4 col-lg-2 d-flex gap-1 align-items-end">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleFormSubmit}
                    disabled={formLoading}
                  >
                    {formLoading
                      ? "Saving..."
                      : formData.id
                        ? "Update"
                        : "Register"}
                  </button>
                  {formData.id && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={resetForm}
                      disabled={formLoading}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3">
          <div className="alert alert-info mb-0">
            <i className="bx bx-info-circle me-2"></i>
            <strong>Note:</strong>
            <ul className="mb-0 mt-2">
              <li>
                The device must transmit heartbeat data every{" "}
                <strong>60 seconds</strong>.
              </li>
              <li>
                The device must have sent data to the VLTS server within the
                last <strong>15 minutes</strong>.
              </li>
            </ul>
          </div>
        </div>

        {/* Filters */}
        <div className="row g-2 mb-3 mt-3 p-3 bg-light rounded border d-flex">
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Vehicle No</label>
            <Select
              options={vehicleRegNoOptions}
              value={
                vehicleRegNoOptions.find(
                  (o) => o.value === selectedVehicleRegNo,
                ) || null
              }
              onChange={handleVehicleNoChange}
              isClearable
              styles={customSelectStyles}
              placeholder="All"
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">District</label>
            <Select
              options={districtNameOptions}
              value={
                selectedDistrictId
                  ? districtNameOptions.find(
                      (o) => o.value === selectedDistrictId,
                    )
                  : null
              }
              onChange={handleDistrictChange}
              isClearable
              styles={customSelectStyles}
              placeholder="Select District"
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">Status</label>
            <Select
              options={statusOptions}
              value={
                selectedStatus
                  ? statusOptions.find((o) => o.value === selectedStatus)
                  : null
              }
              onChange={handleStatusChange}
              isClearable
              styles={customSelectStyles}
              placeholder="All"
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">From Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={fromDate}
              max={toDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label fs-12 fw-bold">To Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDate}
              min={fromDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <div className="col-md-1 d-flex gap-1 align-items-end">
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleResetClick}
            >
              <i className="bx bx-reset"></i>
            </button>
          </div>
        </div>

        {/* Table + Export */}
        <div className="card mt-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex gap-2">
              <button
                onClick={handleExportExcel}
                className="btn btn-success btn-sm"
                disabled={loading || totalItems === 0}
              >
                <i className="bx bxs-spreadsheet me-1"></i> Excel
              </button>
            </div>
            <div style={{ minWidth: 200 }}>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Search ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-striped table-hover mb-0">
              <thead className="table-dark">
                <tr>
                  <th>S.No</th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("vehicleNo")}
                  >
                    Vehicle No {getSortIndicator("vehicleNo")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("imeiNo")}
                  >
                    IMEI No {getSortIndicator("imeiNo")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("deviceType")}
                  >
                    Device Type {getSortIndicator("deviceType")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("online_status")}
                  >
                    Status {getSortIndicator("online_status")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("district")}
                  >
                    District {getSortIndicator("district")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("created_at")}
                  >
                    Created Date {getSortIndicator("created_at")}
                  </th>
                  {canViewHistory && <th>View History</th>}
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("capacity")}
                  >
                    Capacity (Ton) {getSortIndicator("capacity")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("insurance_valid_until")}
                  >
                    Insurance valid {getSortIndicator("insurance_valid_until")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("fitness_valid_until")}
                  >
                    Fitness valid {getSortIndicator("fitness_valid_until")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("permit_valid_until")}
                  >
                    Permit valid {getSortIndicator("permit_valid_until")}
                  </th>
                  <th>Company Name</th>
                  {isAuthorized && (
                    <th style={{ textAlign: "center" }}>Action</th>
                  )}
                  <th style={{ textAlign: "center" }}>Certificate</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={baseColSpan} className="text-center py-4">
                      <img
                        src={LoaderGif}
                        alt="Loading..."
                        style={{ height: 40 }}
                      />
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={baseColSpan}
                      className="text-center text-danger py-3"
                    >
                      {error}
                    </td>
                  </tr>
                ) : totalItems === 0 ? (
                  <tr>
                    <td
                      colSpan={baseColSpan}
                      className="text-center py-4 text-muted"
                    >
                      No vehicles found
                    </td>
                  </tr>
                ) : (
                  sortedVehicles.map((v, i) => (
                    <tr key={v.id}>
                      <td>{startItem + i}</td>
                      <td>{v.vehicleNo || "—"}</td>
                      <td>{v.imeiNo || "—"}</td>
                      <td>{v.deviceType || "—"}</td>
                      <td>
                        {v.online_status === "online" ? (
                          <span className="badge bg-success">Online</span>
                        ) : v.online_status === "offline" ? (
                          <span className="badge bg-danger">Offline</span>
                        ) : (
                          <span className="badge bg-secondary">—</span>
                        )}
                      </td>
                      <td>
                        {v.district || districtIdToName[v.districtId] || "—"}
                      </td>
                      <td>{formatDisplayDateTime(v.created_at)}</td>
                      {canViewHistory && (
                        <td>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => handleRecheck(v)}
                          >
                            <i className="bx bx-refresh me-1"></i> View History
                          </button>
                        </td>
                      )}
                      <td>{v.capacity != null ? v.capacity : "—"}</td>
                      <td>{formatDisplayDateTime(v.insurance_valid_until)}</td>
                      <td>{formatDisplayDateTime(v.fitness_valid_until)}</td>
                      <td>{formatDisplayDateTime(v.permit_valid_until)}</td>
                      <td>{v.company_name || "—"}</td>
                      {isAuthorized && (
                        <td>
                          <div className="d-flex gap-1 flex-column">
                            <button
                              className="btn btn-sm btn-outline-warning"
                              onClick={() => {
                                setImeiEditVehicle(v);
                                setShowImeiModal(true);
                              }}
                              title="Update IMEI"
                            >
                              <SquarePen size={18} />
                            </button>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => handleRenewValidity(v)}
                              disabled={recheckLoadingId === v.id}
                              title="Recheck"
                            >
                              {recheckLoadingId === v.id ? (
                                <span
                                  className="spinner-border spinner-border-sm me-1"
                                  role="status"
                                  aria-hidden="true"
                                />
                              ) : (
                                <RefreshCcw size={18} />
                              )}
                            </button>
                          </div>
                        </td>
                      )}
                      {/* ── Certificate cell: Eye button opens preview modal ── */}
                      <td className="text-center">
                        {v.certificate ? (
                          <button
                            className="btn btn-sm btn-primary"
                            title="View Certificate"
                            onClick={() =>
                              openCertModal(v.certificate, v.vehicleNo)
                            }
                          >
                            <Eye size={16} />
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="d-flex justify-content-between align-items-center mt-3">
              <div className="text-muted fs-13">
                {totalItems === 0
                  ? "No items"
                  : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
              </div>

              {totalItems > 0 && (
                <div className="btn-group" role="group">
                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>

                  {[...Array(totalPages)].map((_, i) => {
                    const pno = i + 1;
                    if (
                      pno === 1 ||
                      pno === totalPages ||
                      (pno >= page - 1 && pno <= page + 1)
                    ) {
                      return (
                        <button
                          key={pno}
                          className={`btn btn-sm ${
                            pno === page ? "btn-primary" : "btn-outline-primary"
                          }`}
                          onClick={() => setPage(pno)}
                        >
                          {pno}
                        </button>
                      );
                    }
                    if (pno === page - 2 || pno === page + 2) {
                      return (
                        <button
                          key={pno}
                          className="btn btn-sm btn-outline-secondary"
                          disabled
                        >
                          ...
                        </button>
                      );
                    }
                    return null;
                  })}

                  <button
                    className="btn btn-outline-primary btn-sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trip Modal */}
      {showTripModal && tripData && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            role="document"
          >
            <div className="modal-content rounded-4 overflow-hidden">
              <div
                className="modal-header d-flex justify-content-between align-items-center"
                style={{
                  backgroundColor: "#0faa3b",
                  color: "#fff",
                  padding: "12px 16px",
                }}
              >
                <h6 className="mb-0 fw-semibold">
                  Active Trip Details for {tripData.vehicleNo}
                </h6>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowTripModal(false)}
                />
              </div>
              <div className="modal-body px-4 py-3">
                <p>
                  <strong>Challan No:</strong> {tripData.challanNo}
                </p>
                <p>
                  <strong>Source:</strong> {tripData.sourceLocation}
                </p>
                <p>
                  <strong>Destination:</strong> {tripData.destinationLocation}
                </p>
                <p>
                  <strong>Status:</strong> {tripData.status}
                </p>
                <p>
                  <strong>Start Time:</strong>{" "}
                  {formatDisplayDateTime(tripData.start_time)}
                </p>
                {tripData.status !== "running" && (
                  <p>
                    <strong>Reached:</strong>{" "}
                    {formatDisplayDateTime(tripData.reached_datetime)}
                  </p>
                )}
                {tripData.status === "running" && canShowManualClose && (
                  <div className="mt-3">
                    <button
                      className="btn btn-warning px-4"
                      onClick={() => setShowManualClose(true)}
                    >
                      Manual Close
                    </button>
                  </div>
                )}
                {tripData.status === "running" && !canShowManualClose && (
                  <div className="mt-3">
                    <div className="alert alert-info mb-0">
                      <i className="bx bx-info-circle me-2"></i>
                      Manual close is only available for trips in your district.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Close Modal */}
      {showManualClose && tripData && (
        <ManualClose
          challanNo={tripData.challanNo}
          onClose={() => setShowManualClose(false)}
          onSuccess={() => {
            setShowManualClose(false);
            setShowTripModal(false);
            fetchVehicles({
              fromDate,
              toDate,
              vehicleNo: selectedVehicleRegNo,
              districtId: selectedDistrictId,
              status: selectedStatus,
              search: searchTerm.trim(),
              page,
              size: pageSize,
            });
          }}
        />
      )}

      {/* IMEI Edit Modal */}
      {showImeiModal && imeiEditVehicle && (
        <ImeiEditModal
          vehicle={imeiEditVehicle}
          apiToken={apiToken}
          onClose={() => {
            setShowImeiModal(false);
            setImeiEditVehicle(null);
          }}
          onSuccess={() => {
            setShowImeiModal(false);
            setImeiEditVehicle(null);
            fetchVehicles({
              fromDate,
              toDate,
              vehicleNo: selectedVehicleRegNo,
              districtId: selectedDistrictId,
              status: selectedStatus,
              search: searchTerm.trim(),
              page,
              size: pageSize,
            });
          }}
        />
      )}

      {/* ── Certificate Preview Modal ─────────────────────────────────────── */}
      {showCertModal && certModalUrl && (
        <CertificatePreviewModal
          url={certModalUrl}
          vehicleNo={certModalVehicleNo}
          onClose={closeCertModal}
        />
      )}

      <br />
      <br />
      <Footer />
    </div>
  );
};

export default VehicleRegistration;
