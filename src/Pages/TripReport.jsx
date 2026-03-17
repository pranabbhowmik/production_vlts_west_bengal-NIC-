// import React, {
//   useState,
//   useRef,
//   useMemo,
//   useEffect,
//   useCallback,
// } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { Polyline, Marker, Popup, Circle, useMap } from "react-leaflet";
// import L from "leaflet";
// import MapComponent from "./MapComponent";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import "../styles/Geofence.css";
// import LoaderGif from "../assets/images/loading.gif";
// import { formatInTimeZone } from "date-fns-tz";

// // Icons
// import startFlagIcon from "../assets/images/location2.png";
// import finishFlagIcon from "../assets/images/location4.png";
// import truckicon from "../assets/images/icon-library/icon.png";
// import online from "../assets/images/icon-library/icon.png";

// const startIcon = L.icon({
//   iconUrl: startFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const endIcon = L.icon({
//   iconUrl: finishFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });

// const formatIST = (date) => {
//   return formatInTimeZone(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
// };

// // Add this function outside the component or inside useCallback
// const createRotatingTruckIcon = (direction = 0, isMoving = true) => {
//   const rotation = direction;

//   return L.divIcon({
//     html: `
//           <div style="
//             transform: rotate(${rotation}deg);
//             transform-origin: center;
//             width: 50px;
//             height: 50px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//           ">
//             <img src="${truckicon}" alt="truck" style="
//               width: 44px;
//               height: 44px;
//               filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
//             " />
//           </div>
//         `,
//     className: "custom-truck-marker",
//     iconSize: [50, 60],
//     iconAnchor: [25, 25], // bottom center of the icon
//     popupAnchor: [0, -50],
//   });
// };

// const lerp = (a, b, t) => a + (b - a) * t;

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://184.168.124.219:8005";

// const TripReport = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { challanNo, sheet } = location.state || {};

//   const [tripDetails, setTripDetails] = useState(null);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [messagesRoute, setMessagesRoute] = useState([]);
//   const [historicalMessages, setHistoricalMessages] = useState([]);
//   const [livePosition, setLivePosition] = useState(null);
//   const [liveRoute, setLiveRoute] = useState([]);
//   const [currentSpeed, setCurrentSpeed] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [apiToken, setApiToken] = useState("");

//   const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);

//   const [currentDirection, setCurrentDirection] = useState(0);

//   // Playback states
//   const [showTripPlayer, setShowTripPlayer] = useState(false);
//   const [isPlayingPlayback, setIsPlayingPlayback] = useState(false);
//   const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState(0);
//   const [playbackSpeed, setPlaybackSpeed] = useState(0.1);

//   const containerRef = useRef(null);
//   const mapRef = useRef(null);

//   // Get token
//   useEffect(() => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const token = userData?.api_token;
//     if (token) setApiToken(token);
//   }, []);

//   // Dynamic route width based on zoom
//   const calculateWidth = useCallback(
//     (zoom) => {
//       if (!tripDetails) return 3;
//       const minZoom = 5;
//       const maxZoom = 18;
//       const minWidth = 3;
//       const maxWidth = tripDetails.width || 25;
//       if (zoom <= minZoom) return minWidth;
//       if (zoom >= maxZoom) return maxWidth;
//       const ratio = (zoom - minZoom) / (maxZoom - minZoom);
//       return Math.round(minWidth + (maxWidth - minWidth) * ratio);
//     },
//     [tripDetails]
//   );

//   // Fetch main trip route
//   const fetchRouteData = useCallback(async (tsNo) => {
//     setLoading(true);
//     try {
//       const response = await api.get(
//         `/trucksheet/route/list?challanNo=${tsNo}`
//       );

//       if (
//         response.data?.status === "success" &&
//         response.data?.data?.length > 0
//       ) {
//         const d = response.data.data[0];
//         setTripDetails(d);

//         const coords = JSON.parse(d.route_coords);
//         setRouteCoordinates(coords);

//         if (mapRef.current && coords.length > 0) {
//           mapRef.current.fitBounds(L.latLngBounds(coords), {
//             padding: [50, 50],
//           });
//         }
//       } else {
//         throw new Error("No route data found.");
//       }
//     } catch (err) {
//       setError(err.message || "Failed to load route");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   console.log("Sheet Data:", sheet);

//   // Fetch historical GPS messages route
//   const fetchMessagesRoute = useCallback(
//     async (vehicleNo, createdAt) => {
//       try {
//         const body = {
//           vehicle_no: vehicleNo,
//           limit: 0,
//           from_datetime: formatIST(createdAt),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data.data?.length > 0) {
//           const processed = data.data
//             .map((p, index) => ({
//               ...p,
//               s_no: index + 1,
//               latitude: parseFloat(p.latitude),
//               longitude: parseFloat(p.longitude),
//               time: new Date(p.msg_timestamp).toLocaleString(),
//               ignition: p.ignition === 1 ? "On" : "Off",
//             }))
//             .sort(
//               (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp)
//             );
//           setHistoricalMessages(processed);
//           const coords = processed.map((p) => [p.latitude, p.longitude]);
//           setMessagesRoute(coords);
//         }
//       } catch (err) {
//         console.error("Messages route error:", err);
//       }
//     },
//     [apiToken]
//   );

//   // Initial load
//   useEffect(() => {
//     if (challanNo) {
//       fetchRouteData(challanNo);
//     } else {
//       setError("No trip selected.");
//       setLoading(false);
//     }
//   }, [challanNo, fetchRouteData]);

//   //  privious trip routes load
//   useEffect(() => {
//     if (tripDetails?.vehicleNo && tripDetails?.created_at) {
//       fetchMessagesRoute(tripDetails.vehicleNo, tripDetails.created_at);
//     }
//   }, [tripDetails, fetchMessagesRoute]);

//   // Live tracking on every 3 seconds - only for non-completed trips
//   useEffect(() => {
//     if (sheet?.status === "completed" || !tripDetails?.vehicleNo || !apiToken)
//       return;

//     let lastTimestamp = tripDetails.created_at;

//     const fetchLivePoint = async () => {
//       try {
//         const body = {
//           vehicle_no: tripDetails.vehicleNo,
//           limit: 1,
//           from_datetime: formatIST(lastTimestamp),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data?.data?.length === 0) return;

//         const p = data.data[0];
//         const newPos = [parseFloat(p.latitude), parseFloat(p.longitude)];

//         const newDirection = parseFloat(p.direction) || 0;
//         setCurrentDirection(newDirection);
//         setCurrentSpeed(p.speed || p.velocity || 0);

//         setCurrentSpeed(p.speed || p.velocity || 0);

//         // Avoid duplicate or tiny movements
//         setLiveRoute((prev) => {
//           if (prev.length > 0) {
//             const last = prev[prev.length - 1];
//             const dist = Math.hypot(last[0] - newPos[0], last[1] - newPos[1]);
//             if (dist < 0.00008) return prev; // igniring small movements
//           }
//           const updated = [...prev, newPos];
//           return updated.slice(-300);
//         });

//         setLivePosition((prev) => {
//           if (!prev) return newPos;

//           let start = prev;
//           let end = newPos;
//           let startTime = performance.now();
//           let duration = 1200; // 1.2 sec smooth animation

//           const animate = (now) => {
//             const t = Math.min((now - startTime) / duration, 1);

//             const lat = lerp(start[0], end[0], t);
//             const lng = lerp(start[1], end[1], t);

//             const animated = [lat, lng];

//             // update marker every frame
//             setLivePosition(animated);

//             if (t < 1) requestAnimationFrame(animate);
//           };

//           requestAnimationFrame(animate);

//           return prev;
//         });

//         lastTimestamp = p.msg_timestamp;

//         // Smooth camera follow
//         if (mapRef.current) {
//           const map = mapRef.current;
//           const lastCenter = map.getCenter();
//           const dist = map.distance(lastCenter, L.latLng(newPos));

//           if (dist > 50) {
//             map.panTo(newPos, { animate: true, duration: 1.5 });
//           }
//         }
//       } catch (error) {
//         console.error("Live tracking error:", error);
//       }
//     };

//     fetchLivePoint();
//     const interval = setInterval(fetchLivePoint, 3000);

//     return () => clearInterval(interval);
//   }, [tripDetails, apiToken, sheet]);

//   // Update route width on zoom
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map) return;

//     const onZoom = () => {
//       setDynamicRouteWidth(calculateWidth(map.getZoom()));
//     };

//     onZoom();
//     map.on("zoomend", onZoom);

//     return () => map.off("zoomend", onZoom);
//   }, [calculateWidth]);

//   // Resizer logic
//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);

//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);

//     const handleMove = (e) => {
//       const dx = e.clientX - startX;
//       let newWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       newWidth = Math.max(25, Math.min(60, newWidth));
//       setLeftWidth(newWidth);
//     };

//     const stopResize = () => {
//       setIsResizing(false);
//       document.removeEventListener("mousemove", handleMove);
//       document.removeEventListener("mouseup", stopResize);
//     };

//     document.addEventListener("mousemove", handleMove);
//     document.addEventListener("mouseup", stopResize);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible((prev) => !prev);
//   };

//   // TripPlayback Component
//   const TripPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
//   }) => {
//     const map = useMap();
//     const animationFrameRef = useRef(null);
//     const markerRef = useRef(null);

//     useEffect(() => {
//       if (!isPlaying || currentIndex >= trackData.length - 1) {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//         return;
//       }
//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!startPoint?.latitude || !endPoint?.latitude) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       if (timeDiff <= 0) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const animationDuration = timeDiff / playbackSpeed;
//       let startTime = null;
//       const animate = (timestamp) => {
//         if (!startTime) startTime = timestamp;
//         const progress = Math.min(
//           1,
//           (timestamp - startTime) / animationDuration
//         );
//         const lat =
//           startPoint.latitude +
//           (endPoint.latitude - startPoint.latitude) * progress;
//         const lng =
//           startPoint.longitude +
//           (endPoint.longitude - startPoint.longitude) * progress;
//         if (markerRef.current) {
//           markerRef.current.setLatLng([lat, lng]);
//         }
//         map.panTo([lat, lng], { animate: false, duration: 0 });
//         if (progress >= 1) {
//           if (currentIndex < trackData.length - 2) {
//             setCurrentIndex((i) => i + 1);
//           } else {
//             setIsPlaying(false);
//           }
//         } else {
//           animationFrameRef.current = requestAnimationFrame(animate);
//         }
//       };
//       animationFrameRef.current = requestAnimationFrame(animate);
//       return () => {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//       };
//     }, [
//       isPlaying,
//       currentIndex,
//       trackData,
//       playbackSpeed,
//       map,
//       setCurrentIndex,
//       setIsPlaying,
//     ]);

//     useEffect(() => {
//       if (!isPlaying && markerRef.current) {
//         const currentPoint = trackData[currentIndex];
//         if (currentPoint) {
//           const pos = [currentPoint.latitude, currentPoint.longitude];
//           markerRef.current.setLatLng(pos);
//         }
//       }
//     }, [currentIndex, isPlaying, trackData]);

//     const initialDataPoint = trackData[currentIndex];
//     if (!initialDataPoint) return null;
//     return (
//       <Marker
//         ref={markerRef}
//         position={[initialDataPoint.latitude, initialDataPoint.longitude]}
//         icon={trackTruckIcon}
//       >
//         <Popup>
//           <div>
//             <strong>Vehicle: {initialDataPoint.vehicle_no}</strong>
//             <br />
//             Time: {initialDataPoint.time}
//             <br />
//             Speed: {initialDataPoint.speed} km/h
//             <br />
//             Ignition: {initialDataPoint.ignition}
//           </div>
//         </Popup>
//       </Marker>
//     );
//   };

//   // TripPlayer Component
//   const TripPlayer = ({
//     isPlaying,
//     onPlayPause,
//     onStop,
//     playbackSpeed,
//     setPlaybackSpeed,
//     trackData,
//     currentIndex,
//     setCurrentIndex,
//     vehicleName,
//     onClose,
//   }) => {
//     const [isDragging, setIsDragging] = useState(false);
//     const [position, setPosition] = useState({ x: 15, y: 15 });
//     const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//     const speedOptions = [
//       { value: 1, label: "1x" },
//       { value: 5, label: "5x" },
//       { value: 10, label: "10x" },
//       { value: 20, label: "20x" },
//       { value: 50, label: "50x" },
//     ];
//     const handleSliderChange = (e) =>
//       setCurrentIndex(parseInt(e.target.value, 10));
//     const handleSpeedChange = (e) =>
//       setPlaybackSpeed(parseFloat(e.target.value));
//     const startDrag = (e) => {
//       if (e.target.closest("button, select, input")) return;
//       e.preventDefault();
//       setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
//       setIsDragging(true);
//     };
//     useEffect(() => {
//       if (!isDragging) return;
//       const handleMouseMove = (e) => {
//         const newX = e.clientX - dragOffset.x;
//         const newY = e.clientY - dragOffset.y;
//         setPosition({ x: newX, y: newY });
//       };
//       const handleMouseUp = () => setIsDragging(false);
//       document.addEventListener("mousemove", handleMouseMove);
//       document.addEventListener("mouseup", handleMouseUp);
//       return () => {
//         document.removeEventListener("mousemove", handleMouseMove);
//         document.removeEventListener("mouseup", handleMouseUp);
//       };
//     }, [isDragging, dragOffset]);
//     return (
//       <div
//         className="track-player-overlay"
//         style={{
//           position: "absolute",
//           zIndex: 1000,
//           top: `${position.y}px`,
//           left: `${position.x}px`,
//         }}
//       >
//         <div
//           className="track-player-header"
//           onMouseDown={startDrag}
//           style={{ cursor: isDragging ? "grabbing" : "grab" }}
//         >
//           <h5>Trip Player</h5>
//           <button
//             onClick={onClose}
//             className="btn-close"
//             aria-label="Close"
//           ></button>
//         </div>
//         <div className="track-player-body">
//           <p className="mb-1">
//             <strong>{vehicleName || "Unknown"}</strong>
//           </p>
//           {trackData.length > 0 && trackData[currentIndex] && (
//             <p className="text-muted small mb-2">
//               {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
//             </p>
//           )}
//           <input
//             type="range"
//             className="form-range"
//             min="0"
//             max={trackData.length > 0 ? trackData.length - 1 : 0}
//             value={currentIndex}
//             onChange={handleSliderChange}
//             disabled={!trackData.length}
//           />
//           <div className="d-flex justify-content-between align-items-center mt-2">
//             <div className="d-flex gap-1">
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-rewind"></i>
//               </button>
//               <button
//                 className={`btn btn-sm ${
//                   isPlaying ? "btn-warning" : "btn-success"
//                 }`}
//                 onClick={onPlayPause}
//                 disabled={!trackData.length}
//               >
//                 <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-danger"
//                 onClick={onStop}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-stop"></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() =>
//                   setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
//                 }
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-fast-forward"></i>
//               </button>
//             </div>
//             <select
//               className="form-select form-select-sm"
//               value={playbackSpeed}
//               onChange={handleSpeedChange}
//               style={{ width: "90px" }}
//             >
//               {speedOptions.map((opt) => (
//                 <option key={opt.value} value={opt.value}>
//                   {opt.label}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Memoized map layers
//   const mapLayers = useMemo(() => {
//     if (!routeCoordinates.length || !tripDetails) return null;

//     const start = routeCoordinates[0];
//     const end = routeCoordinates[routeCoordinates.length - 1];

//     return (
//       <>
//         {/* Planned Route (Red) */}
//         <Polyline
//           positions={routeCoordinates}
//           color="#d32f2f"
//           weight={dynamicRouteWidth}
//           opacity={0.9}
//         />

//         {/* GPS Messages Route (Blue ) */}
//         {messagesRoute.length > 0 && (
//           <Polyline
//             positions={messagesRoute}
//             color="#1976d2"
//             weight={4}
//             // dashArray="10, 10"
//             opacity={0.7}
//           />
//         )}

//         {/* Live Route Trail (Green) */}
//         {liveRoute.length > 1 && sheet?.status !== "completed" && (
//           <Polyline
//             positions={liveRoute}
//             color="#00c853"
//             weight={6}
//             opacity={0.9}
//           />
//         )}

//         {/* Start & End Markers */}
//         <Marker position={start} icon={startIcon}>
//           <Popup>
//             <b>Start Location</b>
//             <br />
//             {tripDetails.source_id}
//           </Popup>
//         </Marker>

//         <Marker position={end} icon={endIcon}>
//           <Popup>
//             <b>Destination</b>
//             <br />
//             {tripDetails.destination_id}
//           </Popup>
//         </Marker>

//         {/* Live Truck Marker - only for non-completed */}
//         {livePosition && sheet?.status !== "completed" && (
//           <>
//             <Circle
//               center={livePosition}
//               radius={currentSpeed === 0 ? 40 : 40}
//               pathOptions={{
//                 color: currentSpeed === 0 ? "red" : "green",
//                 fillColor: currentSpeed === 0 ? "red" : "green",
//                 fillOpacity: 0.3,
//                 weight: 2,
//               }}
//             />
//             <Marker
//               position={livePosition}
//               icon={createRotatingTruckIcon(currentDirection, currentSpeed > 0)}
//             >
//               <Popup>
//                 <div style={{ minWidth: 180, fontSize: 14 }}>
//                   <p
//                     style={{
//                       margin: "0 0 8px",
//                       fontWeight: "bold",
//                       color: "#333",
//                     }}
//                   >
//                     🚚 Live Vehicle Status
//                   </p>

//                   <table style={{ width: "100%", fontSize: 13 }}>
//                     <tbody>
//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Vehicle</td>
//                         <td>{tripDetails.vehicleNo}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Latitude</td>
//                         <td>{livePosition[0].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Longitude</td>
//                         <td>{livePosition[1].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Speed
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentSpeed} km/h
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </Popup>
//             </Marker>
//           </>
//         )}

//         {/* Trip Playback Marker */}
//         {showTripPlayer && historicalMessages.length > 0 && (
//           <TripPlayback
//             trackData={historicalMessages}
//             currentIndex={currentPlaybackIndex}
//             isPlaying={isPlayingPlayback}
//             playbackSpeed={playbackSpeed}
//             setCurrentIndex={setCurrentPlaybackIndex}
//             setIsPlaying={setIsPlayingPlayback}
//           />
//         )}
//       </>
//     );
//   }, [
//     routeCoordinates,
//     messagesRoute,
//     liveRoute,
//     tripDetails,
//     dynamicRouteWidth,
//     livePosition,
//     sheet,
//     currentSpeed,
//     currentDirection,
//     showTripPlayer,
//     historicalMessages,
//     currentPlaybackIndex,
//     isPlayingPlayback,
//     playbackSpeed,
//   ]);

//   const sidebarContent = () => {
//     if (loading) {
//       return (
//         <div className="text-center p-5">
//           <img src={LoaderGif} alt="Loading..." width={60} />
//           <p className="mt-3">Loading trip details...</p>
//         </div>
//       );
//     }

//     if (error) {
//       return (
//         <div className="p-4 text-center">
//           <p className="text-danger fw-bold">{error}</p>
//           <button
//             className="btn btn-primary mt-3"
//             onClick={() => navigate("/trips")}
//           >
//             Go Back to Trips
//           </button>
//         </div>
//       );
//     }

//     return (
//       <div className="p-3">
//         <div
//           className="shadow-sm rounded p-3 mb-3"
//           style={{
//             background: "#f8f9fa",
//             borderLeft: "5px solid #00a938",
//           }}
//         >
//           <h5 className="fw-bold mb-0">📄 Trip Details</h5>
//           <small className="text-muted">Detailed trip information</small>
//         </div>

//         <table
//           className="table table-hover table-striped table-bordered rounded shadow-sm"
//           style={{ background: "white", overflow: "hidden" }}
//         >
//           <tbody>
//             <tr>
//               <th className="bg-light fw-bold" style={{ width: "40%" }}>
//                 Challan No
//               </th>
//               <td className="fw-semibold">{tripDetails.truck_sheet_no}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Vehicle</th>
//               <td className="fw-semibold">{tripDetails.vehicleNo}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source ID</th>
//               <td>{tripDetails.source_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source Location</th>
//               <td>{sheet.sourceLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination ID</th>
//               <td>{tripDetails.destination_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination Location</th>
//               <td>{sheet.destinationLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Distance</th>
//               <td className="text-primary fw-bold">
//                 {(tripDetails.route_distance / 1000).toFixed(1)} km
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Duration</th>
//               <td className="fw-semibold">
//                 {(() => {
//                   const totalSeconds = tripDetails.route_duration;

//                   const hours = Math.floor(totalSeconds / 3600);
//                   const minutes = Math.floor((totalSeconds % 3600) / 60);
//                   const seconds = Math.floor(totalSeconds % 60);

//                   return `${hours > 0 ? hours + " hr " : ""}${
//                     minutes > 0 ? minutes + " min " : ""
//                   }${seconds > 0 ? seconds + " sec" : ""}`;
//                 })()}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">ETA</th>
//               <td>{tripDetails.eta || "N/A"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Name</th>
//               <td>{sheet.driverName || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Phone</th>
//               <td className="fw-semibold text-success">
//                 {sheet.driverNo || "-"}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Items</th>
//               <td>{sheet.item || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Quantity</th>
//               <td>{sheet.qty || "-"}</td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Width</th>
//               <td>{tripDetails.width || "-"} m</td>
//             </tr>
//             {sheet?.status === "completed" && historicalMessages.length > 0 && (
//               <tr>
//                 <th className="bg-light fw-bold">Historical Track</th>
//                 <td>
//                   <button
//                     className="btn btn-success btn-sm"
//                     onClick={() => {
//                       setShowTripPlayer(true);
//                       setCurrentPlaybackIndex(0);
//                       setIsPlayingPlayback(false);
//                     }}
//                   >
//                     Play Track
//                   </button>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   return (
//     <div className="monitoring-container">
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {/* Sidebar */}
//         {isSidebarVisible && (
//           <>
//             <div
//               className="sidebar-container bg-white shadow-sm"
//               style={{
//                 width: `${leftWidth}%`,
//                 minWidth: "300px",
//                 transition: isResizing ? "none" : "width 0.25s ease",
//                 overflowY: "auto",
//               }}
//             >
//               {sidebarContent()}
//             </div>

//             <div
//               className="resizer-line"
//               onMouseDown={handleMouseDown}
//               style={{ cursor: "col-resize" }}
//             />
//           </>
//         )}

//         {/* Map */}
//         <div
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             transition: isResizing ? "none" : "width 0.25s ease",
//             position: "relative",
//           }}
//         >
//           <MapComponent
//             center={[20.5937, 78.9629]}
//             zoom={5}
//             isSidebarVisible={isSidebarVisible}
//             mapRef={mapRef}
//           >
//             {mapLayers}
//           </MapComponent>
//           {showTripPlayer && sheet?.status === "completed" && (
//             <TripPlayer
//               isPlaying={isPlayingPlayback}
//               onPlayPause={() => {
//                 if (!isPlayingPlayback) {
//                   setCurrentPlaybackIndex(0);
//                 }
//                 setIsPlayingPlayback(!isPlayingPlayback);
//               }}
//               onStop={() => {
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//               playbackSpeed={playbackSpeed}
//               setPlaybackSpeed={setPlaybackSpeed}
//               trackData={historicalMessages}
//               currentIndex={currentPlaybackIndex}
//               setCurrentIndex={setCurrentPlaybackIndex}
//               vehicleName={tripDetails?.vehicleNo}
//               onClose={() => {
//                 setShowTripPlayer(false);
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//             />
//           )}
//         </div>
//       </div>

//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default TripReport;
// !!!!!! ......... Pranab Resolve Code................. !!!!!!!!!

// import React, {
//   useState,
//   useRef,
//   useMemo,
//   useEffect,
//   useCallback,
// } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { Polyline, Marker, Popup, Circle, useMap } from "react-leaflet";
// import L from "leaflet";
// import MapComponent from "./MapComponent";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import "../styles/Geofence.css";
// import LoaderGif from "../assets/images/loading.gif";
// import { formatInTimeZone } from "date-fns-tz";

// // Icons
// import startFlagIcon from "../assets/images/location2.png";
// import finishFlagIcon from "../assets/images/location4.png";
// import truckicon from "../assets/images/icon-library/icon.png";
// import online from "../assets/images/icon-library/icon.png";

// const startIcon = L.icon({
//   iconUrl: startFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const endIcon = L.icon({
//   iconUrl: finishFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });

// const formatIST = (date) => {
//   return formatInTimeZone(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
// };

// // Add this function outside the component or inside useCallback
// const createRotatingTruckIcon = (direction = 0, isMoving = true) => {
//   const rotation = direction;

//   return L.divIcon({
//     html: `
//           <div style="
//             transform: rotate(${rotation}deg);
//             transform-origin: center;
//             width: 50px;
//             height: 50px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//           ">
//             <img src="${truckicon}" alt="truck" style="
//               width: 44px;
//               height: 44px;
//               filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
//             " />
//           </div>
//         `,
//     className: "custom-truck-marker",
//     iconSize: [50, 60],
//     iconAnchor: [25, 25], // bottom center of the icon
//     popupAnchor: [0, -50],
//   });
// };

// const lerp = (a, b, t) => a + (b - a) * t;

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://184.168.124.219:8005";

// const TripReport = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { challanNo, sheet } = location.state || {};

//   const [tripDetails, setTripDetails] = useState(null);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [messagesRoute, setMessagesRoute] = useState([]);
//   const [historicalMessages, setHistoricalMessages] = useState([]);
//   const [livePosition, setLivePosition] = useState(null);
//   const [liveRoute, setLiveRoute] = useState([]);
//   const [currentSpeed, setCurrentSpeed] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [apiToken, setApiToken] = useState("");

//   const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);

//   const [currentDirection, setCurrentDirection] = useState(0);

//   // Playback states
//   const [showTripPlayer, setShowTripPlayer] = useState(false);
//   const [isPlayingPlayback, setIsPlayingPlayback] = useState(false);
//   const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState(0);
//   const [playbackSpeed, setPlaybackSpeed] = useState(0.1);

//   const containerRef = useRef(null);
//   const mapRef = useRef(null);

//   // Get token
//   useEffect(() => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const token = userData?.api_token;
//     if (token) setApiToken(token);
//   }, []);

//   // Dynamic route width based on zoom
//   const calculateWidth = useCallback(
//     (zoom) => {
//       if (!tripDetails) return 3;
//       const minZoom = 5;
//       const maxZoom = 18;
//       const minWidth = 3;
//       const maxWidth = tripDetails.width || 25;
//       if (zoom <= minZoom) return minWidth;
//       if (zoom >= maxZoom) return maxWidth;
//       const ratio = (zoom - minZoom) / (maxZoom - minZoom);
//       return Math.round(minWidth + (maxWidth - minWidth) * ratio);
//     },
//     [tripDetails]
//   );

//   // Fetch main trip route
//   const fetchRouteData = useCallback(async (tsNo) => {
//     setLoading(true);
//     try {
//       const response = await api.get(
//         `/trucksheet/route/list?challanNo=${tsNo}`
//       );

//       if (
//         response.data?.status === "success" &&
//         response.data?.data?.length > 0
//       ) {
//         const d = response.data.data[0];
//         setTripDetails(d);

//         const coords = JSON.parse(d.route_coords);
//         setRouteCoordinates(coords);

//         if (mapRef.current && coords.length > 0) {
//           mapRef.current.fitBounds(L.latLngBounds(coords), {
//             padding: [50, 50],
//           });
//         }
//       } else {
//         throw new Error("No route data found.");
//       }
//     } catch (err) {
//       setError(err.message || "Failed to load route");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   console.log("Sheet Data:", sheet);

//   // Fetch historical GPS messages route
//   const fetchMessagesRoute = useCallback(
//     async (vehicleNo, createdAt) => {
//       try {
//         const body = {
//           vehicle_no: vehicleNo,
//           limit: 0,
//           from_datetime: formatIST(createdAt),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data.data?.length > 0) {
//           const processed = data.data
//             .map((p, index) => ({
//               ...p,
//               s_no: index + 1,
//               latitude: parseFloat(p.latitude),
//               longitude: parseFloat(p.longitude),
//               time: new Date(p.msg_timestamp).toLocaleString(),
//               ignition: p.ignition === 1 ? "On" : "Off",
//               direction: parseFloat(p.direction) || 0,
//             }))
//             .sort(
//               (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp)
//             );
//           setHistoricalMessages(processed);
//           const coords = processed.map((p) => [p.latitude, p.longitude]);
//           setMessagesRoute(coords);
//         }
//       } catch (err) {
//         console.error("Messages route error:", err);
//       }
//     },
//     [apiToken]
//   );

//   // Initial load
//   useEffect(() => {
//     if (challanNo) {
//       fetchRouteData(challanNo);
//     } else {
//       setError("No trip selected.");
//       setLoading(false);
//     }
//   }, [challanNo, fetchRouteData]);

//   //  privious trip routes load
//   useEffect(() => {
//     if (tripDetails?.vehicleNo && tripDetails?.created_at) {
//       fetchMessagesRoute(tripDetails.vehicleNo, tripDetails.created_at);
//     }
//   }, [tripDetails, fetchMessagesRoute]);

//   // Live tracking on every 3 seconds - only for non-completed trips
//   useEffect(() => {
//     if (sheet?.status === "completed" || !tripDetails?.vehicleNo || !apiToken)
//       return;

//     let lastTimestamp = tripDetails.created_at;

//     const fetchLivePoint = async () => {
//       try {
//         const body = {
//           vehicle_no: tripDetails.vehicleNo,
//           limit: 1,
//           from_datetime: formatIST(lastTimestamp),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data?.data?.length === 0) return;

//         const p = data.data[0];
//         const newPos = [parseFloat(p.latitude), parseFloat(p.longitude)];

//         const newDirection = parseFloat(p.direction) || 0;
//         setCurrentDirection(newDirection);
//         setCurrentSpeed(p.speed || p.velocity || 0);

//         setCurrentSpeed(p.speed || p.velocity || 0);

//         // Avoid duplicate or tiny movements
//         setLiveRoute((prev) => {
//           if (prev.length > 0) {
//             const last = prev[prev.length - 1];
//             const dist = Math.hypot(last[0] - newPos[0], last[1] - newPos[1]);
//             if (dist < 0.00008) return prev; // igniring small movements
//           }
//           const updated = [...prev, newPos];
//           return updated.slice(-300);
//         });

//         setLivePosition((prev) => {
//           if (!prev) return newPos;

//           let start = prev;
//           let end = newPos;
//           let startTime = performance.now();
//           let duration = 1200;

//           const animate = (now) => {
//             const t = Math.min((now - startTime) / duration, 1);

//             const lat = lerp(start[0], end[0], t);
//             const lng = lerp(start[1], end[1], t);

//             const animated = [lat, lng];

//             // update marker every frame
//             setLivePosition(animated);

//             if (t < 1) requestAnimationFrame(animate);
//           };

//           requestAnimationFrame(animate);

//           return prev;
//         });

//         lastTimestamp = p.msg_timestamp;

//         // Smooth camera follow
//         if (mapRef.current) {
//           const map = mapRef.current;
//           const lastCenter = map.getCenter();
//           const dist = map.distance(lastCenter, L.latLng(newPos));

//           if (dist > 50) {
//             map.panTo(newPos, { animate: true, duration: 1.5 });
//           }
//         }
//       } catch (error) {
//         console.error("Live tracking error:", error);
//       }
//     };

//     fetchLivePoint();
//     const interval = setInterval(fetchLivePoint, 3000);

//     return () => clearInterval(interval);
//   }, [tripDetails, apiToken, sheet]);

//   // Update route width on zoom
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map) return;

//     const onZoom = () => {
//       setDynamicRouteWidth(calculateWidth(map.getZoom()));
//     };

//     onZoom();
//     map.on("zoomend", onZoom);

//     return () => map.off("zoomend", onZoom);
//   }, [calculateWidth]);

//   // Resizer logic
//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);

//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);

//     const handleMove = (e) => {
//       const dx = e.clientX - startX;
//       let newWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       newWidth = Math.max(25, Math.min(60, newWidth));
//       setLeftWidth(newWidth);
//     };

//     const stopResize = () => {
//       setIsResizing(false);
//       document.removeEventListener("mousemove", handleMove);
//       document.removeEventListener("mouseup", stopResize);
//     };

//     document.addEventListener("mousemove", handleMove);
//     document.addEventListener("mouseup", stopResize);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible((prev) => !prev);
//   };

//   // TripPlayback Component
//   const TripPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
//   }) => {
//     const map = useMap();
//     const animationFrameRef = useRef(null);
//     const markerRef = useRef(null);
//     const frameCountRef = useRef(0);
//     const pausedProgressRef = useRef(0);
//     const prevIndexRef = useRef(-1);

//     const interpolateDirection = useCallback((start, end, t) => {
//       let delta = end - start;
//       delta = ((delta + 180) % 360) - 180;
//       return (start + delta * t + 360) % 360;
//     }, []);

//     useEffect(() => {
//       if (currentIndex !== prevIndexRef.current) {
//         pausedProgressRef.current = 0;
//         prevIndexRef.current = currentIndex;
//       }

//       if (markerRef.current && trackData[currentIndex]) {
//         const point = trackData[currentIndex];
//         const content = `
//           <div style="min-width: 180px; font-size: 14px;">
//             <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Vehicle Status</p>
//             <table style="width: 100%; font-size: 13px;">
//               <tbody>
//                 <tr><td style="font-weight: 600;">Vehicle</td><td>${point.vehicle_no}</td></tr>
//                 <tr><td style="font-weight: 600;">Time</td><td>${point.time}</td></tr>
//                 <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${point.speed} km/h</td></tr>
//                 <tr><td style="font-weight: 600;">Direction </td><td style="color: #2e7d32; font-weight: bold;"><span style="margin-left:4px;"></span>${point.direction}°</td></tr>
//                 <tr><td style="font-weight: 600;">Ignition</td><td>${point.ignition}</td></tr>
//               </tbody>
//             </table>
//           </div>
//         `;
//         markerRef.current.bindPopup(content);
//         markerRef.current.setIcon(
//           createRotatingTruckIcon(point.direction || 0, point.speed > 0)
//         );
//       }
//     }, [currentIndex, trackData, interpolateDirection]);

//     useEffect(() => {
//       if (!isPlaying || currentIndex >= trackData.length - 1) {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//         return;
//       }
//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!startPoint?.latitude || !endPoint?.latitude) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       if (timeDiff <= 0) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const animationDuration = timeDiff / playbackSpeed;
//       let startTime = null;
//       const animate = (timestamp) => {
//         if (!startTime) {
//           startTime = timestamp;
//           if (pausedProgressRef.current > 0) {
//             startTime -= pausedProgressRef.current * animationDuration;
//             const initProgress = pausedProgressRef.current;
//             const lat = lerp(
//               startPoint.latitude,
//               endPoint.latitude,
//               initProgress
//             );
//             const lng = lerp(
//               startPoint.longitude,
//               endPoint.longitude,
//               initProgress
//             );
//             const initDirection = interpolateDirection(
//               startPoint.direction || 0,
//               endPoint.direction || 0,
//               initProgress
//             );
//             const initSpeed = lerp(
//               startPoint.speed || 0,
//               endPoint.speed || 0,
//               initProgress
//             );
//             if (markerRef.current) {
//               markerRef.current.setLatLng([lat, lng]);
//               markerRef.current.setIcon(
//                 createRotatingTruckIcon(initDirection, initSpeed > 0)
//               );
//             }
//           }
//         }
//         const progress = Math.min(
//           1,
//           (timestamp - startTime) / animationDuration
//         );
//         pausedProgressRef.current = progress;
//         const lat =
//           startPoint.latitude +
//           (endPoint.latitude - startPoint.latitude) * progress;
//         const lng =
//           startPoint.longitude +
//           (endPoint.longitude - startPoint.longitude) * progress;

//         const interpolatedDirection = interpolateDirection(
//           startPoint.direction || 0,
//           endPoint.direction || 0,
//           progress
//         );
//         const currentSpeed = lerp(
//           startPoint.speed || 0,
//           endPoint.speed || 0,
//           progress
//         );
//         const timeElapsed = timeDiff * progress;
//         const currentTime = new Date(
//           new Date(startPoint.msg_timestamp).getTime() + timeElapsed
//         ).toLocaleString();
//         const currentIgnition =
//           progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//         if (markerRef.current) {
//           markerRef.current.setLatLng([lat, lng]);
//           markerRef.current.setIcon(
//             createRotatingTruckIcon(interpolatedDirection, currentSpeed > 0)
//           );
//         }
//         map.panTo([lat, lng], { animate: false, duration: 0 });

//         // Update popup content periodically if popup exists
//         frameCountRef.current += 1;
//         if (frameCountRef.current % 6 === 0) {
//           // ~100ms update
//           const popup = markerRef.current?.getPopup();
//           if (popup) {
//             const content = `
//               <div style="min-width: 180px; font-size: 14px;">
//                 <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//                 <table style="width: 100%; font-size: 13px;">
//                   <tbody>
//                     <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                       startPoint.vehicle_no
//                     }</td></tr>
//                     <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//                     <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                       1
//                     )} km/h</td></tr>
//                     <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                       interpolatedDirection
//                     )}°</td></tr>
//                     <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//                   </tbody>
//                 </table>
//               </div>
//             `;
//             popup.setContent(content);
//           }
//         }

//         if (progress >= 1) {
//           const nextIndex = currentIndex + 1;
//           setCurrentIndex(nextIndex);
//           if (nextIndex >= trackData.length - 1) {
//             setIsPlaying(false);
//           }
//         } else {
//           animationFrameRef.current = requestAnimationFrame(animate);
//         }
//       };
//       animationFrameRef.current = requestAnimationFrame(animate);
//       return () => {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//       };
//     }, [
//       isPlaying,
//       currentIndex,
//       trackData,
//       playbackSpeed,
//       map,
//       setCurrentIndex,
//       setIsPlaying,
//       interpolateDirection,
//     ]);

//     // Update popup on pause to reflect current interpolated state
//     useEffect(() => {
//       if (isPlaying || !markerRef.current || !trackData[currentIndex]) return;

//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!endPoint) return;

//       const progress = pausedProgressRef.current;
//       const interpolatedDirection = interpolateDirection(
//         startPoint.direction || 0,
//         endPoint.direction || 0,
//         progress
//       );
//       const currentSpeed = lerp(
//         startPoint.speed || 0,
//         endPoint.speed || 0,
//         progress
//       );
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       const timeElapsed = timeDiff * progress;
//       const currentTime = new Date(
//         new Date(startPoint.msg_timestamp).getTime() + timeElapsed
//       ).toLocaleString();
//       const currentIgnition =
//         progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//       const content = `
//         <div style="min-width: 180px; font-size: 14px;">
//           <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//           <table style="width: 100%; font-size: 13px;">
//             <tbody>
//               <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                 startPoint.vehicle_no
//               }</td></tr>
//               <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//               <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                 1
//               )} km/h</td></tr>
//               <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                 interpolatedDirection
//               )}°</td></tr>
//               <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//             </tbody>
//           </table>
//         </div>
//       `;
//       const popup = markerRef.current.getPopup();
//       if (popup) {
//         popup.setContent(content);
//       } else {
//         markerRef.current.bindPopup(content);
//       }
//     }, [isPlaying, currentIndex, trackData, interpolateDirection]);

//     const initialDataPoint = trackData[currentIndex];
//     if (!initialDataPoint) return null;
//     return (
//       <Marker
//         ref={markerRef}
//         position={[initialDataPoint.latitude, initialDataPoint.longitude]}
//         icon={createRotatingTruckIcon(
//           initialDataPoint.direction || 0,
//           initialDataPoint.speed > 0
//         )}
//       />
//     );
//   };

//   // TripPlayer Component
//   const TripPlayer = ({
//     isPlaying,
//     onPlayPause,
//     onStop,
//     playbackSpeed,
//     setPlaybackSpeed,
//     trackData,
//     currentIndex,
//     setCurrentIndex,
//     vehicleName,
//     onClose,
//   }) => {
//     const [isDragging, setIsDragging] = useState(false);
//     const [position, setPosition] = useState({ x: 15, y: 15 });
//     const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//     const speedOptions = [
//       { value: 1, label: "1x" },
//       { value: 5, label: "5x" },
//       { value: 10, label: "10x" },
//       { value: 20, label: "20x" },
//       { value: 50, label: "50x" },
//     ];
//     const handleSliderChange = (e) =>
//       setCurrentIndex(parseInt(e.target.value, 10));
//     const handleSpeedChange = (e) =>
//       setPlaybackSpeed(parseFloat(e.target.value));
//     const startDrag = (e) => {
//       if (e.target.closest("button, select, input")) return;
//       e.preventDefault();
//       setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
//       setIsDragging(true);
//     };
//     useEffect(() => {
//       if (!isDragging) return;
//       const handleMouseMove = (e) => {
//         const newX = e.clientX - dragOffset.x;
//         const newY = e.clientY - dragOffset.y;
//         setPosition({ x: newX, y: newY });
//       };
//       const handleMouseUp = () => setIsDragging(false);
//       document.addEventListener("mousemove", handleMouseMove);
//       document.addEventListener("mouseup", handleMouseUp);
//       return () => {
//         document.removeEventListener("mousemove", handleMouseMove);
//         document.removeEventListener("mouseup", handleMouseUp);
//       };
//     }, [isDragging, dragOffset]);
//     return (
//       <div
//         className="track-player-overlay"
//         style={{
//           position: "absolute",
//           zIndex: 1000,
//           top: `${position.y}px`,
//           left: `${position.x}px`,
//         }}
//       >
//         <div
//           className="track-player-header"
//           onMouseDown={startDrag}
//           style={{ cursor: isDragging ? "grabbing" : "grab" }}
//         >
//           <h5>Trip Player</h5>
//           <button
//             onClick={onClose}
//             className="btn-close"
//             aria-label="Close"
//           ></button>
//         </div>
//         <div className="track-player-body">
//           <p className="mb-1">
//             <strong>{vehicleName || "Unknown"}</strong>
//           </p>
//           {trackData.length > 0 && trackData[currentIndex] && (
//             <p className="text-muted small mb-2">
//               {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
//             </p>
//           )}
//           <input
//             type="range"
//             className="form-range"
//             min="0"
//             max={trackData.length > 0 ? trackData.length - 1 : 0}
//             value={currentIndex}
//             onChange={handleSliderChange}
//             disabled={!trackData.length}
//           />
//           <div className="d-flex justify-content-between align-items-center mt-2">
//             <div className="d-flex gap-1">
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-rewind"></i>
//               </button>
//               <button
//                 className={`btn btn-sm ${
//                   isPlaying ? "btn-warning" : "btn-success"
//                 }`}
//                 onClick={onPlayPause}
//                 disabled={!trackData.length}
//               >
//                 <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-danger"
//                 onClick={onStop}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-stop"></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() =>
//                   setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
//                 }
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-fast-forward"></i>
//               </button>
//             </div>
//             <select
//               className="form-select form-select-sm"
//               value={playbackSpeed}
//               onChange={handleSpeedChange}
//               style={{ width: "90px" }}
//             >
//               {speedOptions.map((opt) => (
//                 <option key={opt.value} value={opt.value}>
//                   {opt.label}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Memoized map layers
//   const mapLayers = useMemo(() => {
//     if (!routeCoordinates.length || !tripDetails) return null;

//     const start = routeCoordinates[0];
//     const end = routeCoordinates[routeCoordinates.length - 1];

//     return (
//       <>
//         {/* Planned Route (Red) */}
//         <Polyline
//           positions={routeCoordinates}
//           color="#d32f2f"
//           weight={dynamicRouteWidth}
//           opacity={0.9}
//         />

//         {/* GPS Messages Route (Blue ) */}
//         {messagesRoute.length > 0 && (
//           <Polyline
//             positions={messagesRoute}
//             color="#1976d2"
//             weight={4}
//             // dashArray="10, 10"
//             opacity={0.7}
//           />
//         )}

//         {/* Live Route Trail (Green) */}
//         {liveRoute.length > 1 && sheet?.status !== "completed" && (
//           <Polyline
//             positions={liveRoute}
//             color="#00c853"
//             weight={6}
//             opacity={0.9}
//           />
//         )}

//         {/* Start & End Markers */}
//         <Marker position={start} icon={startIcon}>
//           <Popup>
//             <b>Start Location</b>
//             <br />
//             {tripDetails.source_id}
//           </Popup>
//         </Marker>

//         <Marker position={end} icon={endIcon}>
//           <Popup>
//             <b>Destination</b>
//             <br />
//             {tripDetails.destination_id}
//           </Popup>
//         </Marker>

//         {/* Live Truck Marker - only for non-completed */}
//         {livePosition && sheet?.status !== "completed" && (
//           <>
//             <Circle
//               center={livePosition}
//               radius={currentSpeed === 0 ? 40 : 40}
//               pathOptions={{
//                 color: currentSpeed === 0 ? "red" : "green",
//                 fillColor: currentSpeed === 0 ? "red" : "green",
//                 fillOpacity: 0.3,
//                 weight: 2,
//               }}
//             />
//             <Marker
//               position={livePosition}
//               icon={createRotatingTruckIcon(currentDirection, currentSpeed > 0)}
//             >
//               <Popup>
//                 <div style={{ minWidth: 180, fontSize: 14 }}>
//                   <p
//                     style={{
//                       margin: "0 0 8px",
//                       fontWeight: "bold",
//                       color: "#333",
//                     }}
//                   >
//                     🚚 Live Vehicle Status
//                   </p>

//                   <table style={{ width: "100%", fontSize: 13 }}>
//                     <tbody>
//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Vehicle</td>
//                         <td>{tripDetails.vehicleNo}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Latitude</td>
//                         <td>{livePosition[0].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Longitude</td>
//                         <td>{livePosition[1].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Speed
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentSpeed} km/h
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Direction
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentDirection}°
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </Popup>
//             </Marker>
//           </>
//         )}

//         {/* Trip Playback Marker */}
//         {showTripPlayer && historicalMessages.length > 0 && (
//           <TripPlayback
//             trackData={historicalMessages}
//             currentIndex={currentPlaybackIndex}
//             isPlaying={isPlayingPlayback}
//             playbackSpeed={playbackSpeed}
//             setCurrentIndex={setCurrentPlaybackIndex}
//             setIsPlaying={setIsPlayingPlayback}
//           />
//         )}
//       </>
//     );
//   }, [
//     routeCoordinates,
//     messagesRoute,
//     liveRoute,
//     tripDetails,
//     dynamicRouteWidth,
//     livePosition,
//     sheet,
//     currentSpeed,
//     currentDirection,
//     showTripPlayer,
//     historicalMessages,
//     currentPlaybackIndex,
//     isPlayingPlayback,
//     playbackSpeed,
//   ]);

//   const sidebarContent = () => {
//     if (loading) {
//       return (
//         <div className="text-center p-5">
//           <img src={LoaderGif} alt="Loading..." width={60} />
//           <p className="mt-3">Loading trip details...</p>
//         </div>
//       );
//     }

//     if (error) {
//       return (
//         <div className="p-4 text-center">
//           <p className="text-danger fw-bold">{error}</p>
//           <button
//             className="btn btn-primary mt-3"
//             onClick={() => navigate("/trips")}
//           >
//             Go Back to Trips
//           </button>
//         </div>
//       );
//     }

//     return (
//       <div className="p-3">
//         <div
//           className="shadow-sm rounded p-3 mb-3"
//           style={{
//             background: "#f8f9fa",
//             borderLeft: "5px solid #00a938",
//           }}
//         >
//           <h5 className="fw-bold mb-0">📄 Trip Details</h5>
//           <small className="text-muted">Detailed trip information</small>
//         </div>

//         <table
//           className="table table-hover table-striped table-bordered rounded shadow-sm"
//           style={{ background: "white", overflow: "hidden" }}
//         >
//           <tbody>
//             <tr>
//               <th className="bg-light fw-bold" style={{ width: "40%" }}>
//                 Challan No
//               </th>
//               <td className="fw-semibold">{tripDetails.truck_sheet_no}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Vehicle</th>
//               <td className="fw-semibold">{tripDetails.vehicleNo}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source ID</th>
//               <td>{tripDetails.source_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source Location</th>
//               <td>{sheet.sourceLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination ID</th>
//               <td>{tripDetails.destination_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination Location</th>
//               <td>{sheet.destinationLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Distance</th>
//               <td className="text-primary fw-bold">
//                 {(tripDetails.route_distance / 1000).toFixed(1)} km
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Duration</th>
//               <td className="fw-semibold">
//                 {(() => {
//                   const totalSeconds = tripDetails.route_duration;

//                   const hours = Math.floor(totalSeconds / 3600);
//                   const minutes = Math.floor((totalSeconds % 3600) / 60);
//                   const seconds = Math.floor(totalSeconds % 60);

//                   return `${hours > 0 ? hours + " hr " : ""}${
//                     minutes > 0 ? minutes + " min " : ""
//                   }${seconds > 0 ? seconds + " sec" : ""}`;
//                 })()}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">ETA</th>
//               <td>{tripDetails.eta || "N/A"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Name</th>
//               <td>{sheet.driverName || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Phone</th>
//               <td className="fw-semibold text-success">
//                 {sheet.driverNo || "-"}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Items</th>
//               <td>{sheet.item || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Quantity</th>
//               <td>{sheet.qty || "-"}</td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Width</th>
//               <td>{tripDetails.width || "-"} m</td>
//             </tr>
//             {sheet?.status === "completed" && historicalMessages.length > 0 && (
//               <tr>
//                 <th className="bg-light fw-bold">Historical Track</th>
//                 <td>
//                   <button
//                     className="btn btn-success btn-sm"
//                     onClick={() => {
//                       setShowTripPlayer(true);
//                       setCurrentPlaybackIndex(0);
//                       setIsPlayingPlayback(false);
//                     }}
//                   >
//                     Play Track
//                   </button>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     );
//   };

//   return (
//     <div className="monitoring-container">
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {/* Sidebar */}
//         {isSidebarVisible && (
//           <>
//             <div
//               className="sidebar-container bg-white shadow-sm"
//               style={{
//                 width: `${leftWidth}%`,
//                 minWidth: "300px",
//                 transition: isResizing ? "none" : "width 0.25s ease",
//                 overflowY: "auto",
//               }}
//             >
//               {sidebarContent()}
//             </div>

//             <div
//               className="resizer-line"
//               onMouseDown={handleMouseDown}
//               style={{ cursor: "col-resize" }}
//             />
//           </>
//         )}

//         {/* Map */}
//         <div
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             transition: isResizing ? "none" : "width 0.25s ease",
//             position: "relative",
//           }}
//         >
//           <MapComponent
//             center={[20.5937, 78.9629]}
//             zoom={5}
//             isSidebarVisible={isSidebarVisible}
//             mapRef={mapRef}
//           >
//             {mapLayers}
//           </MapComponent>
//           {showTripPlayer && sheet?.status === "completed" && (
//             <TripPlayer
//               isPlaying={isPlayingPlayback}
//               onPlayPause={() => setIsPlayingPlayback(!isPlayingPlayback)}
//               onStop={() => {
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//               playbackSpeed={playbackSpeed}
//               setPlaybackSpeed={setPlaybackSpeed}
//               trackData={historicalMessages}
//               currentIndex={currentPlaybackIndex}
//               setCurrentIndex={setCurrentPlaybackIndex}
//               vehicleName={tripDetails?.vehicleNo}
//               onClose={() => {
//                 setShowTripPlayer(false);
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//             />
//           )}
//         </div>
//       </div>

//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default TripReport;

// Server backup//
////////////////////////////////////////////////////////
///////////////////////////////////////////////////////
// import React, {
//   useState,
//   useRef,
//   useMemo,
//   useEffect,
//   useCallback,
// } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { Polyline, Marker, Popup, Circle, useMap } from "react-leaflet";
// import L from "leaflet";
// import MapComponent from "./MapComponent";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import "../styles/Geofence.css";
// import LoaderGif from "../assets/images/loading.gif";
// import { formatInTimeZone } from "date-fns-tz";

// // Icons
// import startFlagIcon from "../assets/images/location2.png";
// import finishFlagIcon from "../assets/images/location4.png";
// import truckicon from "../assets/images/icon-library/icon.png";
// import online from "../assets/images/icon-library/icon.png";

// const startIcon = L.icon({
//   iconUrl: startFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const endIcon = L.icon({
//   iconUrl: finishFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });

// const formatIST = (date) => {
//   return formatInTimeZone(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
// };

// // Add this function outside the component or inside useCallback
// const createRotatingTruckIcon = (direction = 0, isMoving = true) => {
//   const rotation = direction;

//   return L.divIcon({
//     html: `
//           <div style="
//             transform: rotate(${rotation}deg);
//             transform-origin: center;
//             width: 50px;
//             height: 50px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//           ">
//             <img src="${truckicon}" alt="truck" style="
//               width: 44px;
//               height: 44px;
//               filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
//             " />
//           </div>
//         `,
//     className: "custom-truck-marker",
//     iconSize: [50, 60],
//     iconAnchor: [25, 25], // bottom center of the icon
//     popupAnchor: [0, -50],
//   });
// };

// const lerp = (a, b, t) => a + (b - a) * t;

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

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://184.168.124.219:8005";

// const TripReport = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { challanNo, sheet } = location.state || {};

//   const [tripDetails, setTripDetails] = useState(null);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [messagesRoute, setMessagesRoute] = useState([]);
//   const [historicalMessages, setHistoricalMessages] = useState([]);
//   const [livePosition, setLivePosition] = useState(null);
//   const [liveRoute, setLiveRoute] = useState([]);
//   const [currentSpeed, setCurrentSpeed] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [apiToken, setApiToken] = useState("");

//   const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);

//   const [currentDirection, setCurrentDirection] = useState(0);

//   // New state for diversion alerts
//   const [diversionAlerts, setDiversionAlerts] = useState([]);
//   const [currentAlertPage, setCurrentAlertPage] = useState(1);
//   const [alertsLoading, setAlertsLoading] = useState(false);
//   const alertsPerPage = 10;

//   // Playback states
//   const [showTripPlayer, setShowTripPlayer] = useState(false);
//   const [isPlayingPlayback, setIsPlayingPlayback] = useState(false);
//   const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState(0);
//   const [playbackSpeed, setPlaybackSpeed] = useState(0.1);

//   const containerRef = useRef(null);
//   const mapRef = useRef(null);

//   // Get token
//   useEffect(() => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const token = userData?.api_token;
//     if (token) setApiToken(token);
//   }, []);

//   // Reset alert page when alerts change
//   useEffect(() => {
//     setCurrentAlertPage(1);
//   }, [diversionAlerts]);

//   // Dynamic route width based on zoom
//   const calculateWidth = useCallback(
//     (zoom) => {
//       if (!tripDetails) return 3;
//       const minZoom = 5;
//       const maxZoom = 18;
//       const minWidth = 3;
//       const maxWidth = tripDetails.width || 25;
//       if (zoom <= minZoom) return minWidth;
//       if (zoom >= maxZoom) return maxWidth;
//       const ratio = (zoom - minZoom) / (maxZoom - minZoom);
//       return Math.round(minWidth + (maxWidth - minWidth) * ratio);
//     },
//     [tripDetails]
//   );

//   // Fetch main trip route
//   const fetchRouteData = useCallback(async (tsNo) => {
//     setLoading(true);
//     try {
//       const response = await api.get(
//         `/trucksheet/route/list?challanNo=${tsNo}`
//       );

//       if (
//         response.data?.status === "success" &&
//         response.data?.data?.length > 0
//       ) {
//         const d = response.data.data[0];
//         setTripDetails(d);

//         const coords = JSON.parse(d.route_coords);
//         setRouteCoordinates(coords);

//         if (mapRef.current && coords.length > 0) {
//           mapRef.current.fitBounds(L.latLngBounds(coords), {
//             padding: [50, 50],
//           });
//         }
//       } else {
//         throw new Error("No route data found.");
//       }
//     } catch (err) {
//       setError(err.message || "Failed to load route");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   // New function to fetch diversion alerts for specific challanNo
//   const fetchDiversionAlerts = useCallback(async (challanNo) => {
//     if (!challanNo) return;
//     setAlertsLoading(true);
//     try {
//       const params = new URLSearchParams();
//       params.append("challanNo", challanNo);
//       params.append("page", 1);
//       params.append("page_size", 100); // Fetch up to 100 alerts for the report

//       const res = await api.get(
//         `vehicle/deviation_alerts?${params.toString()}`
//       );
//       let data = [];

//       if (res.data?.status === "success") {
//         data = res.data.data || [];
//       } else if (Array.isArray(res.data)) {
//         data = res.data;
//       }

//       // Sort by timestamp desc
//       data = data.sort((a, b) => {
//         const timeA = a.timestamp ? new Date(a.timestamp) : 0;
//         const timeB = b.timestamp ? new Date(b.timestamp) : 0;
//         return timeB - timeA;
//       });

//       setDiversionAlerts(data);
//     } catch (err) {
//       console.error("Error fetching diversion alerts:", err);
//       setDiversionAlerts([]);
//     } finally {
//       setAlertsLoading(false);
//     }
//   }, []);

//   // Fetch historical GPS messages route
//   const fetchMessagesRoute = useCallback(
//     async (vehicleNo, createdAt) => {
//       try {
//         const body = {
//           vehicle_no: vehicleNo,
//           limit: 0,
//           from_datetime: formatIST(createdAt),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data.data?.length > 0) {
//           const processed = data.data
//             .map((p, index) => ({
//               ...p,
//               s_no: index + 1,
//               latitude: parseFloat(p.latitude),
//               longitude: parseFloat(p.longitude),
//               time: new Date(p.msg_timestamp).toLocaleString(),
//               ignition: p.ignition === 1 ? "On" : "Off",
//               direction: parseFloat(p.direction) || 0,
//             }))
//             .sort(
//               (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp)
//             );
//           setHistoricalMessages(processed);
//           const coords = processed.map((p) => [p.latitude, p.longitude]);
//           setMessagesRoute(coords);
//         }
//       } catch (err) {
//         console.error("Messages route error:", err);
//       }
//     },
//     [apiToken]
//   );

//   // Initial load
//   useEffect(() => {
//     if (challanNo) {
//       fetchRouteData(challanNo);
//     } else {
//       setError("No trip selected.");
//       setLoading(false);
//     }
//   }, [challanNo, fetchRouteData]);

//   // Fetch diversion alerts when tripDetails are loaded
//   useEffect(() => {
//     if (tripDetails?.truck_sheet_no) {
//       fetchDiversionAlerts(tripDetails.truck_sheet_no);
//     }
//   }, [tripDetails, fetchDiversionAlerts]);

//   //  privious trip routes load
//   useEffect(() => {
//     if (tripDetails?.vehicleNo && tripDetails?.created_at) {
//       fetchMessagesRoute(tripDetails.vehicleNo, tripDetails.created_at);
//     }
//   }, [tripDetails, fetchMessagesRoute]);

//   // Live tracking on every 3 seconds - only for non-completed trips
//   useEffect(() => {
//     if (sheet?.status === "completed" || !tripDetails?.vehicleNo || !apiToken)
//       return;

//     let lastTimestamp = tripDetails.created_at;

//     const fetchLivePoint = async () => {
//       try {
//         const body = {
//           vehicle_no: tripDetails.vehicleNo,
//           limit: 1,
//           from_datetime: formatIST(lastTimestamp),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data?.data?.length === 0) return;

//         const p = data.data[0];
//         const newPos = [parseFloat(p.latitude), parseFloat(p.longitude)];

//         const newDirection = parseFloat(p.direction) || 0;
//         setCurrentDirection(newDirection);
//         setCurrentSpeed(p.speed || p.velocity || 0);

//         setCurrentSpeed(p.speed || p.velocity || 0);

//         // Avoid duplicate or tiny movements
//         setLiveRoute((prev) => {
//           if (prev.length > 0) {
//             const last = prev[prev.length - 1];
//             const dist = Math.hypot(last[0] - newPos[0], last[1] - newPos[1]);
//             if (dist < 0.00008) return prev; // igniring small movements
//           }
//           const updated = [...prev, newPos];
//           return updated.slice(-300);
//         });

//         setLivePosition((prev) => {
//           if (!prev) return newPos;

//           let start = prev;
//           let end = newPos;
//           let startTime = performance.now();
//           let duration = 1200;

//           const animate = (now) => {
//             const t = Math.min((now - startTime) / duration, 1);

//             const lat = lerp(start[0], end[0], t);
//             const lng = lerp(start[1], end[1], t);

//             const animated = [lat, lng];

//             // update marker every frame
//             setLivePosition(animated);

//             if (t < 1) requestAnimationFrame(animate);
//           };

//           requestAnimationFrame(animate);

//           return prev;
//         });

//         lastTimestamp = p.msg_timestamp;

//         // Smooth camera follow
//         if (mapRef.current) {
//           const map = mapRef.current;
//           const lastCenter = map.getCenter();
//           const dist = map.distance(lastCenter, L.latLng(newPos));

//           if (dist > 50) {
//             map.panTo(newPos, { animate: true, duration: 1.5 });
//           }
//         }
//       } catch (error) {
//         console.error("Live tracking error:", error);
//       }
//     };

//     fetchLivePoint();
//     const interval = setInterval(fetchLivePoint, 3000);

//     return () => clearInterval(interval);
//   }, [tripDetails, apiToken, sheet]);

//   // Update route width on zoom
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map) return;

//     const onZoom = () => {
//       setDynamicRouteWidth(calculateWidth(map.getZoom()));
//     };

//     onZoom();
//     map.on("zoomend", onZoom);

//     return () => map.off("zoomend", onZoom);
//   }, [calculateWidth]);

//   // Resizer logic
//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);

//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);

//     const handleMove = (e) => {
//       const dx = e.clientX - startX;
//       let newWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       newWidth = Math.max(25, Math.min(60, newWidth));
//       setLeftWidth(newWidth);
//     };

//     const stopResize = () => {
//       setIsResizing(false);
//       document.removeEventListener("mousemove", handleMove);
//       document.removeEventListener("mouseup", stopResize);
//     };

//     document.addEventListener("mousemove", handleMove);
//     document.addEventListener("mouseup", stopResize);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible((prev) => !prev);
//   };

//   // TripPlayback Component
//   const TripPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
//   }) => {
//     const map = useMap();
//     const animationFrameRef = useRef(null);
//     const markerRef = useRef(null);
//     const frameCountRef = useRef(0);
//     const pausedProgressRef = useRef(0);
//     const prevIndexRef = useRef(-1);

//     const interpolateDirection = useCallback((start, end, t) => {
//       let delta = end - start;
//       delta = ((delta + 180) % 360) - 180;
//       return (start + delta * t + 360) % 360;
//     }, []);

//     useEffect(() => {
//       if (currentIndex !== prevIndexRef.current) {
//         pausedProgressRef.current = 0;
//         prevIndexRef.current = currentIndex;
//       }

//       if (markerRef.current && trackData[currentIndex]) {
//         const point = trackData[currentIndex];
//         const content = `
//           <div style="min-width: 180px; font-size: 14px;">
//             <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Vehicle Status</p>
//             <table style="width: 100%; font-size: 13px;">
//               <tbody>
//                 <tr><td style="font-weight: 600;">Vehicle</td><td>${point.vehicle_no}</td></tr>
//                 <tr><td style="font-weight: 600;">Time</td><td>${point.time}</td></tr>
//                 <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${point.speed} km/h</td></tr>
//                 <tr><td style="font-weight: 600;">Direction </td><td style="color: #2e7d32; font-weight: bold;"><span style="margin-left:4px;"></span>${point.direction}°</td></tr>
//                 <tr><td style="font-weight: 600;">Ignition</td><td>${point.ignition}</td></tr>
//               </tbody>
//             </table>
//           </div>
//         `;
//         markerRef.current.bindPopup(content);
//         markerRef.current.setIcon(
//           createRotatingTruckIcon(point.direction || 0, point.speed > 0)
//         );
//       }
//     }, [currentIndex, trackData, interpolateDirection]);

//     useEffect(() => {
//       if (!isPlaying || currentIndex >= trackData.length - 1) {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//         return;
//       }
//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!startPoint?.latitude || !endPoint?.latitude) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       if (timeDiff <= 0) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const animationDuration = timeDiff / playbackSpeed;
//       let startTime = null;
//       const animate = (timestamp) => {
//         if (!startTime) {
//           startTime = timestamp;
//           if (pausedProgressRef.current > 0) {
//             startTime -= pausedProgressRef.current * animationDuration;
//             const initProgress = pausedProgressRef.current;
//             const lat = lerp(
//               startPoint.latitude,
//               endPoint.latitude,
//               initProgress
//             );
//             const lng = lerp(
//               startPoint.longitude,
//               endPoint.longitude,
//               initProgress
//             );
//             const initDirection = interpolateDirection(
//               startPoint.direction || 0,
//               endPoint.direction || 0,
//               initProgress
//             );
//             const initSpeed = lerp(
//               startPoint.speed || 0,
//               endPoint.speed || 0,
//               initProgress
//             );
//             if (markerRef.current) {
//               markerRef.current.setLatLng([lat, lng]);
//               markerRef.current.setIcon(
//                 createRotatingTruckIcon(initDirection, initSpeed > 0)
//               );
//             }
//           }
//         }
//         const progress = Math.min(
//           1,
//           (timestamp - startTime) / animationDuration
//         );
//         pausedProgressRef.current = progress;
//         const lat =
//           startPoint.latitude +
//           (endPoint.latitude - startPoint.latitude) * progress;
//         const lng =
//           startPoint.longitude +
//           (endPoint.longitude - startPoint.longitude) * progress;

//         const interpolatedDirection = interpolateDirection(
//           startPoint.direction || 0,
//           endPoint.direction || 0,
//           progress
//         );
//         const currentSpeed = lerp(
//           startPoint.speed || 0,
//           endPoint.speed || 0,
//           progress
//         );
//         const timeElapsed = timeDiff * progress;
//         const currentTime = new Date(
//           new Date(startPoint.msg_timestamp).getTime() + timeElapsed
//         ).toLocaleString();
//         const currentIgnition =
//           progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//         if (markerRef.current) {
//           markerRef.current.setLatLng([lat, lng]);
//           markerRef.current.setIcon(
//             createRotatingTruckIcon(interpolatedDirection, currentSpeed > 0)
//           );
//         }
//         map.panTo([lat, lng], { animate: false, duration: 0 });

//         // Update popup content periodically if popup exists
//         frameCountRef.current += 1;
//         if (frameCountRef.current % 6 === 0) {
//           // ~100ms update
//           const popup = markerRef.current?.getPopup();
//           if (popup) {
//             const content = `
//               <div style="min-width: 180px; font-size: 14px;">
//                 <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//                 <table style="width: 100%; font-size: 13px;">
//                   <tbody>
//                     <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                       startPoint.vehicle_no
//                     }</td></tr>
//                     <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//                     <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                       1
//                     )} km/h</td></tr>
//                     <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                       interpolatedDirection
//                     )}°</td></tr>
//                     <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//                   </tbody>
//                 </table>
//               </div>
//             `;
//             popup.setContent(content);
//           }
//         }

//         if (progress >= 1) {
//           const nextIndex = currentIndex + 1;
//           setCurrentIndex(nextIndex);
//           if (nextIndex >= trackData.length - 1) {
//             setIsPlaying(false);
//           }
//         } else {
//           animationFrameRef.current = requestAnimationFrame(animate);
//         }
//       };
//       animationFrameRef.current = requestAnimationFrame(animate);
//       return () => {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//       };
//     }, [
//       isPlaying,
//       currentIndex,
//       trackData,
//       playbackSpeed,
//       map,
//       setCurrentIndex,
//       setIsPlaying,
//       interpolateDirection,
//     ]);

//     // Update popup on pause to reflect current interpolated state
//     useEffect(() => {
//       if (isPlaying || !markerRef.current || !trackData[currentIndex]) return;

//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!endPoint) return;

//       const progress = pausedProgressRef.current;
//       const interpolatedDirection = interpolateDirection(
//         startPoint.direction || 0,
//         endPoint.direction || 0,
//         progress
//       );
//       const currentSpeed = lerp(
//         startPoint.speed || 0,
//         endPoint.speed || 0,
//         progress
//       );
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       const timeElapsed = timeDiff * progress;
//       const currentTime = new Date(
//         new Date(startPoint.msg_timestamp).getTime() + timeElapsed
//       ).toLocaleString();
//       const currentIgnition =
//         progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//       const content = `
//         <div style="min-width: 180px; font-size: 14px;">
//           <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//           <table style="width: 100%; font-size: 13px;">
//             <tbody>
//               <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                 startPoint.vehicle_no
//               }</td></tr>
//               <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//               <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                 1
//               )} km/h</td></tr>
//               <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                 interpolatedDirection
//               )}°</td></tr>
//               <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//             </tbody>
//           </table>
//         </div>
//       `;
//       const popup = markerRef.current.getPopup();
//       if (popup) {
//         popup.setContent(content);
//       } else {
//         markerRef.current.bindPopup(content);
//       }
//     }, [isPlaying, currentIndex, trackData, interpolateDirection]);

//     const initialDataPoint = trackData[currentIndex];
//     if (!initialDataPoint) return null;
//     return (
//       <Marker
//         ref={markerRef}
//         position={[initialDataPoint.latitude, initialDataPoint.longitude]}
//         icon={createRotatingTruckIcon(
//           initialDataPoint.direction || 0,
//           initialDataPoint.speed > 0
//         )}
//       />
//     );
//   };

//   // TripPlayer Component
//   const TripPlayer = ({
//     isPlaying,
//     onPlayPause,
//     onStop,
//     playbackSpeed,
//     setPlaybackSpeed,
//     trackData,
//     currentIndex,
//     setCurrentIndex,
//     vehicleName,
//     onClose,
//   }) => {
//     const [isDragging, setIsDragging] = useState(false);
//     const [position, setPosition] = useState({ x: 15, y: 15 });
//     const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//     const speedOptions = [
//       { value: 1, label: "1x" },
//       { value: 5, label: "5x" },
//       { value: 10, label: "10x" },
//       { value: 25, label: "25x" },
//       { value: 50, label: "50x" },
//       { value: 100, label: "100x" },
//       { value: 200, label: "200x" },
//     ];
//     const handleSliderChange = (e) =>
//       setCurrentIndex(parseInt(e.target.value, 10));
//     const handleSpeedChange = (e) =>
//       setPlaybackSpeed(parseFloat(e.target.value));
//     const startDrag = (e) => {
//       if (e.target.closest("button, select, input")) return;
//       e.preventDefault();
//       setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
//       setIsDragging(true);
//     };
//     useEffect(() => {
//       if (!isDragging) return;
//       const handleMouseMove = (e) => {
//         const newX = e.clientX - dragOffset.x;
//         const newY = e.clientY - dragOffset.y;
//         setPosition({ x: newX, y: newY });
//       };
//       const handleMouseUp = () => setIsDragging(false);
//       document.addEventListener("mousemove", handleMouseMove);
//       document.addEventListener("mouseup", handleMouseUp);
//       return () => {
//         document.removeEventListener("mousemove", handleMouseMove);
//         document.removeEventListener("mouseup", handleMouseUp);
//       };
//     }, [isDragging, dragOffset]);
//     return (
//       <div
//         className="track-player-overlay"
//         style={{
//           position: "absolute",
//           zIndex: 1000,
//           top: `${position.y}px`,
//           left: `${position.x}px`,
//         }}
//       >
//         <div
//           className="track-player-header"
//           onMouseDown={startDrag}
//           style={{ cursor: isDragging ? "grabbing" : "grab" }}
//         >
//           <h5>Trip Player</h5>
//           <button
//             onClick={onClose}
//             className="btn-close"
//             aria-label="Close"
//           ></button>
//         </div>
//         <div className="track-player-body">
//           <p className="mb-1">
//             <strong>{vehicleName || "Unknown"}</strong>
//           </p>
//           {trackData.length > 0 && trackData[currentIndex] && (
//             <p className="text-muted small mb-2">
//               {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
//             </p>
//           )}
//           <input
//             type="range"
//             className="form-range"
//             min="0"
//             max={trackData.length > 0 ? trackData.length - 1 : 0}
//             value={currentIndex}
//             onChange={handleSliderChange}
//             disabled={!trackData.length}
//           />
//           <div className="d-flex justify-content-between align-items-center mt-2">
//             <div className="d-flex gap-1">
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-rewind"></i>
//               </button>
//               <button
//                 className={`btn btn-sm ${
//                   isPlaying ? "btn-warning" : "btn-success"
//                 }`}
//                 onClick={onPlayPause}
//                 disabled={!trackData.length}
//               >
//                 <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-danger"
//                 onClick={onStop}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-stop"></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() =>
//                   setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
//                 }
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-fast-forward"></i>
//               </button>
//             </div>
//             <select
//               className="form-select form-select-sm"
//               value={playbackSpeed}
//               onChange={handleSpeedChange}
//               style={{ width: "90px" }}
//             >
//               {speedOptions.map((opt) => (
//                 <option key={opt.value} value={opt.value}>
//                   {opt.label}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Memoized map layers
//   const mapLayers = useMemo(() => {
//     if (!routeCoordinates.length || !tripDetails) return null;

//     const start = routeCoordinates[0];
//     const end = routeCoordinates[routeCoordinates.length - 1];

//     return (
//       <>
//         {/* Planned Route (Red) */}
//         <Polyline
//           positions={routeCoordinates}
//           color="#d32f2f"
//           weight={dynamicRouteWidth}
//           opacity={0.9}
//         />

//         {/* GPS Messages Route (Blue ) */}
//         {messagesRoute.length > 0 && (
//           <Polyline
//             positions={messagesRoute}
//             color="#1976d2"
//             weight={4}
//             // dashArray="10, 10"
//             opacity={0.7}
//           />
//         )}

//         {/* Live Route Trail (Green) */}
//         {liveRoute.length > 1 && sheet?.status !== "completed" && (
//           <Polyline
//             positions={liveRoute}
//             color="#00c853"
//             weight={6}
//             opacity={0.9}
//           />
//         )}

//         {/* Start & End Markers */}
//         <Marker position={start} icon={startIcon}>
//           <Popup>
//             <b>Start Location</b>
//             <br />
//             {tripDetails.source_id}
//           </Popup>
//         </Marker>

//         <Marker position={end} icon={endIcon}>
//           <Popup>
//             <b>Destination</b>
//             <br />
//             {tripDetails.destination_id}
//           </Popup>
//         </Marker>

//         {/* Live Truck Marker - only for non-completed */}
//         {livePosition && sheet?.status !== "completed" && (
//           <>
//             <Circle
//               center={livePosition}
//               radius={currentSpeed === 0 ? 40 : 40}
//               pathOptions={{
//                 color: currentSpeed === 0 ? "red" : "green",
//                 fillColor: currentSpeed === 0 ? "red" : "green",
//                 fillOpacity: 0.3,
//                 weight: 2,
//               }}
//             />
//             <Marker
//               position={livePosition}
//               icon={createRotatingTruckIcon(currentDirection, currentSpeed > 0)}
//             >
//               <Popup>
//                 <div style={{ minWidth: 180, fontSize: 14 }}>
//                   <p
//                     style={{
//                       margin: "0 0 8px",
//                       fontWeight: "bold",
//                       color: "#333",
//                     }}
//                   >
//                     🚚 Live Vehicle Status
//                   </p>

//                   <table style={{ width: "100%", fontSize: 13 }}>
//                     <tbody>
//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Vehicle</td>
//                         <td>{tripDetails.vehicleNo}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Latitude</td>
//                         <td>{livePosition[0].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Longitude</td>
//                         <td>{livePosition[1].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Speed
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentSpeed} km/h
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Direction
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentDirection}°
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </Popup>
//             </Marker>
//           </>
//         )}

//         {/* Trip Playback Marker */}
//         {showTripPlayer && historicalMessages.length > 0 && (
//           <TripPlayback
//             trackData={historicalMessages}
//             currentIndex={currentPlaybackIndex}
//             isPlaying={isPlayingPlayback}
//             playbackSpeed={playbackSpeed}
//             setCurrentIndex={setCurrentPlaybackIndex}
//             setIsPlaying={setIsPlayingPlayback}
//           />
//         )}
//       </>
//     );
//   }, [
//     routeCoordinates,
//     messagesRoute,
//     liveRoute,
//     tripDetails,
//     dynamicRouteWidth,
//     livePosition,
//     sheet,
//     currentSpeed,
//     currentDirection,
//     showTripPlayer,
//     historicalMessages,
//     currentPlaybackIndex,
//     isPlayingPlayback,
//     playbackSpeed,
//   ]);

//   const sidebarContent = () => {
//     if (loading) {
//       return (
//         <div className="text-center p-5">
//           <img src={LoaderGif} alt="Loading..." width={60} />
//           <p className="mt-3">Loading trip details...</p>
//         </div>
//       );
//     }

//     if (error) {
//       return (
//         <div className="p-4 text-center">
//           <p className="text-danger fw-bold">{error}</p>
//           <button
//             className="btn btn-primary mt-3"
//             onClick={() => navigate("/trips")}
//           >
//             Go Back to Trips
//           </button>
//         </div>
//       );
//     }

//     // Pagination logic for alerts
//     const indexOfLastAlert = currentAlertPage * alertsPerPage;
//     const indexOfFirstAlert = indexOfLastAlert - alertsPerPage;
//     const currentAlerts = diversionAlerts.slice(
//       indexOfFirstAlert,
//       indexOfLastAlert
//     );
//     const totalPages = Math.ceil(diversionAlerts.length / alertsPerPage);

//     return (
//       <div className="p-3">
//         <div
//           className="shadow-sm rounded p-3 mb-3"
//           style={{
//             background: "#f8f9fa",
//             borderLeft: "5px solid #00a938",
//           }}
//         >
//           <h5 className="fw-bold mb-0">📄 Trip Details</h5>
//           <small className="text-muted">Detailed trip information</small>
//         </div>

//         <table
//           className="table table-hover table-striped table-bordered rounded shadow-sm"
//           style={{ background: "white", overflow: "hidden" }}
//         >
//           <tbody>
//             <tr>
//               <th className="bg-light fw-bold" style={{ width: "40%" }}>
//                 Challan No
//               </th>
//               <td className="fw-semibold">{tripDetails.truck_sheet_no}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Vehicle</th>
//               <td className="fw-semibold">{tripDetails.vehicleNo}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source ID</th>
//               <td>{tripDetails.source_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Source Location</th>
//               <td>{sheet.sourceLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination ID</th>
//               <td>{tripDetails.destination_id}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Destination Location</th>
//               <td>{sheet.destinationLocation || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Distance</th>
//               <td className="text-primary fw-bold">
//                 {(tripDetails.route_distance / 1000).toFixed(1)} km
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Duration</th>
//               <td className="fw-semibold">
//                 {(() => {
//                   const totalSeconds = tripDetails.route_duration;

//                   const hours = Math.floor(totalSeconds / 3600);
//                   const minutes = Math.floor((totalSeconds % 3600) / 60);
//                   const seconds = Math.floor(totalSeconds % 60);

//                   return `${hours > 0 ? hours + " hr " : ""}${
//                     minutes > 0 ? minutes + " min " : ""
//                   }${seconds > 0 ? seconds + " sec" : ""}`;
//                 })()}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">ETA</th>
//               <td>{tripDetails.eta || "N/A"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Name</th>
//               <td>{sheet.driverName || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Driver Phone</th>
//               <td className="fw-semibold text-success">
//                 {sheet.driverNo || "-"}
//               </td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Items</th>
//               <td>{sheet.item || "-"}</td>
//             </tr>

//             <tr>
//               <th className="bg-light fw-bold">Quantity</th>
//               <td>{sheet.qty || "-"}</td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Width</th>
//               <td>{tripDetails.width || "-"} m</td>
//             </tr>
//             {sheet?.status === "completed" && historicalMessages.length > 0 && (
//               <tr>
//                 <th className="bg-light fw-bold">Historical Track</th>
//                 <td>
//                   <button
//                     className="btn btn-success btn-sm"
//                     onClick={() => {
//                       setShowTripPlayer(true);
//                       setCurrentPlaybackIndex(0);
//                       setIsPlayingPlayback(false);
//                     }}
//                   >
//                     Play Track
//                   </button>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* New Diversion Alerts Section */}
//         <div className="mt-4">
//           <div
//             className="shadow-sm rounded p-3 mb-3"
//             style={{
//               background:
//                 "linear-gradient(135deg, #ff9a8b 0%, #ff6b6b 50%, #ee5a52 100%)",
//               borderLeft: "5px solid #de1414", // Slightly warmer yellow for better harmony
//               color: "#ffffff", // White text for contrast
//             }}
//           >
//             <h6 className="fw-bold mb-0 text-danger">
//               ⚠️ Diversion Alerts ({diversionAlerts.length})
//             </h6>
//             <small className="text-light">
//               {" "}
//               {/* Switched to text-light for better visibility on gradient */}
//               Route deviation notifications for this trip
//             </small>
//           </div>
//           {alertsLoading ? (
//             <div className="text-center p-3">
//               <div className="spinner-border spinner-border-sm text-warning" />
//               <p className="mt-2 small text-muted">Loading alerts...</p>
//             </div>
//           ) : diversionAlerts.length > 0 ? (
//             <>
//               <div className="table-responsive">
//                 <table className="table table-sm table-hover">
//                   <thead className="table-warning">
//                     <tr>
//                       <th>Time</th>
//                       <th>Message</th>
//                       <th>Distance from Route (km)</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {currentAlerts.map((alert, index) => (
//                       <tr key={alert.id || index}>
//                         <td className="fw-semibold">
//                           {formatDisplayDateTime(alert.timestamp)}
//                         </td>
//                         <td>{alert.alert_message || "N/A"}</td>
//                         <td className="text-danger fw-bold">
//                           {alert.distance_from_route || "N/A"}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               {totalPages > 1 && (
//                 <div className="d-flex justify-content-between align-items-center mt-3">
//                   <div className="small text-muted">
//                     Showing {indexOfFirstAlert + 1} to{" "}
//                     {Math.min(indexOfLastAlert, diversionAlerts.length)} of{" "}
//                     {diversionAlerts.length} entries
//                   </div>
//                   <nav aria-label="Alert pagination">
//                     <ul className="pagination pagination-sm mb-0">
//                       <li
//                         className={`page-item ${
//                           currentAlertPage === 1 ? "disabled" : ""
//                         }`}
//                       >
//                         <button
//                           className="page-link"
//                           onClick={() =>
//                             setCurrentAlertPage((prev) => Math.max(prev - 1, 1))
//                           }
//                           disabled={currentAlertPage === 1}
//                         >
//                           Previous
//                         </button>
//                       </li>
//                       {Array.from({ length: totalPages }, (_, i) => i + 1).map(
//                         (page) => (
//                           <li
//                             key={page}
//                             className={`page-item ${
//                               currentAlertPage === page ? "active" : ""
//                             }`}
//                           >
//                             <button
//                               className="page-link"
//                               onClick={() => setCurrentAlertPage(page)}
//                             >
//                               {page}
//                             </button>
//                           </li>
//                         )
//                       )}
//                       <li
//                         className={`page-item ${
//                           currentAlertPage === totalPages ? "disabled" : ""
//                         }`}
//                       >
//                         <button
//                           className="page-link"
//                           onClick={() =>
//                             setCurrentAlertPage((prev) =>
//                               Math.min(prev + 1, totalPages)
//                             )
//                           }
//                           disabled={currentAlertPage === totalPages}
//                         >
//                           Next
//                         </button>
//                       </li>
//                     </ul>
//                   </nav>
//                 </div>
//               )}
//             </>
//           ) : (
//             <div className="text-center p-4 bg-light rounded">
//               <i className="fas fa-check-circle text-success fs-1 mb-2" />
//               <p className="text-muted mb-0">No diversion alerts found.</p>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="monitoring-container">
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {/* Sidebar */}
//         {isSidebarVisible && (
//           <>
//             <div
//               className="sidebar-container bg-white shadow-sm"
//               style={{
//                 width: `${leftWidth}%`,
//                 minWidth: "300px",
//                 transition: isResizing ? "none" : "width 0.25s ease",
//                 overflowY: "auto",
//               }}
//             >
//               {sidebarContent()}
//             </div>

//             <div
//               className="resizer-line"
//               onMouseDown={handleMouseDown}
//               style={{ cursor: "col-resize" }}
//             />
//           </>
//         )}

//         {/* Map */}
//         <div
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             transition: isResizing ? "none" : "width 0.25s ease",
//             position: "relative",
//           }}
//         >
//           <MapComponent
//             center={[20.5937, 78.9629]}
//             zoom={5}
//             isSidebarVisible={isSidebarVisible}
//             mapRef={mapRef}
//           >
//             {mapLayers}
//           </MapComponent>
//           {showTripPlayer && sheet?.status === "completed" && (
//             <TripPlayer
//               isPlaying={isPlayingPlayback}
//               onPlayPause={() => setIsPlayingPlayback(!isPlayingPlayback)}
//               onStop={() => {
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//               playbackSpeed={playbackSpeed}
//               setPlaybackSpeed={setPlaybackSpeed}
//               trackData={historicalMessages}
//               currentIndex={currentPlaybackIndex}
//               setCurrentIndex={setCurrentPlaybackIndex}
//               vehicleName={tripDetails?.vehicleNo}
//               onClose={() => {
//                 setShowTripPlayer(false);
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//             />
//           )}
//         </div>
//       </div>

//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default TripReport;

// 04/12/2025
////////////////////////////////////////////////////////////
//////////////////////////////////////////////////////////////

// import React, {
//   useState,
//   useRef,
//   useMemo,
//   useEffect,
//   useCallback,
// } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   Polyline,
//   Marker,
//   Popup,
//   Circle,
//   useMap,
//   Tooltip,
// } from "react-leaflet";
// import L from "leaflet";
// import MapComponent from "./MapComponent";
// import Footer from "../Components/Footer";
// import api from "../Apicalling/api";
// import "../styles/Geofence.css";
// import LoaderGif from "../assets/images/loading.gif";
// import { formatInTimeZone } from "date-fns-tz";

// // Icons
// import startFlagIcon from "../assets/images/location2.png";
// import finishFlagIcon from "../assets/images/location4.png";
// import truckicon from "../assets/images/icon-library/icon.png";
// import online from "../assets/images/icon-library/icon.png";

// const startIcon = L.icon({
//   iconUrl: startFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const endIcon = L.icon({
//   iconUrl: finishFlagIcon,
//   iconSize: [40, 40],
//   iconAnchor: [20, 40],
// });

// const trackTruckIcon = L.icon({
//   iconUrl: online,
//   iconSize: [32, 32],
//   iconAnchor: [16, 16],
//   popupAnchor: [0, -16],
// });

// const formatIST = (date) => {
//   return formatInTimeZone(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
// };

// // Haversine distance function (in km)
// const haversine = (lat1, lon1, lat2, lon2) => {
//   const R = 6371; // Earth's radius in km
//   const dLat = ((lat2 - lat1) * Math.PI) / 180;
//   const dLon = ((lon2 - lon1) * Math.PI) / 180;
//   const a =
//     Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//     Math.cos((lat1 * Math.PI) / 180) *
//       Math.cos((lat2 * Math.PI) / 180) *
//       Math.sin(dLon / 2) *
//       Math.sin(dLon / 2);
//   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//   return R * c;
// };

// // Add this function outside the component or inside useCallback
// const createRotatingTruckIcon = (direction = 0, isMoving = true) => {
//   const rotation = direction;

//   return L.divIcon({
//     html: `
//           <div style="
//             transform: rotate(${rotation}deg);
//             transform-origin: center;
//             width: 50px;
//             height: 50px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//           ">
//             <img src="${truckicon}" alt="truck" style="
//               width: 44px;
//               height: 44px;
//               filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
//             " />
//           </div>
//         `,
//     className: "custom-truck-marker",
//     iconSize: [50, 60],
//     iconAnchor: [25, 25], // bottom center of the icon
//     popupAnchor: [0, -50],
//   });
// };

// const lerp = (a, b, t) => a + (b - a) * t;

// const pad2 = (n) => String(n).padStart(2, "0");

// const formatDisplayDateTime = (value) => {
//   if (!value || typeof value !== "string") return "N/A";

//   try {
//     // Normalize: convert "YYYY-MM-DD HH:mm:ss" → "YYYY-MM-DDTHH:mm:ss"
//     const normalized = value.trim().replace(" ", "T");

//     const dateObj = new Date(normalized);

//     if (isNaN(dateObj.getTime())) return "N/A";

//     const pad = (num) => String(num).padStart(2, "0");

//     const day = pad(dateObj.getDate());
//     const month = pad(dateObj.getMonth() + 1);
//     const year = String(dateObj.getFullYear()).slice(-2);

//     let hours = dateObj.getHours();
//     const minutes = pad(dateObj.getMinutes());

//     const ampm = hours >= 12 ? "PM" : "AM";
//     hours = hours % 12 || 12;

//     return `${day}-${month}-${year} ${hours}:${minutes} ${ampm}`;
//   } catch (error) {
//     return "N/A";
//   }
// };

// const API_BASE_URL = "https://vltsfs.wb.gov.in/vflsservice/api";
// const TripReport = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { tripId, sheets = [] } = location.state || {};

//   const [tripDetails, setTripDetails] = useState(null);
//   const [routeCoordinates, setRouteCoordinates] = useState([]);
//   const [messagesRoute, setMessagesRoute] = useState([]);
//   const [historicalMessages, setHistoricalMessages] = useState([]);
//   const [livePosition, setLivePosition] = useState(null);
//   const [liveRoute, setLiveRoute] = useState([]);
//   const [currentSpeed, setCurrentSpeed] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [apiToken, setApiToken] = useState("");

//   const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);
//   const [isSidebarVisible, setIsSidebarVisible] = useState(true);
//   const [leftWidth, setLeftWidth] = useState(42);
//   const [isResizing, setIsResizing] = useState(false);

//   const [currentDirection, setCurrentDirection] = useState(0);

//   // New state for diversion alerts
//   const [diversionAlerts, setDiversionAlerts] = useState([]);
//   const [currentAlertPage, setCurrentAlertPage] = useState(1);
//   const [alertsLoading, setAlertsLoading] = useState(false);
//   const alertsPerPage = 10;

//   // New states for diverted route segments
//   const [diversionSegments, setDiversionSegments] = useState([]); // Historical diverted segments
//   const [liveDiversionSegments, setLiveDiversionSegments] = useState([]); // Live diverted segments

//   // Additional states for multi-challan
//   const [truckSheets, setTruckSheets] = useState([]);
//   const [stops, setStops] = useState([]);
//   const [selectedSheet, setSelectedSheet] = useState(null);
//   const [stopStatuses, setStopStatuses] = useState([]);
//   const [isCompleted, setIsCompleted] = useState(false);

//   // Playback states
//   const [showTripPlayer, setShowTripPlayer] = useState(false);
//   const [isPlayingPlayback, setIsPlayingPlayback] = useState(false);
//   const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState(0);
//   const [playbackSpeed, setPlaybackSpeed] = useState(0.1);

//   // Legend states
//   const [showLegend, setShowLegend] = useState(true);
//   const [legendIsDragging, setLegendIsDragging] = useState(false);
//   const [legendPosition, setLegendPosition] = useState({ x: 400, y: 100 });
//   const [legendDragOffset, setLegendDragOffset] = useState({ x: 0, y: 0 });

//   // New state for live tracking follow mode
//   const [isFollowingLive, setIsFollowingLive] = useState(false);

//   const containerRef = useRef(null);
//   const mapRef = useRef(null);

//   // Legend items
//   const legendItems = useMemo(
//     () => [
//       { color: "#4300FF", label: "Planned Route" },
//       { color: "#FE7743", label: "Historical GPS Route" },
//       { color: "#00c853", label: "Live Route Trail" },
//       { color: "#CF0F0F", label: "Historical Diversion" },
//       { color: "#ffeb3b", label: "Live Diversion" },
//     ],
//     [],
//   );

//   // Get token
//   useEffect(() => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const token = userData?.api_token;
//     if (token) setApiToken(token);
//   }, []);

//   // Reset alert page when alerts change
//   useEffect(() => {
//     setCurrentAlertPage(1);
//   }, [diversionAlerts]);

//   // Set selected sheet to first one when sheets load
//   useEffect(() => {
//     if (truckSheets.length > 0 && !selectedSheet) {
//       setSelectedSheet(truckSheets[0]);
//     }
//   }, [truckSheets, selectedSheet]);

//   // Dynamic route width based on zoom
//   const calculateWidth = useCallback(
//     (zoom) => {
//       if (!tripDetails) return 3;
//       const minZoom = 5;
//       const maxZoom = 18;
//       const minWidth = 3;
//       const maxWidth = 10; // Reduced max width for better aesthetics
//       if (zoom <= minZoom) return minWidth;
//       if (zoom >= maxZoom) return maxWidth;
//       const ratio = (zoom - minZoom) / (maxZoom - minZoom);
//       return Math.round(minWidth + (maxWidth - minWidth) * ratio);
//     },
//     [tripDetails],
//   );

//   // Function to calculate minimum distance from a point to the planned route vertices (in km)
//   const calculateMinDistanceToRoute = useCallback((lat, lon, routeCoords) => {
//     let minDist = Infinity;
//     routeCoords.forEach(([rLat, rLon]) => {
//       const dist = haversine(lat, lon, rLat, rLon);
//       if (dist < minDist) minDist = dist;
//     });
//     return minDist;
//   }, []);

//   // Compute stop statuses
//   const computeStopStatuses = useCallback(() => {
//     if (!stops.length) return;
//     const threshold = 0.1; // 100 meters
//     console.log("Computing stop statuses with stops:", stops);
//     const newStatuses = stops.map((stop) => ({
//       ...stop,
//       reached:
//         stop.type === "source"
//           ? true
//           : stop.status === "completed"
//             ? true
//             : false,
//       arrivalTime: null,
//     }));

//     // Check historical messages for arrival times only for reached stops
//     if (historicalMessages.length > 0) {
//       for (const msg of historicalMessages) {
//         const pos = [msg.latitude, msg.longitude];
//         newStatuses.forEach((status) => {
//           if (status.reached && !status.arrivalTime) {
//             const dist = haversine(pos[0], pos[1], status.lat, status.lon);
//             if (dist < threshold) {
//               status.arrivalTime = msg.msg_timestamp;
//             }
//           }
//         });
//       }
//     }

//     // Source is always reached at created_at
//     const sourceStatus = newStatuses.find((s) => s.type === "source");
//     if (sourceStatus) {
//       sourceStatus.reached = true;
//       sourceStatus.arrivalTime =
//         tripDetails?.created_at || new Date().toISOString();
//     }

//     setStopStatuses(newStatuses);

//     // Check if all delivery stops are completed to set isCompleted
//     const deliveries = stops.filter((s) => s.type === "delivery");
//     const allCompleted = deliveries.every((s) => s.status === "completed");
//     setIsCompleted(allCompleted);
//   }, [stops, historicalMessages, tripDetails]);

//   useEffect(() => {
//     computeStopStatuses();
//   }, [computeStopStatuses]);

//   // Process historical diverted segments
//   useEffect(() => {
//     if (!routeCoordinates.length || !historicalMessages.length) {
//       setDiversionSegments([]);
//       return;
//     }
//     const threshold = 0.2; // 200 meters threshold for diversion
//     const segments = [];
//     let currentSegment = [];
//     historicalMessages.forEach((msg) => {
//       const minDist = calculateMinDistanceToRoute(
//         msg.latitude,
//         msg.longitude,
//         routeCoordinates,
//       );
//       if (minDist > threshold) {
//         currentSegment.push([msg.latitude, msg.longitude]);
//       } else {
//         if (currentSegment.length >= 2) {
//           segments.push([...currentSegment]);
//         }
//         currentSegment = [];
//       }
//     });
//     if (currentSegment.length >= 2) {
//       segments.push([...currentSegment]);
//     }
//     setDiversionSegments(segments);
//   }, [historicalMessages, routeCoordinates, calculateMinDistanceToRoute]);

//   // Process live diverted segments
//   useEffect(() => {
//     if (!routeCoordinates.length || liveRoute.length < 2 || isCompleted) {
//       setLiveDiversionSegments([]);
//       return;
//     }
//     const threshold = 0.5; // 500 meters threshold for diversion
//     const segments = [];
//     let currentSegment = [];
//     liveRoute.forEach((coord) => {
//       const minDist = calculateMinDistanceToRoute(
//         coord[0],
//         coord[1],
//         routeCoordinates,
//       );
//       if (minDist > threshold) {
//         currentSegment.push(coord);
//       } else {
//         if (currentSegment.length >= 2) {
//           segments.push([...currentSegment]);
//         }
//         currentSegment = [];
//       }
//     });
//     if (currentSegment.length >= 2) {
//       segments.push([...currentSegment]);
//     }
//     setLiveDiversionSegments(segments);
//   }, [liveRoute, routeCoordinates, calculateMinDistanceToRoute, isCompleted]);

//   // Fetch trip data
//   const fetchTripData = useCallback(async (tripId) => {
//     setLoading(true);
//     try {
//       const response = await api.get(
//         `/trucksheet/route/list?trip_id=${tripId}`,
//       );

//       if (response.data?.status === "success" && response.data?.data) {
//         const data = response.data.data;
//         const routeInfo = data.route_info;
//         const routes = data.routes[0] || {};
//         const stops = routeInfo.optimized_order || [];
//         const truckSheets = data.truckSheets || [];
//         setTruckSheets(truckSheets);
//         setStops(stops);

//         const tripDetail = {
//           vehicleNo: data.vehicleNo,
//           truck_sheet_no: data.challanNo, // Main challan if needed
//           source_id: stops[0]?.centerId || "",
//           destination_id: stops[stops.length - 1]?.centerId || "",
//           route_distance: routeInfo.total_distance_km * 1000, // Convert to meters
//           route_duration: routeInfo.total_duration_hr * 3600, // Convert to seconds
//           eta: routes.eta || "N/A",
//           created_at: routes.created_at || new Date().toISOString(),
//           width: 10, // Reduced default width for better aesthetics
//           stops: stops,
//           truckSheets: truckSheets,
//           total_distance_km: routeInfo.total_distance_km,
//           total_duration_hr: routeInfo.total_duration_hr,
//           total_stops: routeInfo.total_stops,
//         };

//         setTripDetails(tripDetail);

//         const coords = routeInfo.polyline || [];
//         setRouteCoordinates(coords);

//         if (mapRef.current && coords.length > 0) {
//           mapRef.current.fitBounds(L.latLngBounds(coords), {
//             padding: [50, 50],
//           });
//         }
//       } else {
//         throw new Error("No trip data found.");
//       }
//     } catch (err) {
//       setError(err.message || "Failed to load trip");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   // New function to fetch diversion alerts for specific challanNo
//   const fetchDiversionAlerts = useCallback(async (challanNo) => {
//     if (!challanNo) return;
//     setAlertsLoading(true);
//     try {
//       const params = new URLSearchParams();
//       params.append("challanNo", challanNo);
//       params.append("page", 1);
//       params.append("page_size", 100); // Fetch up to 100 alerts for the report

//       const res = await api.get(
//         `vehicle/deviation_alerts?${params.toString()}`,
//       );
//       let data = [];

//       if (res.data?.status === "success") {
//         data = res.data.data || [];
//       } else if (Array.isArray(res.data)) {
//         data = res.data;
//       }

//       // Sort by timestamp desc
//       data = data.sort((a, b) => {
//         const timeA = a.timestamp ? new Date(a.timestamp) : 0;
//         const timeB = b.timestamp ? new Date(b.timestamp) : 0;
//         return timeB - timeA;
//       });

//       setDiversionAlerts(data);
//     } catch (err) {
//       console.error("Error fetching diversion alerts:", err);
//       setDiversionAlerts([]);
//     } finally {
//       setAlertsLoading(false);
//     }
//   }, []);

//   // Fetch alerts when selectedSheet changes
//   useEffect(() => {
//     if (selectedSheet?.challanNo) {
//       fetchDiversionAlerts(selectedSheet.challanNo);
//     }
//   }, [selectedSheet, fetchDiversionAlerts]);

//   // Fetch historical GPS messages route
//   const fetchMessagesRoute = useCallback(
//     async (vehicleNo, createdAt) => {
//       try {
//         const body = {
//           vehicle_no: vehicleNo,
//           limit: 0,
//           from_datetime: formatIST(createdAt),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data.data?.length > 0) {
//           const processed = data.data
//             .map((p, index) => ({
//               ...p,
//               s_no: index + 1,
//               latitude: parseFloat(p.latitude),
//               longitude: parseFloat(p.longitude),
//               time: new Date(p.msg_timestamp).toLocaleString(),
//               ignition: p.ignition === 1 ? "On" : "Off",
//               direction: parseFloat(p.direction) || 0,
//             }))
//             .sort(
//               (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp),
//             );
//           setHistoricalMessages(processed);
//           const coords = processed.map((p) => [p.latitude, p.longitude]);
//           setMessagesRoute(coords);
//         }
//       } catch (err) {
//         console.error("Messages route error:", err);
//       }
//     },
//     [apiToken],
//   );

//   // Initial load
//   useEffect(() => {
//     if (tripId) {
//       fetchTripData(tripId);
//     } else {
//       setError("No trip selected.");
//       setLoading(false);
//     }
//   }, [tripId, fetchTripData]);

//   //  privious trip routes load
//   useEffect(() => {
//     if (tripDetails?.vehicleNo && tripDetails?.created_at) {
//       fetchMessagesRoute(tripDetails.vehicleNo, tripDetails.created_at);
//     }
//   }, [tripDetails, fetchMessagesRoute]);

//   // Live tracking on every 3 seconds - only if not completed
//   useEffect(() => {
//     if (isCompleted || !tripDetails?.vehicleNo || !apiToken) return;

//     let lastTimestamp = tripDetails.created_at;

//     const fetchLivePoint = async () => {
//       try {
//         const body = {
//           vehicle_no: tripDetails.vehicleNo,
//           limit: 1,
//           from_datetime: formatIST(lastTimestamp),
//           to_datetime: formatIST(new Date()),
//         };

//         const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             "X-Token-ID": apiToken,
//           },
//           body: JSON.stringify(body),
//         });

//         if (!response.ok) return;

//         const data = await response.json();
//         if (data?.data?.length === 0) return;

//         const p = data.data[0];
//         const newPos = [parseFloat(p.latitude), parseFloat(p.longitude)];

//         const newDirection = parseFloat(p.direction) || 0;
//         setCurrentDirection(newDirection);
//         setCurrentSpeed(p.speed || p.velocity || 0);

//         // Avoid duplicate or tiny movements
//         setLiveRoute((prev) => {
//           if (prev.length > 0) {
//             const last = prev[prev.length - 1];
//             const dist = Math.hypot(last[0] - newPos[0], last[1] - newPos[1]);
//             if (dist < 0.00008) return prev; // ignoring small movements
//           }
//           const updated = [...prev, newPos];
//           return updated.slice(-300);
//         });

//         setLivePosition((prev) => {
//           if (!prev) return newPos;

//           let start = prev;
//           let end = newPos;
//           let startTime = performance.now();
//           let duration = 1200;

//           const animate = (now) => {
//             const t = Math.min((now - startTime) / duration, 1);

//             const lat = lerp(start[0], end[0], t);
//             const lng = lerp(start[1], end[1], t);

//             const animated = [lat, lng];

//             // update marker every frame
//             setLivePosition(animated);

//             if (t < 1) requestAnimationFrame(animate);
//           };

//           requestAnimationFrame(animate);

//           return prev;
//         });

//         lastTimestamp = p.msg_timestamp;

//         // Smooth camera follow - only if following is enabled
//         if (isFollowingLive && mapRef.current) {
//           const map = mapRef.current;
//           const lastCenter = map.getCenter();
//           const dist = map.distance(lastCenter, L.latLng(newPos));

//           if (dist > 50) {
//             map.panTo(newPos, { animate: true, duration: 1.5 });
//           }
//         }
//       } catch (error) {
//         console.error("Live tracking error:", error);
//       }
//     };

//     fetchLivePoint();
//     const interval = setInterval(fetchLivePoint, 3000);

//     return () => clearInterval(interval);
//   }, [tripDetails, apiToken, isCompleted, isFollowingLive]);

//   // Update route width on zoom
//   useEffect(() => {
//     const map = mapRef.current;
//     if (!map) return;

//     const onZoom = () => {
//       setDynamicRouteWidth(calculateWidth(map.getZoom()));
//     };

//     onZoom();
//     map.on("zoomend", onZoom);

//     return () => map.off("zoomend", onZoom);
//   }, [calculateWidth]);

//   // Resizer logic
//   const handleMouseDown = (e) => {
//     if (!isSidebarVisible) return;
//     e.preventDefault();
//     setIsResizing(true);

//     const startX = e.clientX;
//     const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);

//     const handleMove = (e) => {
//       const dx = e.clientX - startX;
//       let newWidth =
//         ((startWidth + dx) / containerRef.current.offsetWidth) * 100;
//       newWidth = Math.max(38, Math.min(60, newWidth));
//       setLeftWidth(newWidth);
//     };

//     const stopResize = () => {
//       setIsResizing(false);
//       document.removeEventListener("mousemove", handleMove);
//       document.removeEventListener("mouseup", stopResize);
//     };

//     document.addEventListener("mousemove", handleMove);
//     document.addEventListener("mouseup", stopResize);
//   };

//   const toggleSidebar = () => {
//     setIsSidebarVisible((prev) => !prev);
//   };

//   // Legend drag logic
//   const startLegendDrag = (e) => {
//     if (e.target.closest("button")) return;
//     e.preventDefault();
//     setLegendDragOffset({
//       x: e.clientX - legendPosition.x,
//       y: e.clientY - legendPosition.y,
//     });
//     setLegendIsDragging(true);
//   };

//   useEffect(() => {
//     if (!legendIsDragging) return;
//     const handleMouseMove = (e) => {
//       const newX = e.clientX - legendDragOffset.x;
//       const newY = e.clientY - legendDragOffset.y;
//       setLegendPosition({ x: newX, y: newY });
//     };
//     const handleMouseUp = () => setLegendIsDragging(false);
//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//     return () => {
//       document.removeEventListener("mousemove", handleMouseMove);
//       document.removeEventListener("mouseup", handleMouseUp);
//     };
//   }, [legendIsDragging, legendDragOffset]);

//   // TripPlayback Component (unchanged)
//   const TripPlayback = ({
//     trackData,
//     currentIndex,
//     isPlaying,
//     playbackSpeed,
//     setCurrentIndex,
//     setIsPlaying,
//   }) => {
//     const map = useMap();
//     const animationFrameRef = useRef(null);
//     const markerRef = useRef(null);
//     const frameCountRef = useRef(0);
//     const pausedProgressRef = useRef(0);
//     const prevIndexRef = useRef(-1);

//     const interpolateDirection = useCallback((start, end, t) => {
//       let delta = end - start;
//       delta = ((delta + 180) % 360) - 180;
//       return (start + delta * t + 360) % 360;
//     }, []);

//     useEffect(() => {
//       if (currentIndex !== prevIndexRef.current) {
//         pausedProgressRef.current = 0;
//         prevIndexRef.current = currentIndex;
//       }

//       if (markerRef.current && trackData[currentIndex]) {
//         const point = trackData[currentIndex];
//         const content = `
//           <div style="min-width: 180px; font-size: 14px;">
//             <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Vehicle Status</p>
//             <table style="width: 100%; font-size: 13px;">
//               <tbody>
//                 <tr><td style="font-weight: 600;">Vehicle</td><td>${point.vehicle_no}</td></tr>
//                 <tr><td style="font-weight: 600;">Time</td><td>${point.time}</td></tr>
//                 <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${point.speed} km/h</td></tr>
//                 <tr><td style="font-weight: 600;">Direction </td><td style="color: #2e7d32; font-weight: bold;"><span style="margin-left:4px;"></span>${point.direction}°</td></tr>
//                 <tr><td style="font-weight: 600;">Ignition</td><td>${point.ignition}</td></tr>
//               </tbody>
//             </table>
//           </div>
//         `;
//         markerRef.current.bindPopup(content);
//         markerRef.current.setIcon(
//           createRotatingTruckIcon(point.direction || 0, point.speed > 0),
//         );
//       }
//     }, [currentIndex, trackData, interpolateDirection]);

//     useEffect(() => {
//       if (!isPlaying || currentIndex >= trackData.length - 1) {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//         return;
//       }
//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!startPoint?.latitude || !endPoint?.latitude) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       if (timeDiff <= 0) {
//         setCurrentIndex((i) => i + 1);
//         return;
//       }
//       const animationDuration = timeDiff / playbackSpeed;
//       let startTime = null;
//       const animate = (timestamp) => {
//         if (!startTime) {
//           startTime = timestamp;
//           if (pausedProgressRef.current > 0) {
//             startTime -= pausedProgressRef.current * animationDuration;
//             const initProgress = pausedProgressRef.current;
//             const lat = lerp(
//               startPoint.latitude,
//               endPoint.latitude,
//               initProgress,
//             );
//             const lng = lerp(
//               startPoint.longitude,
//               endPoint.longitude,
//               initProgress,
//             );
//             const initDirection = interpolateDirection(
//               startPoint.direction || 0,
//               endPoint.direction || 0,
//               initProgress,
//             );
//             const initSpeed = lerp(
//               startPoint.speed || 0,
//               endPoint.speed || 0,
//               initProgress,
//             );
//             if (markerRef.current) {
//               markerRef.current.setLatLng([lat, lng]);
//               markerRef.current.setIcon(
//                 createRotatingTruckIcon(initDirection, initSpeed > 0),
//               );
//             }
//           }
//         }
//         const progress = Math.min(
//           1,
//           (timestamp - startTime) / animationDuration,
//         );
//         pausedProgressRef.current = progress;
//         const lat =
//           startPoint.latitude +
//           (endPoint.latitude - startPoint.latitude) * progress;
//         const lng =
//           startPoint.longitude +
//           (endPoint.longitude - startPoint.longitude) * progress;

//         const interpolatedDirection = interpolateDirection(
//           startPoint.direction || 0,
//           endPoint.direction || 0,
//           progress,
//         );
//         const currentSpeed = lerp(
//           startPoint.speed || 0,
//           endPoint.speed || 0,
//           progress,
//         );
//         const timeElapsed = timeDiff * progress;
//         const currentTime = new Date(
//           new Date(startPoint.msg_timestamp).getTime() + timeElapsed,
//         ).toLocaleString();
//         const currentIgnition =
//           progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//         if (markerRef.current) {
//           markerRef.current.setLatLng([lat, lng]);
//           markerRef.current.setIcon(
//             createRotatingTruckIcon(interpolatedDirection, currentSpeed > 0),
//           );
//         }
//         map.panTo([lat, lng], { animate: false, duration: 0 });

//         // Update popup content periodically if popup exists
//         frameCountRef.current += 1;
//         if (frameCountRef.current % 6 === 0) {
//           // ~100ms update
//           const popup = markerRef.current?.getPopup();
//           if (popup) {
//             const content = `
//               <div style="min-width: 180px; font-size: 14px;">
//                 <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//                 <table style="width: 100%; font-size: 13px;">
//                   <tbody>
//                     <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                       startPoint.vehicle_no
//                     }</td></tr>
//                     <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//                     <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                       1,
//                     )} km/h</td></tr>
//                     <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                       interpolatedDirection,
//                     )}°</td></tr>
//                     <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//                   </tbody>
//                 </table>
//               </div>
//             `;
//             popup.setContent(content);
//           }
//         }

//         if (progress >= 1) {
//           const nextIndex = currentIndex + 1;
//           setCurrentIndex(nextIndex);
//           if (nextIndex >= trackData.length - 1) {
//             setIsPlaying(false);
//           }
//         } else {
//           animationFrameRef.current = requestAnimationFrame(animate);
//         }
//       };
//       animationFrameRef.current = requestAnimationFrame(animate);
//       return () => {
//         if (animationFrameRef.current)
//           cancelAnimationFrame(animationFrameRef.current);
//       };
//     }, [
//       isPlaying,
//       currentIndex,
//       trackData,
//       playbackSpeed,
//       map,
//       setCurrentIndex,
//       setIsPlaying,
//       interpolateDirection,
//     ]);

//     // Update popup on pause to reflect current interpolated state
//     useEffect(() => {
//       if (isPlaying || !markerRef.current || !trackData[currentIndex]) return;

//       const startPoint = trackData[currentIndex];
//       const endPoint = trackData[currentIndex + 1];
//       if (!endPoint) return;

//       const progress = pausedProgressRef.current;
//       const interpolatedDirection = interpolateDirection(
//         startPoint.direction || 0,
//         endPoint.direction || 0,
//         progress,
//       );
//       const currentSpeed = lerp(
//         startPoint.speed || 0,
//         endPoint.speed || 0,
//         progress,
//       );
//       const timeDiff =
//         new Date(endPoint.msg_timestamp).getTime() -
//         new Date(startPoint.msg_timestamp).getTime();
//       const timeElapsed = timeDiff * progress;
//       const currentTime = new Date(
//         new Date(startPoint.msg_timestamp).getTime() + timeElapsed,
//       ).toLocaleString();
//       const currentIgnition =
//         progress < 0.5 ? startPoint.ignition : endPoint.ignition;

//       const content = `
//         <div style="min-width: 180px; font-size: 14px;">
//           <p style="margin: 0 0 8px; font-weight: bold; color: #333;">🚚 Playback Vehicle Status</p>
//           <table style="width: 100%; font-size: 13px;">
//             <tbody>
//               <tr><td style="font-weight: 600;">Vehicle</td><td>${
//                 startPoint.vehicle_no
//               }</td></tr>
//               <tr><td style="font-weight: 600;">Time</td><td>${currentTime}</td></tr>
//               <tr><td style="font-weight: 600;">Speed</td><td style="color: #2e7d32; font-weight: bold;">${currentSpeed.toFixed(
//                 1,
//               )} km/h</td></tr>
//               <tr><td style="font-weight: 600;">Direction</td><td style="color: #2e7d32; font-weight: bold;">${Math.round(
//                 interpolatedDirection,
//               )}°</td></tr>
//               <tr><td style="font-weight: 600;">Ignition</td><td>${currentIgnition}</td></tr>
//             </tbody>
//           </table>
//         </div>`;
//       const popup = markerRef.current.getPopup();
//       if (popup) {
//         popup.setContent(content);
//       } else {
//         markerRef.current.bindPopup(content);
//       }
//     }, [isPlaying, currentIndex, trackData, interpolateDirection]);

//     const initialDataPoint = trackData[currentIndex];
//     if (!initialDataPoint) return null;
//     return (
//       <Marker
//         ref={markerRef}
//         position={[initialDataPoint.latitude, initialDataPoint.longitude]}
//         icon={createRotatingTruckIcon(
//           initialDataPoint.direction || 0,
//           initialDataPoint.speed > 0,
//         )}
//       />
//     );
//   };

//   const TripPlayer = ({
//     isPlaying,
//     onPlayPause,
//     onStop,
//     playbackSpeed,
//     setPlaybackSpeed,
//     trackData,
//     currentIndex,
//     setCurrentIndex,
//     vehicleName,
//     onClose,
//   }) => {
//     const [isDragging, setIsDragging] = useState(false);
//     const [position, setPosition] = useState({ x: 15, y: 15 });
//     const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
//     const speedOptions = [
//       { value: 1, label: "1x" },
//       { value: 5, label: "5x" },
//       { value: 10, label: "10x" },
//       { value: 25, label: "25x" },
//       { value: 50, label: "50x" },
//       { value: 100, label: "100x" },
//       { value: 200, label: "200x" },
//     ];
//     const handleSliderChange = (e) =>
//       setCurrentIndex(parseInt(e.target.value, 10));
//     const handleSpeedChange = (e) =>
//       setPlaybackSpeed(parseFloat(e.target.value));
//     const startDrag = (e) => {
//       if (e.target.closest("button, select, input")) return;
//       e.preventDefault();
//       setDragOffset({
//         x: e.clientX - position.x,
//         y: e.clientY - position.y,
//       });
//       setIsDragging(true);
//     };
//     useEffect(() => {
//       if (!isDragging) return;
//       const handleMouseMove = (e) => {
//         const newX = e.clientX - dragOffset.x;
//         const newY = e.clientY - dragOffset.y;
//         setPosition({ x: newX, y: newY });
//       };
//       const handleMouseUp = () => setIsDragging(false);
//       document.addEventListener("mousemove", handleMouseMove);
//       document.addEventListener("mouseup", handleMouseUp);
//       return () => {
//         document.removeEventListener("mousemove", handleMouseMove);
//         document.removeEventListener("mouseup", handleMouseUp);
//       };
//     }, [isDragging, dragOffset]);
//     return (
//       <div
//         className="track-player-overlay"
//         style={{
//           position: "absolute",
//           zIndex: 1000,
//           top: `${position.y}px`,
//           left: `${position.x}px`,
//         }}
//       >
//         <div
//           className="track-player-header"
//           onMouseDown={startDrag}
//           style={{ cursor: isDragging ? "grabbing" : "grab" }}
//         >
//           <h5>Trip Player</h5>
//           <button
//             onClick={onClose}
//             className="btn-close"
//             aria-label="Close"
//           ></button>
//         </div>
//         <div className="track-player-body">
//           <p className="mb-1">
//             <strong>{vehicleName || "Unknown"}</strong>
//           </p>
//           {trackData.length > 0 && trackData[currentIndex] && (
//             <p className="text-muted small mb-2">
//               {new Date(trackData[currentIndex].msg_timestamp).toLocaleString()}
//             </p>
//           )}
//           <input
//             type="range"
//             className="form-range"
//             min="0"
//             max={trackData.length > 0 ? trackData.length - 1 : 0}
//             value={currentIndex}
//             onChange={handleSliderChange}
//             disabled={!trackData.length}
//           />
//           <div className="d-flex justify-content-between align-items-center mt-2">
//             <div className="d-flex gap-1">
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-rewind"></i>
//               </button>
//               <button
//                 className={`btn btn-sm ${
//                   isPlaying ? "btn-warning" : "btn-success"
//                 }`}
//                 onClick={onPlayPause}
//                 disabled={!trackData.length}
//               >
//                 <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-danger"
//                 onClick={onStop}
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-stop"></i>
//               </button>
//               <button
//                 className="btn btn-sm btn-secondary"
//                 onClick={() =>
//                   setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
//                 }
//                 disabled={!trackData.length}
//               >
//                 <i className="bx bx-fast-forward"></i>
//               </button>
//             </div>
//             <select
//               className="form-select form-select-sm"
//               value={playbackSpeed}
//               onChange={handleSpeedChange}
//               style={{ width: "90px" }}
//             >
//               {speedOptions.map((opt) => (
//                 <option key={opt.value} value={opt.value}>
//                   {opt.label}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Map Layers
//   const mapLayers = useMemo(() => {
//     if (!tripDetails) return null;

//     const stopsWithStatus = stopStatuses;
//     const sheetsMap = new Map(
//       tripDetails.truckSheets?.map((s) => [s.challanNo, s]) || [],
//     );

//     return (
//       <>
//         {/* Planned Route */}
//         {routeCoordinates.length > 1 && (
//           <Polyline
//             positions={routeCoordinates}
//             color="#4300FF"
//             weight={dynamicRouteWidth}
//             opacity={0.9}
//           />
//         )}

//         {/* Historical GPS Route */}
//         {messagesRoute.length > 1 && (
//           <Polyline
//             positions={messagesRoute}
//             color="#FE7743"
//             weight={dynamicRouteWidth - 1}
//             opacity={0.7}
//             dashArray="5, 5"
//           />
//         )}

//         {/* Live Route Trail */}
//         {liveRoute.length > 1 && !isCompleted && (
//           <Polyline
//             positions={liveRoute}
//             color="#00c853"
//             weight={dynamicRouteWidth}
//             opacity={0.9}
//           />
//         )}

//         {/* Diverted Historical Route Segments (Dashed Red) */}
//         {diversionSegments.map((segment, index) => (
//           <Polyline
//             key={`hist-div-${index}`}
//             positions={segment}
//             color="#CF0F0F"
//             weight={5}
//             opacity={0.8}
//             dashArray="10, 5"
//           />
//         ))}

//         {/* Diverted Live Route Segments (Yellow) */}
//         {liveDiversionSegments.map((segment, index) => (
//           <Polyline
//             key={`live-div-${index}`}
//             positions={segment}
//             color="#ffeb3b"
//             weight={6}
//             opacity={0.9}
//           />
//         ))}

//         {/* Stops Markers */}
//         {stopsWithStatus.map((stop, idx) => {
//           const icon = stop.type === "source" ? startIcon : endIcon;
//           const sheet = stop.challanNo ? sheetsMap.get(stop.challanNo) : null;
//           const status = stopsWithStatus.find(
//             (s) => s.stop_no === stop.stop_no,
//           );
//           const statusText = status?.reached
//             ? `Reached at ${formatDisplayDateTime(status.arrivalTime)}`
//             : "Running";
//           const popupContent = (
//             <div>
//               <b>
//                 {stop.type.toUpperCase()} - {stop.name}
//               </b>
//               <br />
//               Address: {stop.address}
//               <br />
//               Status: {statusText}
//               <br />
//               {stop.challanNo && (
//                 <>
//                   <br />
//                   Challan: {stop.challanNo}
//                 </>
//               )}
//               {sheet && (
//                 <>
//                   <br />
//                   Item: {sheet.item}
//                   <br />
//                   Qty: {sheet.qty}
//                 </>
//               )}
//             </div>
//           );
//           const tooltipContent = `${stop.name} - ${
//             stop.address.split(",")[0] || ""
//           }`;
//           return (
//             <Marker
//               key={`stop-${idx}`}
//               position={[stop.lat, stop.lon]}
//               icon={icon}
//             >
//               <Popup>{popupContent}</Popup>
//               <Tooltip direction="top" offset={[0, -10]}>
//                 {tooltipContent}
//               </Tooltip>
//             </Marker>
//           );
//         })}

//         {/* Live Truck Marker - only if not completed */}
//         {livePosition && !isCompleted && (
//           <>
//             <Circle
//               center={livePosition}
//               radius={currentSpeed === 0 ? 40 : 40}
//               pathOptions={{
//                 color: currentSpeed === 0 ? "red" : "green",
//                 fillColor: currentSpeed === 0 ? "red" : "green",
//                 fillOpacity: 0.3,
//                 weight: 2,
//               }}
//             />
//             <Marker
//               position={livePosition}
//               icon={createRotatingTruckIcon(currentDirection, currentSpeed > 0)}
//             >
//               <Popup>
//                 <div style={{ minWidth: 180, fontSize: 14 }}>
//                   <p
//                     style={{
//                       margin: "0 0 8px",
//                       fontWeight: "bold",
//                       color: "#333",
//                     }}
//                   >
//                     🚚 Live Vehicle Status
//                   </p>

//                   <table style={{ width: "100%", fontSize: 13 }}>
//                     <tbody>
//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Vehicle</td>
//                         <td>{tripDetails.vehicleNo}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Latitude</td>
//                         <td>{livePosition[0].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td style={{ fontWeight: 600 }}>Longitude</td>
//                         <td>{livePosition[1].toFixed(6)}</td>
//                       </tr>

//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Speed
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentSpeed} km/h
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             fontWeight: 600,
//                             color: "#2e7d32",
//                           }}
//                         >
//                           Direction
//                         </td>
//                         <td
//                           style={{
//                             color: "#2e7d32",
//                             fontWeight: "bold",
//                           }}
//                         >
//                           {currentDirection}°
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </Popup>
//             </Marker>
//           </>
//         )}

//         {/* Trip Playback Marker */}
//         {showTripPlayer && isCompleted && historicalMessages.length > 0 && (
//           <TripPlayback
//             trackData={historicalMessages}
//             currentIndex={currentPlaybackIndex}
//             isPlaying={isPlayingPlayback}
//             playbackSpeed={playbackSpeed}
//             setCurrentIndex={setCurrentPlaybackIndex}
//             setIsPlaying={setIsPlayingPlayback}
//           />
//         )}
//       </>
//     );
//   }, [
//     routeCoordinates,
//     messagesRoute,
//     liveRoute,
//     tripDetails,
//     dynamicRouteWidth,
//     livePosition,
//     isCompleted,
//     currentSpeed,
//     currentDirection,
//     showTripPlayer,
//     historicalMessages,
//     currentPlaybackIndex,
//     isPlayingPlayback,
//     playbackSpeed,
//     diversionSegments,
//     liveDiversionSegments,
//     stops,
//     stopStatuses,
//   ]);

//   const sidebarContent = () => {
//     if (loading) {
//       return (
//         <div className="text-center p-5">
//           <img src={LoaderGif} alt="Loading..." width={60} />
//           <p className="mt-3">Loading trip details...</p>
//         </div>
//       );
//     }

//     if (error) {
//       return (
//         <div className="p-4 text-center">
//           <p className="text-danger fw-bold">{error}</p>
//           <button
//             className="btn btn-primary mt-3"
//             onClick={() => navigate("/trips")}
//           >
//             Go Back to Trips
//           </button>
//         </div>
//       );
//     }

//     // Pagination logic for alerts
//     const indexOfLastAlert = currentAlertPage * alertsPerPage;
//     const indexOfFirstAlert = indexOfLastAlert - alertsPerPage;
//     const currentAlerts = diversionAlerts.slice(
//       indexOfFirstAlert,
//       indexOfLastAlert,
//     );
//     const totalPages = Math.ceil(diversionAlerts.length / alertsPerPage);

//     const sourceStop = stops.find((s) => s.type === "source") || {};
//     const selectedDestStop = selectedSheet
//       ? stops.find((s) => s.centerId === selectedSheet.destinationId)
//       : stops[stops.length - 1] || {};
//     const selectedStatus = stopStatuses.find(
//       (s) =>
//         s.challanNo === selectedSheet?.challanNo ||
//         s.centerId === selectedDestStop.centerId,
//     );
//     const destStatusText = selectedStatus?.reached
//       ? `Reached at ${formatDisplayDateTime(selectedStatus.arrivalTime)}`
//       : "Running";

//     return (
//       <div className="p-3">
//         <div
//           className="shadow-sm rounded p-3 mb-3"
//           style={{
//             background: "#f8f9fa",
//             borderLeft: "5px solid #00a938",
//             borderRadius: 8,
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//           }}
//         >
//           <div>
//             <h5 className="fw-bold mb-1">📄 Trip Details</h5>
//             <small className="text-muted">
//               Detailed trip information (Trip ID: {tripId})
//             </small>
//           </div>
//           <button
//             onClick={() => setShowLegend(!showLegend)}
//             style={{
//               background: "none",
//               border: "none",
//               fontSize: "1.5rem",
//               cursor: "pointer",
//               color: "#6c757d",
//               padding: "0.25rem",
//               borderRadius: "4px",
//               transition: "color 0.15s ease-in-out",
//             }}
//             title="Route Indecators"
//           >
//             <i
//               style={{ fontSize: "1.2rem" }}
//               className={`bx ${showLegend ? "bx-x" : "bx-info-circle"}`}
//             ></i>
//           </button>
//         </div>

//         <table
//           className="table table-hover table-striped table-bordered table-bordered rounded shadow-sm mb-4"
//           style={{ background: "white", overflow: "hidden" }}
//         >
//           <tbody>
//             <tr>
//               <th className="bg-light fw-bold" style={{ width: "40%" }}>
//                 Vehicle
//               </th>
//               <td className="fw-semibold">{tripDetails.vehicleNo}</td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Total Distance</th>
//               <td className="text-primary fw-bold">
//                 {tripDetails.total_distance_km?.toFixed(1)} km
//               </td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Total Duration</th>
//               <td className="fw-semibold">
//                 {(() => {
//                   const totalSeconds = tripDetails.total_duration_hr * 3600;
//                   const hours = Math.floor(totalSeconds / 3600);
//                   const minutes = Math.floor((totalSeconds % 3600) / 60);
//                   const seconds = Math.floor(totalSeconds % 60);
//                   return `${hours > 0 ? hours + " hr " : ""}${
//                     minutes > 0 ? minutes + " min " : ""
//                   }${seconds > 0 ? seconds + " sec" : ""}`;
//                 })()}
//               </td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">Total Stops</th>
//               <td>{tripDetails.total_stops - 1}</td>
//             </tr>
//             <tr>
//               <th className="bg-light fw-bold">ETA</th>
//               <td>{tripDetails.eta || "N/A"}</td>
//             </tr>
//             {isCompleted && historicalMessages.length > 0 && (
//               <tr>
//                 <th className="bg-light fw-bold">Historical Track</th>
//                 <td>
//                   <button
//                     className="btn btn-success btn-sm"
//                     onClick={() => {
//                       setShowTripPlayer(true);
//                       setCurrentPlaybackIndex(0);
//                       setIsPlayingPlayback(false);
//                     }}
//                   >
//                     Play Track
//                   </button>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Stops Section */}
//         <div className="mb-4">
//           <h6 className="fw-bold mb-2">🛑 Source & Stops ({stops.length})</h6>
//           <div className="table-responsive">
//             <table className="table table-sm table-hover">
//               <thead className="table-info">
//                 <tr>
//                   <th>Stop No</th>
//                   <th>Type</th>
//                   <th>Name</th>
//                   <th>Address</th>
//                   <th>Challan</th>
//                   <th>Status</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {stopStatuses.map((status, idx) => (
//                   <tr key={idx}>
//                     <td className="fw-semibold">{status.stop_no}</td>
//                     <td>{status.type}</td>
//                     <td>{status.name}</td>
//                     <td className="text-truncate" style={{ maxWidth: "200px" }}>
//                       {status.address}
//                     </td>
//                     <td>{status.challanNo || "-"}</td>
//                     <td>
//                       {status.reached ? (
//                         <span className="text-success fw-bold">
//                           {status.type === "source" ? "Started" : "Completed"}{" "}
//                           {formatDisplayDateTime(
//                             status.arrivalTime || status.reached_time,
//                           )}
//                         </span>
//                       ) : (
//                         <span className="text-warning">Running</span>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Challans Section */}
//         {truckSheets.length > 0 && (
//           <div className="mb-4">
//             <h6 className="fw-bold mb-2">📦 Challans ({truckSheets.length})</h6>
//             <div className="mb-3">
//               <label className="form-label">Select Challan:</label>
//               <select
//                 className="form-select form-select-sm"
//                 value={selectedSheet?.challanNo || ""}
//                 onChange={(e) => {
//                   const sel = truckSheets.find(
//                     (s) => s.challanNo === e.target.value,
//                   );
//                   setSelectedSheet(sel);
//                 }}
//               >
//                 {truckSheets.map((s) => (
//                   <option key={s.id} value={s.challanNo}>
//                     {s.challanNo}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             {selectedSheet && (
//               <table className="table table-sm table-bordered">
//                 <tbody>
//                   <tr>
//                     <th>Item</th>
//                     <td>{selectedSheet.item}</td>
//                   </tr>
//                   <tr>
//                     <th>Quantity</th>
//                     <td>{selectedSheet.qty}</td>
//                   </tr>
//                   <tr>
//                     <th>Source</th>
//                     <td>{sourceStop.address || "-"}</td>
//                   </tr>
//                   <tr>
//                     <th>Destination</th>
//                     <td>{selectedDestStop.address || "-"}</td>
//                   </tr>
//                   <tr>
//                     <th>Destination Status</th>
//                     <td className="fw-semibold">{destStatusText}</td>
//                   </tr>
//                 </tbody>
//               </table>
//             )}
//           </div>
//         )}

//         {/* Diversion Alerts Section */}
//         <div className="mt-4">
//           {/* <div
//                         className="shadow-sm rounded p-3 mb-3"
//                         style={{
//                             background:
//                                 "linear-gradient(135deg, #ff9a8b 0%, #ff6b6b 50%, #ee5a52 100%)",
//                             borderLeft: "5px solid #de1414",
//                             color: "#ffffff",
//                         }}
//                     >
//                         <h6 className="fw-bold mb-0 text-danger">
//                             ⚠️ Diversion Alerts ({diversionAlerts.length}) -{" "}
//                             {selectedSheet?.challanNo || "N/A"}
//                         </h6>
//                         <small className="text-light">
//                             Route deviation notifications for selected challan
//                         </small>
//                     </div> */}

//           <h6 className="fw-bold mb-2" style={{ color: "#de1414" }}>
//             ⚠️ Diversion Alerts ({diversionAlerts.length}) -{" "}
//             {selectedSheet?.challanNo || "N/A"}
//           </h6>
//           {alertsLoading ? (
//             <div className="text-center p-3">
//               <div className="spinner-border spinner-border-sm text-warning" />
//               <p className="mt-2 small text-muted">Loading alerts...</p>
//             </div>
//           ) : diversionAlerts.length > 0 ? (
//             <>
//               <div className="table-responsive">
//                 <table className="table table-sm table-hover">
//                   <thead className="table-warning">
//                     <tr>
//                       <th>Time</th>
//                       <th>Message</th>
//                       <th>Distance from Route (km)</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {currentAlerts.map((alert, index) => (
//                       <tr key={alert.id || index}>
//                         <td className="fw-semibold">
//                           {formatDisplayDateTime(alert.timestamp)}
//                         </td>
//                         <td>{alert.alert_message || "N/A"}</td>
//                         <td className="text-danger fw-bold">
//                           {alert.distance_from_route || "N/A"}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               {totalPages > 1 && (
//                 <div className="d-flex justify-content-between align-items-center mt-3">
//                   <div className="small text-muted">
//                     Showing {indexOfFirstAlert + 1} to{" "}
//                     {Math.min(indexOfLastAlert, diversionAlerts.length)} of{" "}
//                     {diversionAlerts.length} entries
//                   </div>
//                   <nav aria-label="Alert pagination">
//                     <ul className="pagination pagination-sm mb-0">
//                       <li
//                         className={`page-item ${
//                           currentAlertPage === 1 ? "disabled" : ""
//                         }`}
//                       >
//                         <button
//                           className="page-link"
//                           onClick={() =>
//                             setCurrentAlertPage((prev) => Math.max(prev - 1, 1))
//                           }
//                           disabled={currentAlertPage === 1}
//                         >
//                           Previous
//                         </button>
//                       </li>
//                       {Array.from({ length: totalPages }, (_, i) => i + 1).map(
//                         (page) => (
//                           <li
//                             key={page}
//                             className={`page-item ${
//                               currentAlertPage === page ? "active" : ""
//                             }`}
//                           >
//                             <button
//                               className="page-link"
//                               onClick={() => setCurrentAlertPage(page)}
//                             >
//                               {page}
//                             </button>
//                           </li>
//                         ),
//                       )}
//                       <li
//                         className={`page-item ${
//                           currentAlertPage === totalPages ? "disabled" : ""
//                         }`}
//                       >
//                         <button
//                           className="page-link"
//                           onClick={() =>
//                             setCurrentAlertPage((prev) =>
//                               Math.min(prev + 1, totalPages),
//                             )
//                           }
//                           disabled={currentAlertPage === totalPages}
//                         >
//                           Next
//                         </button>
//                       </li>
//                     </ul>
//                   </nav>
//                 </div>
//               )}
//             </>
//           ) : (
//             <div className="text-center p-4 bg-light rounded">
//               <i className="fas fa-check-circle text-success fs-1 mb-2" />
//               <p className="text-muted mb-0 small">
//                 No diversion alerts found.
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="monitoring-container">
//       <div
//         ref={containerRef}
//         className="d-flex main-content-wrapper"
//         style={{ height: "calc(100vh - 60px)" }}
//       >
//         {/* Sidebar */}
//         {isSidebarVisible && (
//           <>
//             <div
//               className="sidebar-container bg-white shadow-sm"
//               style={{
//                 width: `${leftWidth}%`,
//                 minWidth: "300px",
//                 transition: isResizing ? "none" : "width 0.25s ease",
//                 overflowY: "auto",
//               }}
//             >
//               {sidebarContent()}
//             </div>

//             <div
//               className="resizer-line"
//               onMouseDown={handleMouseDown}
//               style={{ cursor: "col-resize" }}
//             />
//           </>
//         )}

//         {/* Map */}
//         <div
//           style={{
//             width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
//             transition: isResizing ? "none" : "width 0.25s ease",
//             position: "relative",
//           }}
//         >
//           <MapComponent
//             center={[20.5937, 78.9629]}
//             zoom={5}
//             isSidebarVisible={isSidebarVisible}
//             mapRef={mapRef}
//           >
//             {mapLayers}
//           </MapComponent>
//           {showLegend && (
//             <div
//               className="route-legend-overlay"
//               style={{
//                 position: "absolute",
//                 zIndex: 1000,
//                 top: `${legendPosition.y}px`,
//                 left: `${legendPosition.x}px`,
//                 width: 240,
//                 background: "white",
//                 border: "1px solid #e0e0e0",
//                 borderRadius: 12,
//                 boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
//                 overflow: "hidden",
//                 fontFamily: "system-ui, -apple-system, sans-serif",
//               }}
//             >
//               <div
//                 className="legend-header"
//                 onMouseDown={startLegendDrag}
//                 style={{
//                   cursor: legendIsDragging ? "grabbing" : "grab",
//                   padding: "4px 6px",
//                   background:
//                     "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
//                   borderBottom: "1px solid #dee2e6",
//                   display: "flex",
//                   justifyContent: "space-between",
//                   alignItems: "center",
//                   userSelect: "none",
//                 }}
//               >
//                 <div
//                   style={{
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 8,
//                   }}
//                 >
//                   <i
//                     className="bx bx-line-chart"
//                     style={{
//                       color: "#6c757d",
//                       fontSize: "1.2rem",
//                     }}
//                   ></i>
//                   <h6
//                     style={{
//                       margin: 0,
//                       fontSize: "0.95rem",
//                       fontWeight: 600,
//                       color: "#495057",
//                     }}
//                   >
//                     Route Indicators
//                   </h6>
//                 </div>
//                 <button
//                   onClick={() => setShowLegend(false)}
//                   style={{
//                     background: "none",
//                     border: "none",
//                     fontSize: "1.25rem",
//                     cursor: "pointer",
//                     color: "#6c757d",
//                     padding: "4px",
//                     borderRadius: "4px",
//                     transition: "all 0.15s ease",
//                   }}
//                 >
//                   &times;
//                 </button>
//               </div>
//               <div style={{ padding: "8px" }}>
//                 <ul
//                   style={{
//                     listStyle: "none",
//                     padding: 0,
//                     margin: 0,
//                   }}
//                 >
//                   {legendItems.map((item, idx) => (
//                     <li
//                       key={idx}
//                       style={{
//                         marginBottom: 12,
//                         display: "flex",
//                         alignItems: "center",
//                         fontSize: "0.875rem",
//                       }}
//                     >
//                       <span
//                         style={{
//                           backgroundColor: item.color,
//                           width: 32,
//                           height: 3,
//                           marginRight: 12,
//                           borderRadius: 2,
//                           boxShadow: "0 0 0 1px rgba(255,255,255,0.8)",
//                         }}
//                       ></span>
//                       <span
//                         style={{
//                           color: "#495057",
//                           lineHeight: 1.4,
//                         }}
//                       >
//                         {item.label}
//                       </span>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             </div>
//           )}
//           {showTripPlayer && isCompleted && (
//             <TripPlayer
//               isPlaying={isPlayingPlayback}
//               onPlayPause={() => setIsPlayingPlayback(!isPlayingPlayback)}
//               onStop={() => {
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//               playbackSpeed={playbackSpeed}
//               setPlaybackSpeed={setPlaybackSpeed}
//               trackData={historicalMessages}
//               currentIndex={currentPlaybackIndex}
//               setCurrentIndex={setCurrentPlaybackIndex}
//               vehicleName={tripDetails?.vehicleNo}
//               onClose={() => {
//                 setShowTripPlayer(false);
//                 setIsPlayingPlayback(false);
//                 setCurrentPlaybackIndex(0);
//               }}
//             />
//           )}
//           {/* New Live Track Button */}
//           {/* New Live Track Button */}
//           {!isCompleted && livePosition && (
//             <button
//               className="btn btn-primary"
//               style={{
//                 position: "absolute",
//                 bottom: "20px",
//                 left: "50%",
//                 transform: "translateX(-50%)",
//                 zIndex: 1000,
//               }}
//               onClick={() => {
//                 if (isFollowingLive) {
//                   setIsFollowingLive(false);

//                   if (mapRef.current && routeCoordinates.length > 0) {
//                     mapRef.current.flyToBounds(
//                       L.latLngBounds(routeCoordinates),
//                       {
//                         padding: [50, 50],
//                         animate: true,
//                         duration: 1,
//                       },
//                     );
//                   }
//                 } else {
//                   setIsFollowingLive(true);
//                   // Zoom in fully to the car icon location
//                   if (mapRef.current && livePosition) {
//                     mapRef.current.flyTo(livePosition, 25, {
//                       animate: true,
//                       duration: 1,
//                     });
//                   }
//                 }
//               }}
//             >
//               {isFollowingLive ? "Stop Tracking" : "Live Track"}
//             </button>
//           )}
//         </div>
//       </div>

//       <Footer
//         onToggleSidebar={toggleSidebar}
//         isSidebarVisible={isSidebarVisible}
//       />
//     </div>
//   );
// };

// export default TripReport;
// --------------------------------------- 01/03/2026 ---------------------------------------

import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Polyline,
  Marker,
  Popup,
  Circle,
  useMap,
  Tooltip,
} from "react-leaflet";
import L from "leaflet";
import MapComponent from "./MapComponent";
import Footer from "../Components/Footer";
import api from "../Apicalling/api";
import "../styles/Geofence.css";
import LoaderGif from "../assets/images/loading.gif";
import { formatInTimeZone } from "date-fns-tz";

// Icons
import startFlagIcon from "../assets/images/location2.png";
import finishFlagIcon from "../assets/images/location4.png";
import truckicon from "../assets/images/icon-library/icon.png";
import online from "../assets/images/icon-library/icon.png";

const startIcon = L.icon({
  iconUrl: startFlagIcon,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const endIcon = L.icon({
  iconUrl: finishFlagIcon,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const trackTruckIcon = L.icon({
  iconUrl: online,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

const formatIST = (date) => {
  return formatInTimeZone(date, "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
};

// Haversine distance function (in km)
const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const createRotatingTruckIcon = (direction = 0, isMoving = true) => {
  return L.divIcon({
    html: `
      <div style="
        transform: rotate(${direction}deg);
        transform-origin: center;
        width: 50px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <img src="${truckicon}" alt="truck" style="
          width: 44px;
          height: 44px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
        " />
      </div>
    `,
    className: "custom-truck-marker",
    iconSize: [50, 60],
    iconAnchor: [25, 25],
    popupAnchor: [0, -50],
  });
};

const lerp = (a, b, t) => a + (b - a) * t;

const pad2 = (n) => String(n).padStart(2, "0");

const formatDisplayDateTime = (s) => {
  if (!s) return "N/A";
  const normalized = s.includes("T") ? s : s.replace(" ", "T");
  const d = new Date(normalized);
  if (isNaN(d.getTime())) return "N/A";
  const yy = String(d.getFullYear() % 100).padStart(2, "0");
  const month = pad2(d.getMonth() + 1);
  const date = pad2(d.getDate());
  const hours = d.getHours();
  const minutes = pad2(d.getMinutes());
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${date}-${month}-${yy} ${displayHours}:${minutes} ${ampm}`;
};

const API_BASE_URL = "https://vltsfs.wb.gov.in/vflsservice/api";

const TripReport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripId = location.state?.tripId || searchParams.get("tripId");

  const sheets =
    location.state?.sheets ||
    (() => {
      try {
        return JSON.parse(sessionStorage.getItem(`trip_${tripId}`) || "[]");
      } catch {
        return [];
      }
    })();

  const [tripDetails, setTripDetails] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [messagesRoute, setMessagesRoute] = useState([]);
  const [historicalMessages, setHistoricalMessages] = useState([]);
  const [livePosition, setLivePosition] = useState(null);
  const [liveRoute, setLiveRoute] = useState([]);
  const [currentSpeed, setCurrentSpeed] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiToken, setApiToken] = useState("");

  const [dynamicRouteWidth, setDynamicRouteWidth] = useState(5);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [leftWidth, setLeftWidth] = useState(42);
  const [isResizing, setIsResizing] = useState(false);

  const [currentDirection, setCurrentDirection] = useState(0);

  const [diversionAlerts, setDiversionAlerts] = useState([]);
  const [currentAlertPage, setCurrentAlertPage] = useState(1);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const alertsPerPage = 10;

  const [diversionSegments, setDiversionSegments] = useState([]);
  const [liveDiversionSegments, setLiveDiversionSegments] = useState([]);

  const [truckSheets, setTruckSheets] = useState([]);
  const [stops, setStops] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState(null);
  const [stopStatuses, setStopStatuses] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const [showTripPlayer, setShowTripPlayer] = useState(false);
  const [isPlayingPlayback, setIsPlayingPlayback] = useState(false);
  const [currentPlaybackIndex, setCurrentPlaybackIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(0.1);

  const [showLegend, setShowLegend] = useState(true);
  const [legendIsDragging, setLegendIsDragging] = useState(false);
  const [legendPosition, setLegendPosition] = useState({ x: 400, y: 100 });
  const [legendDragOffset, setLegendDragOffset] = useState({ x: 0, y: 0 });

  const [isTracking, setIsTracking] = useState(false);
  const prevZoomRef = useRef(null);

  const containerRef = useRef(null);
  const mapRef = useRef(null);

  // Legend items — includes Geofence Zone entry
  const legendItems = useMemo(
    () => [
      { color: "#4300FF", label: "Planned Route", type: "line" },
      { color: "#FE7743", label: "Historical GPS Route", type: "line" },
      { color: "#00c853", label: "Live Route Trail", type: "line" },
      { color: "#CF0F0F", label: "Historical Diversion", type: "line" },
      { color: "#ffeb3b", label: "Live Diversion", type: "line" },
      { color: "#00a303", label: "Geofence Zone", type: "circle" },
    ],
    [],
  );

  // Get token
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = userData?.api_token;
    if (token) setApiToken(token);
  }, []);

  useEffect(() => {
    setCurrentAlertPage(1);
  }, [diversionAlerts]);

  useEffect(() => {
    if (truckSheets.length > 0 && !selectedSheet) {
      setSelectedSheet(truckSheets[0]);
    }
  }, [truckSheets, selectedSheet]);

  const calculateWidth = useCallback(
    (zoom) => {
      if (!tripDetails) return 3;
      const minZoom = 5,
        maxZoom = 18,
        minWidth = 3,
        maxWidth = 10;
      if (zoom <= minZoom) return minWidth;
      if (zoom >= maxZoom) return maxWidth;
      const ratio = (zoom - minZoom) / (maxZoom - minZoom);
      return Math.round(minWidth + (maxWidth - minWidth) * ratio);
    },
    [tripDetails],
  );

  const calculateMinDistanceToRoute = useCallback((lat, lon, routeCoords) => {
    let minDist = Infinity;
    routeCoords.forEach(([rLat, rLon]) => {
      const dist = haversine(lat, lon, rLat, rLon);
      if (dist < minDist) minDist = dist;
    });
    return minDist;
  }, []);

  const computeStopStatuses = useCallback(() => {
    if (!stops.length) return;
    const threshold = 0.1;
    const newStatuses = stops.map((stop) => ({
      ...stop,
      reached:
        stop.type === "source"
          ? true
          : stop.status === "completed"
            ? true
            : false,
      arrivalTime: null,
    }));

    if (historicalMessages.length > 0) {
      for (const msg of historicalMessages) {
        newStatuses.forEach((status) => {
          if (status.reached && !status.arrivalTime) {
            const dist = haversine(
              msg.latitude,
              msg.longitude,
              status.lat,
              status.lon,
            );
            if (dist < threshold) {
              status.arrivalTime = msg.msg_timestamp;
            }
          }
        });
      }
    }

    const sourceStatus = newStatuses.find((s) => s.type === "source");
    if (sourceStatus) {
      sourceStatus.reached = true;
      sourceStatus.arrivalTime =
        tripDetails?.created_at || new Date().toISOString();
    }

    setStopStatuses(newStatuses);

    const deliveries = stops.filter((s) => s.type === "delivery");
    const allCompleted = deliveries.every((s) => s.status === "completed");
    setIsCompleted(allCompleted);
  }, [stops, historicalMessages, tripDetails]);

  useEffect(() => {
    computeStopStatuses();
  }, [computeStopStatuses]);

  // Historical diversion segments
  useEffect(() => {
    if (!routeCoordinates.length || !historicalMessages.length) {
      setDiversionSegments([]);
      return;
    }
    const threshold = 0.2;
    const segments = [];
    let currentSegment = [];
    historicalMessages.forEach((msg) => {
      const minDist = calculateMinDistanceToRoute(
        msg.latitude,
        msg.longitude,
        routeCoordinates,
      );
      if (minDist > threshold) {
        currentSegment.push([msg.latitude, msg.longitude]);
      } else {
        if (currentSegment.length >= 2) segments.push([...currentSegment]);
        currentSegment = [];
      }
    });
    if (currentSegment.length >= 2) segments.push([...currentSegment]);
    setDiversionSegments(segments);
  }, [historicalMessages, routeCoordinates, calculateMinDistanceToRoute]);

  // Live diversion segments
  useEffect(() => {
    if (!routeCoordinates.length || liveRoute.length < 2 || isCompleted) {
      setLiveDiversionSegments([]);
      return;
    }
    const threshold = 0.5;
    const segments = [];
    let currentSegment = [];
    liveRoute.forEach((coord) => {
      const minDist = calculateMinDistanceToRoute(
        coord[0],
        coord[1],
        routeCoordinates,
      );
      if (minDist > threshold) {
        currentSegment.push(coord);
      } else {
        if (currentSegment.length >= 2) segments.push([...currentSegment]);
        currentSegment = [];
      }
    });
    if (currentSegment.length >= 2) segments.push([...currentSegment]);
    setLiveDiversionSegments(segments);
  }, [liveRoute, routeCoordinates, calculateMinDistanceToRoute, isCompleted]);

  // Fetch trip data
  const fetchTripData = useCallback(async (tripId) => {
    setLoading(true);
    try {
      const response = await api.get(
        `/trucksheet/route/list?trip_id=${tripId}`,
      );

      if (response.data?.status === "success" && response.data?.data) {
        const data = response.data.data;
        const routeInfo = data.route_info;
        const routes = data.routes[0] || {};
        const stops = routeInfo.optimized_order || [];
        const truckSheets = data.truckSheets || [];
        setTruckSheets(truckSheets);
        setStops(stops);

        const tripDetail = {
          vehicleNo: data.vehicleNo,
          truck_sheet_no: data.challanNo,
          source_id: stops[0]?.centerId || "",
          destination_id: stops[stops.length - 1]?.centerId || "",
          route_distance: routeInfo.total_distance_km * 1000,
          route_duration: routeInfo.total_duration_hr * 3600,
          eta: routes.eta || "N/A",
          created_at: routes.created_at || new Date().toISOString(),
          width: 10,
          stops: stops,
          truckSheets: truckSheets,
          total_distance_km: routeInfo.total_distance_km,
          total_duration_hr: routeInfo.total_duration_hr,
          total_stops: routeInfo.total_stops,
        };

        setTripDetails(tripDetail);
        const coords = routeInfo.polyline || [];
        setRouteCoordinates(coords);

        if (mapRef.current && coords.length > 0) {
          mapRef.current.fitBounds(L.latLngBounds(coords), {
            padding: [50, 50],
          });
        }
      } else {
        throw new Error("No trip data found.");
      }
    } catch (err) {
      setError(err.message || "Failed to load trip");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDiversionAlerts = useCallback(async (challanNo) => {
    if (!challanNo) return;
    setAlertsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("challanNo", challanNo);
      params.append("page", 1);
      params.append("page_size", 100);
      const res = await api.get(
        `vehicle/deviation_alerts?${params.toString()}`,
      );
      let data = [];
      if (res.data?.status === "success") {
        data = res.data.data || [];
      } else if (Array.isArray(res.data)) {
        data = res.data;
      }
      data = data.sort((a, b) => {
        const timeA = a.timestamp ? new Date(a.timestamp) : 0;
        const timeB = b.timestamp ? new Date(b.timestamp) : 0;
        return timeB - timeA;
      });
      setDiversionAlerts(data);
    } catch (err) {
      console.error("Error fetching diversion alerts:", err);
      setDiversionAlerts([]);
    } finally {
      setAlertsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSheet?.challanNo) {
      fetchDiversionAlerts(selectedSheet.challanNo);
    }
  }, [selectedSheet, fetchDiversionAlerts]);

  const fetchMessagesRoute = useCallback(
    async (vehicleNo, createdAt) => {
      try {
        const body = {
          vehicle_no: vehicleNo,
          limit: 0,
          from_datetime: formatIST(createdAt),
          to_datetime: formatIST(new Date()),
        };
        const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Token-ID": apiToken,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data.data?.length > 0) {
          const processed = data.data
            .map((p, index) => ({
              ...p,
              s_no: index + 1,
              latitude: parseFloat(p.latitude),
              longitude: parseFloat(p.longitude),
              time: new Date(p.msg_timestamp).toLocaleString(),
              ignition: p.ignition === 1 ? "On" : "Off",
              direction: parseFloat(p.direction) || 0,
            }))
            .sort(
              (a, b) => new Date(a.msg_timestamp) - new Date(b.msg_timestamp),
            );
          setHistoricalMessages(processed);
          setMessagesRoute(processed.map((p) => [p.latitude, p.longitude]));
        }
      } catch (err) {
        console.error("Messages route error:", err);
      }
    },
    [apiToken],
  );

  useEffect(() => {
    if (tripId) {
      fetchTripData(tripId);
    } else {
      setError("No trip selected.");
      setLoading(false);
    }
  }, [tripId, fetchTripData]);

  useEffect(() => {
    if (tripDetails?.vehicleNo && tripDetails?.created_at) {
      fetchMessagesRoute(tripDetails.vehicleNo, tripDetails.created_at);
    }
  }, [tripDetails, fetchMessagesRoute]);

  // Live tracking — only if not completed
  useEffect(() => {
    if (isCompleted || !tripDetails?.vehicleNo || !apiToken) return;
    let lastTimestamp = tripDetails.created_at;

    const fetchLivePoint = async () => {
      try {
        const body = {
          vehicle_no: tripDetails.vehicleNo,
          limit: 1,
          from_datetime: formatIST(lastTimestamp),
          to_datetime: formatIST(new Date()),
        };
        const response = await fetch(`${API_BASE_URL}/get-client-messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Token-ID": apiToken,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data?.data?.length === 0) return;

        const p = data.data[0];
        const newPos = [parseFloat(p.latitude), parseFloat(p.longitude)];
        setCurrentDirection(parseFloat(p.direction) || 0);
        setCurrentSpeed(p.speed || p.velocity || 0);

        setLiveRoute((prev) => {
          if (prev.length > 0) {
            const last = prev[prev.length - 1];
            if (Math.hypot(last[0] - newPos[0], last[1] - newPos[1]) < 0.00008)
              return prev;
          }
          return [...prev, newPos].slice(-300);
        });

        setLivePosition((prev) => {
          if (!prev) return newPos;
          let start = prev;
          let startTime = performance.now();
          const duration = 1200;
          const animate = (now) => {
            const t = Math.min((now - startTime) / duration, 1);
            setLivePosition([
              lerp(start[0], newPos[0], t),
              lerp(start[1], newPos[1], t),
            ]);
            if (t < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          return prev;
        });

        lastTimestamp = p.msg_timestamp;

        if (mapRef.current) {
          const map = mapRef.current;
          if (map.distance(map.getCenter(), L.latLng(newPos)) > 50) {
            map.panTo(newPos, { animate: true, duration: 1.5 });
          }
        }
      } catch (error) {
        console.error("Live tracking error:", error);
      }
    };

    fetchLivePoint();
    const interval = setInterval(fetchLivePoint, 3000);
    return () => clearInterval(interval);
  }, [tripDetails, apiToken, isCompleted]);

  // Auto-follow vehicle when tracking is on
  useEffect(() => {
    if (!isTracking || !livePosition || !mapRef.current) return;
    mapRef.current.panTo(livePosition, { animate: true, duration: 0.8 });
  }, [livePosition, isTracking]);

  // Zoom-based route width
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onZoom = () => setDynamicRouteWidth(calculateWidth(map.getZoom()));
    onZoom();
    map.on("zoomend", onZoom);
    return () => map.off("zoomend", onZoom);
  }, [calculateWidth]);

  // Resizer
  const handleMouseDown = (e) => {
    if (!isSidebarVisible) return;
    e.preventDefault();
    setIsResizing(true);
    const startX = e.clientX;
    const startWidth = containerRef.current.offsetWidth * (leftWidth / 100);
    const handleMove = (e) => {
      let newWidth =
        ((startWidth + (e.clientX - startX)) /
          containerRef.current.offsetWidth) *
        100;
      setLeftWidth(Math.max(38, Math.min(60, newWidth)));
    };
    const stopResize = () => {
      setIsResizing(false);
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", stopResize);
    };
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", stopResize);
  };

  const toggleSidebar = () => setIsSidebarVisible((prev) => !prev);

  // Legend drag
  const startLegendDrag = (e) => {
    if (e.target.closest("button")) return;
    e.preventDefault();
    setLegendDragOffset({
      x: e.clientX - legendPosition.x,
      y: e.clientY - legendPosition.y,
    });
    setLegendIsDragging(true);
  };

  useEffect(() => {
    if (!legendIsDragging) return;
    const handleMouseMove = (e) =>
      setLegendPosition({
        x: e.clientX - legendDragOffset.x,
        y: e.clientY - legendDragOffset.y,
      });
    const handleMouseUp = () => setLegendIsDragging(false);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [legendIsDragging, legendDragOffset]);

  // ── TripPlayback ────────────────────────────────────────────────────────────
  const TripPlayback = ({
    trackData,
    currentIndex,
    isPlaying,
    playbackSpeed,
    setCurrentIndex,
    setIsPlaying,
  }) => {
    const map = useMap();
    const animationFrameRef = useRef(null);
    const markerRef = useRef(null);
    const frameCountRef = useRef(0);
    const pausedProgressRef = useRef(0);
    const prevIndexRef = useRef(-1);

    const interpolateDirection = useCallback((start, end, t) => {
      let delta = end - start;
      delta = ((delta + 180) % 360) - 180;
      return (start + delta * t + 360) % 360;
    }, []);

    useEffect(() => {
      if (currentIndex !== prevIndexRef.current) {
        pausedProgressRef.current = 0;
        prevIndexRef.current = currentIndex;
      }
      if (markerRef.current && trackData[currentIndex]) {
        const point = trackData[currentIndex];
        markerRef.current.bindPopup(`
          <div style="min-width:180px;font-size:14px;">
            <p style="margin:0 0 8px;font-weight:bold;color:#333;">🚚 Vehicle Status</p>
            <table style="width:100%;font-size:13px;"><tbody>
              <tr><td style="font-weight:600;">Vehicle</td><td>${point.vehicle_no}</td></tr>
              <tr><td style="font-weight:600;">Time</td><td>${point.time}</td></tr>
              <tr><td style="font-weight:600;">Speed</td><td style="color:#2e7d32;font-weight:bold;">${point.speed} km/h</td></tr>
              <tr><td style="font-weight:600;">Direction</td><td style="color:#2e7d32;font-weight:bold;">${point.direction}°</td></tr>
              <tr><td style="font-weight:600;">Ignition</td><td>${point.ignition}</td></tr>
            </tbody></table>
          </div>`);
        markerRef.current.setIcon(
          createRotatingTruckIcon(point.direction || 0, point.speed > 0),
        );
      }
    }, [currentIndex, trackData, interpolateDirection]);

    useEffect(() => {
      if (!isPlaying || currentIndex >= trackData.length - 1) {
        if (animationFrameRef.current)
          cancelAnimationFrame(animationFrameRef.current);
        return;
      }
      const startPoint = trackData[currentIndex];
      const endPoint = trackData[currentIndex + 1];
      if (!startPoint?.latitude || !endPoint?.latitude) {
        setCurrentIndex((i) => i + 1);
        return;
      }
      const timeDiff =
        new Date(endPoint.msg_timestamp).getTime() -
        new Date(startPoint.msg_timestamp).getTime();
      if (timeDiff <= 0) {
        setCurrentIndex((i) => i + 1);
        return;
      }
      const animationDuration = timeDiff / playbackSpeed;
      let startTime = null;
      const animate = (timestamp) => {
        if (!startTime) {
          startTime = timestamp;
          if (pausedProgressRef.current > 0)
            startTime -= pausedProgressRef.current * animationDuration;
        }
        const progress = Math.min(
          1,
          (timestamp - startTime) / animationDuration,
        );
        pausedProgressRef.current = progress;
        const lat = lerp(startPoint.latitude, endPoint.latitude, progress);
        const lng = lerp(startPoint.longitude, endPoint.longitude, progress);
        const dir = interpolateDirection(
          startPoint.direction || 0,
          endPoint.direction || 0,
          progress,
        );
        const spd = lerp(startPoint.speed || 0, endPoint.speed || 0, progress);
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
          markerRef.current.setIcon(createRotatingTruckIcon(dir, spd > 0));
        }
        map.panTo([lat, lng], { animate: false, duration: 0 });
        frameCountRef.current += 1;
        if (frameCountRef.current % 6 === 0) {
          const popup = markerRef.current?.getPopup();
          if (popup) {
            const t = new Date(
              new Date(startPoint.msg_timestamp).getTime() +
                timeDiff * progress,
            ).toLocaleString();
            popup.setContent(`
              <div style="min-width:180px;font-size:14px;">
                <p style="margin:0 0 8px;font-weight:bold;color:#333;">🚚 Playback Status</p>
                <table style="width:100%;font-size:13px;"><tbody>
                  <tr><td style="font-weight:600;">Vehicle</td><td>${startPoint.vehicle_no}</td></tr>
                  <tr><td style="font-weight:600;">Time</td><td>${t}</td></tr>
                  <tr><td style="font-weight:600;">Speed</td><td style="color:#2e7d32;font-weight:bold;">${spd.toFixed(1)} km/h</td></tr>
                  <tr><td style="font-weight:600;">Direction</td><td style="color:#2e7d32;font-weight:bold;">${Math.round(dir)}°</td></tr>
                </tbody></table>
              </div>`);
          }
        }
        if (progress >= 1) {
          const next = currentIndex + 1;
          setCurrentIndex(next);
          if (next >= trackData.length - 1) setIsPlaying(false);
        } else {
          animationFrameRef.current = requestAnimationFrame(animate);
        }
      };
      animationFrameRef.current = requestAnimationFrame(animate);
      return () => {
        if (animationFrameRef.current)
          cancelAnimationFrame(animationFrameRef.current);
      };
    }, [
      isPlaying,
      currentIndex,
      trackData,
      playbackSpeed,
      map,
      setCurrentIndex,
      setIsPlaying,
      interpolateDirection,
    ]);

    useEffect(() => {
      if (isPlaying || !markerRef.current || !trackData[currentIndex]) return;
      const startPoint = trackData[currentIndex];
      const endPoint = trackData[currentIndex + 1];
      if (!endPoint) return;
      const progress = pausedProgressRef.current;
      const dir = interpolateDirection(
        startPoint.direction || 0,
        endPoint.direction || 0,
        progress,
      );
      const spd = lerp(startPoint.speed || 0, endPoint.speed || 0, progress);
      const timeDiff =
        new Date(endPoint.msg_timestamp).getTime() -
        new Date(startPoint.msg_timestamp).getTime();
      const t = new Date(
        new Date(startPoint.msg_timestamp).getTime() + timeDiff * progress,
      ).toLocaleString();
      const content = `
        <div style="min-width:180px;font-size:14px;">
          <p style="margin:0 0 8px;font-weight:bold;color:#333;">🚚 Playback Status</p>
          <table style="width:100%;font-size:13px;"><tbody>
            <tr><td style="font-weight:600;">Vehicle</td><td>${startPoint.vehicle_no}</td></tr>
            <tr><td style="font-weight:600;">Time</td><td>${t}</td></tr>
            <tr><td style="font-weight:600;">Speed</td><td style="color:#2e7d32;font-weight:bold;">${spd.toFixed(1)} km/h</td></tr>
            <tr><td style="font-weight:600;">Direction</td><td style="color:#2e7d32;font-weight:bold;">${Math.round(dir)}°</td></tr>
          </tbody></table>
        </div>`;
      const popup = markerRef.current.getPopup();
      if (popup) popup.setContent(content);
      else markerRef.current.bindPopup(content);
    }, [isPlaying, currentIndex, trackData, interpolateDirection]);

    const initialDataPoint = trackData[currentIndex];
    if (!initialDataPoint) return null;
    return (
      <Marker
        ref={markerRef}
        position={[initialDataPoint.latitude, initialDataPoint.longitude]}
        icon={createRotatingTruckIcon(
          initialDataPoint.direction || 0,
          initialDataPoint.speed > 0,
        )}
      />
    );
  };

  // ── TripPlayer UI ───────────────────────────────────────────────────────────
  const TripPlayer = ({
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
      { value: 1, label: "1x" },
      { value: 5, label: "5x" },
      { value: 10, label: "10x" },
      { value: 25, label: "25x" },
      { value: 50, label: "50x" },
      { value: 100, label: "100x" },
      { value: 200, label: "200x" },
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
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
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
        style={{
          position: "absolute",
          zIndex: 1000,
          top: `${position.y}px`,
          left: `${position.x}px`,
        }}
      >
        <div
          className="track-player-header"
          onMouseDown={startDrag}
          style={{ cursor: isDragging ? "grabbing" : "grab" }}
        >
          <h5>Trip Player</h5>
          <button
            onClick={onClose}
            className="btn-close"
            aria-label="Close"
          ></button>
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
                <i className="bx bx-rewind"></i>
              </button>
              <button
                className={`btn btn-sm ${isPlaying ? "btn-warning" : "btn-success"}`}
                onClick={onPlayPause}
                disabled={!trackData.length}
              >
                <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={onStop}
                disabled={!trackData.length}
              >
                <i className="bx bx-stop"></i>
              </button>
              <button
                className="btn btn-sm btn-secondary"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
                }
                disabled={!trackData.length}
              >
                <i className="bx bx-fast-forward"></i>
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

  // ── Map Layers ──────────────────────────────────────────────────────────────
  const mapLayers = useMemo(() => {
    if (!tripDetails) return null;
    const stopsWithStatus = stopStatuses;
    const sheetsMap = new Map(
      tripDetails.truckSheets?.map((s) => [s.challanNo, s]) || [],
    );

    return (
      <>
        {/* Planned Route */}
        {routeCoordinates.length > 1 && (
          <Polyline
            positions={routeCoordinates}
            color="#4300FF"
            weight={dynamicRouteWidth}
            opacity={0.9}
          />
        )}

        {/* Historical GPS Route */}
        {messagesRoute.length > 1 && (
          <Polyline
            positions={messagesRoute}
            color="#FE7743"
            weight={dynamicRouteWidth - 1}
            opacity={0.7}
            dashArray="5, 5"
          />
        )}

        {/* Live Route Trail */}
        {liveRoute.length > 1 && !isCompleted && (
          <Polyline
            positions={liveRoute}
            color="#00c853"
            weight={dynamicRouteWidth}
            opacity={0.9}
          />
        )}

        {/* Historical Diversion Segments */}
        {diversionSegments.map((segment, index) => (
          <Polyline
            key={`hist-div-${index}`}
            positions={segment}
            color="#CF0F0F"
            weight={5}
            opacity={0.8}
            dashArray="10, 5"
          />
        ))}

        {/* Live Diversion Segments */}
        {liveDiversionSegments.map((segment, index) => (
          <Polyline
            key={`live-div-${index}`}
            positions={segment}
            color="#ffeb3b"
            weight={6}
            opacity={0.9}
          />
        ))}

        {/* ── Stop Markers + Geofence Circles ── */}
        {stopsWithStatus.map((stop, idx) => {
          const icon = stop.type === "source" ? startIcon : endIcon;
          const sheet = stop.challanNo ? sheetsMap.get(stop.challanNo) : null;
          const status = stopsWithStatus.find(
            (s) => s.stop_no === stop.stop_no,
          );
          const statusText = status?.reached
            ? `Reached at ${formatDisplayDateTime(status.arrivalTime)}`
            : "Running";

          // Geofence radius from API response
          const geofenceRadius = stop.radius || 200;

          const popupContent = (
            <div>
              <b>
                {stop.type.toUpperCase()} — {stop.name}
              </b>
              <br />
              Address: {stop.address}
              <br />
              Status: {statusText}
              <br />
              <span
                style={{
                  display: "inline-block",
                  marginTop: 4,
                  background: "#e6ffe6",
                  color: "#14532d",
                  border: "1px solid #00a303",
                  borderRadius: 10,
                  padding: "2px 8px",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                🟢 Geofence: {geofenceRadius}m
              </span>
              {stop.challanNo && (
                <>
                  <br />
                  Challan: {stop.challanNo}
                </>
              )}
              {sheet && (
                <>
                  <br />
                  Item: {sheet.item}
                  <br />
                  Qty: {sheet.qty}
                </>
              )}
            </div>
          );

          return (
            <React.Fragment key={`stop-group-${idx}`}>
              {/* ── Geofence outer dashed circle (from API radius) ── */}
              <Circle
                center={[stop.lat, stop.lon]}
                radius={geofenceRadius}
                pathOptions={{
                  color: "#00a303",
                  weight: 2,
                  fillColor: "#00da04",
                  fillOpacity: 0.2,
                  opacity: 0.9,
                }}
              />

              {/* ── Geofence inner soft fill for depth ── */}
              <Circle
                center={[stop.lat, stop.lon]}
                radius={geofenceRadius * 0.25}
                pathOptions={{
                  color: "transparent",
                  weight: 0,
                  fillColor: "#00da04",
                  fillOpacity: 0.25,
                }}
              />

              {/* ── Stop marker ── */}
              <Marker position={[stop.lat, stop.lon]} icon={icon}>
                <Popup>{popupContent}</Popup>
                <Tooltip direction="top" offset={[0, -10]}>
                  {stop.name} — {stop.address.split(",")[0]} ({geofenceRadius}m
                  geofence)
                </Tooltip>
              </Marker>
            </React.Fragment>
          );
        })}

        {/* Live Truck Marker */}
        {livePosition && !isCompleted && (
          <>
            <Circle
              center={livePosition}
              radius={40}
              pathOptions={{
                color: currentSpeed === 0 ? "red" : "green",
                fillColor: currentSpeed === 0 ? "red" : "green",
                fillOpacity: 0.3,
                weight: 2,
              }}
            />
            <Marker
              position={livePosition}
              icon={createRotatingTruckIcon(currentDirection, currentSpeed > 0)}
            >
              <Popup>
                <div style={{ minWidth: 180, fontSize: 14 }}>
                  <p
                    style={{
                      margin: "0 0 8px",
                      fontWeight: "bold",
                      color: "#333",
                    }}
                  >
                    🚚 Live Vehicle Status
                  </p>
                  <table style={{ width: "100%", fontSize: 13 }}>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 600 }}>Vehicle</td>
                        <td>{tripDetails.vehicleNo}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600 }}>Latitude</td>
                        <td>{livePosition[0].toFixed(6)}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600 }}>Longitude</td>
                        <td>{livePosition[1].toFixed(6)}</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: "#2e7d32" }}>
                          Speed
                        </td>
                        <td style={{ color: "#2e7d32", fontWeight: "bold" }}>
                          {currentSpeed} km/h
                        </td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: "#2e7d32" }}>
                          Direction
                        </td>
                        <td style={{ color: "#2e7d32", fontWeight: "bold" }}>
                          {currentDirection}°
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Trip Playback Marker */}
        {showTripPlayer && isCompleted && historicalMessages.length > 0 && (
          <TripPlayback
            trackData={historicalMessages}
            currentIndex={currentPlaybackIndex}
            isPlaying={isPlayingPlayback}
            playbackSpeed={playbackSpeed}
            setCurrentIndex={setCurrentPlaybackIndex}
            setIsPlaying={setIsPlayingPlayback}
          />
        )}
      </>
    );
  }, [
    routeCoordinates,
    messagesRoute,
    liveRoute,
    tripDetails,
    dynamicRouteWidth,
    livePosition,
    isCompleted,
    currentSpeed,
    currentDirection,
    showTripPlayer,
    historicalMessages,
    currentPlaybackIndex,
    isPlayingPlayback,
    playbackSpeed,
    diversionSegments,
    liveDiversionSegments,
    stops,
    stopStatuses,
  ]);

  // ── Sidebar Content ─────────────────────────────────────────────────────────
  const sidebarContent = () => {
    if (loading) {
      return (
        <div className="text-center p-5">
          <img src={LoaderGif} alt="Loading..." width={60} />
          <p className="mt-3">Loading trip details...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="p-4 text-center">
          <p className="text-danger fw-bold">{error}</p>
          <button
            className="btn btn-primary mt-3"
            onClick={() => navigate("/trips")}
          >
            Go Back to Trips
          </button>
        </div>
      );
    }

    const indexOfLastAlert = currentAlertPage * alertsPerPage;
    const indexOfFirstAlert = indexOfLastAlert - alertsPerPage;
    const currentAlerts = diversionAlerts.slice(
      indexOfFirstAlert,
      indexOfLastAlert,
    );
    const totalPages = Math.ceil(diversionAlerts.length / alertsPerPage);
    const sourceStop = stops.find((s) => s.type === "source") || {};
    const selectedDestStop = selectedSheet
      ? stops.find((s) => s.centerId === selectedSheet.destinationId)
      : stops[stops.length - 1] || {};
    const selectedStatus = stopStatuses.find(
      (s) =>
        s.challanNo === selectedSheet?.challanNo ||
        s.centerId === selectedDestStop.centerId,
    );
    const destStatusText = selectedStatus?.reached
      ? `Reached at ${formatDisplayDateTime(selectedStatus.arrivalTime)}`
      : "Running";

    return (
      <div className="p-3">
        {/* Header */}
        <div
          className="shadow-sm rounded p-3 mb-3"
          style={{
            background: "#f8f9fa",
            borderLeft: "5px solid #00a938",
            borderRadius: 8,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h5 className="fw-bold mb-1">📄 Trip Details</h5>
            <small className="text-muted">
              Detailed trip information (Trip ID: {tripId})
            </small>
          </div>
          <button
            onClick={() => setShowLegend(!showLegend)}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "#6c757d",
              padding: "0.25rem",
              borderRadius: "4px",
            }}
            title="Route Indicators"
          >
            <i
              style={{ fontSize: "1.2rem" }}
              className={`bx ${showLegend ? "bx-x" : "bx-info-circle"}`}
            ></i>
          </button>
        </div>

        {/* Trip summary */}
        <table
          className="table table-hover table-striped table-bordered rounded shadow-sm mb-4"
          style={{ background: "white" }}
        >
          <tbody>
            <tr>
              <th className="bg-light fw-bold" style={{ width: "40%" }}>
                Vehicle
              </th>
              <td className="fw-semibold">{tripDetails.vehicleNo}</td>
            </tr>
            <tr>
              <th className="bg-light fw-bold">Total Distance</th>
              <td className="text-primary fw-bold">
                {tripDetails.total_distance_km?.toFixed(1)} km
              </td>
            </tr>
            <tr>
              <th className="bg-light fw-bold">Total Duration</th>
              <td className="fw-semibold">
                {(() => {
                  const totalSeconds = tripDetails.total_duration_hr * 3600;
                  const hours = Math.floor(totalSeconds / 3600);
                  const minutes = Math.floor((totalSeconds % 3600) / 60);
                  const seconds = Math.floor(totalSeconds % 60);
                  return `${hours > 0 ? hours + " hr " : ""}${minutes > 0 ? minutes + " min " : ""}${seconds > 0 ? seconds + " sec" : ""}`;
                })()}
              </td>
            </tr>
            <tr>
              <th className="bg-light fw-bold">Total Stops</th>
              <td>{tripDetails.total_stops - 1}</td>
            </tr>
            <tr>
              <th className="bg-light fw-bold">ETA</th>
              <td>{tripDetails.eta || "N/A"}</td>
            </tr>
            {isCompleted && historicalMessages.length > 0 && (
              <tr>
                <th className="bg-light fw-bold">Historical Track</th>
                <td>
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => {
                      setShowTripPlayer(true);
                      setCurrentPlaybackIndex(0);
                      setIsPlayingPlayback(false);
                    }}
                  >
                    Play Track
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Stops table */}
        <div className="mb-4">
          <h6 className="fw-bold mb-2">
            🛑 Source &amp; Stops ({stops.length})
          </h6>
          <div className="table-responsive">
            <table className="table table-sm table-hover">
              <thead className="table-info">
                <tr>
                  <th>Stop No</th>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Address</th>
                  {/* <th>Geofence</th> */}
                  <th>Challan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stopStatuses.map((status, idx) => (
                  <tr key={idx}>
                    <td className="fw-semibold">{status.stop_no}</td>
                    <td>{status.type}</td>
                    <td>{status.name}</td>
                    <td className="text-truncate" style={{ maxWidth: "150px" }}>
                      {status.address}
                    </td>
                    {/* <td>
                      <span
                        style={{
                          background: "#e6ffe6",
                          color: "#14532d",
                          border: "1px solid #00a303",
                          borderRadius: 8,
                          padding: "2px 7px",
                          fontSize: 11,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                        }}
                      >
                        🟢 {status.radius || 200}m
                      </span>
                    </td> */}
                    <td>{status.challanNo || "-"}</td>
                    <td>
                      {status.reached ? (
                        <span className="text-success fw-bold">
                          {status.type === "source" ? "Started" : "Completed"}{" "}
                          at {formatDisplayDateTime(status.arrivalTime)}
                        </span>
                      ) : (
                        <span className="text-warning">Running</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Challans */}
        {truckSheets.length > 0 && (
          <div className="mb-4">
            <h6 className="fw-bold mb-2">📦 Challans ({truckSheets.length})</h6>
            <div className="mb-3">
              <label className="form-label">Select Challan:</label>
              <select
                className="form-select form-select-sm"
                value={selectedSheet?.challanNo || ""}
                onChange={(e) =>
                  setSelectedSheet(
                    truckSheets.find((s) => s.challanNo === e.target.value),
                  )
                }
              >
                {truckSheets.map((s) => (
                  <option key={s.id} value={s.challanNo}>
                    {s.challanNo}
                  </option>
                ))}
              </select>
            </div>
            {selectedSheet && (
              <table className="table table-sm table-bordered">
                <tbody>
                  <tr>
                    <th>Item</th>
                    <td>{selectedSheet.item}</td>
                  </tr>
                  <tr>
                    <th>Quantity</th>
                    <td>{selectedSheet.qty}</td>
                  </tr>
                  <tr>
                    <th>Source</th>
                    <td>{sourceStop.address || "-"}</td>
                  </tr>
                  <tr>
                    <th>Destination</th>
                    <td>{selectedDestStop.address || "-"}</td>
                  </tr>
                  <tr>
                    <th>Destination Status</th>
                    <td className="fw-semibold">{destStatusText}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Diversion Alerts */}
        <div className="mt-4">
          <h6 className="fw-bold mb-2" style={{ color: "#de1414" }}>
            ⚠️ Diversion Alerts ({diversionAlerts.length}) —{" "}
            {selectedSheet?.challanNo || "N/A"}
          </h6>
          {alertsLoading ? (
            <div className="text-center p-3">
              <div className="spinner-border spinner-border-sm text-warning" />
              <p className="mt-2 small text-muted">Loading alerts...</p>
            </div>
          ) : diversionAlerts.length > 0 ? (
            <>
              <div className="table-responsive">
                <table className="table table-sm table-hover">
                  <thead className="table-warning">
                    <tr>
                      <th>Time</th>
                      <th>Message</th>
                      <th>Distance from Route (km)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentAlerts.map((alert, index) => (
                      <tr key={alert.id || index}>
                        <td className="fw-semibold">
                          {formatDisplayDateTime(alert.timestamp)}
                        </td>
                        <td>{alert.alert_message || "N/A"}</td>
                        <td className="text-danger fw-bold">
                          {alert.distance_from_route || "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div className="small text-muted">
                    Showing {indexOfFirstAlert + 1} to{" "}
                    {Math.min(indexOfLastAlert, diversionAlerts.length)} of{" "}
                    {diversionAlerts.length} entries
                  </div>
                  <nav aria-label="Alert pagination">
                    <ul className="pagination pagination-sm mb-0">
                      <li
                        className={`page-item ${currentAlertPage === 1 ? "disabled" : ""}`}
                      >
                        <button
                          className="page-link"
                          onClick={() =>
                            setCurrentAlertPage((p) => Math.max(p - 1, 1))
                          }
                          disabled={currentAlertPage === 1}
                        >
                          Previous
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <li
                            key={page}
                            className={`page-item ${currentAlertPage === page ? "active" : ""}`}
                          >
                            <button
                              className="page-link"
                              onClick={() => setCurrentAlertPage(page)}
                            >
                              {page}
                            </button>
                          </li>
                        ),
                      )}
                      <li
                        className={`page-item ${currentAlertPage === totalPages ? "disabled" : ""}`}
                      >
                        <button
                          className="page-link"
                          onClick={() =>
                            setCurrentAlertPage((p) =>
                              Math.min(p + 1, totalPages),
                            )
                          }
                          disabled={currentAlertPage === totalPages}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </>
          ) : (
            <div className="text-center p-4 bg-light rounded">
              <i className="fas fa-check-circle text-success fs-1 mb-2" />
              <p className="text-muted mb-0 small">
                No diversion alerts found.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="monitoring-container">
      <div
        ref={containerRef}
        className="d-flex main-content-wrapper"
        style={{ height: "calc(100vh - 60px)" }}
      >
        {/* Sidebar */}
        {isSidebarVisible && (
          <>
            <div
              className="sidebar-container bg-white shadow-sm"
              style={{
                width: `${leftWidth}%`,
                minWidth: "300px",
                transition: isResizing ? "none" : "width 0.25s ease",
                overflowY: "auto",
              }}
            >
              {sidebarContent()}
            </div>
            <div
              className="resizer-line"
              onMouseDown={handleMouseDown}
              style={{ cursor: "col-resize" }}
            />
          </>
        )}

        {/* Map area */}
        <div
          style={{
            width: isSidebarVisible ? `${100 - leftWidth}%` : "100%",
            transition: isResizing ? "none" : "width 0.25s ease",
            position: "relative",
          }}
        >
          <MapComponent
            center={[20.5937, 78.9629]}
            zoom={5}
            isSidebarVisible={isSidebarVisible}
            mapRef={mapRef}
          >
            {mapLayers}
          </MapComponent>

          {/* Legend */}
          {showLegend && (
            <div
              className="route-legend-overlay"
              style={{
                position: "absolute",
                zIndex: 1000,
                top: `${legendPosition.y}px`,
                left: `${legendPosition.x}px`,
                width: 240,
                background: "white",
                border: "1px solid #e0e0e0",
                borderRadius: 12,
                boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                overflow: "hidden",
                fontFamily: "system-ui, -apple-system, sans-serif",
              }}
            >
              <div
                className="legend-header"
                onMouseDown={startLegendDrag}
                style={{
                  cursor: legendIsDragging ? "grabbing" : "grab",
                  padding: "4px 6px",
                  background:
                    "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
                  borderBottom: "1px solid #dee2e6",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  userSelect: "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <i
                    className="bx bx-line-chart"
                    style={{ color: "#6c757d", fontSize: "1.2rem" }}
                  ></i>
                  <h6
                    style={{
                      margin: 0,
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      color: "#495057",
                    }}
                  >
                    Route Indicators
                  </h6>
                </div>
                <button
                  onClick={() => setShowLegend(false)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "1.25rem",
                    cursor: "pointer",
                    color: "#6c757d",
                    padding: "4px",
                    borderRadius: "4px",
                  }}
                >
                  &times;
                </button>
              </div>
              <div style={{ padding: "10px 12px" }}>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {legendItems.map((item, idx) => (
                    <li
                      key={idx}
                      style={{
                        marginBottom: 10,
                        display: "flex",
                        alignItems: "center",
                        fontSize: "0.875rem",
                      }}
                    >
                      {item.type === "circle" ? (
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            border: `2px solid ${item.color}`,
                            background: item.color + "33",
                            marginRight: 10,
                            flexShrink: 0,
                            display: "inline-block",
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            backgroundColor: item.color,
                            width: 32,
                            height: 3,
                            marginRight: 10,
                            borderRadius: 2,
                            flexShrink: 0,
                            display: "inline-block",
                          }}
                        />
                      )}
                      <span style={{ color: "#495057", lineHeight: 1.4 }}>
                        {item.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Track / Stop Button */}
          {livePosition && !isCompleted && (
            <div
              style={{
                position: "absolute",
                bottom: 24,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 1000,
                display: "flex",
                gap: 10,
              }}
            >
              {/* {!isTracking ? (
                <button
                  onClick={() => {
                    setIsTracking(true);
                    if (mapRef.current) {
                      prevZoomRef.current = mapRef.current.getZoom();
                      mapRef.current.flyTo(livePosition, 17, {
                        duration: 1.2,
                        animate: true,
                      });
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 22px",
                    background: "linear-gradient(135deg, #00a303, #00c805)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 30,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                    boxShadow: "0 4px 18px rgba(0,163,3,0.45)",
                    letterSpacing: 0.3,
                    transition: "all 0.2s",
                  }}
                >
                  <span style={{ fontSize: 18 }}>🚛</span>
                  Track Vehicle
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsTracking(false);
                    if (mapRef.current) {
                      const zoom = prevZoomRef.current || 7;
                      mapRef.current.flyTo(livePosition, zoom, {
                        duration: 1.2,
                        animate: true,
                      });
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 22px",
                    background: "linear-gradient(135deg, #e53e3e, #c53030)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 30,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                    boxShadow: "0 4px 18px rgba(197,48,48,0.45)",
                    letterSpacing: 0.3,
                    transition: "all 0.2s",
                  }}
                >
                  <span style={{ fontSize: 18 }}>⏹</span>
                  Stop Tracking
                </button>
              )} */}
            </div>
          )}

          {/* Trip Player */}
          {showTripPlayer && isCompleted && (
            <TripPlayer
              isPlaying={isPlayingPlayback}
              onPlayPause={() => setIsPlayingPlayback(!isPlayingPlayback)}
              onStop={() => {
                setIsPlayingPlayback(false);
                setCurrentPlaybackIndex(0);
              }}
              playbackSpeed={playbackSpeed}
              setPlaybackSpeed={setPlaybackSpeed}
              trackData={historicalMessages}
              currentIndex={currentPlaybackIndex}
              setCurrentIndex={setCurrentPlaybackIndex}
              vehicleName={tripDetails?.vehicleNo}
              onClose={() => {
                setShowTripPlayer(false);
                setIsPlayingPlayback(false);
                setCurrentPlaybackIndex(0);
              }}
            />
          )}
        </div>
      </div>

      <Footer
        onToggleSidebar={toggleSidebar}
        isSidebarVisible={isSidebarVisible}
      />
    </div>
  );
};

export default TripReport;
