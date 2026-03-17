////////////////////////////////////
// !!!!!!!!!!!!!!Server!!!!!!!!!!!!!!!!
///////////////////////////////////
// import React, {
//   useRef,
//   useState,
//   useEffect,
//   useMemo,
//   useCallback,
// } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   Polyline,
//   useMap,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import "boxicons/css/boxicons.min.css";
// import Select from "react-select";
// import "../styles/Monitoring.css";
// import Footer from "../Components/Footer";
// import axios from "axios";
// import api from "../Apicalling/api";
// import online from "../assets/images/icon-library/A_4.png";
// import parking from "../assets/images/icon-library/A_5.png";
// import stop from "../assets/images/icon-library/A_1.png";

// // NOTE: No changes needed to the api.js file. It's set up correctly.
// // The custom 'api' instance will automatically add the Bearer token.

// // Reverse geocode function
// const getAddress = async (lat, lng) => {
//   try {
//     const response = await fetch(
//       `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
//       {
//         headers: {
//           "User-Agent": "MyTrackingApp/1.0",
//         },
//       }
//     );
//     const data = await response.json();
//     return data.display_name || "Unknown location";
//   } catch (err) {
//     console.error("Error fetching address:", err);
//     return "Could not fetch address";
//   }
// };

// // Custom vehicle icons
// const truckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// // const ignitionn = '';

// const parkingIcon = L.icon({
//   iconUrl: parking,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// const stopIcon = L.icon({
//   iconUrl: stop,
//   iconSize: [32, 32],
//   iconAnchor: [16, 32],
//   popupAnchor: [0, -32],
//   shadowSize: [41, 41],
// });

// // NEW: Decide icon using ignition only
// const getVehicleIcon = (vehicle) => {
//   return isVehicleOnline(vehicle.lastUpdate)
//     ? truckIcon     // online icon (green)
//     : stopIcon;     // offline icon (red)
// };

// // Leaflet default icon fix
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl:
//     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
//   iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
//   shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
// });

// // Map Type Selector Control
// const MapTypeControl = ({ onMapTypeChange }) => {
//   const map = useMap();
//   const [showDropdown, setShowDropdown] = useState(false);

//   const mapTypes = [
//     { value: "openstreetmap", label: "Street Map" },
//     { value: "esri", label: "Satellite" },
//     { value: "opentopomap", label: "OpenTopoMap" },
//     { value: "carto_voyager", label: "CartoDB Voyager" },
//   ];

//   // const customStyles = {
//   //   control: (provided) => ({
//   //     ...provided,
//   //     minWidth: "150px",
//   //     fontSize: "12px",
//   //     zIndex: 10000,
//   //   }),
//   //   menu: (provided) => ({
//   //     ...provided,
//   //     zIndex: 10000,
//   //   }),
//   //   option: (provided) => ({
//   //     ...provided,
//   //     fontSize: "12px",
//   //   }),

//   // };

//   const customStyles = {
//     control: (provided) => ({
//       ...provided,
//       minWidth: "150px",
//       minHeight: "20px", // 👈 added min height for dropdown box
//       fontSize: "12px",
//       zIndex: 10000,
//     }),
//     valueContainer: (provided) => ({
//       ...provided,
//       minHeight: "30px", // 👈 ensures inner content fits same height
//       padding: "0 6px",
//     }),
//     menu: (provided) => ({
//       ...provided,
//       zIndex: 10000,
//     }),
//     option: (provided) => ({
//       ...provided,
//       fontSize: "12px",
//       padding: "6px 10px", // 👈 controls dropdown option height
//       minHeight: "28px", // 👈 added min height for each option row
//     }),
//   };

//   useEffect(() => {
//     const controlDiv = L.DomUtil.create(
//       "div",
//       "leaflet-control leaflet-control-custom"
//     );
//     controlDiv.style.backgroundColor = "white";
//     controlDiv.style.padding = "5px";
//     controlDiv.style.border = "2px solid rgba(0,0,0,0.2)";
//     controlDiv.style.borderRadius = "5px";
//     controlDiv.innerHTML = '<span style="cursor: pointer;">🗺️</span>';

//     const control = L.Control.extend({
//       options: { position: "topleft" },
//       onAdd: () => {
//         L.DomEvent.on(controlDiv, "click", (e) => {
//           e.stopPropagation();
//           setShowDropdown(!showDropdown);
//         });
//         return controlDiv;
//       },
//     });

//     const controlInstance = new control();
//     controlInstance.addTo(map);

//     return () => controlInstance.remove();
//   }, [map, showDropdown]);

//   return (
//     <div
//       style={{
//         position: "absolute",
//         top: "40px",
//         left: "10px",
//         zIndex: 10000,
//         display: showDropdown ? "block" : "none",
//       }}
//       onClick={(e) => e.stopPropagation()}
//     >
//       <Select
//         options={mapTypes}
//         onChange={(selected) => {
//           onMapTypeChange(selected.value);
//           setShowDropdown(false);
//         }}
//         styles={customStyles}
//         placeholder="Select Map Type"
//         menuIsOpen={showDropdown}
//         onMenuClose={() => setShowDropdown(false)}
//       />
//     </div>
//   );
// };

// // Playback Control
// const PlaybackControl = ({
//   isPlaying,
//   onPlayPause,
//   onStop,
//   playbackSpeed,
//   setPlaybackSpeed,
//   trackData,
//   setCurrentIndex,
//   centerMap,
//   vehicleId,
// }) => {
//   const speedOptions = [
//     { value: 2000, label: "0.5x (Slow)" },
//     { value: 1000, label: "1x (Normal)" },
//     { value: 500, label: "2x (Fast)" },
//     { value: 250, label: "4x (Faster)" },
//     { value: 100, label: "10x (Fastest)" },
//   ];

//   return (
//     <div className="d-flex align-items-center gap-2">
//       <button
//         className={`btn btn-sm ${
//           isPlaying ? "btn-outline-secondary" : "btn-primary"
//         }`}
//         onClick={() => onPlayPause(vehicleId)}
//         disabled={!trackData.length}
//       >
//         <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//         {isPlaying ? "Pause" : "Play"}
//       </button>
//       <button
//         className="btn btn-sm btn-outline-secondary"
//         onClick={() => {
//           onStop(vehicleId);
//           setCurrentIndex(0);
//           if (
//             trackData.length > 0 &&
//             trackData[0].latitude &&
//             trackData[0].longitude
//           ) {
//             centerMap([trackData[0].latitude, trackData[0].longitude]);
//           }
//         }}
//         disabled={!trackData.length}
//       >
//         <i className="bx bx-stop"></i> Stop
//       </button>
//       <Select
//         options={speedOptions}
//         value={speedOptions.find((opt) => opt.value === playbackSpeed)}
//         onChange={(selected) => setPlaybackSpeed(selected.value, vehicleId)}
//         styles={{
//           control: (provided) => ({
//             ...provided,
//             minWidth: "100px",
//             fontSize: "12px",
//           }),
//           menu: (provided) => ({
//             ...provided,
//             zIndex: 10000,
//           }),
//           option: (provided) => ({
//             ...provided,
//             fontSize: "12px",
//           }),
//         }}
//         placeholder="Select Speed"
//       />
//     </div>
//   );
// };

// // Map Component with Resize and Playback
// const MapWithResizeAndPlayback = ({
//   isSidebarVisible,
//   leftWidth,
//   mapType,
//   shownTracks,
//   currentIndices,
//   isPlaying,
//   playbackSpeeds,
//   setCurrentIndices,
//   setIsPlaying,
// }) => {
//   const map = useMap();
//   const animationRefs = useRef({});

//   useEffect(() => {
//     const resizeMap = () => {
//       setTimeout(() => map.invalidateSize(), 10);
//     };
//     resizeMap();
//     const debouncedResize = debounce(resizeMap, 100);
//     window.addEventListener("resize", debouncedResize);
//     return () => window.removeEventListener("resize", debouncedResize);
//   }, [isSidebarVisible, leftWidth, map]);

//   const layers = {
//     openstreetmap: L.tileLayer(
//       "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//       { attribution: "" }
//     ),
//     esri: L.tileLayer(
//       "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
//       { attribution: "© " }
//     ),
//     opentopomap: L.tileLayer(
//       "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
//       { attribution: "© " }
//     ),
//     carto_voyager: L.tileLayer(
//       "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//       { attribution: "© " }
//     ),
//   };

//   useEffect(() => {
//     Object.values(layers).forEach(
//       (layer) => map.hasLayer(layer) && map.removeLayer(layer)
//     );
//     layers[mapType].addTo(map);
//   }, [mapType, map]);

//   useEffect(() => {
//     Object.keys(shownTracks).forEach((vehicleId) => {
//       const trackData = shownTracks[vehicleId];
//       const currentIndex = currentIndices[vehicleId] || 0;
//       if (
//         !isPlaying[vehicleId] ||
//         !trackData ||
//         trackData.length < 2 ||
//         currentIndex >= trackData.length - 1
//       ) {
//         clearInterval(animationRefs.current[vehicleId]);
//         return;
//       }

//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (
//         !startPoint.latitude ||
//         !startPoint.longitude ||
//         !endPoint.latitude ||
//         !endPoint.longitude
//       ) {
//         console.warn("Invalid track data for animation:", startPoint, endPoint);
//         setCurrentIndices((prev) => ({
//           ...prev,
//           [vehicleId]: prev[vehicleId] + 1,
//         }));
//         return;
//       }

//       const startTime = new Date(startPoint.msg_timestamp).getTime();
//       const endTime = new Date(endPoint.msg_timestamp).getTime();
//       const timeDiff = endTime - startTime;
//       const steps = Math.max(
//         10,
//         Math.floor((timeDiff / playbackSpeeds[vehicleId]) * 10)
//       );
//       let step = 0;

//       animationRefs.current[vehicleId] = setInterval(() => {
//         step++;
//         if (step >= steps) {
//           setCurrentIndices((prev) => {
//             const nextIndex = (prev[vehicleId] || 0) + 1;
//             if (nextIndex >= trackData.length - 1) {
//               setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));
//               return prev;
//             }
//             return { ...prev, [vehicleId]: nextIndex };
//           });
//           clearInterval(animationRefs.current[vehicleId]);
//           return;
//         }

//         const progress = step / steps;
//         const lat =
//           startPoint.latitude +
//           (endPoint.latitude - startPoint.latitude) * progress;
//         const lng =
//           startPoint.longitude +
//           (endPoint.longitude - startPoint.longitude) * progress;
//         setCurrentIndices((prev) => ({
//           ...prev,
//           [vehicleId]: prev[vehicleId],
//           animatedPosition: {
//             ...prev.animatedPosition,
//             [vehicleId]: [lat, lng],
//           },
//         }));
//         map.flyTo([lat, lng], 15, { duration: 0.25 });
//       }, playbackSpeeds[vehicleId] / steps);

//       return () => clearInterval(animationRefs.current[vehicleId]);
//     });
//   }, [
//     isPlaying,
//     currentIndices,
//     shownTracks,
//     playbackSpeeds,
//     map,
//     setCurrentIndices,
//     setIsPlaying,
//   ]);

//   return (
//     <>
//       {Object.keys(shownTracks).map((vehicleId) => {
//         const trackData = shownTracks[vehicleId];
//         const currentIndex = currentIndices[vehicleId] || 0;
//         const animatedPosition =
//           currentIndices.animatedPosition?.[vehicleId] ||
//           (trackData?.[currentIndex]?.latitude &&
//           trackData[currentIndex].longitude
//             ? [
//                 trackData[currentIndex].latitude,
//                 trackData[currentIndex].longitude,
//               ]
//             : null);
//         return (
//           animatedPosition && (
//             <Marker
//               key={`animated-${vehicleId}`}
//               position={animatedPosition}
//               icon={truckIcon}
//             >
//               <Popup autoOpen={isPlaying[vehicleId]}>
//                 <div>
//                   <strong>
//                     Vehicle: {trackData[currentIndex]?.vehicle_no || ""}
//                   </strong>
//                   <br />
//                   Time: {trackData[currentIndex]?.time || ""}
//                   <br />
//                   Speed: {trackData[currentIndex]?.speed || 0} km/h
//                   <br />
//                   Location: {trackData[currentIndex]?.location || "Loading..."}
//                   <br />
//                   Ignition:{" "}
//                   <span
//                     className={
//                       trackData[currentIndex]?.ignition === "On"
//                         ? "text-success"
//                         : "text-danger"
//                     }
//                   >
//                     {trackData[currentIndex]?.ignition || ""}
//                   </span>
//                   <br />
//                   Angle: {trackData[currentIndex]?.angle || ""}
//                 </div>
//               </Popup>
//             </Marker>
//           )
//         );
//       })}
//     </>
//   );
// };
// const isVehicleOnline = (lastUpdate) => {
//   if (!lastUpdate) return false;
//   const diffMin =
//     (Date.now() - new Date(lastUpdate).getTime()) / 60000;
//   return diffMin <= 10; // online if <= 10min
// };

// // Debounce function
// const debounce = (func, delay) => {
//   let timeout;
//   return function () {
//     const context = this;
//     const args = arguments;
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(context, args), delay);
//   };
// };

// const iconList = [
//   { icon: "target-lock", label: "Track Unit on map" },
//   { icon: "play-circle", label: "Show quick track" },
// ];

// const StatusIcon = ({ ignition }) => {
//   const getIconColor = () => {
//     switch (ignition) {
//       case 1:
//         return "#28a745"; // Green - Ignition ON / Online
//       case 0:
//         return "#dc3545"; // Red - Ignition OFF / Offline
//       default:
//         return "#6c757d"; // Grey - Unknown
//     }
//   };

//   const getTitle = () => {
//     switch (ignition) {
//       case 1:
//         return "Online (Ignition ON)";
//       case 0:
//         return "Offline (Ignition OFF)";
//       default:
//         return "Unknown";
//     }
//   };

//   return (
//     <div
//       style={{
//         width: "10px",
//         height: "10px",
//         borderRadius: "50%",
//         backgroundColor: getIconColor(),
//         marginRight: "5px",
//         display: "inline-block",
//       }}
//       title={getTitle()}
//     />
//   );
// };

// const VehicleDetailsCard = ({
//   position,
//   onMouseEnter,
//   onMouseLeave,
//   vehicle,
// }) => {
//   const tableStyle = {
//     width: "100%",
//     marginBottom: "8px",
//     borderCollapse: "collapse",
//     border: "1px solid #ccc",
//   };

//   const cellStyle = {
//     border: "1px solid #ccc",
//     padding: "4px 6px",
//     verticalAlign: "top",
//   };
//   const formatDMYHMS = (dateString) => {
//     if (!dateString) return "No data";
//     const d = new Date(dateString);
//     if (isNaN(d)) return "Invalid date";

//     const dd = String(d.getDate()).padStart(2, "0");
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const yyyy = d.getFullYear();
//     const hh = String(d.getHours()).padStart(2, "0");
//     const min = String(d.getMinutes()).padStart(2, "0");
//     const sec = String(d.getSeconds()).padStart(2, "0");

//     return `${dd}-${mm}-${yyyy} ${hh}:${min}:${sec}`;
//   };

//   const calculatePosition = (pos) => {
//     const cardWidth = 400;
//     const cardHeight = 500;
//     const viewportWidth = window.innerWidth;
//     const viewportHeight = window.innerHeight;
//     const headerHeight = 60;
//     const footerHeight = 60;

//     let left = pos.x - 25;
//     let top = pos.y - 15;

//     if (left + cardWidth > viewportWidth) {
//       left = pos.x - cardWidth - 15;
//     }

//     const minTop = headerHeight + 10;
//     const maxTop = viewportHeight - footerHeight - cardHeight - 1;
//     top = Math.max(minTop, Math.min(maxTop, top));

//     return { left, top };
//   };

//   const { left, top } = calculatePosition(position);

//   return (
//     <div
//       className="vehicle-details-card "
//       style={{
//         position: "fixed",
//         left: `${left}px`,
//         top: `${top}px`,
//         zIndex: 1000,
//         width: "400px",
//         maxHeight: "500px",
//         overflowY: "auto",
//         backgroundColor: "white",
//         padding: "12px",
//         borderRadius: "8px",
//         boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
//         pointerEvents: "auto",
//         fontSize: "13px",
//       }}
//       onMouseEnter={onMouseEnter}
//       onMouseLeave={onMouseLeave}
//     >
//       <div className="d-flex justify-content-between align-items-center mb-2">
//         <div>
//           <h5 style={{ marginBottom: "4px", color: "#2c3e50" }}>
//             {vehicle.name}
//           </h5>
//         </div>
//         <div style={{ fontSize: "12px", color: "#888", marginBottom: "6px" }}>
//           {vehicle.lastUpdate ? formatDMYHMS(vehicle.lastUpdate) : "No data"}
//         </div>
//       </div>
//       <p style={{ marginBottom: "8px" }}>
//         <strong>Location:</strong> {vehicle.address}
//       </p>
//       <p style={{ marginBottom: "8px" }}>
//         <strong>Coordinates:</strong>{" "}
//         {vehicle.lat && vehicle.lng
//           ? `Lat: ${vehicle.lat.toFixed(6)}, Lng: ${vehicle.lng.toFixed(6)}`
//           : "No coordinates"}
//       </p>
//       <table style={tableStyle}>
//         <tbody>
//           <tr>
//             <td style={cellStyle}>🚗 {vehicle.speed ?? "0"} km/h</td>
//           </tr>
//         </tbody>
//       </table>
//       <strong>Sensor values:</strong>
//       <table style={tableStyle}>
//         <tbody>
//           <tr>
//             <td style={cellStyle}>
//               <strong>Ignition:</strong>{" "}
//               <span
//                 style={{
//                   color: vehicle.ignition === 1 ? "#28a745" : "#dc3545", // green or red
//                   fontWeight: "600",
//                   display: "inline-flex",
//                   alignItems: "center",
//                   gap: "5px",
//                 }}
//               >
//                 {vehicle.ignition === 1 ? "On" : "Off"}
//               </span>
//             </td>

//             <td style={cellStyle}>
//               <strong>Direction:</strong> {vehicle.direction ?? "N/A"}
//             </td>
//           </tr>
//           {/* <tr>
//             <td style={cellStyle}>
//               <strong>GPS Power:</strong> {vehicle.gps_power ?? "N/A"}
//             </td>
//             <td style={cellStyle}>
//               <strong>Main Power:</strong> {vehicle.main_power ?? "N/A"}
//             </td>
//           </tr> */}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// const Monitoring = () => {
//   const [hoveredIndex, setHoveredIndex] = useState(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [showPopup, setShowPopup] = useState(false);
//   const [hoveredVehicle, setHoveredVehicle] = useState(null);
//   const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
//   const [isCardHovered, setIsCardHovered] = useState(false);
//   const [isResizing, setIsResizing] = useState(false);
//   const [mapKey, setMapKey] = useState(0);
//   const [clickedMarker, setClickedMarker] = useState(null);
//   const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });
//   const [selectedVehicles, setSelectedVehicles] = useState([]);
//   const [selectAll, setSelectAll] = useState(true);
//   const [visibleVehicles, setVisibleVehicles] = useState([]);
//   const [mapHoveredVehicle, setMapHoveredVehicle] = useState(null);
//   const [mapHoverPosition, setMapHoverPosition] = useState({ x: 0, y: 0 });
//   const [vehicleGroups, setVehicleGroups] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedGroup, setSelectedGroup] = useState("All Groups");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [allVehicles, setAllVehicles] = useState([]);
//   const [shownTracks, setShownTracks] = useState({});
//   const [currentIndices, setCurrentIndices] = useState({});
//   const [isPlaying, setIsPlaying] = useState({});
//   const [playbackSpeeds, setPlaybackSpeeds] = useState({});
//   const [mapType, setMapType] = useState("openstreetmap");
//   const markersRef = useRef({});
//   const mapRef = useRef(null);
//   const containerRef = useRef(null);

//   const defaultCoords = { lat: 22.832075, lng: 82.806953 };

//   const formatDate = (date) => {
//     if (!date || !(date instanceof Date) || isNaN(date)) return "";
//     return date.toISOString().slice(0, 19).replace("T", " ");
//   };

//   const sortVehicles = (vehicles) => {
//     const statusOrder = { Online: 1, Parking: 2, Offline: 3, Idle: 4 };
//     return [...vehicles].sort((a, b) => {
//       const statusA = statusOrder[a.status] || 5;
//       const statusB = statusOrder[b.status] || 5;
//       if (statusA !== statusB) return statusA - statusB;
//       return a.name.localeCompare(b.name);
//     });
//   };

//   // ===================================================================
//   // ===== REFACTORED VEHICLE FETCHING AND PROCESSING LOGIC START ======
//   // ===================================================================
//   const fetchVehicles = async (isInitial = false) => {
//     if (isInitial) setIsLoading(true);
//     try {
//       const response = await api.get("vehicle_tracking/tracking", {
//         params: { group_id: "", device_id: "" },
//       });

//       if (response.data.status !== "success" || !response.data.data) {
//         throw new Error(
//           response.data?.message || "Invalid API response structure"
//         );
//       }

//       const apiData = response.data.data;

//       const groups = Object.keys(apiData).map((groupName) => ({
//         name: groupName,
//         device_count: apiData[groupName]?.device_count || 0,
//       }));
//       setVehicleGroups(groups);

//       const vehicleMap = new Map();

//       for (const groupName in apiData) {
//         const groupData = apiData[groupName];
//         if (groupData && Array.isArray(groupData.devices)) {
//           for (const device of groupData.devices) {
//             if (!vehicleMap.has(device.id)) {
//               const trackingData = device.tracking_history?.[0];

//               let status = "Offline";
//               const twoMinutesInSeconds = 2 * 60;

//               if (trackingData && trackingData.msg_timestamp) {
//                 const lastUpdateTime = new Date(
//                   trackingData.msg_timestamp
//                 ).getTime();
//                 const currentTime = Date.now();
//                 const timeDiffInSeconds = (currentTime - lastUpdateTime) / 1000;

//                 if (timeDiffInSeconds <= twoMinutesInSeconds) {
//                   status = trackingData.speed > 0 ? "Online" : "Parking";
//                 } else {
//                   status = "Offline";
//                 }
//               }

//               // ignitionn = trackingData.ignition

//               const hasValidCoords =
//                 trackingData &&
//                 trackingData.position_latitude !== null &&
//                 trackingData.position_longitude !== null;

//               console.log("trackingData.ignition");
//               // console.log(ignitionn)

//               const processedDevice = {
//                 ...device,
//                 group: groupName,
//                 status,
//                 lat: hasValidCoords
//                   ? parseFloat(trackingData.position_latitude)
//                   : defaultCoords.lat,
//                 lng: hasValidCoords
//                   ? parseFloat(trackingData.position_longitude)
//                   : defaultCoords.lng,
//                 lastUpdate: trackingData?.msg_timestamp,
//                 speed: trackingData?.speed ?? 0,
//                 // ignition: trackingData?.ignition === 1 ? "On" : "Off",
//                 ignition: trackingData?.ignition,

//                 direction: trackingData?.direction,
//                 gps_power: trackingData?.gps_power,
//                 main_power: trackingData?.main_power,
//                 // === CHANGED ===: Set a placeholder for the address. Do NOT fetch it here.
//                 address: "Loading...",
//                 msg_timestamp: trackingData?.msg_timestamp,
//               };
//               vehicleMap.set(device.id, processedDevice);
//             }
//           }
//         }
//       }

//       // console.log("trackingData.ignition")
//       // console.log(ignitionn)

//       let allProcessedDevices = Array.from(vehicleMap.values());

//       // === REMOVED ===: The slow Promise.all block for fetching all addresses is now gone.

//       setAllVehicles(allProcessedDevices);

//       if (isInitial) {
//         setSelectedVehicles(allProcessedDevices.map((v) => String(v.id)));
//       }
//       if (isInitial) setIsLoading(false);
//       setError(null);
//     } catch (err) {
//       setError(err.message || "Error fetching vehicles");
//       if (isInitial) setIsLoading(false);
//       console.error("Error fetching vehicles:", err);
//     }
//   };
//   // ===================================================================
//   // ===== REFACTORED VEHICLE FETCHING AND PROCESSING LOGIC END ========
//   // ===================================================================

//   // === ADDED ===: Function to fetch address on demand and update state
//   const fetchAddressIfNeeded = useCallback(
//     async (vehicleId) => {
//       const vehicle = allVehicles.find((v) => v.id === vehicleId);

//       // Only fetch if vehicle exists, has valid coords, and address hasn't been fetched yet.
//       if (
//         vehicle &&
//         vehicle.address === "Loading..." &&
//         vehicle.lat !== defaultCoords.lat
//       ) {
//         const fetchedAddress = await getAddress(vehicle.lat, vehicle.lng);
//         setAllVehicles((prevVehicles) =>
//           prevVehicles.map((v) =>
//             v.id === vehicleId ? { ...v, address: fetchedAddress } : v
//           )
//         );
//       }
//     },
//     [allVehicles, defaultCoords.lat] // Dependency array for useCallback
//   );

//   useEffect(() => {
//     fetchVehicles(true);
//     const interval = setInterval(() => fetchVehicles(false), 30000);
//     return () => clearInterval(interval);
//   }, []);

//   const filteredVehicles = useMemo(() => {
//     let filtered = [...allVehicles];
//     if (selectedGroup && selectedGroup !== "All Groups") {
//       filtered = filtered.filter((vehicle) => vehicle.group === selectedGroup);
//     }
//     if (searchQuery) {
//       const query = searchQuery.toLowerCase();
//       filtered = filtered.filter(
//         (vehicle) =>
//           vehicle.name.toLowerCase().includes(query) ||
//           (vehicle.group && vehicle.group.toLowerCase().includes(query))
//       );
//     }
//     return sortVehicles(filtered);
//   }, [allVehicles, selectedGroup, searchQuery]);

//   useEffect(() => {
//     setVisibleVehicles(filteredVehicles);
//     setSelectAll(
//       selectedVehicles.length === filteredVehicles.length &&
//         filteredVehicles.length > 0
//     );
//   }, [filteredVehicles, selectedVehicles]);

//   const fetchVehicleTrack = async (vehicleNo, vehicleId) => {
//     try {
//       const todayStart = new Date();
//       todayStart.setHours(0, 0, 0, 0);
//       const currentTime = new Date();

//       const response = await axios.post(
//         "https://tggiot.com/WBCivil/api/Vehicle_Msg/get_total_data",
//         {
//           vehicle_no: vehicleNo,
//           from_datetime: formatDate(todayStart),
//           to_datetime: formatDate(currentTime),
//         }
//       );

//       if (
//         response.data.status === "success" &&
//         Array.isArray(response.data.data)
//       ) {
//         const trackPoints = response.data.data
//           .filter((msg) => msg.latitude && msg.longitude)
//           .map((msg) => ({
//             vehicle_no: vehicleNo,
//             latitude: parseFloat(msg.latitude),
//             longitude: parseFloat(msg.longitude),
//             speed: parseInt(msg.speed) || 0,
//             ignition: msg.ignition === "1" ? "On" : "Off",
//             angle: msg.angle || "",
//             location: "Fetching...",
//             time: msg.msg_timestamp
//               ? new Date(msg.msg_timestamp).toLocaleString()
//               : "",
//             msg_timestamp: msg.msg_timestamp,
//           }));

//         const trackPointsWithLocation = await Promise.all(
//           trackPoints.map(async (point) => ({
//             ...point,
//             location: await getAddress(point.latitude, point.longitude),
//           }))
//         );

//         setShownTracks((prev) => ({
//           ...prev,
//           [vehicleId]: trackPointsWithLocation,
//         }));
//         setCurrentIndices((prev) => ({
//           ...prev,
//           [vehicleId]: 0,
//           animatedPosition: { ...prev.animatedPosition, [vehicleId]: null },
//         }));
//         setPlaybackSpeeds((prev) => ({ ...prev, [vehicleId]: 1000 }));
//         setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));

//         if (trackPointsWithLocation.length > 0 && mapRef.current) {
//           mapRef.current.fitBounds(
//             trackPointsWithLocation.map((p) => [p.latitude, p.longitude]),
//             { padding: [50, 50] }
//           );
//         }
//       } else {
//         console.error("Invalid track data response:", response.data);
//       }
//     } catch (err) {
//       console.error("Error fetching vehicle track:", err);
//     }
//   };

//   const handleIconClick = (iconName, vehicle) => {
//     console.log(`Icon "${iconName}" clicked for vehicle:`, vehicle);
//     if (iconName === "target-lock") {
//       if (mapRef.current) {
//         mapRef.current.flyTo([vehicle.lat, vehicle.lng], 15);
//       }
//     } else if (iconName === "play-circle") {
//       fetchVehicleTrack(vehicle.name, vehicle.id);
//     }
//   };

//   const handleSelectAll = () => {
//     const newSelectAll = !selectAll;
//     setSelectAll(newSelectAll);
//     const newSelected = newSelectAll
//       ? visibleVehicles.map((v) => String(v.id))
//       : [];
//     setSelectedVehicles(newSelected);
//   };

//   const handleRowSelect = (id) => {
//     const stringId = String(id);
//     setSelectedVehicles((prev) => {
//       const updated = prev.includes(stringId)
//         ? prev.filter((item) => item !== stringId)
//         : [...prev, stringId];
//       setSelectAll(
//         updated.length === visibleVehicles.length && visibleVehicles.length > 0
//       );
//       return updated;
//     });
//   };

//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
//     document.body.style.cursor = "col-resize";
//     document.body.style.userSelect = "none";

//     const container = containerRef.current;
//     const startX = e.clientX;
//     const containerWidth = container.offsetWidth;
//     const startWidth = containerWidth * (leftWidth / 100);

//     const handleMouseMove = (e) => {
//       const dx = e.clientX - startX;
//       let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
//       newLeftWidth = Math.max(35, Math.min(50, newLeftWidth));
//       setLeftWidth(newLeftWidth);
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

//   // === CHANGED ===: Trigger address fetch on hover
//   const handleVehicleNameHover = (vehicle, e) => {
//     fetchAddressIfNeeded(vehicle.id);
//     setHoveredVehicle(vehicle);
//     const rect = e.target.getBoundingClientRect();
//     setHoverPosition({ x: rect.right, y: rect.top });
//   };

//   // === CHANGED ===: Trigger address fetch on click
//   const handleMarkerClick = (vehicle, e) => {
//     fetchAddressIfNeeded(vehicle.id);
//     setClickedMarker(vehicle);
//     setClickPosition({
//       x: e.originalEvent.clientX,
//       y: e.originalEvent.clientY,
//     });
//   };

//   // === CHANGED ===: Trigger address fetch on marker mouseover
//   const handleMarkerMouseOver = (vehicle, e) => {
//     fetchAddressIfNeeded(vehicle.id);
//     setMapHoveredVehicle(vehicle);
//     setMapHoverPosition({
//       x: e.originalEvent.clientX,
//       y: e.originalEvent.clientY,
//     });
//   };

//   const handleMarkerMouseOut = () => {
//     if (!isCardHovered) {
//       setMapHoveredVehicle(null);
//     }
//   };

//   const handleVehicleNameLeave = () => {
//     if (!isCardHovered) {
//       setHoveredVehicle(null);
//     }
//   };

//   const handleCardMouseEnter = () => {
//     setIsCardHovered(true);
//   };

//   const handleCardMouseLeave = () => {
//     setIsCardHovered(false);
//     setHoveredVehicle(null);
//     setClickedMarker(null);
//     setMapHoveredVehicle(null);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible(!isSidebarVisible);
//   };

//   const handleSearchChange = (e) => {
//     setSearchQuery(e.target.value);
//   };

//   const handleGroupChange = (e) => {
//     setSelectedGroup(e.target.value);
//   };

//   const handleRowClick = (vehicle) => {
//     if (mapRef.current) {
//       mapRef.current.flyTo([vehicle.lat, vehicle.lng], 15);
//     }
//   };

//   const handlePlayPause = (vehicleId) => {
//     if (!shownTracks[vehicleId]) return;
//     setIsPlaying((prev) => {
//       const newPlaying = { ...prev, [vehicleId]: !prev[vehicleId] };
//       if (
//         !newPlaying[vehicleId] &&
//         (currentIndices[vehicleId] || 0) >= shownTracks[vehicleId].length - 1
//       ) {
//         setCurrentIndices((prev) => ({ ...prev, [vehicleId]: 0 }));
//       }
//       return newPlaying;
//     });
//   };

//   const handleStop = (vehicleId) => {
//     setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));
//   };

//   const handlePlaybackSpeedChange = (speed, vehicleId) => {
//     setPlaybackSpeeds((prev) => ({ ...prev, [vehicleId]: speed }));
//   };
//   if (error && isLoading) {
//     return (
//       <div className="alert alert-danger m-3">
//         Failed to load vehicle data: {error}
//         <button
//           className="btn btn-sm btn-primary ms-2"
//           onClick={() => fetchVehicles(true)}
//         >
//           Retry
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div
//       className="monitoring-container"
//       style={{ height: "100vh", overflow: "hidden" }}
//     >
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)", position: "relative" }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container"
//             style={{
//               width: `${leftWidth}%`,
//               minWidth: "300px",
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               background: "#fff",
//               borderRight: "1px solid #dee2e6",
//               overflow: "hidden",
//             }}
//           >
//             <div
//               className="sidebar-header"
//               style={{
//                 display: "flex",
//                 flexWrap: "wrap",
//                 gap: "10px",
//                 padding: "10px",
//                 background: "rgb(242 242 242)",
//                 alignItems: "center",
//                 color: "#fff",
//               }}
//             >
//               <div
//                 className="input-group input-group-sm mb-2"
//                 style={{ flex: "1", minWidth: "150px" }}
//               >
//                 <span
//                   className="input-group-text"
//                   style={{ background: "#e9e9e9ff", color: "#000000" }}
//                 >
//                   <i className="bx bx-search"></i>
//                 </span>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search vehicles..."
//                   value={searchQuery}
//                   onChange={handleSearchChange}
//                   style={{ background: "#fff", color: "#000" }}
//                 />
//               </div>
//               <div
//                 className="input-group input-group-sm mb-2"
//                 style={{ flex: "1", minWidth: "150px" }}
//               >
//                 <select
//                   className="form-select form-select-sm"
//                   value={selectedGroup}
//                   onChange={handleGroupChange}
//                   style={{ background: "#fff", color: "#000" }}
//                 >
//                   <option
//                     value="All Groups"
//                     style={{ background: "#fff", color: "#000" }}
//                   >
//                     All Groups
//                   </option>
//                   {vehicleGroups.map((group) => (
//                     <option
//                       key={group.name}
//                       value={group.name}
//                       style={{
//                         background: "#fff",
//                         color: "#000",
//                         minHeight: "30px",
//                       }}
//                     >
//                       {group.name} ({group.device_count || 0})
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             <div
//               className="table-container"
//               style={{ overflowY: "auto", maxHeight: "calc(100vh - 120px)" }}
//             >
//               {isLoading ? (
//                 <div
//                   className="d-flex justify-content-center align-items-center"
//                   style={{ height: "50vh" }}
//                 >
//                   <div className="text-center">
//                     <div className="spinner-border text-primary" role="status">
//                       <span className="visually-hidden">Loading...</span>
//                     </div>
//                   </div>
//                 </div>
//               ) : (
//                 <>
//                   <div className="table-responsive">
//                     <table className="table table-hover align-middle vehicle-table mb-10">
//                       <thead>
//                         <tr>
//                           <th style={{ width: "5%" }}>
//                             <input
//                               type="checkbox"
//                               className="form-check-input"
//                               checked={selectAll}
//                               onChange={handleSelectAll}
//                             />
//                           </th>
//                           <th style={{ width: "13%" }}>Status</th>
//                           <th style={{ width: "20%" }}>Vehicle Name</th>
//                           <th style={{ width: "25%" }}>Location</th>
//                           <th style={{ width: "20%" }}>Group</th>
//                           <th style={{ width: "25%" }}>Actions</th>
//                         </tr>
//                       </thead>
//                       <tbody className="table-body">
//                         {visibleVehicles.length > 0 ? (
//                           visibleVehicles.map((vehicle, vIndex) => (
//                             <tr
//                               className={`vehicle-row ${
//                                 selectedVehicles.includes(String(vehicle.id))
//                                   ? "selected"
//                                   : ""
//                               }`}
//                               key={`${vehicle.id}-${vIndex}`}
//                               onClick={() => handleRowClick(vehicle)}
//                             >
//                               <td
//                                 className="checkbox-cell"
//                                 style={{ padding: "8px" }}
//                               >
//                                 <input
//                                   type="checkbox"
//                                   className="form-check-input"
//                                   checked={selectedVehicles.includes(
//                                     String(vehicle.id)
//                                   )}
//                                   onChange={(e) => {
//                                     e.stopPropagation();
//                                     handleRowSelect(vehicle.id);
//                                   }}
//                                 />
//                               </td>
//                               <td>
//                                 <div
//                                   style={{
//                                     display: "flex",
//                                     alignItems: "center",
//                                     gap: 6,
//                                   }}
//                                 >
//                                   {/* Status Dot */}
//                                   <span
//                                     style={{
//                                       width: "10px",
//                                       height: "10px",
//                                       borderRadius: "50%",
//                                       backgroundColor:
//                                         vehicle.lastUpdate &&
//                                         (Date.now() -
//                                           new Date(
//                                             vehicle.lastUpdate
//                                           ).getTime()) /
//                                           60000 <=
//                                           10
//                                           ? "#28a745" // green
//                                           : "#dc3545", // red
//                                       boxShadow: "0 0 6px rgba(0,0,0,0.2)",
//                                       cursor: "pointer",
//                                     }}
//                                     title={
//                                       vehicle.lastUpdate &&
//                                       (Date.now() -
//                                         new Date(
//                                           vehicle.lastUpdate
//                                         ).getTime()) /
//                                         60000 <=
//                                         10
//                                         ? "Vehicle is Online"
//                                         : "Vehicle is Offline"
//                                     }
//                                   />
//                                 </div>
//                               </td>

//                               <td style={{ padding: "8px" }}>
//                                 <span
//                                   className="vehicle-name"
//                                   onMouseEnter={(e) =>
//                                     handleVehicleNameHover(vehicle, e)
//                                   }
//                                   onMouseLeave={handleVehicleNameLeave}
//                                 >
//                                   {vehicle.name}
//                                 </span>
//                               </td>
//                               <td style={{ padding: "8px" }}>
//                                 <span
//                                   className="vehicle-location"
//                                   title={vehicle.address}
//                                 >
//                                   {vehicle.address || "Unknown location"}
//                                 </span>
//                               </td>
//                               <td style={{ padding: "8px" }}>
//                                 <span
//                                   className="vehicle-group"
//                                   title={vehicle.group}
//                                 >
//                                   {vehicle.group || "No Group"}
//                                 </span>
//                               </td>
//                               <td
//                                 className="action-icons-cell"
//                                 style={{ padding: "8px", textAlign: "center" }}
//                               >
//                                 <div className="d-flex justify-content-center gap-2">
//                                   {iconList.map((item, index) => (
//                                     <span
//                                       key={index}
//                                       className="action-icon-wrapper"
//                                       onMouseEnter={() =>
//                                         setHoveredIndex(`${vIndex}-${index}`)
//                                       }
//                                       onMouseLeave={() => setHoveredIndex(null)}
//                                       onClick={(e) => {
//                                         e.stopPropagation();
//                                         handleIconClick(item.icon, vehicle);
//                                       }}
//                                       style={{
//                                         position: "relative",
//                                         display: "inline-block",
//                                       }}
//                                     >
//                                       <i
//                                         className={`fs-15 bx bx-${item.icon} action-icon`}
//                                       />
//                                       {hoveredIndex ===
//                                         `${vIndex}-${index}` && (
//                                         <div
//                                           className="icon-tooltip-card"
//                                           style={{
//                                             position: "absolute",
//                                             top: "-35px",
//                                             left: "50%",
//                                             transform: "translateX(-50%)",
//                                             background: "#333",
//                                             padding: "4px 8px",
//                                             borderRadius: "4px",
//                                             boxShadow:
//                                               "0 2px 6px rgba(0,0,0,0.2)",
//                                             whiteSpace: "nowrap",
//                                             zIndex: 9999,
//                                             fontSize: "12px",
//                                             color: "#fff",
//                                           }}
//                                         >
//                                           {item.label}
//                                         </div>
//                                       )}
//                                     </span>
//                                   ))}
//                                 </div>
//                               </td>
//                             </tr>
//                           ))
//                         ) : (
//                           <tr>
//                             <td colSpan="6" className="text-center py-4">
//                               No vehicles found
//                             </td>
//                           </tr>
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                   {Object.keys(shownTracks).length > 0 && (
//                     <div
//                       className="playback-controls-container"
//                       style={{
//                         padding: "10px",
//                         background: "#fff",
//                         borderTop: "1px solid #dee2e6",
//                       }}
//                     >
//                       <h5 className="fw-bold mb-3">Playback Controls</h5>
//                       {visibleVehicles
//                         .filter((v) => shownTracks[v.id])
//                         .map((vehicle) => (
//                           <div key={vehicle.id} className="mb-2">
//                             <h6>{vehicle.name}</h6>
//                             <PlaybackControl
//                               isPlaying={isPlaying[vehicle.id] || false}
//                               onPlayPause={handlePlayPause}
//                               onStop={handleStop}
//                               playbackSpeed={playbackSpeeds[vehicle.id] || 1000}
//                               setPlaybackSpeed={handlePlaybackSpeedChange}
//                               trackData={shownTracks[vehicle.id] || []}
//                               setCurrentIndex={(index) =>
//                                 setCurrentIndices((prev) => ({
//                                   ...prev,
//                                   [vehicle.id]: index,
//                                 }))
//                               }
//                               centerMap={(coords) =>
//                                 mapRef.current?.flyTo(coords, 15)
//                               }
//                               vehicleId={vehicle.id}
//                             />
//                           </div>
//                         ))}
//                     </div>
//                   )}
//                 </>
//               )}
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
//               background: "#dee2e6",
//             }}
//           />
//         )}

//         <div
//           className="map-container"
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             height: "98%",
//             transition: isResizing ? "none" : "width 0.2s ease-out",
//           }}
//         >
//           <MapContainer
//             key={mapKey}
//             center={[21.1458, 79.0882]}
//             zoom={6}
//             style={{ height: "100%", width: "100%" }}
//             whenCreated={(map) => {
//               mapRef.current = map;
//             }}
//           >
//             <MapWithResizeAndPlayback
//               isSidebarVisible={isSidebarVisible}
//               leftWidth={leftWidth}
//               mapType={mapType}
//               shownTracks={shownTracks}
//               currentIndices={currentIndices}
//               isPlaying={isPlaying}
//               playbackSpeeds={playbackSpeeds}
//               setCurrentIndices={setCurrentIndices}
//               setIsPlaying={setIsPlaying}
//             />
//             <MapTypeControl onMapTypeChange={setMapType} />
//             {!isLoading &&
//               visibleVehicles
//                 .filter((v) => selectedVehicles.includes(String(v.id)))
//                 .map((vehicle) =>
//                   Number.isFinite(vehicle.lat) &&
//                   Number.isFinite(vehicle.lng) ? (
//                     <Marker
//                       key={vehicle.id}
//                       position={[vehicle.lat, vehicle.lng]}
//                      icon={getVehicleIcon(vehicle)}
//                       ref={(ref) => {
//                         if (ref) {
//                           markersRef.current[vehicle.id] = ref;
//                         }
//                       }}
//                       eventHandlers={{
//                         click: (e) => handleMarkerClick(vehicle, e),
//                         mouseover: (e) => handleMarkerMouseOver(vehicle, e),
//                         mouseout: handleMarkerMouseOut,
//                       }}
//                     >
//                       <Popup>
//                         <div>
//                           <strong>{vehicle.name}</strong>
//                           <br />
//                           {vehicle.group}
//                           <br />
//                           Last update:{" "}
//                           {vehicle.lastUpdate
//                             ? new Date(vehicle.lastUpdate).toLocaleString()
//                             : "Never"}
//                         </div>
//                       </Popup>
//                     </Marker>
//                   ) : null
//                 )}
//             {Object.entries(shownTracks).map(
//               ([id, points]) =>
//                 points &&
//                 points.length > 1 && (
//                   <Polyline
//                     key={id}
//                     positions={points.map((p) => [p.latitude, p.longitude])}
//                     color="blue"
//                     weight={4}
//                     opacity={0.7}
//                   />
//                 )
//             )}
//           </MapContainer>
//         </div>

//         {hoveredVehicle && (
//           <VehicleDetailsCard
//             position={hoverPosition}
//             onMouseEnter={handleCardMouseEnter}
//             onMouseLeave={handleCardMouseLeave}
//             vehicle={hoveredVehicle}
//           />
//         )}

//         {clickedMarker && (
//           <VehicleDetailsCard
//             position={clickPosition}
//             onMouseEnter={handleCardMouseEnter}
//             onMouseLeave={handleCardMouseLeave}
//             vehicle={clickedMarker}
//           />
//         )}

//         {mapHoveredVehicle && (
//           <VehicleDetailsCard
//             position={mapHoverPosition}
//             onMouseEnter={handleCardMouseEnter}
//             onMouseLeave={handleCardMouseLeave}
//             vehicle={mapHoveredVehicle}
//           />
//         )}
//       </div>
//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };
// export default Monitoring;

// ///////////////////////////////////
// 04/12/2025!!!!!!!!!!!!!!!!!!!!!!!
///////////////////////////////////
import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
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
import Select from "react-select";
import ReactPaginate from "react-paginate";
import "../styles/Monitoring.css";
import Footer from "../Components/Footer";
import axios from "axios";
import api from "../Apicalling/api";
import online from "../assets/images/icon-library/A_4.png";
import parking from "../assets/images/icon-library/A_5.png";
import stop from "../assets/images/icon-library/A_1.png";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";

// Reverse geocode function
const getAddress = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MyTrackingApp/1.0",
        },
      },
    );
    const data = await response.json();
    return data.display_name || "Unknown location";
  } catch (err) {
    console.error("Error fetching address:", err);
    return "Could not fetch address";
  }
};

// Custom vehicle icons
const truckIcon = L.icon({
  iconUrl: online,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
  shadowSize: [41, 41],
});

const parkingIcon = L.icon({
  iconUrl: parking,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
  shadowSize: [41, 41],
});

const stopIcon = L.icon({
  iconUrl: stop,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
  shadowSize: [41, 41],
});

// Decide icon using ignition only
const getVehicleIcon = (vehicle) => {
  return isVehicleOnline(vehicle.lastUpdate) ? truckIcon : stopIcon;
};

// Leaflet default icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Map Type Selector Control
const MapTypeControl = ({ onMapTypeChange }) => {
  const map = useMap();
  const [showDropdown, setShowDropdown] = useState(false);
  const mapTypes = [
    { value: "openstreetmap", label: "Street Map" },
    { value: "esri", label: "Satellite" },
    { value: "opentopomap", label: "OpenTopoMap" },
    { value: "carto_voyager", label: "CartoDB Voyager" },
  ];

  const customStyles = {
    control: (provided) => ({
      ...provided,
      minWidth: "150px",
      minHeight: "20px",
      fontSize: "12px",
      zIndex: 10000,
    }),
    valueContainer: (provided) => ({
      ...provided,
      minHeight: "30px",
      padding: "0 6px",
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 10000,
    }),
    option: (provided) => ({
      ...provided,
      fontSize: "12px",
      padding: "6px 10px",
      minHeight: "28px",
    }),
  };

  useEffect(() => {
    const controlDiv = L.DomUtil.create(
      "div",
      "leaflet-control leaflet-control-custom",
    );
    controlDiv.innerHTML =
      '<span style="cursor:pointer; font-size:1rem; background-color:#ffffff; border:2px solid rgba(0,0,0,0.2); border-radius:5px; padding:4px;">🗺️</span>';

    const control = L.Control.extend({
      options: { position: "topleft" },
      onAdd: () => {
        L.DomEvent.on(controlDiv, "click", (e) => {
          e.stopPropagation();
          setShowDropdown(!showDropdown);
        });
        return controlDiv;
      },
    });

    const controlInstance = new control();
    controlInstance.addTo(map);
    return () => controlInstance.remove();
  }, [map, showDropdown]);

  return (
    <div
      style={{
        position: "absolute",
        top: "40px",
        left: "10px",
        zIndex: 10000,
        display: showDropdown ? "block" : "none",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Select
        options={mapTypes}
        onChange={(selected) => {
          onMapTypeChange(selected.value);
          setShowDropdown(false);
        }}
        styles={customStyles}
        placeholder="Select Map Type"
        menuIsOpen={showDropdown}
        onMenuClose={() => setShowDropdown(false)}
      />
    </div>
  );
};

const capitalizeFirst = (str) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Playback Control
const PlaybackControl = ({
  isPlaying,
  onPlayPause,
  onStop,
  playbackSpeed,
  setPlaybackSpeed,
  trackData,
  setCurrentIndex,
  centerMap,
  vehicleId,
}) => {
  const speedOptions = [
    { value: 2000, label: "0.5x (Slow)" },
    { value: 1000, label: "1x (Normal)" },
    { value: 500, label: "2x (Fast)" },
    { value: 250, label: "4x (Faster)" },
    { value: 100, label: "10x (Fastest)" },
  ];

  return (
    <div className="d-flex align-items-center gap-2">
      <button
        className={`btn btn-sm ${isPlaying ? "btn-outline-secondary" : "btn-primary"}`}
        onClick={() => onPlayPause(vehicleId)}
        disabled={!trackData.length}
      >
        <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
        {isPlaying ? "Pause" : "Play"}
      </button>
      <button
        className="btn btn-sm btn-outline-secondary"
        onClick={() => {
          onStop(vehicleId);
          setCurrentIndex(0);
          if (
            trackData.length > 0 &&
            trackData[0].latitude &&
            trackData[0].longitude
          ) {
            centerMap([trackData[0].latitude, trackData[0].longitude]);
          }
        }}
        disabled={!trackData.length}
      >
        <i className="bx bx-stop"></i> Stop
      </button>
      <Select
        options={speedOptions}
        value={speedOptions.find((opt) => opt.value === playbackSpeed)}
        onChange={(selected) => setPlaybackSpeed(selected.value, vehicleId)}
        styles={{
          control: (provided) => ({
            ...provided,
            minWidth: "100px",
            fontSize: "12px",
          }),
          menu: (provided) => ({ ...provided, zIndex: 10000 }),
          option: (provided) => ({ ...provided, fontSize: "12px" }),
        }}
        placeholder="Select Speed"
      />
    </div>
  );
};

// Map Component with Resize and Playback
const MapWithResizeAndPlayback = ({
  isSidebarVisible,
  leftWidth,
  mapType,
  shownTracks,
  currentIndices,
  isPlaying,
  playbackSpeeds,
  setCurrentIndices,
  setIsPlaying,
}) => {
  const map = useMap();
  const animationRefs = useRef({});

  useEffect(() => {
    const resizeMap = () => {
      setTimeout(() => map.invalidateSize(), 10);
    };
    resizeMap();
    const debouncedResize = debounce(resizeMap, 100);
    window.addEventListener("resize", debouncedResize);
    return () => window.removeEventListener("resize", debouncedResize);
  }, [isSidebarVisible, leftWidth, map]);

  const layers = {
    openstreetmap: L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: "" },
    ),
    esri: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "© " },
    ),
    opentopomap: L.tileLayer(
      "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      { attribution: "© " },
    ),
    carto_voyager: L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      { attribution: "© " },
    ),
  };

  useEffect(() => {
    Object.values(layers).forEach(
      (layer) => map.hasLayer(layer) && map.removeLayer(layer),
    );
    layers[mapType].addTo(map);
  }, [mapType, map]);

  useEffect(() => {
    Object.keys(shownTracks).forEach((vehicleId) => {
      const trackData = shownTracks[vehicleId];
      const currentIndex = currentIndices[vehicleId] || 0;

      if (
        !isPlaying[vehicleId] ||
        !trackData ||
        trackData.length < 2 ||
        currentIndex >= trackData.length - 1
      ) {
        clearInterval(animationRefs.current[vehicleId]);
        return;
      }

      const startPoint = trackData[currentIndex];
      const endPoint = trackData[currentIndex + 1];

      if (
        !startPoint.latitude ||
        !startPoint.longitude ||
        !endPoint.latitude ||
        !endPoint.longitude
      ) {
        setCurrentIndices((prev) => ({
          ...prev,
          [vehicleId]: prev[vehicleId] + 1,
        }));
        return;
      }

      const startTime = new Date(startPoint.msg_timestamp).getTime();
      const endTime = new Date(endPoint.msg_timestamp).getTime();
      const timeDiff = endTime - startTime;
      const steps = Math.max(
        10,
        Math.floor((timeDiff / playbackSpeeds[vehicleId]) * 10),
      );

      let step = 0;

      animationRefs.current[vehicleId] = setInterval(() => {
        step++;
        if (step >= steps) {
          setCurrentIndices((prev) => {
            const nextIndex = (prev[vehicleId] || 0) + 1;
            if (nextIndex >= trackData.length - 1) {
              setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));
              return prev;
            }
            return { ...prev, [vehicleId]: nextIndex };
          });
          clearInterval(animationRefs.current[vehicleId]);
          return;
        }

        const progress = step / steps;
        const lat =
          startPoint.latitude +
          (endPoint.latitude - startPoint.latitude) * progress;
        const lng =
          startPoint.longitude +
          (endPoint.longitude - startPoint.longitude) * progress;

        setCurrentIndices((prev) => ({
          ...prev,
          [vehicleId]: prev[vehicleId],
          animatedPosition: {
            ...prev.animatedPosition,
            [vehicleId]: [lat, lng],
          },
        }));

        map.flyTo([lat, lng], 15, { duration: 0.25 });
      }, playbackSpeeds[vehicleId] / steps);

      return () => clearInterval(animationRefs.current[vehicleId]);
    });
  }, [
    isPlaying,
    currentIndices,
    shownTracks,
    playbackSpeeds,
    map,
    setCurrentIndices,
    setIsPlaying,
  ]);

  return (
    <>
      {Object.keys(shownTracks).map((vehicleId) => {
        const trackData = shownTracks[vehicleId];
        const currentIndex = currentIndices[vehicleId] || 0;
        const animatedPosition =
          currentIndices.animatedPosition?.[vehicleId] ||
          (trackData?.[currentIndex]?.latitude &&
          trackData[currentIndex].longitude
            ? [
                trackData[currentIndex].latitude,
                trackData[currentIndex].longitude,
              ]
            : null);

        return (
          animatedPosition && (
            <Marker
              key={`animated-${vehicleId}`}
              position={animatedPosition}
              icon={truckIcon}
            >
              <Popup autoOpen={isPlaying[vehicleId]}>
                <div>
                  <strong>
                    Vehicle: {trackData[currentIndex]?.vehicle_no || ""}
                  </strong>
                  <br />
                  Time: {trackData[currentIndex]?.time || ""}
                  <br />
                  Speed: {trackData[currentIndex]?.speed || 0} km/h
                  <br />
                  Location: {trackData[currentIndex]?.location || "Loading..."}
                  <br />
                  Ignition:{" "}
                  <span
                    className={
                      trackData[currentIndex]?.ignition === "On"
                        ? "text-success"
                        : "text-danger"
                    }
                  >
                    {trackData[currentIndex]?.ignition || ""}
                  </span>
                  <br />
                  Angle: {trackData[currentIndex]?.angle || ""}
                </div>
              </Popup>
            </Marker>
          )
        );
      })}
    </>
  );
};

const isVehicleOnline = (lastUpdate) => {
  if (!lastUpdate) return false;
  const diffMin = (Date.now() - new Date(lastUpdate).getTime()) / 60000;
  return diffMin <= 10;
};

const debounce = (func, delay) => {
  let timeout;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
};

const iconList = [
  { icon: "target-lock", label: "Track Unit on map" },
  { icon: "play-circle", label: "Show quick track" },
];

const StatusIcon = ({ ignition }) => {
  const getIconColor = () => {
    switch (ignition) {
      case 1:
        return "#28a745";
      case 0:
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const getTitle = () => {
    switch (ignition) {
      case 1:
        return "Online (Ignition ON)";
      case 0:
        return "Offline (Ignition OFF)";
      default:
        return "Unknown";
    }
  };

  return (
    <div
      style={{
        width: "10px",
        height: "10px",
        borderRadius: "50%",
        backgroundColor: getIconColor(),
        marginRight: "5px",
        display: "inline-block",
      }}
      title={getTitle()}
    />
  );
};

const VehicleDetailsCard = ({
  position,
  onMouseEnter,
  onMouseLeave,
  vehicle,
}) => {
  const tableStyle = {
    width: "100%",
    marginBottom: "8px",
    borderCollapse: "collapse",
    border: "1px solid #ccc",
  };

  const cellStyle = {
    border: "1px solid #ccc",
    padding: "4px 6px",
    verticalAlign: "top",
  };

  const formatDMYHMS = (dateString) => {
    if (!dateString) return "No data";
    const d = new Date(dateString);
    if (isNaN(d)) return "Invalid date";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    const sec = String(d.getSeconds()).padStart(2, "0");
    return `${dd}-${mm}-${yyyy} ${hh}:${min}:${sec}`;
  };

  const calculatePosition = (pos) => {
    const cardWidth = 400;
    const cardHeight = 500;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const headerHeight = 60;
    const footerHeight = 60;

    let left = pos.x - 25;
    let top = pos.y - 15;

    if (left + cardWidth > viewportWidth) {
      left = pos.x - cardWidth - 15;
    }

    const minTop = headerHeight + 10;
    const maxTop = viewportHeight - footerHeight - cardHeight - 1;
    top = Math.max(minTop, Math.min(maxTop, top));

    return { left, top };
  };

  const { left, top } = calculatePosition(position);

  return (
    <div
      className="vehicle-details-card"
      style={{
        position: "fixed",
        left: `${left}px`,
        top: `${top}px`,
        zIndex: 1000,
        width: "400px",
        maxHeight: "500px",
        overflowY: "auto",
        backgroundColor: "white",
        padding: "12px",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        pointerEvents: "auto",
        fontSize: "13px",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div>
          <h5 style={{ marginBottom: "4px", color: "#2c3e50" }}>
            {vehicle.name}
          </h5>
        </div>
        <div style={{ fontSize: "12px", color: "#888", marginBottom: "6px" }}>
          {vehicle.lastUpdate ? formatDMYHMS(vehicle.lastUpdate) : "No data"}
        </div>
      </div>
      <p style={{ marginBottom: "8px" }}>
        <strong>Location:</strong> {vehicle.address}
      </p>
      <p style={{ marginBottom: "8px" }}>
        <strong>Coordinates:</strong>{" "}
        {vehicle.lat && vehicle.lng
          ? `Lat: ${vehicle.lat.toFixed(6)}, Lng: ${vehicle.lng.toFixed(6)}`
          : "No coordinates"}
      </p>
      <table style={tableStyle}>
        <tbody>
          <tr>
            <td style={cellStyle}>🚗 {vehicle.speed ?? "0"} km/h</td>
          </tr>
        </tbody>
      </table>
      <strong>Sensor values:</strong>
      <table style={tableStyle}>
        <tbody>
          <tr>
            <td style={cellStyle}>
              <strong>Ignition:</strong>{" "}
              <span
                style={{
                  color: vehicle.ignition === 1 ? "#28a745" : "#dc3545",
                  fontWeight: "600",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                {vehicle.ignition === 1 ? "On" : "Off"}
              </span>
            </td>
            <td style={cellStyle}>
              <strong>Direction:</strong> {vehicle.direction ?? "N/A"}
            </td>
          </tr>
        </tbody>
      </table>
      {vehicle.trip_id && (
        <p style={{ marginBottom: "4px", marginTop: "6px" }}>
          <strong>Trip ID:</strong>{" "}
          <span style={{ color: "#28a745", fontWeight: "600" }}>
            {vehicle.trip_id}
          </span>
        </p>
      )}
    </div>
  );
};

// ─── PAGINATION CONSTANTS ────────────────────────────────────────────────────
const PAGE_LIMIT = 20;

const Monitoring = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [hoveredGroupIndex, setHoveredGroupIndex] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [showPopup, setShowPopup] = useState(false);
  const [hoveredVehicle, setHoveredVehicle] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const [clickedMarker, setClickedMarker] = useState(null);
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [visibleVehicles, setVisibleVehicles] = useState([]);
  const [mapHoveredVehicle, setMapHoveredVehicle] = useState(null);
  const [mapHoverPosition, setMapHoverPosition] = useState({ x: 0, y: 0 });
  const [vehicleGroups, setVehicleGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(() => {
    const statusFromUrl = searchParams.get("status");
    return statusFromUrl ? capitalizeFirst(statusFromUrl) : "All Status";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [allVehicles, setAllVehicles] = useState([]);
  const [shownTracks, setShownTracks] = useState({});
  const [currentIndices, setCurrentIndices] = useState({});
  const [isPlaying, setIsPlaying] = useState({});
  const [playbackSpeeds, setPlaybackSpeeds] = useState({});
  const [mapType, setMapType] = useState("openstreetmap");
  const [selectedGroup, setSelectedGroup] = useState("All Groups");

  // ─── PAGINATION STATE ──────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [isPaginationLoading, setIsPaginationLoading] = useState(false);

  const markersRef = useRef({});
  const mapRef = useRef(null);
  const containerRef = useRef(null);

  // ─── SEARCH DEBOUNCE REF ───────────────────────────────────────────────────
  const searchDebounceRef = useRef(null);

  const [apiToken, setApiToken] = useState("");

  const defaultCoords = { lat: 22.832075, lng: 82.806953 };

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
    menu: (p) => ({ ...p, zIndex: 9999, paddingTop: 0, paddingBottom: 0 }),
    menuList: (p) => ({
      ...p,
      maxHeight: 120,
      paddingTop: 0,
      paddingBottom: 0,
    }),
    menuPortal: (provided) => ({ ...provided, zIndex: 9999 }),
  };

  const groupOptions = useMemo(
    () => [
      { value: "All Groups", label: "All Groups" },
      ...vehicleGroups.map((group) => ({
        value: group.name,
        label: `${group.name} (${group.device_count || 0})`,
      })),
    ],
    [vehicleGroups],
  );

  const statusOptions = useMemo(
    () => [
      { value: "All Status", label: "All Status" },
      { value: "Online", label: "Online" },
      { value: "Offline", label: "Offline" },
    ],
    [],
  );

  const formatDate = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date)) return "";
    return date.toISOString().slice(0, 19).replace("T", " ");
  };

  const sortVehicles = (vehicles) => {
    const statusOrder = { Online: 1, Parking: 2, Offline: 3, Idle: 4 };
    return [...vehicles].sort((a, b) => {
      const statusA = statusOrder[a.status] || 5;
      const statusB = statusOrder[b.status] || 5;
      if (statusA !== statusB) return statusA - statusB;
      return a.name.localeCompare(b.name);
    });
  };

  // Get token
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = userData?.api_token;
    if (token) setApiToken(token);
  }, []);

  // ─── FETCH VEHICLES WITH PAGINATION + SEARCH ───────────────────────────────
  // - isInitial: show full-page spinner, reset groups
  // - page: 1-indexed API page
  // - search: vehicle number search string sent to the API
  const fetchVehicles = async (isInitial = false, page = 1, search = "") => {
    if (isInitial) setIsLoading(true);
    else setIsPaginationLoading(true);

    try {
      const params = {
        group_id: "",
        device_id: "",
        page,
        limit: PAGE_LIMIT,
      };

      // ── Pass search param to API when user has typed something ──
      if (search && search.trim()) {
        params.search = search.trim();
      }

      if (selectedStatus && selectedStatus !== "All Status") {
        params.status = selectedStatus.toLowerCase();
      }

      const response = await api.get("vehicle_tracking/tracking", { params });

      if (response.data.status !== "success" || !response.data.data) {
        throw new Error(
          response.data?.message || "Invalid API response structure",
        );
      }

      // ── Update pagination meta from API response ──
      const pagination = response.data.data.pagination;
      if (pagination) {
        setTotalPages(pagination.total_pages || 0);
        setTotalItems(pagination.total_items || 0);
      }

      const apiData = response.data.data.grouped || response.data.data;

      // Build groups only on initial load or page 1 (without active search)
      if ((isInitial || page === 1) && !search.trim()) {
        const groups = Object.keys(apiData).map((groupName) => ({
          name: groupName,
          device_count: apiData[groupName]?.device_count || 0,
        }));
        setVehicleGroups(groups);
      }

      const vehicleMap = new Map();

      for (const groupName in apiData) {
        const groupData = apiData[groupName];
        if (groupData && Array.isArray(groupData.devices)) {
          for (const device of groupData.devices) {
            if (!vehicleMap.has(device.id)) {
              const trackingData = device.tracking_history?.[0];
              let status = "Offline";
              const twoMinutesInSeconds = 2 * 60;

              if (trackingData && trackingData.msg_timestamp) {
                const lastUpdateTime = new Date(
                  trackingData.msg_timestamp,
                ).getTime();
                const currentTime = Date.now();
                const timeDiffInSeconds = (currentTime - lastUpdateTime) / 1000;

                if (timeDiffInSeconds <= twoMinutesInSeconds) {
                  status = trackingData.speed > 0 ? "Online" : "Parking";
                } else {
                  status = "Offline";
                }
              }

              const hasValidCoords =
                trackingData &&
                trackingData.position_latitude !== null &&
                trackingData.position_longitude !== null;

              const processedDevice = {
                ...device,
                group: groupName,
                status,
                trip_id: device.trip_id || null,
                lat: hasValidCoords
                  ? parseFloat(trackingData.position_latitude)
                  : defaultCoords.lat,
                lng: hasValidCoords
                  ? parseFloat(trackingData.position_longitude)
                  : defaultCoords.lng,
                lastUpdate: trackingData?.msg_timestamp,
                speed: trackingData?.speed ?? 0,
                ignition: trackingData?.ignition,
                direction: trackingData?.direction,
                gps_power: trackingData?.gps_power,
                main_power: trackingData?.main_power,
                address: "Loading...",
                msg_timestamp: trackingData?.msg_timestamp,
              };

              vehicleMap.set(device.id, processedDevice);
            }
          }
        }
      }

      const allProcessedDevices = Array.from(vehicleMap.values());
      setAllVehicles(allProcessedDevices);

      if (isInitial) {
        setSelectedVehicles([]);
        setSelectAll(false);
      }

      setError(null);
    } catch (err) {
      setError(err.message || "Error fetching vehicles");
      console.error("Error fetching vehicles:", err);
    } finally {
      if (isInitial) setIsLoading(false);
      else setIsPaginationLoading(false);
    }
  };

  // ─── HANDLE PAGE CHANGE ────────────────────────────────────────────────────
  const handlePageChange = ({ selected }) => {
    setCurrentPage(selected);
    // Pass current searchQuery so the API keeps filtering on page change
    fetchVehicles(false, selected + 1, searchQuery);
    setSelectedVehicles([]);
    setSelectAll(false);
  };

  const fetchAddressIfNeeded = useCallback(
    async (vehicleId) => {
      const vehicle = allVehicles.find((v) => v.id === vehicleId);
      if (
        vehicle &&
        vehicle.address === "Loading..." &&
        vehicle.lat !== defaultCoords.lat
      ) {
        const fetchedAddress = await getAddress(vehicle.lat, vehicle.lng);
        setAllVehicles((prevVehicles) =>
          prevVehicles.map((v) =>
            v.id === vehicleId ? { ...v, address: fetchedAddress } : v,
          ),
        );
      }
    },
    [allVehicles, defaultCoords.lat],
  );

  // ─── INITIAL LOAD + AUTO-REFRESH ───────────────────────────────────────────
  // Re-runs when selectedStatus changes (status filter from dropdown).
  // Search is handled separately via the debounced handler below.
  useEffect(() => {
    setCurrentPage(0);
    fetchVehicles(true, 1, searchQuery);

    const interval = setInterval(
      () => fetchVehicles(false, currentPage + 1, searchQuery),
      30000,
    );

    return () => {
      clearInterval(interval);
      // Clean up any pending debounce on unmount
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [selectedStatus]);

  // ─── FILTERED VEHICLES (local group filter only) ───────────────────────────
  // Vehicle name search is now handled server-side via the API.
  // Only the group dropdown is still filtered locally because the API
  // already returns grouped data and an extra round-trip is unnecessary.
  const filteredVehicles = useMemo(() => {
    let filtered = [...allVehicles];

    if (selectedGroup && selectedGroup !== "All Groups") {
      filtered = filtered.filter((vehicle) => vehicle.group === selectedGroup);
    }

    return sortVehicles(filtered);
  }, [allVehicles, selectedGroup]);

  useEffect(() => {
    setVisibleVehicles(filteredVehicles);
    setSelectAll(
      selectedVehicles.length === filteredVehicles.length &&
        filteredVehicles.length > 0,
    );
  }, [filteredVehicles, selectedVehicles]);

  const fetchVehicleTrack = async (vehicleNo, vehicleId) => {
    try {
      const fromDate = new Date();
      fromDate.setHours(fromDate.getHours() - 24);
      const currentTime = new Date();
      const headers = {
        "Content-Type": "application/json",
        "X-Token-ID": apiToken,
      };

      const response = await fetch(
        "http://184.168.124.219:8005/get-client-messages",
        {
          method: "POST",
          headers: headers,
          body: JSON.stringify({
            vehicle_no: vehicleNo,
            from_datetime: formatDate(fromDate),
            to_datetime: formatDate(currentTime),
            limit: 0,
          }),
        },
      );

      const data = await response.json();
      if (data.Response == 200 && Array.isArray(data.data)) {
        const trackPoints = data.data
          .filter((msg) => msg.latitude && msg.longitude)
          .map((msg) => ({
            vehicle_no: vehicleNo,
            latitude: parseFloat(msg.latitude),
            longitude: parseFloat(msg.longitude),
            speed: parseInt(msg.speed) || 0,
            ignition: msg.ignition === "1" ? "On" : "Off",
            angle: msg.angle || "",
            location: "Fetching...",
            time: msg.msg_timestamp
              ? new Date(msg.msg_timestamp).toLocaleString()
              : "",
            msg_timestamp: msg.msg_timestamp,
          }));

        const trackPointsWithLocation = await Promise.all(
          trackPoints.map(async (point) => ({
            ...point,
            location: await getAddress(point.latitude, point.longitude),
          })),
        );

        setShownTracks((prev) => ({
          ...prev,
          [vehicleId]: trackPointsWithLocation,
        }));
        setCurrentIndices((prev) => ({
          ...prev,
          [vehicleId]: 0,
          animatedPosition: { ...prev.animatedPosition, [vehicleId]: null },
        }));
        setPlaybackSpeeds((prev) => ({ ...prev, [vehicleId]: 1000 }));
        setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));

        if (trackPointsWithLocation.length > 0 && mapRef.current) {
          mapRef.current.fitBounds(
            trackPointsWithLocation.map((p) => [p.latitude, p.longitude]),
            { padding: [50, 50] },
          );
        }
      }
    } catch (err) {
      console.error("Error fetching vehicle track:", err);
    }
  };

  const handleViewRoute = (tripId, vehicle) => {
    sessionStorage.setItem(`trip_${tripId}`, JSON.stringify(vehicle));
    window.open(`/tripreport?tripId=${encodeURIComponent(tripId)}`, "_blank");
  };

  const handleIconClick = (iconName, vehicle) => {
    if (iconName === "target-lock") {
      setSelectedVehicles([String(vehicle.id)]);
      setSelectAll(false);
      const lat = Number.isFinite(vehicle.lat)
        ? vehicle.lat
        : defaultCoords.lat;
      const lng = Number.isFinite(vehicle.lng)
        ? vehicle.lng
        : defaultCoords.lng;
      if (mapRef.current) {
        mapRef.current.setView([lat, lng], 15);
      }
    } else if (iconName === "play-circle") {
      navigate("/track", {
        state: {
          vehicleNo: vehicle.name,
          autoExecute: true,
          fromMonitoring: true,
        },
      });
    }
  };

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    const newSelected = newSelectAll
      ? visibleVehicles.map((v) => String(v.id))
      : [];
    setSelectedVehicles(newSelected);

    if (!newSelectAll) {
      setShownTracks({});
      setIsPlaying({});
      setCurrentIndices({});
      setPlaybackSpeeds({});
    }
  };

  const handleRowSelect = (id) => {
    const stringId = String(id);
    setSelectedVehicles((prev) => {
      const wasSelected = prev.includes(stringId);
      let updated = wasSelected
        ? prev.filter((item) => item !== stringId)
        : [...prev, stringId];

      if (wasSelected) {
        setShownTracks((prevTracks) => {
          const newTracks = { ...prevTracks };
          delete newTracks[stringId];
          return newTracks;
        });
        setIsPlaying((prev) => ({ ...prev, [stringId]: false }));
        setCurrentIndices((prev) => {
          const newIndices = { ...prev };
          delete newIndices[stringId];
          if (newIndices.animatedPosition)
            delete newIndices.animatedPosition[stringId];
          return newIndices;
        });
        setPlaybackSpeeds((prev) => {
          const newSpeeds = { ...prev };
          delete newSpeeds[stringId];
          return newSpeeds;
        });
      }

      setSelectAll(
        updated.length === visibleVehicles.length && visibleVehicles.length > 0,
      );
      return updated;
    });
  };

  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const container = containerRef.current;
    const startX = e.clientX;
    const containerWidth = container.offsetWidth;
    const startWidth = containerWidth * (leftWidth / 100);

    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      let newLeftWidth = ((startWidth + dx) / containerWidth) * 100;
      newLeftWidth = Math.max(35, Math.min(50, newLeftWidth));
      setLeftWidth(newLeftWidth);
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

  const handleVehicleNameHover = (vehicle, e) => {
    fetchAddressIfNeeded(vehicle.id);
    setHoveredVehicle(vehicle);
    const rect = e.target.getBoundingClientRect();
    setHoverPosition({ x: rect.right, y: rect.top });
  };

  const handleMarkerClick = (vehicle, e) => {
    fetchAddressIfNeeded(vehicle.id);
    setClickedMarker(vehicle);
    setClickPosition({
      x: e.originalEvent.clientX,
      y: e.originalEvent.clientY,
    });
  };

  const handleMarkerMouseOver = (vehicle, e) => {
    fetchAddressIfNeeded(vehicle.id);
    setMapHoveredVehicle(vehicle);
    setMapHoverPosition({
      x: e.originalEvent.clientX,
      y: e.originalEvent.clientY,
    });
  };

  const handleMarkerMouseOut = () => {
    if (!isCardHovered) setMapHoveredVehicle(null);
  };

  const handleVehicleNameLeave = () => {
    if (!isCardHovered) setHoveredVehicle(null);
  };

  const handleCardMouseEnter = () => setIsCardHovered(true);

  const handleCardMouseLeave = () => {
    setIsCardHovered(false);
    setHoveredVehicle(null);
    setClickedMarker(null);
    setMapHoveredVehicle(null);
  };

  const toggleSidebar = () => setIsSidebarVisible(!isSidebarVisible);

  // ─── SEARCH HANDLER WITH DEBOUNCE ─────────────────────────────────────────
  // Updates local state immediately (so the input feels responsive) then
  // waits 500 ms before firing the API call to avoid hammering the server.
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setCurrentPage(0);

    // Cancel any pending debounce timer
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    // Schedule a new API call after the user pauses typing
    searchDebounceRef.current = setTimeout(() => {
      fetchVehicles(true, 1, value);
    }, 500);
  };

  const handleGroupChange = (selected) =>
    setSelectedGroup(selected ? selected.value : "All Groups");

  const handleStatusChange = (selected) =>
    setSelectedStatus(selected ? selected.value : "All Status");

  const handleRowClick = (vehicle) => {
    if (mapRef.current) mapRef.current.setView([vehicle.lat, vehicle.lng], 15);
  };

  const handlePlayPause = (vehicleId) => {
    if (!shownTracks[vehicleId]) return;
    setIsPlaying((prev) => {
      const newPlaying = { ...prev, [vehicleId]: !prev[vehicleId] };
      if (
        !newPlaying[vehicleId] &&
        (currentIndices[vehicleId] || 0) >= shownTracks[vehicleId].length - 1
      ) {
        setCurrentIndices((prev) => ({ ...prev, [vehicleId]: 0 }));
      }
      return newPlaying;
    });
  };

  const handleStop = (vehicleId) =>
    setIsPlaying((prev) => ({ ...prev, [vehicleId]: false }));

  const handlePlaybackSpeedChange = (speed, vehicleId) =>
    setPlaybackSpeeds((prev) => ({ ...prev, [vehicleId]: speed }));

  const truncateGroupName = (groupName, maxLength = 8) => {
    if (!groupName || groupName.length <= maxLength) return groupName;
    return groupName.substring(0, maxLength) + "...";
  };

  if (error && isLoading) {
    return (
      <div className="alert alert-danger m-3">
        Failed to load vehicle data: {error}
        <button
          className="btn btn-sm btn-primary ms-2"
          onClick={() => fetchVehicles(true, 1, searchQuery)}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      className="monitoring-container"
      style={{ height: "100vh", overflow: "hidden" }}
    >
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{ height: "calc(100vh - 60px)", position: "relative" }}
      >
        {isSidebarVisible && (
          <div
            className="sidebar-container"
            style={{
              width: `${leftWidth}%`,
              minWidth: "300px",
              transition: isResizing ? "none" : "width 0.2s ease-out",
              background: "#fff",
              borderRight: "1px solid #dee2e6",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* ── Header ── */}
            <div
              className="sidebar-header d-flex align-items-center gap-3"
              style={{
                padding: "12px 10px",
                background: "rgb(242 242 242)",
                borderBottom: "1px solid #dee2e6",
                flexShrink: 0,
              }}
            >
              {/* Search input — triggers debounced API call on change */}
              <div
                className="input-group input-group-sm"
                style={{ flex: "1", maxWidth: "250px" }}
              >
                <span
                  className="input-group-text"
                  style={{
                    background: "#fff",
                    borderRight: "none",
                    color: "#495057",
                  }}
                >
                  {/* Show a spinner inside the search box while loading from a search */}
                  {isPaginationLoading || isLoading ? (
                    <span
                      className="spinner-border spinner-border-sm text-secondary"
                      role="status"
                      style={{
                        width: "14px",
                        height: "14px",
                        borderWidth: "2px",
                      }}
                    />
                  ) : (
                    <i className="bx bx-search"></i>
                  )}
                </span>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search vehicles..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  style={{
                    borderLeft: "none",
                    background: "#fff",
                    color: "#000",
                  }}
                />
                {/* Clear button — resets search and fetches all vehicles */}
                {searchQuery && (
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    type="button"
                    title="Clear search"
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(0);
                      if (searchDebounceRef.current)
                        clearTimeout(searchDebounceRef.current);
                      fetchVehicles(true, 1, "");
                    }}
                    style={{ borderLeft: "none", padding: "0 6px" }}
                  >
                    <i className="bx bx-x" />
                  </button>
                )}
              </div>

              <div style={{ flex: "1", minWidth: "160px" }}>
                <Select
                  options={groupOptions}
                  value={
                    groupOptions.find((opt) => opt.value === selectedGroup) || {
                      value: "All Groups",
                      label: "All Groups",
                    }
                  }
                  onChange={handleGroupChange}
                  placeholder="All Groups"
                  styles={customStyles}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
              </div>

              <div style={{ flex: "1", minWidth: "160px" }}>
                <Select
                  options={statusOptions}
                  value={
                    statusOptions.find(
                      (opt) => opt.value === selectedStatus,
                    ) || { value: "All Status", label: "All Status" }
                  }
                  onChange={handleStatusChange}
                  placeholder="All Status"
                  styles={customStyles}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
              </div>
            </div>

            {/* ── Table ── */}
            <div
              className="table-container"
              style={{ overflow: "auto", flex: 1 }}
            >
              {isLoading ? (
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ height: "50vh" }}
                >
                  <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle vehicle-table mb-0">
                    <thead>
                      <tr>
                        <th style={{ width: "5%" }}>
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={selectAll}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th style={{ width: "8%" }}>Status</th>
                        <th style={{ width: "18%" }}>Vehicle Name</th>
                        {/* <th style={{ width: "22%" }}>Location</th> */}
                        <th style={{ width: "15%" }}>Group</th>
                        <th style={{ width: "18%" }}>Actions</th>
                        <th style={{ width: "10%" }}>Trip</th>
                      </tr>
                    </thead>
                    <tbody className="table-body">
                      {isPaginationLoading ? (
                        <tr>
                          <td colSpan="7" className="text-center py-3">
                            <div
                              className="spinner-border spinner-border-sm text-primary me-2"
                              role="status"
                            />
                            Loading...
                          </td>
                        </tr>
                      ) : visibleVehicles.length > 0 ? (
                        visibleVehicles.map((vehicle, vIndex) => (
                          <tr
                            className={`vehicle-row ${selectedVehicles.includes(String(vehicle.id)) ? "selected" : ""}`}
                            key={`${vehicle.id}-${vIndex}`}
                          >
                            <td className="checkbox-cell">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={selectedVehicles.includes(
                                  String(vehicle.id),
                                )}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleRowSelect(vehicle.id);
                                }}
                              />
                            </td>

                            {/* Status dot */}
                            <td
                              style={{
                                textAlign: "center",
                                verticalAlign: "middle",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: 6,
                                  width: "100%",
                                  height: "100%",
                                }}
                              >
                                <span
                                  style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    backgroundColor:
                                      vehicle.lastUpdate &&
                                      (Date.now() -
                                        new Date(
                                          vehicle.lastUpdate,
                                        ).getTime()) /
                                        60000 <=
                                        10
                                        ? "#28a745"
                                        : "#dc3545",
                                    boxShadow: "0 0 6px rgba(0,0,0,0.2)",
                                    cursor: "pointer",
                                  }}
                                  title={
                                    vehicle.lastUpdate &&
                                    (Date.now() -
                                      new Date(vehicle.lastUpdate).getTime()) /
                                      60000 <=
                                      10
                                      ? "Vehicle is Online"
                                      : "Vehicle is Offline"
                                  }
                                />
                              </div>
                            </td>

                            {/* Vehicle Name */}
                            <td>
                              <span
                                className="vehicle-name"
                                onMouseEnter={(e) =>
                                  handleVehicleNameHover(vehicle, e)
                                }
                                onMouseLeave={handleVehicleNameLeave}
                              >
                                {vehicle.name}
                              </span>
                            </td>

                            {/* Location */}
                            {/* <td>
                              <span className="vehicle-location">
                                {vehicle.address || "Unknown location"}
                              </span>
                            </td> */}

                            {/* Group */}
                            <td>
                              <span
                                className="vehicle-group"
                                style={{
                                  position: "relative",
                                  display: "inline-block",
                                  cursor: "default",
                                  maxWidth: "100px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                                onMouseEnter={() =>
                                  setHoveredGroupIndex(`${vIndex}`)
                                }
                                onMouseLeave={() => setHoveredGroupIndex(null)}
                                title={vehicle.group || "No Group"}
                              >
                                {truncateGroupName(vehicle.group || "No Group")}
                                {hoveredGroupIndex === `${vIndex}` && (
                                  <div
                                    className="group-tooltip-card"
                                    style={{
                                      position: "absolute",
                                      top: "100%",
                                      left: "0",
                                      transform: "translateY(4px)",
                                      background: "#333",
                                      padding: "4px 8px",
                                      borderRadius: "4px",
                                      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                                      whiteSpace: "nowrap",
                                      zIndex: 9999,
                                      fontSize: "12px",
                                      color: "#fff",
                                    }}
                                  >
                                    {vehicle.group || "No Group"}
                                  </div>
                                )}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="action-icons-cell">
                              <div className="d-flex justify-content-center gap-2">
                                {iconList.map((item, index) => (
                                  <span
                                    key={index}
                                    className="action-icon-wrapper"
                                    onMouseEnter={() =>
                                      setHoveredIndex(`${vIndex}-${index}`)
                                    }
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleIconClick(item.icon, vehicle);
                                    }}
                                    style={{
                                      position: "relative",
                                      display: "inline-block",
                                    }}
                                  >
                                    <i
                                      className={`fs-15 bx bx-${item.icon} action-icon`}
                                      style={{
                                        color:
                                          item.icon === "target-lock"
                                            ? "#28a745"
                                            : "#007bff",
                                        transition: "color 0.2s ease",
                                      }}
                                    />
                                    {hoveredIndex === `${vIndex}-${index}` && (
                                      <div
                                        className="icon-tooltip-card"
                                        style={{
                                          position: "absolute",
                                          top: "50%",
                                          left: "-8px",
                                          transform: "translate(-100%, -50%)",
                                          background: "#333",
                                          padding: "4px 8px",
                                          borderRadius: "4px",
                                          boxShadow:
                                            "0 2px 6px rgba(0,0,0,0.2)",
                                          whiteSpace: "nowrap",
                                          zIndex: 9999,
                                          fontSize: "12px",
                                          color: "#fff",
                                        }}
                                      >
                                        {item.label}
                                      </div>
                                    )}
                                  </span>
                                ))}
                              </div>
                            </td>

                            {/* Trip Route Button */}
                            <td className="text-center">
                              <button
                                className={`btn btn-sm ${vehicle.trip_id ? "btn-success" : "btn-danger"}`}
                                title={
                                  vehicle.trip_id
                                    ? `View Route: ${vehicle.trip_id}`
                                    : "No Trip Available"
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (vehicle.trip_id)
                                    handleViewRoute(vehicle.trip_id, vehicle);
                                }}
                                disabled={!vehicle.trip_id}
                                style={{
                                  cursor: vehicle.trip_id
                                    ? "pointer"
                                    : "not-allowed",
                                  opacity: vehicle.trip_id ? 1 : 0.65,
                                  minWidth: "32px",
                                }}
                              >
                                <i className="bx bx-map-alt" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center py-4">
                            {searchQuery
                              ? `No vehicles found matching "${searchQuery}"`
                              : "No vehicles found"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── PAGINATION FOOTER ── */}
            {!isLoading && totalPages > 1 && (
              <div
                style={{
                  borderTop: "1px solid #dee2e6",
                  padding: "8px 12px",
                  background: "#f8f9fa",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "6px",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    color: "#6c757d",
                    whiteSpace: "nowrap",
                  }}
                >
                  Page <strong>{currentPage + 1}</strong> of{" "}
                  <strong>{totalPages}</strong>
                  &nbsp;·&nbsp;
                  <strong>{totalItems.toLocaleString()}</strong> total devices
                  {searchQuery && (
                    <span style={{ color: "#007bff" }}>
                      {" "}
                      · filtered by &quot;{searchQuery}&quot;
                    </span>
                  )}
                </span>

                <ReactPaginate
                  pageCount={totalPages}
                  pageRangeDisplayed={3}
                  marginPagesDisplayed={1}
                  forcePage={currentPage}
                  onPageChange={handlePageChange}
                  previousLabel={<i className="bx bx-chevron-left" />}
                  nextLabel={<i className="bx bx-chevron-right" />}
                  breakLabel="..."
                  containerClassName="pagination pagination-sm mb-0 flex-wrap"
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
                  renderOnZeroPageCount={null}
                />
              </div>
            )}
          </div>
        )}

        {isSidebarVisible && (
          <div className="resizer-line" onMouseDown={handleMouseDown} />
        )}

        <div
          className="map-container"
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
            height: "98%",
            transition: isResizing ? "none" : "width 0.2s ease-out",
          }}
        >
          <MapContainer
            key={mapKey}
            center={[21.1458, 79.0882]}
            zoom={6}
            style={{ height: "100%", width: "100%" }}
            ref={mapRef}
          >
            <MapWithResizeAndPlayback
              isSidebarVisible={isSidebarVisible}
              leftWidth={leftWidth}
              mapType={mapType}
              shownTracks={shownTracks}
              currentIndices={currentIndices}
              isPlaying={isPlaying}
              playbackSpeeds={playbackSpeeds}
              setCurrentIndices={setCurrentIndices}
              setIsPlaying={setIsPlaying}
            />
            <MapTypeControl onMapTypeChange={setMapType} />
            {!isLoading &&
              visibleVehicles
                .filter((v) => selectedVehicles.includes(String(v.id)))
                .map((vehicle) =>
                  Number.isFinite(vehicle.lat) &&
                  Number.isFinite(vehicle.lng) ? (
                    <Marker
                      key={vehicle.id}
                      position={[vehicle.lat, vehicle.lng]}
                      icon={getVehicleIcon(vehicle)}
                      ref={(ref) => {
                        if (ref) markersRef.current[vehicle.id] = ref;
                      }}
                      eventHandlers={{
                        click: (e) => handleMarkerClick(vehicle, e),
                        mouseover: (e) => handleMarkerMouseOver(vehicle, e),
                        mouseout: handleMarkerMouseOut,
                      }}
                    >
                      <Popup>
                        <div>
                          <strong>{vehicle.name}</strong>
                          <br />
                          {vehicle.group}
                          <br />
                          Last update:{" "}
                          {vehicle.lastUpdate
                            ? new Date(vehicle.lastUpdate).toLocaleString()
                            : "Never"}
                          <br />
                          {vehicle.trip_id && (
                            <>
                              Trip:{" "}
                              <span style={{ color: "#28a745" }}>
                                {vehicle.trip_id}
                              </span>
                            </>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ) : null,
                )}
            {Object.entries(shownTracks).map(
              ([id, points]) =>
                points &&
                points.length > 1 && (
                  <Polyline
                    key={id}
                    positions={points.map((p) => [p.latitude, p.longitude])}
                    color="blue"
                    weight={4}
                    opacity={0.7}
                  />
                ),
            )}
          </MapContainer>
        </div>

        {hoveredVehicle && (
          <VehicleDetailsCard
            position={hoverPosition}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            vehicle={hoveredVehicle}
          />
        )}
        {clickedMarker && (
          <VehicleDetailsCard
            position={clickPosition}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            vehicle={clickedMarker}
          />
        )}
        {mapHoveredVehicle && (
          <VehicleDetailsCard
            position={mapHoverPosition}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            vehicle={mapHoveredVehicle}
          />
        )}
      </div>
      <Footer
        onToggleSidebar={toggleSidebar}
        isSidebarVisible={isSidebarVisible}
      />
    </div>
  );
};

export default Monitoring;
