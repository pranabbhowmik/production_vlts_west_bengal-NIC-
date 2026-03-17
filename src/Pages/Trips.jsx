// //*     18 april 2025

// import React, { useRef, useState, useEffect } from 'react';
// import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
// import L from 'leaflet';
// import 'leaflet/dist/leaflet.css';
// import "../styles/Trips.css";
// import Footer from '../Components/Footer';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import Select from 'react-select';
// import 'bootstrap/dist/css/bootstrap.min.css';

// // Leaflet icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// const MapWithResize = ({ isSidebarVisible }) => {
//   const map = useMap();

//   useEffect(() => {
//     const resizeMap = () => {
//       setTimeout(() => {
//         map.invalidateSize();
//       }, 100);
//     };

//     resizeMap();

//     window.addEventListener('resize', resizeMap);
//     return () => {
//       window.removeEventListener('resize', resizeMap);
//     };
//   }, [isSidebarVisible, map]);

//   return null;
// };

// const templateOptions = [
//   { value: 'Daily Report', label: 'Daily Report' },
//   { value: 'RFID', label: 'RFID' },
//   { value: 'Student Attendance', label: 'Student Attendance' },
//   { value: 'Student Wise Attendance', label: 'Student Wise Attendance' },
// ];

// const objectOptions = [
//   { value: '00E1000467', label: '00E1000467' },
//   { value: 'AP26TT5779', label: 'AP26TT5779' },
//   { value: 'AP39X0459', label: 'AP39X0459' },
//   { value: 'BSTPLJIO', label: 'BSTPLJIO' },
//   { value: 'BSTPLJIO11', label: 'BSTPLJIO11' },
//   { value: 'BSTPLJIO12', label: 'BSTPLJIO12' },
//   { value: 'KBECON TESTING', label: 'KBECON TESTING' },
//   { value: 'KUNDAN', label: 'KUNDAN' },
//   { value: 'MC202', label: 'MC202' },
// ];

// const Trips = () => {
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState('Today');
//   const [mapKey, setMapKey] = useState(0);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   const [timeValue, setTimeValue] = useState(1);
//   const [timeUnit, setTimeUnit] = useState('days');
//   const [includeCurrent, setIncludeCurrent] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState('Daily Report');
//   const [selectedObject, setSelectedObject] = useState('00E1000467');
//   const [showTrackData, setShowTrackData] = useState(false);

//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     if (type === 'Yesterday') setTimeUnit('days');
//     if (type === 'Week') setTimeUnit('weeks');
//     if (type === 'Month') setTimeUnit('months');
//   };

//   const customStyles = {
//     control: (provided) => ({
//       ...provided,
//       minHeight: '30px',
//       height: '30px',
//       fontSize: '12px',
//     }),
//     valueContainer: (provided) => ({
//       ...provided,
//       height: '30px',
//       padding: '0 6px',
//     }),
//     input: (provided) => ({
//       ...provided,
//       margin: '0px',
//       fontSize: '12px',
//     }),
//     indicatorsContainer: (provided) => ({
//       ...provided,
//       height: '30px',
//     }),
//     dropdownIndicator: (provided) => ({
//       ...provided,
//       padding: '4px',
//     }),
//     option: (provided) => ({
//       ...provided,
//       fontSize: '12px',
//       padding: '6px 10px',
//     }),
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = 'col-resize';
//     document.body.style.userSelect = 'none';

//     const container = containerRef.current;
//     const startX = e.clientX;
//     const containerWidth = container.offsetWidth;
//     const startWidth = containerWidth * (leftWidth / 100);

//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
//       newLeftWidth = Math.max(30, Math.min(42, newLeftWidth));
//       setLeftWidth(newLeftWidth);
//     };

//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = '';
//       document.body.style.userSelect = '';
//       document.removeEventListener('mousemove', handleMouseMove);
//       document.removeEventListener('mouseup', handleMouseUp);
//     };

//     document.addEventListener('mousemove', handleMouseMove);
//     document.addEventListener('mouseup', handleMouseUp);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey(prev => prev + 1);
//   };

//   const handleShowTrack = () => {
//     setShowTrackData(true);
//   };

//   const handleHideTrack = () => {
//     setShowTrackData(false);
//   };

//   const tableData = [
//     { id: 1, time: '10:00 AM', location: 'Mumbai', speed: '45 km/h', status: 'Moving' },
//     { id: 2, time: '10:15 AM', location: 'Thane', speed: '50 km/h', status: 'Moving' },
//     { id: 3, time: '10:30 AM', location: 'Nashik', speed: '0 km/h', status: 'Stopped' },
//     { id: 4, time: '10:45 AM', location: 'Nashik', speed: '0 km/h', status: 'Stopped' },
//     { id: 5, time: '11:00 AM', location: 'Nagpur', speed: '60 km/h', status: 'Moving' },
//   ];

//   return (
//     <div className="monitoring-container" style={{ width: '100%', height: '100vh', overflow: 'hidden' }}>
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{
//           height: 'calc(100vh - 60px)',
//           overflow: 'hidden',
//           position: 'relative',
//           width: '100%'
//         }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-2"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: '250px',
//               maxWidth: '42%',
//               transition: isResizing ? 'none' : 'width 0.2s ease-out',
//               overflow: 'hidden',
//               backgroundColor: '#f8f9fa',
//               position: 'relative',
//               zIndex: 1
//             }}
//           >
//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Template:</label>
//               <div className="col-sm-9">
//                 <Select
//                   className="react-select-container"
//                   classNamePrefix="react-select"
//                   options={templateOptions}
//                   value={templateOptions.find(option => option.value === selectedTemplate)}
//                   onChange={(selectedOption) => setSelectedTemplate(selectedOption.value)}
//                   styles={customStyles}
//                   isSearchable
//                   placeholder="Select Unit"
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Object:</label>
//               <div className="col-sm-9">
//                 <Select
//                   className="react-select-container"
//                   classNamePrefix="react-select"
//                   options={objectOptions}
//                   value={objectOptions.find(option => option.value === selectedObject)}
//                   onChange={(selectedOption) => setSelectedObject(selectedOption.value)}
//                   styles={customStyles}
//                   isSearchable
//                   placeholder="Select Unit"
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <div className="btn-group btn-sm w-100" role="group">
//                 {['Today', 'Yesterday', 'Week', 'Month'].map((label) => (
//                   <button
//                     key={label}
//                     type="button"
//                     className={`btn btn-sm w-100 ${activeType === label ? 'btn-primary' : 'btn-outline-secondary'}`}
//                     title={label}
//                     onClick={() => handleTypeChange(label)}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Interval:</label>
//               <div className="col-sm-9">
//                 <select className="form-select form-select-sm" style={{ width: '100%' }}>
//                   <option>Specified interval</option>
//                   <option>Starts 'From' untill today</option>
//                   <option>For previous</option>
//                 </select>
//               </div>
//             </div>

//             {activeType === 'Today' && (
//               <div id='today'>
//                 <div className="mb-2 row">
//                   <label className="col-sm-3 col-form-label">From:</label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <DatePicker
//                       selected={startDate}
//                       onChange={(date) => setStartDate(date)}
//                       showTimeSelect
//                       timeFormat="HH:mm"
//                       timeIntervals={15}
//                       dateFormat="MMMM d, yyyy h:mm aa"
//                       className="form-control form-control-sm"
//                       wrapperClassName="w-100"
//                     />
//                   </div>
//                 </div>
//                 <div className="mb-2 row">
//                   <label className="col-sm-3 col-form-label">To:</label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <DatePicker
//                       selected={endDate}
//                       onChange={(date) => setEndDate(date)}
//                       showTimeSelect
//                       timeFormat="HH:mm"
//                       timeIntervals={15}
//                       dateFormat="MMMM d, yyyy h:mm aa"
//                       className="form-control form-control-sm"
//                       wrapperClassName="w-100"
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}

//             {(activeType === 'Yesterday' || activeType === 'Week' || activeType === 'Month') && (
//               <div id='yesterday'>
//                 <div className="mb-2 row">
//                   <label className="col-sm-3 col-form-label"></label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <input
//                       type="number"
//                       className="form-control form-control-sm"
//                       placeholder=""
//                       value={timeValue}
//                       onChange={(e) => setTimeValue(e.target.value)}
//                       min="1"
//                       style={{ width: '15%' }}
//                     /> &ensp;
//                     <select
//                       className="form-select form-select-sm"
//                       style={{ width: '85%' }}
//                       value={timeUnit}
//                       onChange={(e) => setTimeUnit(e.target.value)}
//                     >
//                       <option value="minutes">minutes</option>
//                       <option value="hours">hours</option>
//                       <option value="days">days</option>
//                       <option value="weeks">weeks</option>
//                       <option value="months">months</option>
//                       <option value="years">years</option>
//                     </select>
//                   </div>
//                 </div>
//                 <div className="mb-2 row">
//                   <label className="col-sm-3 col-form-label"></label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <input
//                       type="checkbox"
//                       checked={includeCurrent}
//                       onChange={(e) => setIncludeCurrent(e.target.checked)}
//                     /> &ensp;
//                     <label className="col-form-label">Including current</label>
//                   </div>
//                 </div>
//               </div>
//             )}

//             <div className="mt-3">
//               <div className="d-flex justify-content-end gap-2">
//                 <div className="mt-3">
//                   <div className="d-flex justify-content-end gap-2">
//                     <button className="btn btn-primary btn-sm" onClick={handleHideTrack}>
//                       Cancel
//                     </button>
//                   </div>
//                 </div>

//                 <div className="mt-3">
//                   <div className="d-flex justify-content-end gap-2">
//                     <button className="btn btn-primary btn-sm" onClick={handleShowTrack}>
//                       Execute
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div className="accordion mt-2" id="accordionExample" style={{ position: 'relative', bottom: 0, width: '100%', height: '100%' }}>
//               <div className="accordion-item">
//                 <h2 className="accordion-header" id="headingOne">
//                   <button className="accordion-button fs-13" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
//                     Report Template
//                   </button>
//                 </h2>
//                 <div id="collapseOne" className="accordion-collapse collapse show" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
//                   <div className="accordion-body  fs-12">
//                     <div><strong>Statistics</strong></div>
//                     <div className="normal-text">Total messages :</div>
//                     <div className="normal-text">Total time :</div>
//                     <div className="normal-text">Mileage in all messages :</div>
//                     <div className="normal-text">Average speed :</div>
//                     <div className="normal-text">Maximum speed :</div>
//                   </div>
//                 </div>
//               </div>

//               <div className="accordion-item">
//                 <h2 className="accordion-header" id="headingTwo">
//                   <button className="accordion-button collapsed  fs-13" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
//                     Report Results
//                   </button>
//                 </h2>
//                 <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
//                   <div className="accordion-body  fs-12">
//                     <strong>Export</strong>
//                     <div className="row">
//                       <div className="col-sm-9">
//                         <select className="form-select form-select-sm" style={{ width: '100%' }}>
//                           <option>oziExplorer track(.plt)</option>
//                           <option>NMEA messages (.txt)</option>
//                           <option>Google earth (.kml)</option>
//                           <option>Wialon messages (.wln)</option>
//                           <option>Wialon binary messages (.wlb)</option>
//                           <option>Sensor values</option>
//                         </select>
//                         <div className="text-muted" style={{ fontSize: '0.7rem' }}> supported export formats: .wln, .wlb, .txt, .kml, .plt </div>
//                       </div>
//                       <div className="col-sm-3">
//                         <button className="btn btn-primary btn-sm w-100" onClick={handleShowTrack}>
//                           Export
//                         </button>
//                       </div>
//                     </div>
//                     <div className="mb-2">
//                       <div className="col-sm-9 d-flex align-items-center">
//                         <input
//                           type="checkbox"
//                           checked={includeCurrent}
//                           onChange={(e) => setIncludeCurrent(e.target.checked)}
//                         /> &ensp;
//                         <label className="col-form-label">Including current</label>
//                       </div>
//                     </div>
//                     <hr className="my-2" />
//                     <strong>Import</strong>
//                     <div className="mt-2 d-flex align-items-center">
//                       <input type="file" className="form-control form-control-sm" style={{ maxWidth: '200px' }} />
//                     </div>
//                     <div className="text-muted" style={{ fontSize: '0.7rem' }}> supported export formats: .wln, .wlb, .txt,.log, as well as their ZIP and  GZIP archives.</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{
//               cursor: 'col-resize',
//               width: '5px',
//               backgroundColor: '#dee2e6',
//               height: '100%',
//               position: 'absolute',
//               left: `${leftWidth}%`,
//               zIndex: 1000
//             }}
//           />
//         )}

//         <div
//           className="right-content-container"

//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : '100%',
//             height: '100%',
//             display: 'flex',
//             flexDirection: 'column',
//             transition: isResizing ? 'none' : 'width 0.2s ease-out',
//             // border:'3px solid black'
//           }}
//         >
//           <div
//             className="map-container"
//             style={{
//               flex: showTrackData ? 3 : 1,
//               width: '100%',
//               transition: 'flex 0.3s ease',
//               position: 'relative'
//             }}
//           >
//             <MapContainer
//               key={`map-${mapKey}`}
//               center={[21.1458, 79.0882]}
//               zoom={6}
//               scrollWheelZoom={true}
//               style={{
//                 height: '100%',
//                 width: '100vw',
//                 position: 'absolute'
//               }}
//             >
//               <TileLayer
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
//               />
//               <MapWithResize isSidebarVisible={isSidebarVisible} />
//               <Marker position={[21.1458, 79.0882]}>
//                 <Popup>Vehicle Location</Popup>
//               </Marker>
//             </MapContainer>
//           </div>

//           {showTrackData && (
//             <div
//               className="track-data-container"
//               style={{
//                 flex: 2,
//                 backgroundColor: 'white',
//                 padding: '10px',
//                 overflowY: 'auto',
//                 borderTop: '1px solid #dee2e6'
//               }}
//             >
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="mb-0">Track Data</h5>
//                 <button
//                   className="btn btn-sm btn-outline-secondary"
//                   onClick={handleHideTrack}
//                 >
//                   Hide Table
//                 </button>
//               </div>
//               <div className="table-responsive">
//                 <table className="table table-sm table-striped table-hover">
//                   <thead className="table-light">
//                     <tr>
//                       <th>#</th>
//                       <th>Time</th>
//                       <th>Location</th>
//                       <th>Speed</th>
//                       <th>Status</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {tableData.map((row) => (
//                       <tr key={row.id}>
//                         <td>{row.id}</td>
//                         <td>{row.time}</td>
//                         <td>{row.location}</td>
//                         <td>{row.speed}</td>
//                         <td>{row.status}</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer onToggleSidebar={toggleSidebar} />
//     </div>
//   );
// };

// export default Trips;

// //*

// @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
// !!!!!! Pranab Old Code !!!!!!!!!!
// @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
// import React, { useRef, useState, useEffect } from "react";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import "../styles/Trips.css";
// import Footer from "../Components/Footer";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import "bootstrap/dist/css/bootstrap.min.css";
// import axios from "axios";
// import { API_BASE_URL } from "../Apicalling/api"; // Ensure this path is correct
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// // Leaflet icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// const MapWithResize = ({ isSidebarVisible }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () => {
//       setTimeout(() => {
//         map.invalidateSize();
//       }, 100);
//     };
//     resizeMap();
//     window.addEventListener("resize", resizeMap);
//     return () => {
//       window.removeEventListener("resize", resizeMap);
//     };
//   }, [isSidebarVisible, map]);
//   return null;
// };

// // --- UPDATED: Template options as per requirement ---
// const templateOptions = [
//   { value: "Daily Report", label: "Daily Report" },
//   { value: "Geofence Report", label: "Geofence Report" },
//   { value: "Trips Report", label: "Trips Report" },
// ];

// // --- NEW: Helper to format date for API ---
// const formatApiDateTime = (date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");
//   const hours = String(date.getHours()).padStart(2, "0");
//   const minutes = String(date.getMinutes()).padStart(2, "0");
//   const seconds = String(date.getSeconds()).padStart(2, "0");
//   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
// };

// // --- NEW: Column definitions for each report type ---
// const reportColumns = {
//   "Daily Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Parking Time", accessor: "parking_time" },
//     { Header: "Time in Trips", accessor: "time_in_trips" },
//     { Header: "Mileage in Trips", accessor: "mileage_in_trips" },
//   ],
//   "Geofence Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Geofence Name", accessor: "geofence_name" },
//     { Header: "In Time", accessor: "in_time" },
//     { Header: "Out Time", accessor: "out_time" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//   ],
//   "Trips Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "From Geofence", accessor: "geofence_a_name" },
//     { Header: "To Geofence", accessor: "geofence_b_name" },
//     { Header: "Leave Time", accessor: "leave_time_a" },
//     { Header: "Enter Time", accessor: "enter_time_b" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//     { Header: "Distance (km)", accessor: "distance_travelled_km" },
//   ],
// };

// const Trips = () => {
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState("Today");
//   const [mapKey, setMapKey] = useState(0);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   // const [timeValue, setTimeValue] = useState(1);
//   // const [timeUnit, setTimeUnit] = useState("days");
//   // const [includeCurrent, setIncludeCurrent] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState("Daily Report");

//   // --- NEW: State for vehicle list and report data ---
//   const [vehicleOptions, setVehicleOptions] = useState([]);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
//   const [isLoadingReport, setIsLoadingReport] = useState(false);
//   const [reportData, setReportData] = useState([]);
//   const [showTrackData, setShowTrackData] = useState(false);

//   // --- NEW: useEffect to fetch vehicle list ---
//   useEffect(() => {
//     const fetchVehicles = async () => {
//       setIsLoadingVehicles(true);
//       try {
//         const response = await axios.get(`${API_BASE_URL}/Devices`);
//         if (response.data && Array.isArray(response.data.data)) {
//           const options = response.data.data.map((device) => ({
//             value: device.name,
//             label: device.name,
//           }));
//           setVehicleOptions(options);
//           if (options.length > 0) {
//             setSelectedVehicle(options[0].value); // Default to the first vehicle
//           }
//         } else {
//           toast.error("Failed to parse vehicle data.");
//         }
//       } catch (error) {
//         console.error("Error fetching vehicles:", error);
//         toast.error("Could not fetch vehicle list.");
//       } finally {
//         setIsLoadingVehicles(false);
//       }
//     };
//     fetchVehicles();
//   }, []);

//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     const now = new Date();
//     if (type === "Today") {
//       setStartDate(new Date(now.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Yesterday") {
//       const yesterday = new Date(now);
//       yesterday.setDate(now.getDate() - 1);
//       setStartDate(new Date(yesterday.setHours(0, 0, 0, 0)));
//       setEndDate(new Date(yesterday.setHours(23, 59, 59, 999)));
//     }
//     if (type === "Week") {
//       const firstDayOfWeek = new Date(
//         now.setDate(now.getDate() - now.getDay())
//       );
//       setStartDate(new Date(firstDayOfWeek.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Month") {
//       const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//       setStartDate(new Date(firstDayOfMonth.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//   };

//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//     option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
//     menuList: (base) => ({ ...base, maxHeight: "150px" }),
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";
//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
//     };
//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = "";
//       document.body.style.userSelect = "";
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey((prev) => prev + 1);
//   };

//   // --- UPDATED: This function now executes the API call for the selected report ---
//   const handleExecuteReport = async () => {
//     if (!selectedVehicle) {
//       toast.warn("Please select a vehicle.");
//       return;
//     }

//     setIsLoadingReport(true);
//     setReportData([]);

//     let endpoint = "";
//     switch (selectedTemplate) {
//       case "Daily Report":
//         endpoint = "/Reports/get_vehicle_summary";
//         break;
//       case "Geofence Report":
//         endpoint = "/Reports/get_report";
//         break;
//       case "Trips Report":
//         endpoint = "/Reports/get_transition";
//         break;
//       default:
//         toast.error("Invalid report template selected.");
//         setIsLoadingReport(false);
//         return;
//     }

//     const payload = {
//       vehicle_no: selectedVehicle,
//       from_datetime: formatApiDateTime(startDate),
//       to_datetime: formatApiDateTime(endDate),
//     };

//     try {
//       const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
//       if (response.data && response.data.status === "success") {
//         setReportData(response.data.data || []);
//         setShowTrackData(true);
//         toast.success("Report generated successfully!");
//       } else {
//         toast.error(response.data.message || "Failed to generate report.");
//         setReportData([]);
//         setShowTrackData(true); // Show the table with "No data"
//       }
//     } catch (error) {
//       console.error("Error executing report:", error);
//       // toast.error(
//       //   error.response?.data?.message ||
//       //     "An error occurred while fetching the report."
//       // );
//       setReportData([]);
//     } finally {
//       setIsLoadingReport(false);
//     }
//   };

//   const handleHideTrack = () => {
//     setShowTrackData(false);
//     setReportData([]);
//   };

//   const currentColumns = reportColumns[selectedTemplate] || [];

//   return (
//     <div
//       className="monitoring-container"
//       style={{ width: "100%", height: "100vh", overflow: "hidden" }}
//     >
//       <ToastContainer
//         position="top-right"
//         autoClose={3000}
//         hideProgressBar={false}
//       />
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{
//           height: "calc(100vh - 60px)",
//           overflow: "hidden",
//           position: "relative",
//           width: "100%",
//         }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-2"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "250px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//             }}
//           >
//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Template:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={templateOptions}
//                   value={templateOptions.find(
//                     (option) => option.value === selectedTemplate
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedTemplate(selectedOption.value)
//                   }
//                   styles={customStyles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Object:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={vehicleOptions}
//                   value={vehicleOptions.find(
//                     (option) => option.value === selectedVehicle
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedVehicle(selectedOption.value)
//                   }
//                   styles={customStyles}
//                   isSearchable
//                   placeholder={
//                     isLoadingVehicles ? "Loading vehicles..." : "Select Vehicle"
//                   }
//                   isDisabled={isLoadingVehicles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <div className="btn-group btn-sm w-100" role="group">
//                 {["Today", "Yesterday", "Week", "Month"].map((label) => (
//                   <button
//                     key={label}
//                     type="button"
//                     className={`btn btn-sm w-100 ${
//                       activeType === label
//                         ? "btn-primary"
//                         : "btn-outline-secondary"
//                     }`}
//                     title={label}
//                     onClick={() => handleTypeChange(label)}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div id="today">
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">From:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={startDate}
//                     onChange={(date) => setStartDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">To:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={endDate}
//                     onChange={(date) => setEndDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="mt-3">
//               <div className="d-flex justify-content-end gap-2">
//                 <button
//                   className="btn btn-secondary btn-sm"
//                   onClick={handleHideTrack}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   className="btn btn-primary btn-sm"
//                   onClick={handleExecuteReport}
//                   disabled={isLoadingReport}
//                 >
//                   {isLoadingReport ? "Executing..." : "Execute"}
//                 </button>
//               </div>
//             </div>

//             <div className="accordion mt-3" id="accordionExample">
//               <div className="accordion-item">
//                 <h2 className="accordion-header" id="headingTwo">
//                   <button
//                     className="accordion-button fs-13"
//                     type="button"
//                     data-bs-toggle="collapse"
//                     data-bs-target="#collapseTwo"
//                     aria-expanded="true"
//                     aria-controls="collapseTwo"
//                   >
//                     Export / Import
//                   </button>
//                 </h2>
//                 <div
//                   id="collapseTwo"
//                   className="accordion-collapse collapse show"
//                   aria-labelledby="headingTwo"
//                   data-bs-parent="#accordionExample"
//                 >
//                   <div className="accordion-body fs-12">
//                     <strong>Export</strong>
//                     <div className="row">
//                       <div className="col-sm-9">
//                         <select
//                           className="form-select form-select-sm"
//                           style={{ width: "100%" }}
//                         >
//                           <option>oziExplorer track(.plt)</option>
//                           <option>NMEA messages (.txt)</option>
//                           <option>Google earth (.kml)</option>
//                           <option>Wialon messages (.wln)</option>
//                           <option>Wialon binary messages (.wlb)</option>
//                           <option>Sensor values</option>
//                         </select>
//                         <div
//                           className="text-muted"
//                           style={{ fontSize: "0.7rem" }}
//                         >
//                           {" "}
//                           supported formats: .wln, .wlb, .txt, .kml, .plt{" "}
//                         </div>
//                       </div>
//                       <div className="col-sm-3">
//                         <button className="btn btn-primary btn-sm w-100">
//                           Export
//                         </button>
//                       </div>
//                     </div>
//                     <hr className="my-2" />
//                     <strong>Import</strong>
//                     <div className="mt-2 d-flex align-items-center">
//                       <input
//                         type="file"
//                         className="form-control form-control-sm"
//                         style={{ maxWidth: "200px" }}
//                       />
//                     </div>
//                     <div className="text-muted" style={{ fontSize: "0.7rem" }}>
//                       {" "}
//                       supported formats: .wln, .wlb, .txt,.log, archives.
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{
//               cursor: "col-resize",
//               width: "5px",
//               backgroundColor: "#dee2e6",
//               position: "absolute",
//               top: 0,
//               bottom: 0,
//               left: `${leftWidth}%`,
//               zIndex: 100,
//             }}
//           />
//         )}

//         <div
//           className="right-content-container"
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//             transition: isResizing ? "none" : "width 0.2s ease-out",
//           }}
//         >
//           <div
//             className="map-container"
//             style={{
//               flex: showTrackData ? 3 : 1,
//               width: "100%",
//               transition: "flex 0.3s ease",
//               position: "relative",
//             }}
//           >
//             <MapContainer
//               key={`map-${mapKey}`}
//               center={[21.1458, 79.0882]}
//               zoom={6}
//               scrollWheelZoom={true}
//               style={{ height: "100%", width: "100%" }}
//             >
//               <TileLayer
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
//               />
//               <MapWithResize isSidebarVisible={isSidebarVisible} />
//               <Marker position={[21.1458, 79.0882]}>
//                 <Popup>Vehicle Location</Popup>
//               </Marker>
//             </MapContainer>
//           </div>

//           {showTrackData && (
//             <div
//               className="track-data-container"
//               style={{
//                 flex: 2,
//                 backgroundColor: "white",
//                 padding: "10px",
//                 overflowY: "auto",
//                 borderTop: "1px solid #dee2e6",
//               }}
//             >
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="mb-0">{selectedTemplate} Results</h5>
//                 <button
//                   className="btn btn-sm btn-outline-secondary"
//                   onClick={handleHideTrack}
//                 >
//                   Hide Table
//                 </button>
//               </div>
//               <div className="table-responsive">
//                 <table className="table table-sm table-striped table-hover">
//                   <thead className="table-light">
//                     <tr>
//                       {currentColumns.map((col) => (
//                         <th key={col.accessor}>{col.Header}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {reportData.length > 0 ? (
//                       reportData.map((row, rowIndex) => (
//                         <tr key={rowIndex}>
//                           {currentColumns.map((col) => (
//                             <td key={col.accessor}>{row[col.accessor]}</td>
//                           ))}
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td
//                           colSpan={currentColumns.length}
//                           className="text-center text-muted"
//                         >
//                           {/* No data found for the selected criteria. */}
//                           loading ...
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer onToggleSidebar={toggleSidebar} />
//     </div>
//   );
// };

// export default Trips;
// -------------------------------------------------------------
// !!!!!!! Chitti Sir  Code from server !!!!!!!!!!
// -------------------------------------------------------------
// import React, { useRef, useState, useEffect } from "react";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import "../styles/Trips.css";
// import Footer from "../Components/Footer";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import "bootstrap/dist/css/bootstrap.min.css";
// import axios from "axios";
// import { API_BASE_URL } from "../Apicalling/api"; // Ensure this path is correct
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// // Leaflet icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// const MapWithResize = ({ isSidebarVisible }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () => {
//       setTimeout(() => {
//         map.invalidateSize();
//       }, 100);
//     };
//     resizeMap();
//     window.addEventListener("resize", resizeMap);
//     return () => {
//       window.removeEventListener("resize", resizeMap);
//     };
//   }, [isSidebarVisible, map]);
//   return null;
// };

// // --- UPDATED: Template options as per requirement ---
// const templateOptions = [
//   { value: "Daily Report", label: "Daily Report" },
//   { value: "Geofence Report", label: "Geofence Report" },
//   { value: "Trips Report", label: "Trips Report" },
// ];

// // --- NEW: Helper to format date for API ---
// const formatApiDateTime = (date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");
//   const hours = String(date.getHours()).padStart(2, "0");
//   const minutes = String(date.getMinutes()).padStart(2, "0");
//   const seconds = String(date.getSeconds()).padStart(2, "0");
//   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
// };

// // --- NEW: Column definitions for each report type ---
// const reportColumns = {
//   "Daily Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Parking Time", accessor: "parking_time" },
//     { Header: "Time in Trips", accessor: "time_in_trips" },
//     { Header: "Mileage in Trips", accessor: "mileage_in_trips" },
//   ],
//   "Geofence Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Geofence Name", accessor: "geofence_name" },
//     { Header: "In Time", accessor: "in_time" },
//     { Header: "Out Time", accessor: "out_time" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//   ],
//   "Trips Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "From Geofence", accessor: "geofence_a_name" },
//     { Header: "To Geofence", accessor: "geofence_b_name" },
//     { Header: "Leave Time", accessor: "leave_time_a" },
//     { Header: "Enter Time", accessor: "enter_time_b" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//     { Header: "Distance (km)", accessor: "distance_travelled_km" },
//   ],
// };

// const Trips = () => {
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState("Today");
//   const [mapKey, setMapKey] = useState(0);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   // const [timeValue, setTimeValue] = useState(1);
//   // const [timeUnit, setTimeUnit] = useState("days");
//   // const [includeCurrent, setIncludeCurrent] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState("Daily Report");

//   // --- NEW: State for vehicle list and report data ---
//   const [vehicleOptions, setVehicleOptions] = useState([]);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
//   const [isLoadingReport, setIsLoadingReport] = useState(false);
//   const [reportData, setReportData] = useState([]);
//   const [showTrackData, setShowTrackData] = useState(false);

//   // --- NEW: useEffect to fetch vehicle list ---
//   useEffect(() => {
//     const fetchVehicles = async () => {
//       setIsLoadingVehicles(true);
//       try {
//         const response = await axios.get(`${API_BASE_URL}/Devices`);
//         if (response.data && Array.isArray(response.data.data)) {
//           const options = response.data.data.map((device) => ({
//             value: device.name,
//             label: device.name,
//           }));
//           setVehicleOptions(options);
//           if (options.length > 0) {
//             setSelectedVehicle(options[0].value); // Default to the first vehicle
//           }
//         } else {
//           toast.error("Failed to parse vehicle data.");
//         }
//       } catch (error) {
//         console.error("Error fetching vehicles:", error);
//         toast.error("Could not fetch vehicle list.");
//       } finally {
//         setIsLoadingVehicles(false);
//       }
//     };
//     fetchVehicles();
//   }, []);

//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     const now = new Date();
//     if (type === "Today") {
//       setStartDate(new Date(now.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Yesterday") {
//       const yesterday = new Date(now);
//       yesterday.setDate(now.getDate() - 1);
//       setStartDate(new Date(yesterday.setHours(0, 0, 0, 0)));
//       setEndDate(new Date(yesterday.setHours(23, 59, 59, 999)));
//     }
//     if (type === "Week") {
//       const firstDayOfWeek = new Date(
//         now.setDate(now.getDate() - now.getDay())
//       );
//       setStartDate(new Date(firstDayOfWeek.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Month") {
//       const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//       setStartDate(new Date(firstDayOfMonth.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//   };

//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//     option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
//     menuList: (base) => ({ ...base, maxHeight: "150px" }),
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";
//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
//     };
//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = "";
//       document.body.style.userSelect = "";
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey((prev) => prev + 1);
//   };

//   // --- UPDATED: This function now executes the API call for the selected report ---
//   const handleExecuteReport = async () => {
//     if (!selectedVehicle) {
//       toast.warn("Please select a vehicle.");
//       return;
//     }

//     setIsLoadingReport(true);
//     setReportData([]);

//     let endpoint = "";
//     switch (selectedTemplate) {
//       case "Daily Report":
//         endpoint = "/Reports/get_vehicle_summary";
//         break;
//       case "Geofence Report":
//         endpoint = "/Reports/get_report";
//         break;
//       case "Trips Report":
//         endpoint = "/Reports/get_transition";
//         break;
//       default:
//         toast.error("Invalid report template selected.");
//         setIsLoadingReport(false);
//         return;
//     }

//     const payload = {
//       vehicle_no: selectedVehicle,
//       from_datetime: formatApiDateTime(startDate),
//       to_datetime: formatApiDateTime(endDate),
//     };

//     try {
//       const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
//       if (response.data && response.data.status === "success") {
//         setReportData(response.data.data || []);
//         setShowTrackData(true);
//         toast.success("Report generated successfully!");
//       } else {
//         toast.error(response.data.message || "Failed to generate report.");
//         setReportData([]);
//         setShowTrackData(true); // Show the table with "No data"
//       }
//     } catch (error) {
//       console.error("Error executing report:", error);
//       // toast.error(
//       //   error.response?.data?.message ||
//       //     "An error occurred while fetching the report."
//       // );
//       setReportData([]);
//     } finally {
//       setIsLoadingReport(false);
//     }
//   };

//   const handleHideTrack = () => {
//     setShowTrackData(false);
//     setReportData([]);
//   };

//   const currentColumns = reportColumns[selectedTemplate] || [];

//   return (
//     <div
//       className="monitoring-container"
//       style={{ width: "100%", height: "100vh", overflow: "hidden" }}
//     >
//       <ToastContainer
//         position="top-right"
//         autoClose={3000}
//         hideProgressBar={false}
//       />
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{
//           height: "calc(100vh - 60px)",
//           overflow: "hidden",
//           position: "relative",
//           width: "100%",
//         }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-2"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "250px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//             }}
//           >
//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Template:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={templateOptions}
//                   value={templateOptions.find(
//                     (option) => option.value === selectedTemplate
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedTemplate(selectedOption.value)
//                   }
//                   styles={customStyles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Object:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={vehicleOptions}
//                   value={vehicleOptions.find(
//                     (option) => option.value === selectedVehicle
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedVehicle(selectedOption.value)
//                   }
//                   styles={customStyles}
//                   isSearchable
//                   placeholder={
//                     isLoadingVehicles ? "Loading vehicles..." : "Select Vehicle"
//                   }
//                   isDisabled={isLoadingVehicles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <div className="btn-group btn-sm w-100" role="group">
//                 {["Today", "Yesterday", "Week", "Month"].map((label) => (
//                   <button
//                     key={label}
//                     type="button"
//                     className={`btn btn-sm w-100 ${
//                       activeType === label
//                         ? "btn-primary"
//                         : "btn-outline-secondary"
//                     }`}
//                     title={label}
//                     onClick={() => handleTypeChange(label)}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div id="today">
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">From:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={startDate}
//                     onChange={(date) => setStartDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">To:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={endDate}
//                     onChange={(date) => setEndDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="mt-3">
//               <div className="d-flex justify-content-end gap-2">
//                 <button
//                   className="btn btn-secondary btn-sm"
//                   onClick={handleHideTrack}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   className="btn btn-primary btn-sm"
//                   onClick={handleExecuteReport}
//                   disabled={isLoadingReport}
//                 >
//                   {isLoadingReport ? "Executing..." : "Execute"}
//                 </button>
//               </div>
//             </div>

//             <div className="accordion mt-3" id="accordionExample">
//               <div className="accordion-item">
//                 <h2 className="accordion-header" id="headingTwo">
//                   <button
//                     className="accordion-button fs-13"
//                     type="button"
//                     data-bs-toggle="collapse"
//                     data-bs-target="#collapseTwo"
//                     aria-expanded="true"
//                     aria-controls="collapseTwo"
//                   >
//                     Export / Import
//                   </button>
//                 </h2>
//                 <div
//                   id="collapseTwo"
//                   className="accordion-collapse collapse show"
//                   aria-labelledby="headingTwo"
//                   data-bs-parent="#accordionExample"
//                 >
//                   <div className="accordion-body fs-12">
//                     <strong>Export</strong>
//                     <div className="row">
//                       <div className="col-sm-9">
//                         <select
//                           className="form-select form-select-sm"
//                           style={{ width: "100%" }}
//                         >
//                           <option>oziExplorer track(.plt)</option>
//                           <option>NMEA messages (.txt)</option>
//                           <option>Google earth (.kml)</option>
//                           <option>Wialon messages (.wln)</option>
//                           <option>Wialon binary messages (.wlb)</option>
//                           <option>Sensor values</option>
//                         </select>
//                         <div
//                           className="text-muted"
//                           style={{ fontSize: "0.7rem" }}
//                         >
//                           {" "}
//                           supported formats: .wln, .wlb, .txt, .kml, .plt{" "}
//                         </div>
//                       </div>
//                       <div className="col-sm-3">
//                         <button className="btn btn-primary btn-sm w-100">
//                           Export
//                         </button>
//                       </div>
//                     </div>
//                     <hr className="my-2" />
//                     <strong>Import</strong>
//                     <div className="mt-2 d-flex align-items-center">
//                       <input
//                         type="file"
//                         className="form-control form-control-sm"
//                         style={{ maxWidth: "200px" }}
//                       />
//                     </div>
//                     <div className="text-muted" style={{ fontSize: "0.7rem" }}>
//                       {" "}
//                       supported formats: .wln, .wlb, .txt,.log, archives.
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{
//               cursor: "col-resize",
//               width: "5px",
//               backgroundColor: "#dee2e6",
//               position: "absolute",
//               top: 0,
//               bottom: 0,
//               left: `${leftWidth}%`,
//               zIndex: 100,
//             }}
//           />
//         )}

//         <div
//           className="right-content-container"
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//             transition: isResizing ? "none" : "width 0.2s ease-out",
//           }}
//         >
//           <div
//             className="map-container"
//             style={{
//               flex: showTrackData ? 3 : 1,
//               width: "100%",
//               transition: "flex 0.3s ease",
//               position: "relative",
//             }}
//           >
//             <MapContainer
//               key={`map-${mapKey}`}
//               center={[21.1458, 79.0882]}
//               zoom={6}
//               scrollWheelZoom={true}
//               style={{ height: "100%", width: "100%" }}
//             >
//               <TileLayer
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
//               />
//               <MapWithResize isSidebarVisible={isSidebarVisible} />
//               <Marker position={[21.1458, 79.0882]}>
//                 <Popup>Vehicle Location</Popup>
//               </Marker>
//             </MapContainer>
//           </div>

//           {showTrackData && (
//             <div
//               className="track-data-container"
//               style={{
//                 flex: 2,
//                 backgroundColor: "white",
//                 padding: "10px",
//                 overflowY: "auto",
//                 borderTop: "1px solid #dee2e6",
//               }}
//             >
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="mb-0">{selectedTemplate} Results</h5>
//                 <button
//                   className="btn btn-sm btn-outline-secondary"
//                   onClick={handleHideTrack}
//                 >
//                   Hide Table
//                 </button>
//               </div>
//               <div className="table-responsive">
//                 <table className="table table-sm table-striped table-hover">
//                   <thead className="table-light">
//                     <tr>
//                       {currentColumns.map((col) => (
//                         <th key={col.accessor}>{col.Header}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {reportData.length > 0 ? (
//                       reportData.map((row, rowIndex) => (
//                         <tr key={rowIndex}>
//                           {currentColumns.map((col) => (
//                             <td key={col.accessor}>{row[col.accessor]}</td>
//                           ))}
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td
//                           colSpan={currentColumns.length}
//                           className="text-center text-muted"
//                         >
//                           {/* No data found for the selected criteria. */}
//                           loading ...
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer onToggleSidebar={toggleSidebar} />
//     </div>
//   );
// };

// export default Trips;
/////////////////////Server Code//////////////
/////////////////////////////////////////////
// import React, { useRef, useState, useEffect } from "react";
// import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import "../styles/Trips.css";
// import Footer from "../Components/Footer";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import "bootstrap/dist/css/bootstrap.min.css";
// import axios from "axios";
// import { API_BASE_URL } from "../Apicalling/api"; // Ensure this path is correct
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// // Leaflet icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// const MapWithResize = ({ isSidebarVisible }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () => {
//       setTimeout(() => {
//         map.invalidateSize();
//       }, 100);
//     };
//     resizeMap();
//     window.addEventListener("resize", resizeMap);
//     return () => {
//       window.removeEventListener("resize", resizeMap);
//     };
//   }, [isSidebarVisible, map]);
//   return null;
// };

// // --- UPDATED: Template options as per requirement ---
// const templateOptions = [
//   { value: "Daily Report", label: "Daily Report" },
//   { value: "Geofence Report", label: "Geofence Report" },
//   { value: "Trips Report", label: "Trips Report" },
// ];

// // --- NEW: Helper to format date for API ---
// const formatApiDateTime = (date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");
//   const hours = String(date.getHours()).padStart(2, "0");
//   const minutes = String(date.getMinutes()).padStart(2, "0");
//   const seconds = String(date.getSeconds()).padStart(2, "0");
//   return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
// };

// // --- NEW: Column definitions for each report type ---
// const reportColumns = {
//   "Daily Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Parking Time", accessor: "parking_time" },
//     { Header: "Time in Trips", accessor: "time_in_trips" },
//     { Header: "Mileage in Trips", accessor: "mileage_in_trips" },
//   ],
//   "Geofence Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "Geofence Name", accessor: "geofence_name" },
//     { Header: "In Time", accessor: "in_time" },
//     { Header: "Out Time", accessor: "out_time" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//   ],
//   "Trips Report": [
//     { Header: "Device ID", accessor: "vehicle_no" },
//     { Header: "From Geofence", accessor: "geofence_a_name" },
//     { Header: "To Geofence", accessor: "geofence_b_name" },
//     { Header: "Leave Time", accessor: "leave_time_a" },
//     { Header: "Enter Time", accessor: "enter_time_b" },
//     { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
//     { Header: "Distance (km)", accessor: "distance_travelled_km" },
//   ],
// };

// const Trips = () => {
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState("Today");
//   const [mapKey, setMapKey] = useState(0);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   // const [timeValue, setTimeValue] = useState(1);
//   // const [timeUnit, setTimeUnit] = useState("days");
//   // const [includeCurrent, setIncludeCurrent] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState("Daily Report");

//   // --- NEW: State for vehicle list and report data ---
//   const [vehicleOptions, setVehicleOptions] = useState([]);
//   const [selectedVehicle, setSelectedVehicle] = useState(null);
//   const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
//   const [isLoadingReport, setIsLoadingReport] = useState(false);
//   const [reportData, setReportData] = useState([]);
//   const [showTrackData, setShowTrackData] = useState(false);

//   // --- NEW: useEffect to fetch vehicle list ---
//   useEffect(() => {
//     const fetchVehicles = async () => {
//       setIsLoadingVehicles(true);
//       try {
//         const response = await axios.get(`${API_BASE_URL}/Devices`);
//         if (response.data && Array.isArray(response.data.data)) {
//           const options = response.data.data.map((device) => ({
//             value: device.name,
//             label: device.name,
//           }));
//           setVehicleOptions(options);
//           if (options.length > 0) {
//             setSelectedVehicle(options[0].value); // Default to the first vehicle
//           }
//         } else {
//           toast.error("Failed to parse vehicle data.");
//         }
//       } catch (error) {
//         console.error("Error fetching vehicles:", error);
//         toast.error("Could not fetch vehicle list.");
//       } finally {
//         setIsLoadingVehicles(false);
//       }
//     };
//     fetchVehicles();
//   }, []);

//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     const now = new Date();
//     if (type === "Today") {
//       setStartDate(new Date(now.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Yesterday") {
//       const yesterday = new Date(now);
//       yesterday.setDate(now.getDate() - 1);
//       setStartDate(new Date(yesterday.setHours(0, 0, 0, 0)));
//       setEndDate(new Date(yesterday.setHours(23, 59, 59, 999)));
//     }
//     if (type === "Week") {
//       const firstDayOfWeek = new Date(
//         now.setDate(now.getDate() - now.getDay())
//       );
//       setStartDate(new Date(firstDayOfWeek.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//     if (type === "Month") {
//       const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//       setStartDate(new Date(firstDayOfMonth.setHours(0, 0, 0, 0)));
//       setEndDate(new Date());
//     }
//   };

//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
//     option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
//     menuList: (base) => ({ ...base, maxHeight: "150px" }),
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";
//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
//     };
//     const handleMouseUp = () => {
//       setIsResizing(false);
//       document.body.style.cursor = "";
//       document.body.style.userSelect = "";
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//     setMapKey((prev) => prev + 1);
//   };

//   // --- UPDATED: This function now executes the API call for the selected report ---
//   const handleExecuteReport = async () => {
//     if (!selectedVehicle) {
//       toast.warn("Please select a vehicle.");
//       return;
//     }

//     setIsLoadingReport(true);
//     setReportData([]);

//     let endpoint = "";
//     switch (selectedTemplate) {
//       case "Daily Report":
//         endpoint = "/Reports/get_vehicle_summary";
//         break;
//       case "Geofence Report":
//         endpoint = "/Reports/get_report";
//         break;
//       case "Trips Report":
//         endpoint = "/Reports/get_transition";
//         break;
//       default:
//         toast.error("Invalid report template selected.");
//         setIsLoadingReport(false);
//         return;
//     }

//     const payload = {
//       vehicle_no: selectedVehicle,
//       from_datetime: formatApiDateTime(startDate),
//       to_datetime: formatApiDateTime(endDate),
//     };

//     try {
//       const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
//       if (response.data && response.data.status === "success") {
//         setReportData(response.data.data || []);
//         setShowTrackData(true);
//         toast.success("Report generated successfully!");
//       } else {
//         toast.error(response.data.message || "Failed to generate report.");
//         setReportData([]);
//         setShowTrackData(true); // Show the table with "No data"
//       }
//     } catch (error) {
//       console.error("Error executing report:", error);
//       // toast.error(
//       //   error.response?.data?.message ||
//       //     "An error occurred while fetching the report."
//       // );
//       setReportData([]);
//     } finally {
//       setIsLoadingReport(false);
//     }
//   };

//   const handleHideTrack = () => {
//     setShowTrackData(false);
//     setReportData([]);
//   };

//   const currentColumns = reportColumns[selectedTemplate] || [];

//   return (
//     <div
//       className="monitoring-container"
//       style={{ width: "100%", height: "100vh", overflow: "hidden" }}
//     >
//       <ToastContainer
//         position="top-right"
//         autoClose={3000}
//         hideProgressBar={false}
//       />
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{
//           height: "calc(100vh - 60px)",
//           overflow: "hidden",
//           position: "relative",
//           width: "100%",
//         }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-2"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "250px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//             }}
//           >
//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Template:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={templateOptions}
//                   value={templateOptions.find(
//                     (option) => option.value === selectedTemplate
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedTemplate(selectedOption.value)
//                   }
//                   styles={customStyles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <label className="col-sm-3 col-form-label"> Object:</label>
//               <div className="col-sm-9">
//                 <Select
//                   options={vehicleOptions}
//                   value={vehicleOptions.find(
//                     (option) => option.value === selectedVehicle
//                   )}
//                   onChange={(selectedOption) =>
//                     setSelectedVehicle(selectedOption.value)
//                   }
//                   styles={customStyles}
//                   isSearchable
//                   placeholder={
//                     isLoadingVehicles ? "Loading vehicles..." : "Select Vehicle"
//                   }
//                   isDisabled={isLoadingVehicles}
//                 />
//               </div>
//             </div>

//             <div className="mb-2 row align-items-center">
//               <div className="btn-group btn-sm w-100" role="group">
//                 {["Today", "Yesterday", "Week", "Month"].map((label) => (
//                   <button
//                     key={label}
//                     type="button"
//                     className={`btn btn-sm w-100 ${
//                       activeType === label
//                         ? "btn-primary"
//                         : "btn-outline-secondary"
//                     }`}
//                     title={label}
//                     onClick={() => handleTypeChange(label)}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div id="today">
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">From:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={startDate}
//                     onChange={(date) => setStartDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//               <div className="mb-2 row">
//                 <label className="col-sm-3 col-form-label">To:</label>
//                 <div className="col-sm-9 d-flex align-items-center">
//                   <DatePicker
//                     selected={endDate}
//                     onChange={(date) => setEndDate(date)}
//                     showTimeSelect
//                     timeFormat="HH:mm"
//                     timeIntervals={15}
//                     dateFormat="MMMM d, yyyy h:mm aa"
//                     className="form-control form-control-sm"
//                     wrapperClassName="w-100"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="mt-3">
//               <div className="d-flex justify-content-end gap-2">
//                 <button
//                   className="btn btn-secondary btn-sm"
//                   onClick={handleHideTrack}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   className="btn btn-primary btn-sm"
//                   onClick={handleExecuteReport}
//                   disabled={isLoadingReport}
//                 >
//                   {isLoadingReport ? "Executing..." : "Execute"}
//                 </button>
//               </div>
//             </div>

//             <div className="accordion mt-3" id="accordionExample">
//               <div className="accordion-item">
//                 <h2 className="accordion-header" id="headingTwo">
//                   <button
//                     className="accordion-button fs-13"
//                     type="button"
//                     data-bs-toggle="collapse"
//                     data-bs-target="#collapseTwo"
//                     aria-expanded="true"
//                     aria-controls="collapseTwo"
//                   >
//                     Export / Import
//                   </button>
//                 </h2>
//                 <div
//                   id="collapseTwo"
//                   className="accordion-collapse collapse show"
//                   aria-labelledby="headingTwo"
//                   data-bs-parent="#accordionExample"
//                 >
//                   <div className="accordion-body fs-12">
//                     <strong>Export</strong>
//                     <div className="row">
//                       <div className="col-sm-9">
//                         <select
//                           className="form-select form-select-sm"
//                           style={{ width: "100%" }}
//                         >
//                           <option>oziExplorer track(.plt)</option>
//                           <option>NMEA messages (.txt)</option>
//                           <option>Google earth (.kml)</option>
//                           <option>Wialon messages (.wln)</option>
//                           <option>Wialon binary messages (.wlb)</option>
//                           <option>Sensor values</option>
//                         </select>
//                         <div
//                           className="text-muted"
//                           style={{ fontSize: "0.7rem" }}
//                         >
//                           {" "}
//                           supported formats: .wln, .wlb, .txt, .kml, .plt{" "}
//                         </div>
//                       </div>
//                       <div className="col-sm-3">
//                         <button className="btn btn-primary btn-sm w-100">
//                           Export
//                         </button>
//                       </div>
//                     </div>
//                     <hr className="my-2" />
//                     <strong>Import</strong>
//                     <div className="mt-2 d-flex align-items-center">
//                       <input
//                         type="file"
//                         className="form-control form-control-sm"
//                         style={{ maxWidth: "200px" }}
//                       />
//                     </div>
//                     <div className="text-muted" style={{ fontSize: "0.7rem" }}>
//                       {" "}
//                       supported formats: .wln, .wlb, .txt,.log, archives.
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {isSidebarVisible && (
//           <div
//             className="resizer-line"
//             onMouseDown={handleMouseDown}
//             style={{
//               cursor: "col-resize",
//               width: "5px",
//               backgroundColor: "#dee2e6",
//               position: "absolute",
//               top: 0,
//               bottom: 0,
//               left: `${leftWidth}%`,
//               zIndex: 100,
//             }}
//           />
//         )}

//         <div
//           className="right-content-container"
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             height: "100%",
//             display: "flex",
//             flexDirection: "column",
//             transition: isResizing ? "none" : "width 0.2s ease-out",
//           }}
//         >
//           <div
//             className="map-container"
//             style={{
//               flex: showTrackData ? 3 : 1,
//               width: "100%",
//               transition: "flex 0.3s ease",
//               position: "relative",
//             }}
//           >
//             <MapContainer
//               key={`map-${mapKey}`}
//               center={[21.1458, 79.0882]}
//               zoom={6}
//               scrollWheelZoom={true}
//               style={{ height: "100%", width: "100%" }}
//             >
//               <TileLayer
//                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
//               />
//               <MapWithResize isSidebarVisible={isSidebarVisible} />
//               <Marker position={[21.1458, 79.0882]}>
//                 <Popup>Vehicle Location</Popup>
//               </Marker>
//             </MapContainer>
//           </div>

//           {showTrackData && (
//             <div
//               className="track-data-container"
//               style={{
//                 flex: 2,
//                 backgroundColor: "white",
//                 padding: "10px",
//                 overflowY: "auto",
//                 borderTop: "1px solid #dee2e6",
//               }}
//             >
//               <div className="d-flex justify-content-between align-items-center mb-3">
//                 <h5 className="mb-0">{selectedTemplate} Results</h5>
//                 <button
//                   className="btn btn-sm btn-outline-secondary"
//                   onClick={handleHideTrack}
//                 >
//                   Hide Table
//                 </button>
//               </div>
//               <div className="table-responsive">
//                 <table className="table table-sm table-striped table-hover">
//                   <thead className="table-light">
//                     <tr>
//                       {currentColumns.map((col) => (
//                         <th key={col.accessor}>{col.Header}</th>
//                       ))}
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {reportData.length > 0 ? (
//                       reportData.map((row, rowIndex) => (
//                         <tr key={rowIndex}>
//                           {currentColumns.map((col) => (
//                             <td key={col.accessor}>{row[col.accessor]}</td>
//                           ))}
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td
//                           colSpan={currentColumns.length}
//                           className="text-center text-muted"
//                         >
//                           {/* No data found for the selected criteria. */}
//                           loading ...
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <Footer onToggleSidebar={toggleSidebar} />
//     </div>
//   );
// };

// export default Trips;

// 04/12/2025
/////////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////////
import React, { useRef, useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../styles/Trips.css";
import Footer from "../Components/Footer";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import { API_BASE_URL } from "../Apicalling/api"; // Ensure this path is correct
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MapWithResize = ({ isSidebarVisible }) => {
  const map = useMap();
  useEffect(() => {
    const resizeMap = () => {
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    };
    resizeMap();
    window.addEventListener("resize", resizeMap);
    return () => {
      window.removeEventListener("resize", resizeMap);
    };
  }, [isSidebarVisible, map]);
  return null;
};

// --- UPDATED: Template options as per requirement ---
const templateOptions = [
  { value: "Daily Report", label: "Daily Report" },
  { value: "Geofence Report", label: "Geofence Report" },
  { value: "Trips Report", label: "Trips Report" },
];

// --- NEW: Helper to format date for API ---
const formatApiDateTime = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// --- NEW: Column definitions for each report type ---
const reportColumns = {
  "Daily Report": [
    { Header: "Device ID", accessor: "vehicle_no" },
    { Header: "Parking Time", accessor: "parking_time" },
    { Header: "Time in Trips", accessor: "time_in_trips" },
    { Header: "Mileage in Trips", accessor: "mileage_in_trips" },
  ],
  "Geofence Report": [
    { Header: "Device ID", accessor: "vehicle_no" },
    { Header: "Geofence Name", accessor: "geofence_name" },
    { Header: "In Time", accessor: "in_time" },
    { Header: "Out Time", accessor: "out_time" },
    { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
  ],
  "Trips Report": [
    { Header: "Device ID", accessor: "vehicle_no" },
    { Header: "From Geofence", accessor: "geofence_a_name" },
    { Header: "To Geofence", accessor: "geofence_b_name" },
    { Header: "Leave Time", accessor: "leave_time_a" },
    { Header: "Enter Time", accessor: "enter_time_b" },
    { Header: "Duration (Minutes)", accessor: "duration_in_minutes" },
    { Header: "Distance (km)", accessor: "distance_travelled_km" },
  ],
};

const Trips = () => {
  const containerRef = useRef(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isResizing, setIsResizing] = useState(false);
  const [activeType, setActiveType] = useState("Today");
  const [mapKey, setMapKey] = useState(0);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  // const [timeValue, setTimeValue] = useState(1);
  // const [timeUnit, setTimeUnit] = useState("days");
  // const [includeCurrent, setIncludeCurrent] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("Daily Report");

  // --- NEW: State for vehicle list and report data ---
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [reportData, setReportData] = useState([]);
  const [showTrackData, setShowTrackData] = useState(false);

  // --- NEW: useEffect to fetch vehicle list ---
  useEffect(() => {
    const fetchVehicles = async () => {
      setIsLoadingVehicles(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/Devices`);
        if (response.data && Array.isArray(response.data.data)) {
          const options = response.data.data.map((device) => ({
            value: device.name,
            label: device.name,
          }));
          setVehicleOptions(options);
          if (options.length > 0) {
            setSelectedVehicle(options[0].value); // Default to the first vehicle
          }
        } else {
          toast.error("Failed to parse vehicle data.");
        }
      } catch (error) {
        console.error("Error fetching vehicles:", error);
        toast.error("Could not fetch vehicle list.");
      } finally {
        setIsLoadingVehicles(false);
      }
    };
    fetchVehicles();
  }, []);

  const handleTypeChange = (type) => {
    setActiveType(type);
    const now = new Date();
    if (type === "Today") {
      setStartDate(new Date(now.setHours(0, 0, 0, 0)));
      setEndDate(new Date());
    }
    if (type === "Yesterday") {
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      setStartDate(new Date(yesterday.setHours(0, 0, 0, 0)));
      setEndDate(new Date(yesterday.setHours(23, 59, 59, 999)));
    }
    if (type === "Week") {
      const firstDayOfWeek = new Date(
        now.setDate(now.getDate() - now.getDay()),
      );
      setStartDate(new Date(firstDayOfWeek.setHours(0, 0, 0, 0)));
      setEndDate(new Date());
    }
    if (type === "Month") {
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(new Date(firstDayOfMonth.setHours(0, 0, 0, 0)));
      setEndDate(new Date());
    }
  };

  const customStyles = {
    control: (p) => ({
      ...p,
      minHeight: "30px",
      height: "30px",
      fontSize: "12px",
    }),
    valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
    input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
    indicatorsContainer: (p) => ({ ...p, height: "30px" }),
    dropdownIndicator: (p) => ({ ...p, padding: "4px" }),
    option: (p) => ({ ...p, fontSize: "12px", padding: "6px 10px" }),
    menuList: (base) => ({ ...base, maxHeight: "150px" }),
  };

  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    const startX = e.clientX;
    const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      let newLeftWidth =
        ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
      setLeftWidth(Math.max(30, Math.min(42, newLeftWidth)));
    };
    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
    setMapKey((prev) => prev + 1);
  };

  // --- UPDATED: This function now executes the API call for the selected report ---
  const handleExecuteReport = async () => {
    if (!selectedVehicle) {
      toast.warn("Please select a vehicle.");
      return;
    }

    setIsLoadingReport(true);
    setReportData([]);

    let endpoint = "";
    switch (selectedTemplate) {
      case "Daily Report":
        endpoint = "/Reports/get_vehicle_summary";
        break;
      case "Geofence Report":
        endpoint = "/Reports/get_report";
        break;
      case "Trips Report":
        endpoint = "/Reports/get_transition";
        break;
      default:
        toast.error("Invalid report template selected.");
        setIsLoadingReport(false);
        return;
    }

    const payload = {
      vehicle_no: selectedVehicle,
      from_datetime: formatApiDateTime(startDate),
      to_datetime: formatApiDateTime(endDate),
    };

    try {
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
      if (response.data && response.data.status === "success") {
        setReportData(response.data.data || []);
        setShowTrackData(true);
        toast.success("Report generated successfully!");
      } else {
        toast.error(response.data.message || "Failed to generate report.");
        setReportData([]);
        setShowTrackData(true); // Show the table with "No data"
      }
    } catch (error) {
      console.error("Error executing report:", error);
      // toast.error(
      //   error.response?.data?.message ||
      //     "An error occurred while fetching the report."
      // );
      setReportData([]);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const handleHideTrack = () => {
    setShowTrackData(false);
    setReportData([]);
  };

  const currentColumns = reportColumns[selectedTemplate] || [];

  return (
    <div
      className="monitoring-container"
      style={{ width: "100%", height: "100vh", overflow: "hidden" }}
    >
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{
          height: "calc(100vh - 60px)",
          overflow: "hidden",
          position: "relative",
          width: "100%",
        }}
      >
        {isSidebarVisible && (
          <div
            className="sidebar-container p-2"
            style={{
              width: `${leftWidth}%`,
              minWidth: "250px",
              transition: isResizing ? "none" : "width 0.2s ease-out",
              overflowY: "auto",
              backgroundColor: "#f8f9fa",
            }}
          >
            <div className="mb-2 row align-items-center">
              <label className="col-sm-3 col-form-label"> Template:</label>
              <div className="col-sm-9">
                <Select
                  options={templateOptions}
                  value={templateOptions.find(
                    (option) => option.value === selectedTemplate,
                  )}
                  onChange={(selectedOption) =>
                    setSelectedTemplate(selectedOption.value)
                  }
                  styles={customStyles}
                />
              </div>
            </div>

            <div className="mb-2 row align-items-center">
              <label className="col-sm-3 col-form-label"> Object:</label>
              <div className="col-sm-9">
                <Select
                  options={vehicleOptions}
                  value={vehicleOptions.find(
                    (option) => option.value === selectedVehicle,
                  )}
                  onChange={(selectedOption) =>
                    setSelectedVehicle(selectedOption.value)
                  }
                  styles={customStyles}
                  isSearchable
                  placeholder={
                    isLoadingVehicles ? "Loading vehicles..." : "Select Vehicle"
                  }
                  isDisabled={isLoadingVehicles}
                />
              </div>
            </div>

            <div className="mb-2 row align-items-center">
              <div className="btn-group btn-sm w-100" role="group">
                {["Today", "Yesterday", "Week", "Month"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={`btn btn-sm w-100 ${
                      activeType === label
                        ? "btn-primary"
                        : "btn-outline-secondary"
                    }`}
                    title={label}
                    onClick={() => handleTypeChange(label)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div id="today">
              <div className="mb-2 row">
                <label className="col-sm-3 col-form-label">From:</label>
                <div className="col-sm-9 d-flex align-items-center">
                  <DatePicker
                    selected={startDate}
                    onChange={(date) => setStartDate(date)}
                    showTimeSelect
                    timeFormat="HH:mm"
                    timeIntervals={15}
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="form-control form-control-sm"
                    wrapperClassName="w-100"
                  />
                </div>
              </div>
              <div className="mb-2 row">
                <label className="col-sm-3 col-form-label">To:</label>
                <div className="col-sm-9 d-flex align-items-center">
                  <DatePicker
                    selected={endDate}
                    onChange={(date) => setEndDate(date)}
                    showTimeSelect
                    timeFormat="HH:mm"
                    timeIntervals={15}
                    dateFormat="MMMM d, yyyy h:mm aa"
                    className="form-control form-control-sm"
                    wrapperClassName="w-100"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3">
              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleHideTrack}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleExecuteReport}
                  disabled={isLoadingReport}
                >
                  {isLoadingReport ? "Executing..." : "Execute"}
                </button>
              </div>
            </div>

            <div className="accordion mt-3" id="accordionExample">
              <div className="accordion-item">
                <h2 className="accordion-header" id="headingTwo">
                  <button
                    className="accordion-button fs-13"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#collapseTwo"
                    aria-expanded="true"
                    aria-controls="collapseTwo"
                  >
                    Export / Import
                  </button>
                </h2>
                <div
                  id="collapseTwo"
                  className="accordion-collapse collapse show"
                  aria-labelledby="headingTwo"
                  data-bs-parent="#accordionExample"
                >
                  <div className="accordion-body fs-12">
                    <strong>Export</strong>
                    <div className="row">
                      <div className="col-sm-9">
                        <select
                          className="form-select form-select-sm"
                          style={{ width: "100%" }}
                        >
                          <option>oziExplorer track(.plt)</option>
                          <option>NMEA messages (.txt)</option>
                          <option>Google earth (.kml)</option>
                          <option>Wialon messages (.wln)</option>
                          <option>Wialon binary messages (.wlb)</option>
                          <option>Sensor values</option>
                        </select>
                        <div
                          className="text-muted"
                          style={{ fontSize: "0.7rem" }}
                        >
                          {" "}
                          supported formats: .wln, .wlb, .txt, .kml, .plt{" "}
                        </div>
                      </div>
                      <div className="col-sm-3">
                        <button className="btn btn-primary btn-sm w-100">
                          Export
                        </button>
                      </div>
                    </div>
                    <hr className="my-2" />
                    <strong>Import</strong>
                    <div className="mt-2 d-flex align-items-center">
                      <input
                        type="file"
                        className="form-control form-control-sm"
                        style={{ maxWidth: "200px" }}
                      />
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.7rem" }}>
                      {" "}
                      supported formats: .wln, .wlb, .txt,.log, archives.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {isSidebarVisible && (
          <div
            className="resizer-line"
            onMouseDown={handleMouseDown}
            style={{
              cursor: "col-resize",
              width: "5px",
              backgroundColor: "#dee2e6",
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${leftWidth}%`,
              zIndex: 100,
            }}
          />
        )}

        <div
          className="right-content-container"
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            transition: isResizing ? "none" : "width 0.2s ease-out",
          }}
        >
          <div
            className="map-container"
            style={{
              flex: showTrackData ? 3 : 1,
              width: "100%",
              transition: "flex 0.3s ease",
              position: "relative",
            }}
          >
            <MapContainer
              key={`map-${mapKey}`}
              center={[21.1458, 79.0882]}
              zoom={6}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
              />
              <MapWithResize isSidebarVisible={isSidebarVisible} />
              <Marker position={[21.1458, 79.0882]}>
                <Popup>Vehicle Location</Popup>
              </Marker>
            </MapContainer>
          </div>

          {showTrackData && (
            <div
              className="track-data-container"
              style={{
                flex: 2,
                backgroundColor: "white",
                padding: "10px",
                overflowY: "auto",
                borderTop: "1px solid #dee2e6",
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">{selectedTemplate} Results</h5>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={handleHideTrack}
                >
                  Hide Table
                </button>
              </div>
              <div className="table-responsive">
                <table className="table table-sm table-striped table-hover">
                  <thead className="table-light">
                    <tr>
                      {currentColumns.map((col) => (
                        <th key={col.accessor}>{col.Header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.length > 0 ? (
                      reportData.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {currentColumns.map((col) => (
                            <td key={col.accessor}>{row[col.accessor]}</td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={currentColumns.length}
                          className="text-center text-muted"
                        >
                          {/* No data found for the selected criteria. */}
                          loading ...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer onToggleSidebar={toggleSidebar} />
    </div>
  );
};

export default Trips;
