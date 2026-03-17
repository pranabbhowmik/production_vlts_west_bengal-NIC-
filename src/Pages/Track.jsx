// import React, { useRef, useState, useEffect } from "react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import Select from "react-select";
// import { CSVLink } from "react-csv";
// import Footer from "../Components/Footer";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   Polyline,
//   CircleMarker,
//   Tooltip,
//   useMap,
// } from "react-leaflet";
// import L from "leaflet";
// import "leaflet/dist/leaflet.css";
// import api from "../Apicalling/api";
// import "../styles/Track.css";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// // --- API Endpoint for Messages ---
// const MESSAGES_API_BASE = "http://184.168.124.219:8005/get-client-messages";
// // --- Import Leaflet's default icons ---
// import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
// import markerIcon from "leaflet/dist/images/marker-icon.png";
// import markerShadow from "leaflet/dist/images/marker-shadow.png";
// // --- Fix for Leaflet's default icon issue in React ---
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: markerIcon2x,
//   iconUrl: markerIcon,
//   shadowUrl: markerShadow,
// });
// // --- Import Custom Icons ---
// import online from "../assets/images/icon-library/icon.png";
// import parking from "../assets/images/icon-library/Parking.jpeg";
// import stop from "../assets/images/icon-library/stop_icon.png";
// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });
// const parkingIcon = L.icon({
//   iconUrl: parking,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });
// const stopIcon = L.icon({
//   iconUrl: stop,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });

// const createRotatableIcon = (direction) => {
//   return L.divIcon({
//     html: `<div style="transform: rotate(${direction}deg); transform-origin: center center;"><img src="${online}" alt="Truck" style="width: 32px; height: 32px; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));" /></div>`,
//     iconSize: [32, 32],
//     iconAnchor: [16, 16],
//     popupAnchor: [0, -16],
//     className: "custom-div-icon",
//   });
// };
// // --- Geocoding Cache & Helper Function ---
// const geocodingCache = new Map();
// const getLocationName = async (lat, lng) => {
//   const cacheKey = `${lat},${lng}`;
//   if (geocodingCache.has(cacheKey)) return geocodingCache.get(cacheKey);
//   try {
//     await new Promise((resolve) => setTimeout(resolve, 1000));
//     const response = await fetch(
//       `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
//     );
//     if (!response.ok) return "Unknown Location";
//     const data = await response.json();
//     const result = data.display_name || "Unknown Location";
//     geocodingCache.set(cacheKey, result);
//     return result;
//   } catch (error) {
//     console.error("Geocoding error:", error);
//     return "Location lookup failed";
//   }
// };

// const LocationTooltip = ({ lat, lng, status, duration }) => {
//   const [location, setLocation] = useState("Loading location...");
//   const hasFetched = useRef(false);
//   useEffect(() => {
//     if (!hasFetched.current) {
//       hasFetched.current = true;
//       getLocationName(lat, lng).then((name) => setLocation(name));
//     }
//   }, [lat, lng]);
//   return (
//     <Tooltip className="custom-popup">
//       <div className="popup-box">
//         <div className="custom-popup-title">
//           {status === "Parking" ? "🅿️ " : "🛑 "}
//           {status}
//         </div>

//         <div>
//           <span className="custom-popup-label">📍 Location:</span>

//           <span className="custom-popup-value">{location}</span>
//         </div>

//         <div className="mt-1">
//           <span className="custom-popup-label">⏱️ Duration:</span>

//           <span className="custom-popup-value">{duration}</span>
//         </div>
//       </div>
//     </Tooltip>
//   );
// };

// const MapTypeControl = ({ onMapTypeChange }) => {
//   const map = useMap();
//   const [showDropdown, setShowDropdown] = useState(false);
//   const mapTypes = [
//     { value: "openstreetmap", label: "Street Map" },
//     { value: "esri", label: "Satellite" },
//     { value: "opentopomap", label: "OpenTopoMap" },
//     { value: "carto_voyager", label: "CartoDB Voyager" },
//   ];
//   const customStyles = {
//     control: (p) => ({
//       ...p,
//       minHeight: "30px",
//       height: "30px",
//       width: "150px",
//       fontSize: "12px",
//     }),
//     valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
//     input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
//     indicatorsContainer: (p) => ({ ...p, height: "30px" }),
//     option: (p, { isSelected }) => ({
//       ...p,
//       fontSize: "12px",
//       padding: "6px 10px",
//       backgroundColor: isSelected ? "#0d6efd" : "white",
//       color: isSelected ? "white" : "black",
//     }),
//     menu: (p) => ({ ...p, zIndex: 9999 }),
//   };
//   useEffect(() => {
//     const div = L.DomUtil.create(
//       "div",
//       "leaflet-control leaflet-control-custom"
//     );
//     div.style.backgroundColor = "white";
//     div.style.padding = "5px";
//     div.style.border = "2px solid rgba(0,0,0,0.2)";
//     div.style.borderRadius = "5px";
//     div.innerHTML = '<span style="cursor:pointer;">🗺️</span>';
//     const ctrl = L.Control.extend({
//       options: { position: "topleft" },
//       onAdd: () => {
//         L.DomEvent.on(div, "click", (e) => {
//           e.stopPropagation();
//           setShowDropdown((v) => !v);
//         });
//         return div;
//       },
//     });
//     const instance = new ctrl().addTo(map);
//     return () => instance.remove();
//   }, [map]);
//   return (
//     <div
//       style={{
//         position: "absolute",
//         top: "50px",
//         left: "10px",
//         zIndex: 1000,
//         display: showDropdown ? "block" : "none",
//       }}
//     >
//       <Select
//         options={mapTypes}
//         onChange={(s) => {
//           onMapTypeChange(s.value);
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
// const MapController = ({
//   isSidebarVisible,
//   mapType,
//   routeCoordinates = [],
// }) => {
//   const map = useMap();
//   useEffect(() => {
//     const resizeMap = () => setTimeout(() => map.invalidateSize(), 150);
//     resizeMap();
//     const debounce = (fn, delay) => {
//       let t;
//       return (...args) => {
//         clearTimeout(t);
//         t = setTimeout(() => fn(...args), delay);
//       };
//     };
//     const debouncedResize = debounce(resizeMap, 200);
//     window.addEventListener("resize", debouncedResize);
//     return () => window.removeEventListener("resize", debouncedResize);
//   }, [isSidebarVisible, map]);
//   useEffect(() => {
//     if (routeCoordinates.length > 0) {
//       const validCoords = routeCoordinates.filter(
//         (c) => Array.isArray(c) && c.length === 2 && !isNaN(c[0])
//       );
//       if (validCoords.length > 0) {
//         map.fitBounds(validCoords, { padding: [50, 50] });
//       }
//     }
//   }, [routeCoordinates, map]);
//   useEffect(() => {
//     const layers = {
//       openstreetmap: L.tileLayer(
//         "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
//         { attribution: "© OpenStreetMap" }
//       ),
//       esri: L.tileLayer(
//         "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
//         { attribution: "© Esri" }
//       ),
//       opentopomap: L.tileLayer(
//         "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
//         { attribution: "© OpenTopoMap" }
//       ),
//       carto_voyager: L.tileLayer(
//         "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//         { attribution: "© CARTO" }
//       ),
//     };
//     map.eachLayer((layer) => {
//       if (layer instanceof L.TileLayer) {
//         map.removeLayer(layer);
//       }
//     });
//     (layers[mapType] || layers.openstreetmap).addTo(map);
//   }, [mapType, map]);
//   return null;
// };

// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// @@@@@@@@@@@@@@@@@@@  Subha Code @@@@@@@@@@@
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// const TrackPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
// }) => {
//     const map = useMap();
//     const animationFrameRef = useRef(null);
//     const markerRef = useRef(null);
//     useEffect(() => {
//         if (!isPlaying || currentIndex >= trackData.length - 1) {
//             if (animationFrameRef.current)
//                 cancelAnimationFrame(animationFrameRef.current);
//             return;
//         }
//         const startPoint = trackData[currentIndex];
//         const endPoint = trackData[currentIndex + 1];
//         if (!startPoint?.latitude || !endPoint?.latitude) {
//             setCurrentIndex((i) => i + 1);
//             return;
//         }
//         const timeDiff =
//             new Date(endPoint.msg_timestamp).getTime() -
//             new Date(startPoint.msg_timestamp).getTime();
//         if (timeDiff <= 0) {
//             setCurrentIndex((i) => i + 1);
//             return;
//         }
//         const animationDuration = timeDiff / playbackSpeed;
//         let startTime = null;
//         const animate = (timestamp) => {
//             if (!startTime) startTime = timestamp;
//             const progress = Math.min(
//                 1,
//                 (timestamp - startTime) / animationDuration
//             );
//             const lat =
//                 startPoint.latitude +
//                 (endPoint.latitude - startPoint.latitude) * progress;
//             const lng =
//                 startPoint.longitude +
//                 (endPoint.longitude - startPoint.longitude) * progress;
//             if (markerRef.current) {
//                 markerRef.current.setLatLng([lat, lng]);
//             }
//             map.panTo([lat, lng], { animate: false, duration: 0 });
//             if (progress >= 1) {
//                 if (currentIndex < trackData.length - 2) {
//                     setCurrentIndex((i) => i + 1);
//                 } else {
//                     setIsPlaying(false);
//                 }
//             } else {
//                 animationFrameRef.current = requestAnimationFrame(animate);
//             }
//         };
//         animationFrameRef.current = requestAnimationFrame(animate);
//         return () => {
//             if (animationFrameRef.current)
//                 cancelAnimationFrame(animationFrameRef.current);
//         };
//     }, [
//         isPlaying,
//         currentIndex,
//         trackData,
//         playbackSpeed,
//         map,
//         setCurrentIndex,
//         setIsPlaying,
//     ]);
//     useEffect(() => {
//         if (!isPlaying && markerRef.current) {
//             const currentPoint = trackData[currentIndex];
//             if (currentPoint) {
//                 const pos = [currentPoint.latitude, currentPoint.longitude];
//                 markerRef.current.setLatLng(pos);
//             }
//         }
//     }, [currentIndex, isPlaying, trackData]);
//     const initialDataPoint = trackData[currentIndex];
//     if (!initialDataPoint) return null;
//     return (
//         <Marker
//             ref={markerRef}
//             position={[initialDataPoint.latitude, initialDataPoint.longitude]}
//             icon={trackTruckIcon}
//         >
//             <Popup>
//                 <div>
//                     <strong>Vehicle: {initialDataPoint.vehicle_no}</strong>
//                     <br />
//                     Time: {initialDataPoint.time}
//                     <br />
//                     Speed: {initialDataPoint.speed} km/h
//                     <br />
//                     Ignition: {initialDataPoint.ignition}
//                 </div>
//             </Popup>
//         </Marker>
//     );
// };

// const TrackPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
// }) => {
//     const map = useMap();
//     const markerRef = useRef(null);
//     const frameRef = useRef(null);

//     // NEW: Helper to update marker position + icon + pan
//     const updateMarker = (lat, lng, dir) => {
//         if (markerRef.current) {
//             markerRef.current.setLatLng([lat, lng]);
//             markerRef.current.setIcon(createRotatableIcon(dir));
//         }
//         map.panTo([lat, lng], { animate: true, duration: 0.2 });
//     };

//     useEffect(() => {
//         if (
//             !isPlaying ||
//             !trackData.length ||
//             currentIndex >= trackData.length - 1
//         ) {
//             if (frameRef.current) cancelAnimationFrame(frameRef.current);
//             return;
//         }
//         let animationStartTime = performance.now();
//         const animate = (now) => {
//             const elapsed = now - animationStartTime;
//             const speedPixelsPerSecond = 800 * playbackSpeed;
//             const p1 = trackData[currentIndex];
//             const p2 = trackData[currentIndex + 1];
//             if (!p1 || !p2) {
//                 setCurrentIndex((i) => i + 1);
//                 return;
//             }
//             const latDiff = p2.latitude - p1.latitude;
//             const lngDiff = p2.longitude - p1.longitude;
//             const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
//             const approxPixels = distance * 8000000;
//             const segmentDurationMs =
//                 (approxPixels / speedPixelsPerSecond) * 1000;
//             const progress = Math.min(1, elapsed / segmentDurationMs);

//             // NEW: Interpolate direction (linear for simplicity; wrap 0-360 if needed)
//             const dirDiff = p2.direction - p1.direction;
//             const dir = (p1.direction + dirDiff * progress + 360) % 360; // Normalize to 0-360

//             // Interpolate position
//             const lat = p1.latitude + latDiff * progress;
//             const lng = p1.longitude + lngDiff * progress;

//             updateMarker(lat, lng, dir);

//             if (progress >= 1) {
//                 // NEW: Snap to exact end before advancing (prevents jumps)
//                 updateMarker(p2.latitude, p2.longitude, p2.direction);

//                 if (currentIndex < trackData.length - 2) {
//                     setCurrentIndex((prev) => prev + 1);
//                 } else {
//                     setCurrentIndex(trackData.length - 1);
//                     setIsPlaying(false);
//                     // Optional: Gentle final pan
//                     map.panTo([p2.latitude, p2.longitude], {
//                         animate: true,
//                         duration: 0.8,
//                     });
//                 }
//                 return; // Exit without next frame
//             }
//             frameRef.current = requestAnimationFrame(animate);
//         };
//         frameRef.current = requestAnimationFrame(animate);
//         return () => {
//             if (frameRef.current) cancelAnimationFrame(frameRef.current);
//         };
//     }, [
//         isPlaying,
//         currentIndex,
//         trackData,
//         playbackSpeed,
//         map,
//         setCurrentIndex,
//         setIsPlaying,
//     ]);

//     // UPDATED: Set position/icon when paused/stepped (not animating)
//     useEffect(() => {
//         if (!trackData.length || !markerRef.current) return;
//         const point = trackData[currentIndex];
//         if (point) {
//             const pos = [point.latitude, point.longitude];
//             const dir = point.direction || 0;
//             updateMarker(pos[0], pos[1], dir); // Use shared helper
//         }
//     }, [currentIndex, trackData, map, isPlaying]);

//     if (!trackData[currentIndex]) return null;
//     const initialPoint = trackData[currentIndex];
//     const initialDir = initialPoint.direction || 0;

//     return (
//         <Marker
//             ref={markerRef}
//             position={[initialPoint.latitude, initialPoint.longitude]}
//             icon={createRotatableIcon(initialDir)} // NEW: Initial rotatable icon
//         >
//             <Popup>
//                 <div>
//                     <strong>Vehicle: {initialPoint.vehicle_no}</strong>
//                     <br />
//                     Time: {initialPoint.time}
//                     <br />
//                     Speed: {initialPoint.speed} km/h
//                     <br />
//                     Ignition: {initialPoint.ignition}
//                     <br />
//                     <strong>Direction: {initialDir}°</strong>{" "}
//                     {/* NEW: Display in popup */}
//                 </div>
//             </Popup>
//         </Marker>
//     );
// };

// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// @@@@@@@@@@@@@@@@@@@  Subha Code @@@@@@@@@@@
// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
// const TrackPlayback = ({
//   trackData,
//   currentIndex,
//   isPlaying,
//   playbackSpeed,
//   setCurrentIndex,
//   setIsPlaying,
// }) => {
//   const map = useMap();
//   const markerRef = useRef(null);
//   const frameRef = useRef(null);

//   const updateMarker = (lat, lng, dir) => {
//     if (markerRef.current) {
//       markerRef.current.setLatLng([lat, lng]);
//       markerRef.current.setIcon(createRotatableIcon(dir));
//     }
//     map.panTo([lat, lng], { animate: true, duration: 0.2 });
//   };

//   useEffect(() => {
//     if (
//       !isPlaying ||
//       !trackData.length ||
//       currentIndex >= trackData.length - 1
//     ) {
//       if (frameRef.current) cancelAnimationFrame(frameRef.current);
//       return;
//     }
//     let animationStartTime = performance.now();
//     const animate = (now) => {
//       const elapsed = now - animationStartTime;
//       const speedPixelsPerSecond = 800 * playbackSpeed;
//       const p1 = trackData[currentIndex];
//       const p2 = trackData[currentIndex + 1];
//       if (!p1 || !p2) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const latDiff = p2.latitude - p1.latitude;
//       const lngDiff = p2.longitude - p1.longitude;
//       const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);

//       if (distance < 0.0001) {
//         // ~10m threshold in degrees
//         // Snap to p2 and advance immediately
//         updateMarker(p2.latitude, p2.longitude, p2.direction);
//         setCurrentIndex((i) => i + 1);
//         return;
//       }

//       const approxPixels = distance * 8000000;
//       const segmentDurationMs = (approxPixels / speedPixelsPerSecond) * 1000;
//       const progress = Math.min(1, elapsed / segmentDurationMs);

//       // NEW: Interpolate direction (linear for simplicity; wrap 0-360 if needed)
//       const dirDiff = p2.direction - p1.direction;
//       const dir = (p1.direction + dirDiff * progress + 360) % 360; // Normalize to 0-360

//       // Interpolate position
//       const lat = p1.latitude + latDiff * progress;
//       const lng = p1.longitude + lngDiff * progress;

//       updateMarker(lat, lng, dir);

//       if (progress >= 1) {
//         updateMarker(p2.latitude, p2.longitude, p2.direction);

//         if (currentIndex < trackData.length - 2) {
//           setCurrentIndex((prev) => prev + 1);
//         } else {
//           setCurrentIndex(trackData.length - 1);
//           setIsPlaying(false);

//           map.panTo([p2.latitude, p2.longitude], {
//             animate: true,
//             duration: 0.8,
//           });
//         }
//         return; // Exit without next frame
//       }
//       frameRef.current = requestAnimationFrame(animate);
//     };
//     frameRef.current = requestAnimationFrame(animate);
//     return () => {
//       if (frameRef.current) cancelAnimationFrame(frameRef.current);
//     };
//   }, [
//     isPlaying,
//     currentIndex,
//     trackData,
//     playbackSpeed,
//     map,
//     setCurrentIndex,
//     setIsPlaying,
//   ]);

//   useEffect(() => {
//     if (!trackData.length || !markerRef.current) return;
//     const point = trackData[currentIndex];
//     if (point) {
//       const pos = [point.latitude, point.longitude];
//       const dir = point.direction || 0;

//       if (!isPlaying || currentIndex === trackData.length - 1) {
//         updateMarker(pos[0], pos[1], dir);
//       }
//     }
//   }, [currentIndex, trackData, map, isPlaying]);

//   if (!trackData[currentIndex]) return null;
//   const initialPoint = trackData[currentIndex];
//   const initialDir = initialPoint.direction || 0;

//   return (
//     <Marker
//       ref={markerRef}
//       position={[initialPoint.latitude, initialPoint.longitude]}
//       icon={createRotatableIcon(initialDir)} // NEW: Initial rotatable icon
//     >
//       <Popup>
//         <div>
//           <strong>Vehicle: {initialPoint.vehicle_no}</strong>
//           <br />
//           Time: {initialPoint.time}
//           <br />
//           Speed: {initialPoint.speed} km/h
//           <br />
//           Ignition: {initialPoint.ignition}
//           <br />
//           <strong>Direction: {initialDir}°</strong>{" "}
//           {/* NEW: Display in popup */}
//         </div>
//       </Popup>
//     </Marker>
//   );
// };

// const DraggableTrackPlayer = ({
//   isPlaying,
//   onPlayPause,
//   onStop,
//   playbackSpeed,
//   setPlaybackSpeed,
//   trackData,
//   currentIndex,
//   setCurrentIndex,
//   vehicleName,
//   onClose,
// }) => {
//   const [isDragging, setIsDragging] = useState(false);
//   const [position, setPosition] = useState({ x: 15, y: 15 });
//   const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//   const speedOptions = [
//     { value: 0.5, label: "0.5x" },
//     { value: 1, label: "1x" },
//     { value: 2, label: "2x" },
//     { value: 3, label: "3x" },
//     { value: 4, label: "4x" },
//     { value: 5, label: "5x" },
//     { value: 10, label: "10x" },
//     { value: 25, label: "25x" },
//     { value: 50, label: "50x" },
//     { value: 100, label: "100x" },
//   ];
//   const handleSliderChange = (e) =>
//     setCurrentIndex(parseInt(e.target.value, 10));
//   const handleSpeedChange = (e) => setPlaybackSpeed(parseFloat(e.target.value));
//   const startDrag = (e) => {
//     if (e.target.closest("button, select, input")) return;
//     e.preventDefault();
//     setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
//     setIsDragging(true);
//   };
//   useEffect(() => {
//     if (!isDragging) return;
//     const handleMouseMove = (e) => {
//       const newX = e.clientX - dragOffset.x;
//       const newY = e.clientY - dragOffset.y;
//       setPosition({ x: newX, y: newY });
//     };
//     const handleMouseUp = () => setIsDragging(false);
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//     return () => {
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//   }, [isDragging, dragOffset]);
//   return (
//     <div
//       className="track-player-overlay"
//       style={{ top: `${position.y}px`, left: `${position.x}px` }}
//     >
//       <div
//         className="track-player-header"
//         onMouseDown={startDrag}
//         style={{ cursor: isDragging ? "grabbing" : "grab" }}
//       >
//         <h5>Track Player</h5>
//         <button
//           onClick={onClose}
//           className="btn-close"
//           aria-label="Close"
//         ></button>
//       </div>
//       <div className="track-player-body">
//         <p className="mb-1">
//           <strong>{vehicleName || "Unknown"}</strong>
//         </p>
//         {trackData.length > 0 && trackData[currentIndex] && (
//           <p className="text-muted small mb-2">
//             {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
//           </p>
//         )}
//         <input
//           type="range"
//           className="form-range"
//           min="0"
//           max={trackData.length > 0 ? trackData.length - 1 : 0}
//           value={currentIndex}
//           onChange={handleSliderChange}
//           disabled={!trackData.length}
//         />
//         <div className="d-flex justify-content-between align-items-center mt-2">
//           <div className="d-flex gap-1">
//             <button
//               className="btn btn-sm btn-secondary"
//               onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//               disabled={!trackData.length}
//             >
//               <i className="bx bx-rewind"></i>
//             </button>
//             <button
//               className={`btn btn-sm ${
//                 isPlaying ? "btn-warning" : "btn-success"
//               }`}
//               onClick={onPlayPause}
//               disabled={!trackData.length}
//             >
//               <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//             </button>
//             <button
//               className="btn btn-sm btn-danger"
//               onClick={onStop}
//               disabled={!trackData.length}
//             >
//               <i className="bx bx-stop"></i>
//             </button>
//             <button
//               className="btn btn-sm btn-secondary"
//               onClick={() =>
//                 setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
//               }
//               disabled={!trackData.length}
//             >
//               <i className="bx bx-fast-forward"></i>
//             </button>
//           </div>
//           <select
//             className="form-select form-select-sm"
//             value={playbackSpeed}
//             onChange={handleSpeedChange}
//             style={{ width: "90px" }}
//           >
//             {speedOptions.map((opt) => (
//               <option key={opt.value} value={opt.value}>
//                 {opt.label}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>
//     </div>
//   );
// };
// const UNIT_BY_TYPE = { Yesterday: "days", Week: "weeks", Month: "months" };
// const Track = () => {
//   // State variables...
//   const [mapType, setMapType] = useState("openstreetmap");
//   const containerRef = useRef(null);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);
//   const [activeType, setActiveType] = useState("Today");
//   const [mapKey, setMapKey] = useState(0);
//   const [startDate, setStartDate] = useState(new Date());
//   const [endDate, setEndDate] = useState(new Date());
//   const [selectedUnit, setSelectedUnit] = useState("");
//   const [showTrackData, setShowTrackData] = useState(false);
//   const [allMessages, setAllMessages] = useState([]);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [lineColor, setLineColor] = useState("blue");
//   const [lineThickness, setLineThickness] = useState(4);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [invalidCount, setInvalidCount] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false);
//   // const [currentIndex, setCurrentIndex] = useState(0);
//   // Show latest (current) location by default
//   const [currentIndex, setCurrentIndex] = useState(
//     allMessages.length > 0 ? allMessages.length - 1 : 0
//   );
//   const [playbackSpeed, setPlaybackSpeed] = useState(1);
//   const [exportData, setExportData] = useState([]);
//   const [isVehicleLoading, setIsVehicleLoading] = useState(false);
//   const [unitOptions, setUnitOptions] = useState([
//     { value: "", label: "Select Vehicle" },
//   ]);
//   const [stopParkingPoints, setStopParkingPoints] = useState([]);
//   const [showMessages, setShowMessages] = useState(false);
//   const [showTrackOnMap, setShowTrackOnMap] = useState(true);
//   const [showTrackPlayer, setShowTrackPlayer] = useState(false);
//   const [timeValue, setTimeValue] = useState(1);
//   const [timeUnit, setTimeUnit] = useState("days");
//   // --- NEW: State for API Token ---
//   const [apiToken, setApiToken] = useState("");
//   console.log(apiToken);
//   // Helper functions... (no changes needed)
//   const formatDuration = (milliseconds) => {
//     if (!milliseconds || milliseconds < 0) return "0 sec";
//     const totalSeconds = Math.floor(milliseconds / 1000);
//     const minutes = Math.floor(totalSeconds / 60);
//     const seconds = totalSeconds % 60;
//     return minutes > 0 ? `${minutes} min ${seconds} sec` : `${seconds} sec`;
//   };
//   const formatDate = (date) => {
//     const pad = (num) => num.toString().padStart(2, "0");
//     return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
//       date.getDate()
//     )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
//       date.getSeconds()
//     )}`;
//   };
//   const calculateMileage = (points) => {
//     if (!points || points.length < 2) return 0;
//     let totalDistance = 0;
//     for (let i = 1; i < points.length; i++) {
//       const p1 = points[i - 1];
//       const p2 = points[i];
//       const lat1 = parseFloat(p1.latitude);
//       const lon1 = parseFloat(p1.longitude);
//       const lat2 = parseFloat(p2.latitude);
//       const lon2 = parseFloat(p2.longitude);
//       if ([lat1, lon1, lat2, lon2].some(isNaN)) continue;
//       const R = 6371;
//       const dLat = ((lat2 - lat1) * Math.PI) / 180;
//       const dLon = ((lon2 - lon1) * Math.PI) / 180;
//       const a =
//         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//         Math.cos((lat1 * Math.PI) / 180) *
//           Math.cos((lat2 * Math.PI) / 180) *
//           Math.sin(dLon / 2) *
//           Math.sin(dLon / 2);
//       totalDistance += R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
//     }
//     return totalDistance.toFixed(2);
//   };
//   const processStopParkingPoints = (messages) => {
//     const stopParking = [];
//     let currentGroup = null;
//     messages.forEach((msg, i) => {
//       if (parseInt(msg.speed, 10) === 0) {
//         if (!currentGroup)
//           currentGroup = {
//             startTime: new Date(msg.msg_timestamp).getTime(),
//             coordinates: [msg.latitude, msg.longitude],
//           };
//       } else {
//         if (currentGroup) {
//           const duration =
//             new Date(msg.msg_timestamp).getTime() - currentGroup.startTime;
//           if (duration >= 60000) {
//             stopParking.push({
//               coordinates: currentGroup.coordinates,
//               duration,
//               status: duration > 120000 ? "Parking" : "Stop",
//             });
//           }
//           currentGroup = null;
//         }
//       }
//     });
//     if (currentGroup) {
//       const duration =
//         new Date(messages[messages.length - 1].msg_timestamp).getTime() -
//         currentGroup.startTime;
//       if (duration >= 60000)
//         stopParking.push({
//           coordinates: currentGroup.coordinates,
//           duration,
//           status: duration > 120000 ? "Parking" : "Stop",
//         });
//     }
//     return stopParking;
//   };
//   const computeRange = (type, start, end, value, unit) => {
//     const clampVal = Math.max(1, Number(value) || 1);
//     let from = new Date(start);
//     let to = new Date(end);
//     switch (type) {
//       case "Yesterday":
//       case "Week":
//       case "Month": {
//         to = new Date();
//         to.setHours(23, 59, 59, 999);
//         from = new Date(to);
//         if (unit === "weeks") from.setDate(to.getDate() - clampVal * 7);
//         else if (unit === "months") from.setMonth(to.getMonth() - clampVal);
//         else from.setDate(to.getDate() - clampVal);
//         from.setHours(0, 0, 0, 0);
//         break;
//       }
//       case "Today": {
//         from = new Date();
//         from.setHours(0, 0, 0, 0);
//         to = new Date();
//         break;
//       }
//       case "Period":
//       default: {
//         from = new Date(start);
//         to = new Date(end);
//         break;
//       }
//     }
//     return { from, to };
//   };
//   // --- MODIFIED: useEffect to get API Token and vehicle list on mount ---
//   useEffect(() => {
//     const initialize = async () => {
//       setIsVehicleLoading(true);
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       const token = userData?.api_token;
//       if (token) {
//         setApiToken(token);
//       }
//       // else {
//       // toast.error("API Token not found. Please log in again.");
//       // setError("Authentication token is missing.");
//       // setIsVehicleLoading(false);
//       // return;
//       // }
//       try {
//         const response = await api.get("vehicle/list");
//         if (
//           response.data.status === "success" &&
//           Array.isArray(response.data.data)
//         ) {
//           const options = response.data.data.map((vehicle) => ({
//             value: vehicle.vehicleNo,
//             label: vehicle.vehicleNo,
//           }));
//           setUnitOptions([{ value: "", label: "Select Vehicle" }, ...options]);
//         } else {
//           throw new Error("Invalid data format from vehicle API.");
//         }
//       } catch (err) {
//         console.error("Failed to fetch vehicles:", err);
//         setError(`Failed to load vehicles: ${err.message}`);
//       } finally {
//         setIsVehicleLoading(false);
//       }
//     };
//     initialize();
//   }, []);

//   // Auto-focus on current/latest location when data loads
//   useEffect(() => {
//     if (allMessages.length > 0 && !isPlaying) {
//       setCurrentIndex(allMessages.length - 1);
//     }
//   }, [allMessages.length]);
//   // --- MODIFIED: fetchMessagesData now uses the dynamic token ---
//   const fetchMessagesData = async () => {
//     if (!selectedUnit) {
//       setError("Please select a valid vehicle.");
//       return;
//     }
//     // if (!apiToken) {
//     // toast.error("API Token is missing.");
//     // return;
//     // }
//     if (new Date(startDate) >= new Date(endDate)) {
//       setError("Start date must be before end date.");
//       return;
//     }
//     setLoading(true);
//     setError("");
//     setInvalidCount(0);
//     setAllMessages([]);
//     setRouteCoordinates([]);
//     setStopParkingPoints([]);
//     setShowTrackData(false);
//     try {
//       const headers = {
//         "Content-Type": "application/json",
//         "X-Token-ID": apiToken, // Use the dynamic token
//       };
//       const response = await fetch(MESSAGES_API_BASE, {
//         method: "POST",
//         headers: headers,
//         body: JSON.stringify({
//           vehicle_no: selectedUnit,
//           from_datetime: formatDate(startDate),
//           to_datetime: formatDate(endDate),
//           limit: 0,
//         }),
//       });
//       if (!response.ok)
//         throw new Error(`HTTP error! Status: ${response.status}`);
//       const responseData = await response.json();
//       if (responseData.Response !== "200")
//         throw new Error(responseData.Message || "API returned an error");
//       const validMessages = (responseData.data || []).filter((msg) => {
//         const lat = parseFloat(msg.latitude),
//           lon = parseFloat(msg.longitude);
//         return (
//           !isNaN(lat) &&
//           !isNaN(lon) &&
//           lat >= -90 &&
//           lat <= 90 &&
//           lon >= -180 &&
//           lon <= 180
//         );
//       });
//       setInvalidCount((responseData.data || []).length - validMessages.length);
//       if (validMessages.length === 0) {
//         setError(
//           "No valid location data found for the selected vehicle and date range."
//         );
//         setLoading(false);
//         return;
//       }
//       const processedMessages = validMessages
//         .map((msg, index) => ({
//           ...msg,
//           s_no: index + 1,
//           latitude: parseFloat(msg.latitude),
//           longitude: parseFloat(msg.longitude),
//           time: new Date(msg.msg_timestamp).toLocaleString(),
//           ignition: msg.ignition === 1 ? "On" : "Off",
//           direction: parseFloat(msg.direction) || 0,
//         }))
//         .sort((a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp));
//       setAllMessages(processedMessages);
//       setRouteCoordinates(
//         processedMessages.map((msg) => [msg.latitude, msg.longitude])
//       );
//       setStopParkingPoints(processStopParkingPoints(processedMessages));
//       setExportData(
//         processedMessages.map((m) => ({
//           "S.No": m.s_no,
//           "Vehicle No": m.vehicle_no,
//           Time: m.time,
//           Latitude: m.latitude,
//           Longitude: m.longitude,
//           "Speed (km/h)": m.speed,
//           Ignition: m.ignition,
//         }))
//       );
//       setShowTrackData(true);
//     } catch (error) {
//       setError(`Error fetching messages: ${error.message}`);
//       console.error("Fetch messages error:", error);
//     } finally {
//       setLoading(false);
//     }
//     // try {
//     // const headers = {
//     // "Content-Type": "application/json",
//     // "X-Token-ID": apiToken, // Use the dynamic token
//     // };
//     // // ✅ Log the header value to verify it's correct
//     // console.log("X-Token-ID being sent:", headers["X-Token-ID"]);
//     // // ✅ Optional: log the full header object
//     // console.log("Request headers:", headers);
//     // const body = {
//     // vehicle_no: selectedUnit,
//     // from_datetime: formatDate(startDate),
//     // to_datetime: formatDate(endDate),
//     // limit: 0,
//     // };
//     // // ✅ Log the request payload too (optional)
//     // console.log("Request body:", body);
//     // const response = await fetch(MESSAGES_API_BASE, {
//     // method: "POST",
//     // headers: headers,
//     // body: JSON.stringify(body),
//     // });
//     // if (!response.ok)
//     // throw new Error(`HTTP error! Status: ${response.status}`);
//     // const responseData = await response.json();
//     // if (responseData.Response !== "200")
//     // throw new Error(responseData.Message || "API returned an error");
//     // // ... rest of your success logic (no change)
//     // } catch (error) {
//     // setError(`Error fetching messages: ${error.message}`);
//     // console.error("Fetch messages error:", error);
//     // } finally {
//     // setLoading(false);
//     // }
//   };
//   const handleExecute = () => fetchMessagesData();
//   const handleClear = () => {
//     setShowTrackData(false);
//     setAllMessages([]);
//     setRouteCoordinates([]);
//     setStopParkingPoints([]);
//     setError("");
//     setInvalidCount(0);
//     setCurrentIndex(0);
//     setIsPlaying(false);
//     setShowTrackPlayer(false);
//     setSelectedUnit("");
//     setActiveType("Today");
//     setTimeValue(1);
//     setTimeUnit("days");
//   };
//   const handlePlayPause = () => {
//     if (!allMessages.length) return;

//     if (isPlaying) {
//       setIsPlaying(false); // Pause: keep position
//     } else {
//       setIsPlaying(true);
//       setShowTrackPlayer(true);

//       // Auto-restart only if already at the end
//       if (currentIndex >= allMessages.length - 1) {
//         setCurrentIndex(0);
//       }
//     }
//   };
//   const handleStop = () => {
//     setIsPlaying(false);
//     setCurrentIndex(0);
//   };
//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);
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
//   const handleTypeChange = (type) => {
//     setActiveType(type);
//     if (UNIT_BY_TYPE[type]) {
//       setTimeUnit(UNIT_BY_TYPE[type]);
//       if (!timeValue || timeValue < 1) setTimeValue(1);
//     }
//   };
//   useEffect(() => {
//     const { from, to } = computeRange(
//       activeType,
//       startDate,
//       endDate,
//       timeValue,
//       timeUnit
//     );
//     setStartDate(from);
//     setEndDate(to);
//   }, [timeValue, timeUnit, activeType]);
//   const customStyles = {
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
//     <div className="monitoring-container">
//       <ToastContainer position="top-right" autoClose={3000} />
//       {/*
//       {error && (
//         <div
//           className="alert alert-danger alert-dismissible fade show m-3"
//           role="alert"
//         >
//           {error}
//           <button
//             type="button"
//             className="btn-close"
//             onClick={() => setError("")}
//           ></button>
//         </div>
//       )} */}
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {isSidebarVisible && (
//           <div
//             className="sidebar-container p-3"
//             style={{
//               width: `${leftWidth}%`,
//               transition: isResizing ? "none" : "width 0.2s ease-out",
//               overflowY: "auto",
//               backgroundColor: "#f8f9fa",
//               borderRight: "1px solid #dee2e6",
//             }}
//           >
//             <div className="mb-3 row align-items-center">
//               <label className="col-sm-3 col-form-label fw-bold">
//                 Vehicle:
//               </label>
//               <div className="col-sm-9">
//                 <Select
//                   options={unitOptions}
//                   value={unitOptions.find(
//                     (option) => option.value === selectedUnit
//                   )}
//                   onChange={(selected) =>
//                     setSelectedUnit(selected?.value || "")
//                   }
//                   styles={customStyles}
//                   isSearchable
//                   placeholder={
//                     isVehicleLoading ? "Loading vehicles..." : "Select Vehicle"
//                   }
//                   isLoading={isVehicleLoading}
//                 />
//               </div>
//             </div>
//             <div className="mb-3 row align-items-center">
//               <label className="col-sm-3 col-form-label fw-bold">
//                 Track Color:
//               </label>
//               <div className="col-sm-9">
//                 <select
//                   className="form-select form-select-sm"
//                   value={lineColor}
//                   onChange={(e) => setLineColor(e.target.value)}
//                 >
//                   <option value="blue">Blue</option>
//                   <option value="red">Red</option>
//                   <option value="green">Green</option>
//                   <option value="purple">Purple</option>
//                 </select>
//               </div>
//             </div>
//             <div className="mb-3 row align-items-center">
//               <label className="col-sm-3 col-form-label fw-bold">
//                 Line Thickness:
//               </label>
//               <div className="col-sm-9">
//                 <select
//                   className="form-select form-select-sm"
//                   value={lineThickness}
//                   onChange={(e) =>
//                     setLineThickness(parseInt(e.target.value, 10))
//                   }
//                 >
//                   {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
//                     <option key={n} value={n}>
//                       {n}px
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//             <div className="mb-3 row align-items-center">
//               <label className="col-sm-3 col-form-label fw-bold">
//                 Show Msgs:
//               </label>
//               <div className="col-sm-9">
//                 <input
//                   type="checkbox"
//                   checked={showMessages}
//                   onChange={(e) => setShowMessages(e.target.checked)}
//                 />
//               </div>
//             </div>
//             <div className="mb-3">
//               <div className="btn-group w-100">
//                 {["Today", "Yesterday", "Week", "Month", "Period"].map(
//                   (label) => (
//                     <button
//                       key={label}
//                       type="button"
//                       className={`btn btn-sm w-100 ${
//                         activeType === label
//                           ? "btn-primary"
//                           : "btn-outline-secondary"
//                       }`}
//                       onClick={() => handleTypeChange(label)}
//                     >
//                       {label}
//                     </button>
//                   )
//                 )}
//               </div>
//             </div>
//             {(activeType === "Yesterday" ||
//               activeType === "Week" ||
//               activeType === "Month") && (
//               <div className="mb-3">
//                 <div className="row">
//                   <label className="col-sm-3 col-form-label fw-bold">
//                     For previous:
//                   </label>
//                   <div className="col-sm-9 d-flex align-items-center">
//                     <input
//                       type="number"
//                       className="form-control form-control-sm"
//                       value={timeValue}
//                       onChange={(e) =>
//                         setTimeValue(Math.max(1, parseInt(e.target.value) || 1))
//                       }
//                       min="1"
//                       style={{ width: "30%" }}
//                     />
//                     <select
//                       className="form-select form-select-sm ms-2"
//                       style={{ width: "70%" }}
//                       value={timeUnit}
//                       onChange={(e) => setTimeUnit(e.target.value)}
//                     >
//                       <option
//                         value="days"
//                         disabled={activeType !== "Yesterday"}
//                       >
//                         days
//                       </option>
//                       <option value="weeks" disabled={activeType !== "Week"}>
//                         weeks
//                       </option>
//                       <option value="months" disabled={activeType !== "Month"}>
//                         months
//                       </option>
//                     </select>
//                   </div>
//                 </div>
//               </div>
//             )}
//             {/* *** MODIFIED HERE: Show date pickers for Today and Period *** */}
//             {(activeType === "Today" || activeType === "Period") && (
//               <div className="mb-3">
//                 <div className="row">
//                   <label className="col-sm-3 col-form-label fw-bold">
//                     From:
//                   </label>
//                   <div className="col-sm-9">
//                     <DatePicker
//                       selected={startDate}
//                       onChange={(date) => setStartDate(date)}
//                       showTimeSelect
//                       dateFormat="yyyy-MM-dd HH:mm"
//                       className="form-control form-control-sm"
//                     />
//                   </div>
//                 </div>
//                 <div className="row mt-2">
//                   <label className="col-sm-3 col-form-label fw-bold">To:</label>
//                   <div className="col-sm-9">
//                     <DatePicker
//                       selected={endDate}
//                       onChange={(date) => setEndDate(date)}
//                       showTimeSelect
//                       dateFormat="yyyy-MM-dd HH:mm"
//                       className="form-control form-control-sm"
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}
//             <div className="d-flex justify-content-end gap-2 mt-3">
//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 onClick={handleClear}
//               >
//                 Clear
//               </button>
//               <button
//                 className="btn btn-primary btn-sm"
//                 onClick={handleExecute}
//                 disabled={loading || !selectedUnit}
//               >
//                 {loading ? "Loading..." : "Show Track"}
//               </button>
//             </div>
//             {loading && (
//               <div className="d-flex justify-content-center mt-3">
//                 <div className="spinner-border text-primary" role="status">
//                   <span className="visually-hidden">Loading...</span>
//                 </div>
//               </div>
//             )}
//             {showTrackData && (
//               <div className="mt-4">
//                 <table className="table table-bordered align-middle small mb-0">
//                   <thead className="table-light">
//                     <tr>
//                       <th>Vehicle</th>
//                       <th>Distance</th>
//                       <th>Export</th>
//                       <th>Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <tr>
//                       <td>
//                         <input
//                           type="checkbox"
//                           checked={showTrackOnMap}
//                           onChange={(e) => setShowTrackOnMap(e.target.checked)}
//                           id="showTrackCheckbox"
//                           className="form-check-input me-2"
//                         />
//                         <label
//                           htmlFor="showTrackCheckbox"
//                           className="fw-semibold text-primary"
//                         >
//                           {selectedUnit}
//                         </label>
//                       </td>
//                       <td>
//                         <span className="fw-semibold text-muted">
//                           {calculateMileage(allMessages)} km
//                         </span>
//                       </td>
//                       <td>
//                         <CSVLink
//                           data={exportData}
//                           filename={`track_${selectedUnit}.csv`}
//                           className="btn btn-sm btn-outline-secondary"
//                         >
//                           <i className="bx bx-download"></i> CSV
//                         </CSVLink>
//                       </td>
//                       <td>
//                         <div className="d-flex justify-content-center gap-1">
//                           <button
//                             className="btn btn-sm btn-secondary"
//                             onClick={() =>
//                               setCurrentIndex((p) => Math.max(0, p - 1))
//                             }
//                             disabled={!allMessages.length}
//                           >
//                             <i className="bx bx-rewind"></i>
//                           </button>
//                           <button
//                             className={`btn btn-sm ${
//                               isPlaying ? "btn-warning" : "btn-success"
//                             }`}
//                             onClick={handlePlayPause}
//                             disabled={!allMessages.length}
//                           >
//                             <i
//                               className={`bx ${
//                                 isPlaying ? "bx-pause" : "bx-play"
//                               }`}
//                             ></i>
//                           </button>
//                           <button
//                             className="btn btn-sm btn-danger"
//                             onClick={handleStop}
//                             disabled={!allMessages.length}
//                           >
//                             <i className="bx bx-stop"></i>
//                           </button>
//                           <button
//                             className="btn btn-sm btn-secondary"
//                             onClick={() =>
//                               setCurrentIndex((p) =>
//                                 Math.min(allMessages.length - 1, p + 1)
//                               )
//                             }
//                             disabled={!allMessages.length}
//                           >
//                             <i className="bx bx-fast-forward"></i>
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>
//             )}
//             {invalidCount > 0 && (
//               <div className="text-warning small mt-2">
//                 {invalidCount} messages with invalid location data were ignored.
//               </div>
//             )}
//           </div>
//         )}
//         {isSidebarVisible && (
//           <div className="resizer-line" onMouseDown={handleMouseDown} />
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
//           {showTrackPlayer && (
//             <DraggableTrackPlayer
//               isPlaying={isPlaying}
//               onPlayPause={handlePlayPause}
//               onStop={handleStop}
//               playbackSpeed={playbackSpeed}
//               setPlaybackSpeed={setPlaybackSpeed}
//               trackData={allMessages}
//               currentIndex={currentIndex}
//               setCurrentIndex={setCurrentIndex}
//               vehicleName={selectedUnit}
//               onClose={() => {
//                 setShowTrackPlayer(false);
//                 handleStop();
//               }}
//             />
//           )}
//           <MapContainer
//             key={`map-${mapKey}`}
//             center={[21.1458, 79.0882]}
//             zoom={6}
//             scrollWheelZoom
//             style={{ height: "100%", width: "100%" }}
//           >
//             <MapController
//               isSidebarVisible={isSidebarVisible}
//               mapType={mapType}
//               routeCoordinates={showTrackOnMap ? routeCoordinates : []}
//             />
//             <MapTypeControl onMapTypeChange={setMapType} />
//             {showTrackOnMap && routeCoordinates.length > 1 && (
//               <Polyline
//                 positions={routeCoordinates}
//                 color={lineColor}
//                 weight={lineThickness}
//                 opacity={0.7}
//               />
//             )}
//             {showTrackData && allMessages.length > 0 && (
//               <TrackPlayback
//                 trackData={allMessages}
//                 currentIndex={currentIndex}
//                 isPlaying={isPlaying}
//                 playbackSpeed={playbackSpeed}
//                 setCurrentIndex={setCurrentIndex}
//                 setIsPlaying={setIsPlaying}
//               />
//             )}
//             {stopParkingPoints.map((sp, i) => (
//               <Marker
//                 key={`sp-${i}`}
//                 position={sp.coordinates}
//                 icon={sp.status === "Parking" ? parkingIcon : stopIcon}
//               >
//                 <LocationTooltip
//                   lat={sp.coordinates[0]}
//                   lng={sp.coordinates[1]}
//                   status={sp.status}
//                   duration={formatDuration(sp.duration)}
//                 />
//               </Marker>
//             ))}
//             {showMessages &&
//               allMessages.map((msg, i) => (
//                 <CircleMarker
//                   key={`msg-${i}`}
//                   center={[msg.latitude, msg.longitude]}
//                   radius={4}
//                   color="black"
//                   weight={1}
//                   fillColor="red"
//                   fillOpacity={0.8}
//                 >
//                   <Tooltip>{msg.time}</Tooltip>
//                 </CircleMarker>
//               ))}

//             {showTrackOnMap && routeCoordinates.length > 0 && (
//               <>
//                 {/* Start Marker (Green) */}
//                 <CircleMarker
//                   center={routeCoordinates[0]}
//                   radius={8}
//                   fillColor="green"
//                   color="white"
//                   weight={2}
//                   opacity={1}
//                   fillOpacity={0.8}
//                 >
//                   <Tooltip permanent direction="top">
//                     Start Location
//                   </Tooltip>
//                 </CircleMarker>

//                 {/* End Marker (Red) - Current Location */}
//                 <CircleMarker
//                   center={routeCoordinates[routeCoordinates.length - 1]}
//                   radius={8}
//                   fillColor="red"
//                   color="white"
//                   weight={2}
//                   opacity={1}
//                   fillOpacity={0.8}
//                 >
//                   <Tooltip permanent direction="top">
//                     Current Location
//                   </Tooltip>
//                 </CircleMarker>
//               </>
//             )}
//           </MapContainer>
//         </div>
//       </div>
//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };
// export default Track;

import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import { CSVLink } from "react-csv";
import Footer from "../Components/Footer";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../Apicalling/api";
import "../styles/Track.css";
import { useLocation, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MESSAGES_API_BASE =
  "https://vltsfs.wb.gov.in/vflsservice/api/get-client-messages";

import markerIcon2x from "../assets/images/marker-icon-2x.png";
import markerIcon from "../assets/images/marker-icon.png";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
});

import online from "../assets/images/icon-library/icon.png";
import parking from "../assets/images/icon-library/Parking.jpeg";
import stop from "../assets/images/icon-library/stop_icon.png";

const parkingIcon = L.icon({
  iconUrl: parking,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});
const stopIcon = L.icon({
  iconUrl: stop,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});
const createRotatableIcon = (direction) =>
  L.divIcon({
    html: `<div style="transform: rotate(${direction}deg); transform-origin: center center;"><img src="${online}" alt="Truck" style="width: 32px; height: 32px; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));" /></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
    className: "custom-div-icon",
  });

// ─── Geocoding ────────────────────────────────────────────────────────────────
const geocodingCache = new Map();
const getLocationName = async (lat, lng) => {
  const cacheKey = `${lat},${lng}`;
  if (geocodingCache.has(cacheKey)) return geocodingCache.get(cacheKey);
  try {
    await new Promise((r) => setTimeout(r, 1000));
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    );
    if (!res.ok) return "Unknown Location";
    const data = await res.json();
    const result = data.display_name || "Unknown Location";
    geocodingCache.set(cacheKey, result);
    return result;
  } catch {
    return "Location lookup failed";
  }
};

const LocationTooltip = ({ lat, lng, status, duration }) => {
  const [location, setLocation] = useState("Loading location...");
  const hasFetched = useRef(false);
  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      getLocationName(lat, lng).then(setLocation);
    }
  }, [lat, lng]);
  return (
    <Tooltip className="custom-popup">
      <div className="popup-box">
        <div className="custom-popup-title">
          {status === "Parking" ? "🅿️ " : "🛑 "}
          {status}
        </div>
        <div>
          <span className="custom-popup-label">📍 Location:</span>
          <span className="custom-popup-value">{location}</span>
        </div>
        <div className="mt-1">
          <span className="custom-popup-label">⏱️ Duration:</span>
          <span className="custom-popup-value">{duration}</span>
        </div>
      </div>
    </Tooltip>
  );
};

function convertDateFormat(dateString) {
  const date = new Date(dateString);
  if (isNaN(date)) return "Invalid Date";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day}-${month}-${year}, ${String(hours).padStart(2, "0")}:${minutes}:${seconds} ${ampm}`;
}

// ─── useAsyncSearch hook ──────────────────────────────────────────────────────
// Debounces user input by `delay` ms, fires fetchFn, cancels stale requests,
// and resets inputValue on selection so the chosen label always renders.
const useAsyncSearch = (fetchFn, delay = 1000) => {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  const onInputChange = useCallback(
    (value, { action }) => {
      // On selection / menu close, reset input so selected label renders correctly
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

      // Empty → clear options, no fetch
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

// ─── Vehicle fetch helper ─────────────────────────────────────────────────────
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

// ─── react-select styles ──────────────────────────────────────────────────────
const customStyles = {
  control: (p) => ({ ...p, minHeight: 28, height: 28, fontSize: 12 }),
  valueContainer: (p) => ({ ...p, height: 28, padding: "0 6px" }),
  input: (p) => ({ ...p, margin: 0, fontSize: 12, color: "#212529" }),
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
  // ↓ Ensures selected value and placeholder are always visible
  singleValue: (p) => ({ ...p, fontSize: 12, color: "#212529" }),
  placeholder: (p) => ({ ...p, fontSize: 12, color: "#6c757d" }),
  noOptionsMessage: (p) => ({ ...p, fontSize: 12 }),
  loadingMessage: (p) => ({ ...p, fontSize: 12 }),
};

// ─── Map sub-components (unchanged) ──────────────────────────────────────────
const MapTypeControl = ({ onMapTypeChange }) => {
  const map = useMap();
  const [showDropdown, setShowDropdown] = useState(false);
  const mapTypes = [
    { value: "openstreetmap", label: "Street Map" },
    { value: "esri", label: "Satellite" },
    { value: "opentopomap", label: "OpenTopoMap" },
    { value: "carto_voyager", label: "CartoDB Voyager" },
  ];
  const mtStyles = {
    control: (p) => ({
      ...p,
      minHeight: "30px",
      height: "30px",
      width: "150px",
      fontSize: "12px",
    }),
    valueContainer: (p) => ({ ...p, height: "30px", padding: "0 6px" }),
    input: (p) => ({ ...p, margin: "0px", fontSize: "12px" }),
    indicatorsContainer: (p) => ({ ...p, height: "30px" }),
    option: (p, { isSelected }) => ({
      ...p,
      fontSize: "12px",
      padding: "6px 10px",
      backgroundColor: isSelected ? "#0d6efd" : "white",
      color: isSelected ? "white" : "black",
    }),
    menu: (p) => ({ ...p, zIndex: 9999 }),
  };
  useEffect(() => {
    const div = L.DomUtil.create(
      "div",
      "leaflet-control leaflet-control-custom",
    );
    div.innerHTML =
      '<span style="cursor:pointer; font-size:1rem; background-color:#ffffff; border:2px solid rgba(0,0,0,0.2); border-radius:5px; padding:4px;">🗺️</span>';
    const ctrl = L.Control.extend({
      options: { position: "topleft" },
      onAdd: () => {
        L.DomEvent.on(div, "click", (e) => {
          e.stopPropagation();
          setShowDropdown((v) => !v);
        });
        return div;
      },
    });
    const instance = new ctrl().addTo(map);
    return () => instance.remove();
  }, [map]);
  return (
    <div
      style={{
        position: "absolute",
        top: "50px",
        left: "10px",
        zIndex: 1000,
        display: showDropdown ? "block" : "none",
      }}
    >
      <Select
        options={mapTypes}
        onChange={(s) => {
          onMapTypeChange(s.value);
          setShowDropdown(false);
        }}
        styles={mtStyles}
        placeholder="Select Map Type"
        menuIsOpen={showDropdown}
        onMenuClose={() => setShowDropdown(false)}
      />
    </div>
  );
};

const MapController = ({
  isSidebarVisible,
  mapType,
  routeCoordinates = [],
}) => {
  const map = useMap();
  useEffect(() => {
    const resizeMap = () => setTimeout(() => map.invalidateSize(), 150);
    resizeMap();
    const debounce = (fn, delay) => {
      let t;
      return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
      };
    };
    const debouncedResize = debounce(resizeMap, 200);
    window.addEventListener("resize", debouncedResize);
    return () => window.removeEventListener("resize", debouncedResize);
  }, [isSidebarVisible, map]);
  useEffect(() => {
    if (routeCoordinates.length > 0) {
      const validCoords = routeCoordinates.filter(
        (c) => Array.isArray(c) && c.length === 2 && !isNaN(c[0]),
      );
      if (validCoords.length > 0)
        map.fitBounds(validCoords, { padding: [50, 50] });
    }
  }, [routeCoordinates, map]);
  useEffect(() => {
    const layers = {
      openstreetmap: L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        { attribution: "© OpenStreetMap" },
      ),
      esri: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "© Esri" },
      ),
      opentopomap: L.tileLayer(
        "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        { attribution: "© OpenTopoMap" },
      ),
      carto_voyager: L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        { attribution: "© CARTO" },
      ),
    };
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) map.removeLayer(layer);
    });
    (layers[mapType] || layers.openstreetmap).addTo(map);
  }, [mapType, map]);
  return null;
};

const TrackPlayback = ({
  trackData,
  currentIndex,
  isPlaying,
  playbackSpeed,
  setCurrentIndex,
  setIsPlaying,
}) => {
  const map = useMap();
  const markerRef = useRef(null);
  const frameRef = useRef(null);
  const updateMarker = (lat, lng, dir) => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.setIcon(createRotatableIcon(dir));
    }
    map.panTo([lat, lng], { animate: true, duration: 0.2 });
  };
  useEffect(() => {
    if (
      !isPlaying ||
      !trackData.length ||
      currentIndex >= trackData.length - 1
    ) {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      return;
    }
    let animationStartTime = performance.now();
    const animate = (now) => {
      const elapsed = now - animationStartTime;
      const speedPixelsPerSecond = 800 * playbackSpeed;
      const p1 = trackData[currentIndex];
      const p2 = trackData[currentIndex + 1];
      if (!p1 || !p2) {
        setCurrentIndex((i) => i + 1);
        return;
      }
      const latDiff = p2.latitude - p1.latitude;
      const lngDiff = p2.longitude - p1.longitude;
      const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
      if (distance < 0.0001) {
        updateMarker(p2.latitude, p2.longitude, p2.direction);
        setCurrentIndex((i) => i + 1);
        return;
      }
      const approxPixels = distance * 8000000;
      const segmentDurationMs = (approxPixels / speedPixelsPerSecond) * 1000;
      const progress = Math.min(1, elapsed / segmentDurationMs);
      const dirDiff = p2.direction - p1.direction;
      const dir = (p1.direction + dirDiff * progress + 360) % 360;
      const lat = p1.latitude + latDiff * progress;
      const lng = p1.longitude + lngDiff * progress;
      updateMarker(lat, lng, dir);
      if (progress >= 1) {
        updateMarker(p2.latitude, p2.longitude, p2.direction);
        if (currentIndex < trackData.length - 2) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setCurrentIndex(trackData.length - 1);
          setIsPlaying(false);
          map.panTo([p2.latitude, p2.longitude], {
            animate: true,
            duration: 0.8,
          });
        }
        return;
      }
      frameRef.current = requestAnimationFrame(animate);
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [
    isPlaying,
    currentIndex,
    trackData,
    playbackSpeed,
    map,
    setCurrentIndex,
    setIsPlaying,
  ]);
  useEffect(() => {
    if (!trackData.length || !markerRef.current) return;
    const point = trackData[currentIndex];
    if (point && (!isPlaying || currentIndex === trackData.length - 1)) {
      updateMarker(point.latitude, point.longitude, point.direction || 0);
    }
  }, [currentIndex, trackData, map, isPlaying]);
  if (!trackData[currentIndex]) return null;
  const initialPoint = trackData[currentIndex];
  const initialDir = initialPoint.direction || 0;
  return (
    <Marker
      ref={markerRef}
      position={[initialPoint.latitude, initialPoint.longitude]}
      icon={createRotatableIcon(initialDir)}
    >
      <Popup>
        <div>
          <strong>Vehicle: {initialPoint.vehicle_no}</strong>
          <br />
          Time: {initialPoint.time}
          <br />
          Speed: {initialPoint.speed} km/h
          <br />
          Ignition: {initialPoint.ignition}
          <br />
          <strong>Direction: {initialDir}°</strong>
        </div>
      </Popup>
    </Marker>
  );
};

const DraggableTrackPlayer = ({
  isPlaying,
  onPlayPause,
  onStop,
  playbackSpeed,
  setPlaybackSpeed,
  trackData,
  currentIndex,
  setCurrentIndex,
  vehicleName,
  onClose,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 15, y: 15 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const speedOptions = [
    { value: 0.5, label: "0.5x" },
    { value: 1, label: "1x" },
    { value: 2, label: "2x" },
    { value: 3, label: "3x" },
    { value: 4, label: "4x" },
    { value: 5, label: "5x" },
    { value: 10, label: "10x" },
    { value: 25, label: "25x" },
    { value: 50, label: "50x" },
    { value: 100, label: "100x" },
  ];
  const startDrag = (e) => {
    if (e.target.closest("button, select, input")) return;
    e.preventDefault();
    setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
    setIsDragging(true);
  };
  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e) =>
      setPosition({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
    const handleMouseUp = () => setIsDragging(false);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);
  return (
    <div
      className="track-player-overlay"
      style={{ top: `${position.y}px`, left: `${position.x}px` }}
    >
      <div
        className="track-player-header"
        onMouseDown={startDrag}
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        <h5>Track Player</h5>
        <button onClick={onClose} className="btn-close" aria-label="Close" />
      </div>
      <div className="track-player-body">
        <p className="mb-1">
          <strong>{vehicleName || "Unknown"}</strong>
        </p>
        {trackData.length > 0 && trackData[currentIndex] && (
          <p className="text-muted small mb-2">
            {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
          </p>
        )}
        <input
          type="range"
          className="form-range"
          min="0"
          max={trackData.length > 0 ? trackData.length - 1 : 0}
          value={currentIndex}
          onChange={(e) => setCurrentIndex(parseInt(e.target.value, 10))}
          disabled={!trackData.length}
        />
        <div className="d-flex justify-content-between align-items-center mt-2">
          <div className="d-flex gap-1">
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={!trackData.length}
            >
              <i className="bx bx-rewind" />
            </button>
            <button
              className={`btn btn-sm ${isPlaying ? "btn-warning" : "btn-success"}`}
              onClick={onPlayPause}
              disabled={!trackData.length}
            >
              <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`} />
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={onStop}
              disabled={!trackData.length}
            >
              <i className="bx bx-stop" />
            </button>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() =>
                setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
              }
              disabled={!trackData.length}
            >
              <i className="bx bx-fast-forward" />
            </button>
          </div>
          <select
            className="form-select form-select-sm"
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            style={{ width: "90px" }}
          >
            {speedOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const UNIT_BY_TYPE = { Yesterday: "days", Week: "weeks", Month: "months" };

const Track = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [mapType, setMapType] = useState("openstreetmap");
  const containerRef = useRef(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isResizing, setIsResizing] = useState(false);
  const [activeType, setActiveType] = useState("Today");
  const [mapKey, setMapKey] = useState(0);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // ── selectedUnit is now {value, label} | null ──
  const [selectedUnit, setSelectedUnit] = useState(null);

  const [showTrackData, setShowTrackData] = useState(false);
  const [allMessages, setAllMessages] = useState([]);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [lineColor, setLineColor] = useState("blue");
  const [lineThickness, setLineThickness] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invalidCount, setInvalidCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [exportData, setExportData] = useState([]);
  const [stopParkingPoints, setStopParkingPoints] = useState([]);
  const [showMessages, setShowMessages] = useState(false);
  const [showTrackOnMap, setShowTrackOnMap] = useState(true);
  const [showTrackPlayer, setShowTrackPlayer] = useState(false);
  const [timeValue, setTimeValue] = useState(1);
  const [timeUnit, setTimeUnit] = useState("days");
  const [apiToken, setApiToken] = useState("");
  const [activeTripIndex, setActiveTripIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ── Debounced vehicle search ──
  const vehicleSearch = useAsyncSearch(fetchVehicleOptions, 1000);

  // ── Read API token from localStorage ──
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = userData?.api_token;
    if (token) setApiToken(token);
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const formatDuration = (milliseconds) => {
    if (!milliseconds || milliseconds < 0) return "0 sec";
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes > 0 ? `${minutes} min ${seconds} sec` : `${seconds} sec`;
  };

  const formatDate = (date) => {
    const pad = (n) => n.toString().padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const calculateMileage = (points) => {
    if (!points || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const [lat1, lon1, lat2, lon2] = [
        parseFloat(points[i - 1].latitude),
        parseFloat(points[i - 1].longitude),
        parseFloat(points[i].latitude),
        parseFloat(points[i].longitude),
      ];
      if ([lat1, lon1, lat2, lon2].some(isNaN)) continue;
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      total += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
    return total.toFixed(2);
  };

  const processStopParkingPoints = (messages) => {
    const stopParking = [];
    let currentGroup = null;
    messages.forEach((msg, i) => {
      if (parseInt(msg.speed, 10) === 0) {
        if (!currentGroup)
          currentGroup = {
            startTime: new Date(msg.msg_timestamp).getTime(),
            coordinates: [msg.latitude, msg.longitude],
          };
      } else {
        if (currentGroup) {
          const duration =
            new Date(msg.msg_timestamp).getTime() - currentGroup.startTime;
          if (duration >= 60000)
            stopParking.push({
              coordinates: currentGroup.coordinates,
              duration,
              status: duration > 120000 ? "Parking" : "Stop",
            });
          currentGroup = null;
        }
      }
    });
    if (currentGroup) {
      const duration =
        new Date(messages[messages.length - 1].msg_timestamp).getTime() -
        currentGroup.startTime;
      if (duration >= 60000)
        stopParking.push({
          coordinates: currentGroup.coordinates,
          duration,
          status: duration > 120000 ? "Parking" : "Stop",
        });
    }
    return stopParking;
  };

  const computeRange = (type, start, end, value, unit) => {
    const clampVal = Math.max(1, Number(value) || 1);
    let from = new Date(start),
      to = new Date(end);
    switch (type) {
      case "Yesterday":
      case "Week":
      case "Month": {
        to = new Date();
        to.setHours(23, 59, 59, 999);
        from = new Date(to);
        if (unit === "weeks") from.setDate(to.getDate() - clampVal * 7);
        else if (unit === "months") from.setMonth(to.getMonth() - clampVal);
        else from.setDate(to.getDate() - clampVal);
        from.setHours(0, 0, 0, 0);
        break;
      }
      case "Today": {
        from = new Date();
        from.setHours(0, 0, 0, 0);
        to = new Date();
        to.setHours(23, 59, 59, 999);
        break;
      }
      default: {
        from = new Date(start);
        to = new Date(end);
        break;
      }
    }
    return { from, to };
  };

  const useGrouping = useMemo(
    () => ["Yesterday", "Week", "Month"].includes(activeType),
    [activeType],
  );

  const groupedData = useMemo(() => {
    if (!useGrouping || !allMessages.length) {
      return [
        {
          dateKey: null,
          displayDate: null,
          messages: allMessages,
          distance: calculateMileage(allMessages),
          exportData,
        },
      ];
    }
    const groups = {};
    allMessages.forEach((msg) => {
      const dateKey = new Date(msg.msg_timestamp).toISOString().split("T")[0];
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(msg);
    });
    return Object.entries(groups)
      .map(([dateKey, msgs]) => {
        const sortedMsgs = msgs.sort(
          (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp),
        );
        return {
          dateKey,
          displayDate: new Date(dateKey).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }),
          messages: sortedMsgs,
          distance: calculateMileage(sortedMsgs),
          exportData: sortedMsgs.map((m, idx) => ({
            "S.No": idx + 1,
            "Vehicle No": m.vehicle_no,
            Time: m.time,
            Latitude: m.latitude,
            Longitude: m.longitude,
            "Speed (km/h)": m.speed,
            Ignition: m.ignition,
          })),
        };
      })
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }, [allMessages, useGrouping, exportData]);

  const trackDataForPlayback = useMemo(() => {
    if (activeTripIndex !== null && groupedData[activeTripIndex])
      return groupedData[activeTripIndex].messages;
    return allMessages;
  }, [activeTripIndex, groupedData, allMessages]);

  const totalItems = groupedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentGroups = groupedData.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [groupedData.length]);

  useEffect(() => {
    if (trackDataForPlayback.length > 0 && !isPlaying)
      setCurrentIndex(trackDataForPlayback.length - 1);
  }, [trackDataForPlayback.length, isPlaying]);

  // Handle navigation from Monitoring page
  useEffect(() => {
    if (location.state?.fromMonitoring && location.state?.vehicleNo) {
      const { vehicleNo, autoExecute } = location.state;
      // Set selectedUnit as an object since we now use object format
      setSelectedUnit({ value: vehicleNo, label: vehicleNo });
      if (autoExecute) {
        const from = new Date();
        from.setHours(0, 0, 0, 0);
        setStartDate(from);
        setEndDate(new Date());
        setActiveType("Today");
        setTimeout(() => {
          if (vehicleNo && apiToken) fetchMessagesData();
        }, 500);
      }
      navigate("/track", { replace: true, state: {} });
    }
  }, [location.state, apiToken]);

  useEffect(() => {
    const { from, to } = computeRange(
      activeType,
      startDate,
      endDate,
      timeValue,
      timeUnit,
    );
    setStartDate(from);
    setEndDate(to);
  }, [timeValue, timeUnit, activeType]);

  // ── Fetch track data ──────────────────────────────────────────────────────
  const fetchMessagesData = async () => {
    const vehicleNo = selectedUnit?.value || "";
    if (!vehicleNo) {
      setError("Please select a valid vehicle.");
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      setError("Start date must be before end date.");
      return;
    }

    setLoading(true);
    setError("");
    setInvalidCount(0);
    setAllMessages([]);
    setStopParkingPoints([]);
    setShowTrackData(false);
    setActiveTripIndex(null);
    setCurrentPage(1);

    try {
      const response = await fetch(MESSAGES_API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Token-ID": apiToken },
        body: JSON.stringify({
          vehicle_no: vehicleNo,
          from_datetime: formatDate(startDate),
          to_datetime: formatDate(endDate),
          limit: 0,
        }),
      });
      if (!response.ok)
        throw new Error(`HTTP error! Status: ${response.status}`);
      const responseData = await response.json();
      if (responseData.Response !== "200")
        throw new Error(responseData.Message || "API returned an error");

      const rawData = responseData.data || [];
      if (rawData.length === 0) {
        setError("No data available for the selected vehicle and date range.");
        return;
      }

      const validMessages = rawData.filter((msg) => {
        const lat = parseFloat(msg.latitude),
          lon = parseFloat(msg.longitude);
        return (
          !isNaN(lat) &&
          !isNaN(lon) &&
          lat >= -90 &&
          lat <= 90 &&
          lon >= -180 &&
          lon <= 180
        );
      });
      setInvalidCount(rawData.length - validMessages.length);

      if (validMessages.length === 0) {
        setError(
          `No valid location data found. ${rawData.length - validMessages.length} messages with invalid location data were ignored.`,
        );
        toast.warning("No valid location data found.");
        return;
      }

      const processedMessages = validMessages
        .map((msg, index) => ({
          ...msg,
          s_no: index + 1,
          latitude: parseFloat(msg.latitude),
          longitude: parseFloat(msg.longitude),
          time: new Date(msg.msg_timestamp).toLocaleString(),
          ignition: msg.ignition === 1 ? "On" : "Off",
          direction: parseFloat(msg.direction) || 0,
        }))
        .sort((a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp));

      setAllMessages(processedMessages);
      setRouteCoordinates(
        processedMessages.map((msg) => [msg.latitude, msg.longitude]),
      );
      setStopParkingPoints(processStopParkingPoints(processedMessages));
      setExportData(
        processedMessages.map((m) => ({
          "S.No": m.s_no,
          "Vehicle No": m.vehicle_no,
          Time: m.time,
          Latitude: m.latitude,
          Longitude: m.longitude,
          "Speed (km/h)": m.speed,
          Ignition: m.ignition,
        })),
      );
      setShowTrackData(true);
      setActiveTripIndex(useGrouping ? null : 0);
      setCurrentIndex(processedMessages.length - 1);
    } catch (error) {
      setError(`Error fetching messages: ${error.message}`);
      toast.error(`Error fetching messages: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = () => fetchMessagesData();

  const handleClear = () => {
    setShowTrackData(false);
    setAllMessages([]);
    setStopParkingPoints([]);
    setError("");
    setInvalidCount(0);
    setCurrentIndex(0);
    setIsPlaying(false);
    setShowTrackPlayer(false);
    setActiveTripIndex(null);
    setSelectedUnit(null); // ← null instead of ""
    setActiveType("Today");
    setTimeValue(1);
    setTimeUnit("days");
    setCurrentPage(1);
  };

  const handlePlayPause = () => {
    if (!trackDataForPlayback.length) return;
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      setShowTrackPlayer(true);
      if (currentIndex >= trackDataForPlayback.length - 1) setCurrentIndex(0);
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX;
    const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
    const handleMouseMove = (e) => {
      const dx = e.clientX - startX;
      setLeftWidth(
        Math.max(
          35,
          Math.min(
            42,
            ((startWidth + dx) / containerRef.current.offsetWidth) * 100,
          ),
        ),
      );
    };
    const handleMouseUp = () => {
      setIsResizing(false);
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

  const handleTypeChange = (type) => {
    setActiveType(type);
    if (UNIT_BY_TYPE[type]) {
      setTimeUnit(UNIT_BY_TYPE[type]);
      if (!timeValue || timeValue < 1) setTimeValue(1);
    }
  };

  const totalDistance = calculateMileage(allMessages);
  const headerText = groupedData[0]?.displayDate ? "Date" : "Vehicle";

  return (
    <div className="monitoring-container">
      <ToastContainer position="top-right" autoClose={3000} />
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{ height: "calc(100vh - 60px)" }}
      >
        {isSidebarVisible && (
          <div
            className="sidebar-container p-3"
            style={{
              width: `${leftWidth}%`,
              transition: isResizing ? "none" : "width 0.2s ease-out",
              overflowY: "auto",
              backgroundColor: "#f8f9fa",
              borderRight: "1px solid #dee2e6",
            }}
          >
            {/* ── Vehicle dropdown — debounced async search ── */}
            <div className="mb-3 row align-items-center">
              <label className="col-sm-3 col-form-label fw-bold">
                Vehicle:
              </label>
              <div className="col-sm-9">
                <Select
                  // Async search props
                  options={vehicleSearch.options}
                  isLoading={vehicleSearch.isLoading}
                  onInputChange={vehicleSearch.onInputChange}
                  inputValue={vehicleSearch.inputValue}
                  noOptionsMessage={vehicleSearch.noOptionsMessage}
                  loadingMessage={() => "Searching…"}
                  filterOption={null} // server handles filtering
                  // Value / onChange
                  value={selectedUnit}
                  onChange={(opt) => setSelectedUnit(opt || null)}
                  // UX
                  isClearable
                  isSearchable
                  placeholder="Type to search vehicle…"
                  styles={customStyles}
                />
              </div>
            </div>

            {/* Track Color */}
            <div className="mb-3 row align-items-center">
              <label className="col-sm-3 col-form-label fw-bold">
                Track Color:
              </label>
              <div className="col-sm-9">
                <select
                  className="form-select form-select-sm"
                  value={lineColor}
                  onChange={(e) => setLineColor(e.target.value)}
                >
                  <option value="blue">Blue</option>
                  <option value="red">Red</option>
                  <option value="green">Green</option>
                  <option value="purple">Purple</option>
                </select>
              </div>
            </div>

            {/* Line Thickness */}
            <div className="mb-3 row align-items-center">
              <label className="col-sm-3 col-form-label fw-bold">
                Line Thickness:
              </label>
              <div className="col-sm-9">
                <select
                  className="form-select form-select-sm"
                  value={lineThickness}
                  onChange={(e) =>
                    setLineThickness(parseInt(e.target.value, 10))
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}px
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Show Messages */}
            <div className="mb-3 row align-items-center">
              <label className="col-sm-3 col-form-label fw-bold">
                Show Msgs:
              </label>
              <div className="col-sm-9">
                <input
                  type="checkbox"
                  checked={showMessages}
                  onChange={(e) => setShowMessages(e.target.checked)}
                />
              </div>
            </div>

            {/* Type buttons */}
            <div className="mb-3">
              <div className="btn-group w-100">
                {["Today", "Yesterday", "Week", "Month", "Period"].map(
                  (label) => (
                    <button
                      key={label}
                      type="button"
                      className={`btn btn-sm w-100 ${activeType === label ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => handleTypeChange(label)}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Time range for Yesterday / Week / Month */}
            {["Yesterday", "Week", "Month"].includes(activeType) && (
              <div className="mb-3">
                <div className="row">
                  <label className="col-sm-3 col-form-label fw-bold">
                    For previous:
                  </label>
                  <div className="col-sm-9 d-flex align-items-center">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={timeValue}
                      onChange={(e) =>
                        setTimeValue(Math.max(1, parseInt(e.target.value) || 1))
                      }
                      min="1"
                      style={{ width: "30%" }}
                    />
                    <select
                      className="form-select form-select-sm ms-2"
                      style={{ width: "70%" }}
                      value={timeUnit}
                      onChange={(e) => setTimeUnit(e.target.value)}
                    >
                      <option
                        value="days"
                        disabled={activeType !== "Yesterday"}
                      >
                        days
                      </option>
                      <option value="weeks" disabled={activeType !== "Week"}>
                        weeks
                      </option>
                      <option value="months" disabled={activeType !== "Month"}>
                        months
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Date pickers for Today / Period */}
            {(activeType === "Today" || activeType === "Period") && (
              <div className="mb-3">
                <div className="row">
                  <label className="col-sm-3 col-form-label fw-bold">
                    From:
                  </label>
                  <div className="col-sm-9">
                    <DatePicker
                      selected={startDate}
                      onChange={(date) => setStartDate(date)}
                      showTimeSelect
                      dateFormat="dd-MM-yyyy HH:mm"
                      className="form-control form-control-sm"
                    />
                  </div>
                </div>
                <div className="row mt-2">
                  <label className="col-sm-3 col-form-label fw-bold">To:</label>
                  <div className="col-sm-9">
                    <DatePicker
                      selected={endDate}
                      onChange={(date) => setEndDate(date)}
                      showTimeSelect
                      dateFormat="dd-MM-yyyy HH:mm"
                      className="form-control form-control-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={handleClear}
              >
                Clear
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleExecute}
                disabled={loading || !selectedUnit}
              >
                {loading ? "Loading..." : "Show Track"}
              </button>
            </div>

            {loading && (
              <div className="d-flex justify-content-center mt-3">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}
            {error && (
              <div
                className="alert alert-warning alert-dismissible fade show mt-3"
                role="alert"
              >
                {error}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setError("")}
                />
              </div>
            )}

            {showTrackData && (
              <>
                <div className="mt-3">
                  <div className="form-check mb-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={showTrackOnMap}
                      onChange={(e) => setShowTrackOnMap(e.target.checked)}
                      id="showTrackCheckbox"
                    />
                    <label
                      className="form-check-label fw-semibold text-primary"
                      htmlFor="showTrackCheckbox"
                    >
                      Show Track on Map
                    </label>
                  </div>
                  <table className="table table-bordered align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>{headerText}</th>
                        <th>Distance</th>
                        <th>Playback</th>
                        <th>Export</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentGroups.map((group, paginatedIndex) => {
                        const index = startIndex + paginatedIndex;
                        const csvFilename = group.dateKey
                          ? `track_${selectedUnit?.value}_${group.dateKey}.csv`
                          : `track_${selectedUnit?.value}.csv`;
                        return (
                          <tr key={group.dateKey || `single-${index}`}>
                            <td>
                              <span className="fw-semibold text-primary">
                                {group.displayDate || selectedUnit?.value}
                              </span>
                            </td>
                            <td>
                              <span className="fw-semibold text-muted">
                                {group.distance} km
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`btn btn-sm ${activeTripIndex === index && isPlaying ? "btn-warning" : activeTripIndex === index ? "btn-success" : "btn-outline-secondary"}`}
                                onClick={() => {
                                  if (activeTripIndex === index && isPlaying) {
                                    setIsPlaying(false);
                                  } else {
                                    setActiveTripIndex(index);
                                    setCurrentIndex(0);
                                    setIsPlaying(true);
                                    setShowTrackPlayer(true);
                                  }
                                }}
                                disabled={!group.messages.length}
                              >
                                <i
                                  className={`bx ${activeTripIndex === index && isPlaying ? "bx-pause" : "bx-play"}`}
                                />
                              </button>
                            </td>
                            <td>
                              <CSVLink
                                data={group.exportData}
                                filename={csvFilename}
                                className="btn btn-sm btn-outline-secondary"
                              >
                                <i className="bx bx-download" /> CSV
                              </CSVLink>
                            </td>
                          </tr>
                        );
                      })}
                      {useGrouping && groupedData.length > 1 && (
                        <tr className="table-info fw-bold">
                          <td colSpan="2">Total: {totalDistance} km</td>
                          <td>
                            <button
                              type="button"
                              className={`btn btn-sm ${activeTripIndex === null && isPlaying ? "btn-warning" : "btn-success"}`}
                              onClick={() => {
                                if (activeTripIndex === null && isPlaying) {
                                  setIsPlaying(false);
                                } else {
                                  setActiveTripIndex(null);
                                  setCurrentIndex(0);
                                  setIsPlaying(true);
                                  setShowTrackPlayer(true);
                                }
                              }}
                            >
                              <i
                                className={`bx ${activeTripIndex === null && isPlaying ? "bx-pause" : "bx-play"}`}
                              />{" "}
                              All
                            </button>
                          </td>
                          <td>
                            <CSVLink
                              data={exportData}
                              filename={`track_${selectedUnit?.value}_all.csv`}
                              className="btn btn-sm btn-outline-secondary"
                            >
                              <i className="bx bx-download" /> All CSV
                            </CSVLink>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {totalPages > 1 && (
                    <div className="d-flex justify-content-between align-items-center mt-2 small">
                      <div className="text-muted">
                        Showing {startIndex + 1} to{" "}
                        {Math.min(endIndex, totalItems)} of {totalItems} results
                      </div>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() =>
                            setCurrentPage((p) => Math.max(1, p - 1))
                          }
                          disabled={currentPage === 1}
                        >
                          Previous
                        </button>
                        <span className="align-self-center mx-2">
                          Page {currentPage} of {totalPages}
                        </span>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() =>
                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                          }
                          disabled={currentPage === totalPages}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Global playback controls */}
                <div className="mt-3 d-flex justify-content-center gap-1">
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                    disabled={!trackDataForPlayback.length}
                  >
                    <i className="bx bx-rewind" />
                  </button>
                  <button
                    className={`btn btn-sm ${isPlaying ? "btn-warning" : "btn-success"}`}
                    onClick={handlePlayPause}
                    disabled={!trackDataForPlayback.length}
                  >
                    <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`} />
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={handleStop}
                    disabled={!trackDataForPlayback.length}
                  >
                    <i className="bx bx-stop" />
                  </button>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={() =>
                      setCurrentIndex((p) =>
                        Math.min(trackDataForPlayback.length - 1, p + 1),
                      )
                    }
                    disabled={!trackDataForPlayback.length}
                  >
                    <i className="bx bx-fast-forward" />
                  </button>
                </div>
              </>
            )}

            {invalidCount > 0 && !showTrackData && (
              <div className="text-warning small mt-2">
                {invalidCount} messages with invalid location data were ignored.
              </div>
            )}
          </div>
        )}

        {isSidebarVisible && (
          <div className="resizer-line" onMouseDown={handleMouseDown} />
        )}

        {/* ── Right panel: map ── */}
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
          {showTrackPlayer && (
            <DraggableTrackPlayer
              isPlaying={isPlaying}
              onPlayPause={handlePlayPause}
              onStop={handleStop}
              playbackSpeed={playbackSpeed}
              setPlaybackSpeed={setPlaybackSpeed}
              trackData={trackDataForPlayback}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
              vehicleName={selectedUnit?.value}
              onClose={() => {
                setShowTrackPlayer(false);
                handleStop();
              }}
            />
          )}
          <MapContainer
            key={`map-${mapKey}`}
            center={[21.1458, 79.0882]}
            zoom={6}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
          >
            <MapController
              isSidebarVisible={isSidebarVisible}
              mapType={mapType}
              routeCoordinates={routeCoordinates}
            />
            <MapTypeControl onMapTypeChange={setMapType} />
            {showTrackOnMap &&
              (activeTripIndex !== null
                ? trackDataForPlayback.length > 1 && (
                    <Polyline
                      positions={trackDataForPlayback.map((m) => [
                        m.latitude,
                        m.longitude,
                      ])}
                      color={lineColor}
                      weight={lineThickness}
                      opacity={0.7}
                    />
                  )
                : groupedData.map(
                    (group, i) =>
                      group.messages.length > 1 && (
                        <Polyline
                          key={`route-${i}`}
                          positions={group.messages.map((m) => [
                            m.latitude,
                            m.longitude,
                          ])}
                          color={lineColor}
                          weight={lineThickness}
                          opacity={0.7}
                        />
                      ),
                  ))}
            {showTrackData && trackDataForPlayback.length > 0 && (
              <TrackPlayback
                trackData={trackDataForPlayback}
                currentIndex={currentIndex}
                isPlaying={isPlaying}
                playbackSpeed={playbackSpeed}
                setCurrentIndex={setCurrentIndex}
                setIsPlaying={setIsPlaying}
              />
            )}
            {stopParkingPoints.map((sp, i) => (
              <Marker
                key={`sp-${i}`}
                position={sp.coordinates}
                icon={sp.status === "Parking" ? parkingIcon : stopIcon}
              >
                <LocationTooltip
                  lat={sp.coordinates[0]}
                  lng={sp.coordinates[1]}
                  status={sp.status}
                  duration={formatDuration(sp.duration)}
                />
              </Marker>
            ))}
            {showMessages &&
              allMessages.map((msg, i) => (
                <CircleMarker
                  key={`msg-${i}`}
                  center={[msg.latitude, msg.longitude]}
                  radius={4}
                  color="black"
                  weight={1}
                  fillColor="red"
                  fillOpacity={0.8}
                >
                  <Tooltip>{convertDateFormat(msg.time)}</Tooltip>
                </CircleMarker>
              ))}
            {showTrackOnMap && trackDataForPlayback.length > 0 && (
              <>
                <CircleMarker
                  center={[
                    trackDataForPlayback[0].latitude,
                    trackDataForPlayback[0].longitude,
                  ]}
                  radius={8}
                  fillColor="green"
                  color="white"
                  weight={2}
                  opacity={1}
                  fillOpacity={0.8}
                >
                  <Tooltip permanent direction="top">
                    Start Location
                  </Tooltip>
                </CircleMarker>
                <CircleMarker
                  center={[
                    trackDataForPlayback[trackDataForPlayback.length - 1]
                      .latitude,
                    trackDataForPlayback[trackDataForPlayback.length - 1]
                      .longitude,
                  ]}
                  radius={8}
                  fillColor="red"
                  color="white"
                  weight={2}
                  opacity={1}
                  fillOpacity={0.8}
                >
                  <Tooltip permanent direction="top">
                    Current Location
                  </Tooltip>
                </CircleMarker>
              </>
            )}
          </MapContainer>
        </div>
      </div>
      <Footer
        onToggleSidebar={toggleSidebar}
        isSidebarVisible={isSidebarVisible}
      />
    </div>
  );
};

export default Track;
