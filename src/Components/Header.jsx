// import React, { useState, useEffect, useRef } from "react";
// import { NavLink, useNavigate } from "react-router-dom";
// import ResizableLayout from "./ResizableLayout";

// import "../styles/Header.css";
// import Swal from "sweetalert2";
// import api from "../Apicalling/api";

// const allTabs = [
//   { tab: "Dashboard", route: "dashboard", icon: "bxs-home" },
//   { tab: "Monitoring", route: "monitoring", icon: "bxs-dashboard" },
//   { tab: "Track", route: "track", icon: "bxs-location-plus" },
//   { tab: "Messages", route: "messages", icon: "bxs-message" },
//   { tab: "Geofence", route: "geofence", icon: "bxs-map" },
//   { tab: "Vehicle Registration", route: "vehicle-registration", icon: "bxs-id-card" },
//   { tab: "Trip Details", route: "trip-details", icon: "bxs-file" },
//   { tab: "Paddy", route: "paddy", icon: "bxs-shopping-bag" },
//   { tab: "Movement To Godown", route: "movement-to-godown", icon: "bxs-truck" },
//   { tab: "Stage1", route: "stage1", icon: "bxs-layer" },
//   { tab: "Stage2", route: "stage2", icon: "bxs-layer-plus" },
//   { tab: "User Creation", route: "user-creation", icon: "bxs-user" },
// ];

// const Header = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
//   const [selectedTabs, setSelectedTabs] = useState(() => {
//     const saved = localStorage.getItem("selectedTabs");
//     return saved ? JSON.parse(saved) : allTabs.map(t => t.tab);
//   });

//   // Get username from localStorage
//   const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//   const username = userData.username || "User";

//   const navRef = useRef(null);
//   const isDragging = useRef(false);
//   const startX = useRef(0);
//   const scrollStart = useRef(0);
//   const navigate = useNavigate();

//   // Save tabs
//   useEffect(() => {
//     localStorage.setItem("selectedTabs", JSON.stringify(selectedTabs));
//   }, [selectedTabs]);

//   // Resize handler
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobileView(mobile);
//       if (!mobile) setIsMobileMenuOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   const toggleMobileMenu = () => setIsMobileMenuOpen(prev => !prev);

//   const handleCheckboxChange = (tab) => {
//     setSelectedTabs(prev =>
//       prev.includes(tab) ? prev.filter(t => t !== tab) : [...prev, tab]
//     );
//   };

//   // DRAG TO SCROLL
//   useEffect(() => {
//     const nav = navRef.current;
//     if (!nav) return;

//     const onMouseDown = (e) => {
//       isDragging.current = true;
//       nav.classList.add("dragging");
//       startX.current = e.pageX - nav.offsetLeft;
//       scrollStart.current = nav.scrollLeft;
//     };

//     const onMouseMove = (e) => {
//       if (!isDragging.current) return;
//       e.preventDefault();
//       const x = e.pageX - nav.offsetLeft;
//       const walk = (x - startX.current) * 1.5;
//       nav.scrollLeft = scrollStart.current - walk;
//     };

//     const stopDragging = () => {
//       isDragging.current = false;
//       nav.classList.remove("dragging");
//     };

//     nav.addEventListener("mousedown", onMouseDown);
//     nav.addEventListener("mousemove", onMouseMove);
//     nav.addEventListener("mouseup", stopDragging);
//     nav.addEventListener("mouseleave", stopDragging);

//     // Touch support
//     let touchStartX = 0;
//     let touchScrollStart = 0;

//     const onTouchStart = (e) => {
//       touchStartX = e.touches[0].pageX;
//       touchScrollStart = nav.scrollLeft;
//     };

//     const onTouchMove = (e) => {
//       const touchX = e.touches[0].pageX;
//       const walk = (touchX - touchStartX) * 1.5;
//       nav.scrollLeft = touchScrollStart - walk;
//     };

//     nav.addEventListener("touchstart", onTouchStart);
//     nav.addEventListener("touchmove", onTouchMove);

//     return () => {
//       nav.removeEventListener("mousedown", onMouseDown);
//       nav.removeEventListener("mousemove", onMouseMove);
//       nav.removeEventListener("mouseup", stopDragging);
//       nav.removeEventListener("mouseleave", stopDragging);
//       nav.removeEventListener("touchstart", onTouchStart);
//       nav.removeEventListener("touchmove", onTouchMove);
//     };
//   }, []);

//   // LOGOUT WITH SWEETALERT
//   const handleLogout = async () => {
//   const result = await Swal.fire({
//     title: "Logout Confirmation",
//     text: "Are you sure you want to logout?",
//     icon: "warning",
//     showCancelButton: true,
//     confirmButtonColor: "#d33",
//     cancelButtonColor: "#3085d6",
//     confirmButtonText: "Yes, Logout!",
//     cancelButtonText: "No, Stay",
//     reverseButtons: true,
//   });

//   if (result.isConfirmed) {
//     try {
//       // Optional: Call logout API
//       await api.post("auth/logout");
//     } catch (err) {
//       console.warn("Logout API failed (continuing anyway):", err);
//     }

//     // ✅ Preserve selectedTabs before clearing
//     const savedTabs = localStorage.getItem("selectedTabs");

//     // ❌ Clear only session-related data
//     localStorage.removeItem("accessToken");
//     localStorage.removeItem("userData");
//     localStorage.removeItem("authParams");
//     sessionStorage.clear();

//     // ✅ Restore saved tabs
//     if (savedTabs) {
//       localStorage.setItem("selectedTabs", savedTabs);
//     }

//     await Swal.fire({
//       title: "Logged Out!",
//       text: "You have been securely logged out.",
//       icon: "success",
//       timer: 1200,
//       showConfirmButton: false,
//     });

//     // ✅ Redirect to login
//     window.location.href = "/login";
//   }
// };

//   return (
//     <div className="d-flex flex-column vh-100 main-layout">
//       <header className="bgs-primary text-white header-container">
//         {/* Logo */}
//         <div className="logo-container">
//           <img src="/assets/images/WBLOGO.webp" alt="Logo" className="logo-img" />
//         </div>

//         {/* Nav Tabs */}
//         <nav ref={navRef} className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}>
//           {allTabs
//             .filter(({ tab }) => selectedTabs.includes(tab))
//             .map(({ tab, route, icon }) => (
//               <NavLink
//                 key={tab}
//                 to={`/${route}`}
//                 className={({ isActive }) =>
//                   `nav-link nav-custom-link ${isActive ? "active-tab" : ""}`
//                 }
//                 onClick={() => isMobileView && setIsMobileMenuOpen(false)}
//               >
//                 <i className={`bx ${icon} icon`}></i>
//                 <span className="link-text">{tab}</span>
//               </NavLink>
//             ))}
//         </nav>

//         {/* Right Controls */}
//         <div className="header-controls">
//           {/* Desktop Dropdown */}
//           {!isMobileView && (
//             <div className="dropdown border-white border-right">
//               <button
//                 className="btn text-white dropdown-btn"
//                 type="button"
//                 data-bs-toggle="dropdown"
//                 aria-expanded="false"
//                 onMouseDown={(e) => e.preventDefault()}
//               >
//                 <i className="bx bx-dots-vertical-rounded"></i>
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end" onClick={(e) => e.stopPropagation()}>
//                 {allTabs.map(({ tab }, index) => {
//                   const id = `${tab.toLowerCase().replace(/\s+/g, "-")}Checkbox`;
//                   return (
//                     <li key={index} className="px-1">
//                       <div
//                         className="form-check"
//                         onClick={() => handleCheckboxChange(tab)}
//                         style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
//                       >
//                         <input
//                           className="form-check-input fs-12 mb-1 me-2"
//                           type="checkbox"
//                           id={id}
//                           checked={selectedTabs.includes(tab)}
//                           style={{ cursor: "pointer" }}
//                           readOnly
//                         />
//                         <label className="form-check-label fs-12" htmlFor={id}>
//                           {tab}
//                         </label>
//                       </div>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           )}

//           {/* Mobile Menu Toggle */}
//           {isMobileView && (
//             <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
//               <i className={`fs-20 bx ${isMobileMenuOpen ? "bx-x" : "bx-menu"}`}></i>
//             </button>
//           )}

//           {/* USER DROPDOWN WITH DYNAMIC USERNAME */}
//           <div className="user-section">
//             <div className="dropdown user-dropdown">
//               <button
//                 className="btn text-white user-btn d-flex align-items-center"
//                 type="button"
//                 data-bs-toggle="dropdown"
//               >
//                 {isMobileView ? (
//                   <img
//                     src="/assets/images/tgg_logo.png"
//                     alt="User"
//                     className="rounded-circle me-1"
//                     style={{ width: "22px", height: "22px", objectFit: "cover" }}
//                   />
//                 ) : (
//                   <>
//                     <span className="user-name fs-13 me-1 text-capitalize">
//                       {username}
//                     </span>
//                     <i className="bx bx-chevron-down"></i>
//                   </>
//                 )}
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end p-0 m-0">
//                 <li>
//                   <button
//                     className="dropdown-item fs-13 m-0 no-hover"
//                     style={{ padding: "3px 0 3px 3px", lineHeight: "1.5rem" }}
//                     onClick={handleLogout}
//                   >
//                     <i className="bx bx-log-out fs-13 me-2"></i>Logout
//                   </button>
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </header>

//       <ResizableLayout />
//     </div>
//   );
// };

// export default Header;

//*    30 oct 2025

// import React, { useState, useEffect, useRef } from "react";
// import { NavLink, useNavigate } from "react-router-dom";
// import ResizableLayout from "./ResizableLayout";
// import "../styles/Header.css";
// import Swal from "sweetalert2";
// import api from "../Apicalling/api";

// const allTabs = [
//   { tab: "Dashboard", route: "dashboard", icon: "bxs-home" },
//   { tab: "Monitoring", route: "monitoring", icon: "bxs-dashboard" },
//   { tab: "Track", route: "track", icon: "bxs-location-plus" },
//   { tab: "Messages", route: "messages", icon: "bxs-message" },
//   { tab: "Geofence", route: "geofence", icon: "bxs-map" },
//   {
//     tab: "Vehicle Registration",
//     route: "vehicle-registration",
//     icon: "bxs-id-card",
//   },
//   { tab: "Trip Details", route: "trip-details", icon: "bxs-file" },
//   { tab: "Paddy", route: "paddy", icon: "bxs-shopping-bag" },
//   { tab: "Movement To Godown", route: "movement-to-godown", icon: "bxs-truck" },
//   { tab: "Stage1", route: "stage1", icon: "bxs-layer" },
//   { tab: "Stage2", route: "stage2", icon: "bxs-layer-plus" },
//   { tab: "User Creation", route: "user-creation", icon: "bxs-user" },
// ];

// const oemTabs = ["Vehicle Registration", "Monitoring", "Messages"];

// const Header = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
//   const [selectedTabs, setSelectedTabs] = useState(() => {
//     const saved = localStorage.getItem("selectedTabs");
//     return saved ? JSON.parse(saved) : allTabs.map((t) => t.tab);
//   });

//   const navigate = useNavigate();
//   const navRef = useRef(null);

//   // Get user data for role-based filtering and username display
//   const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//   const username = userData.username || "User";
//   const userRoles = userData.roles?.map((role) => role.name) || [];
//   const isOem = userRoles.includes("oem");

//   // Determine which tabs to display based on role
//   const availableTabs = isOem
//     ? allTabs.filter((tab) => oemTabs.includes(tab.tab))
//     : allTabs;

//   useEffect(() => {
//     localStorage.setItem("selectedTabs", JSON.stringify(selectedTabs));
//   }, [selectedTabs]);

//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobileView(mobile);
//       if (!mobile) setIsMobileMenuOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   const toggleMobileMenu = () => setIsMobileMenuOpen(prev => !prev);

//   const handleCheckboxChange = (tab) => {
//     setSelectedTabs(prev =>
//       prev.includes(tab) ? prev.filter(t => t !== tab) : [...prev, tab]
//     );
//   };

//   // DRAG TO SCROLL
//   useEffect(() => {
//     const nav = navRef.current;
//     if (!nav) return;

//     const onMouseDown = (e) => {
//       isDragging.current = true;
//       nav.classList.add("dragging");
//       startX.current = e.pageX - nav.offsetLeft;
//       scrollStart.current = nav.scrollLeft;
//     };

//     const onMouseMove = (e) => {
//       if (!isDragging.current) return;
//       e.preventDefault();
//       const x = e.pageX - nav.offsetLeft;
//       const walk = (x - startX.current) * 1.5;
//       nav.scrollLeft = scrollStart.current - walk;
//     };

//     const stopDragging = () => {
//       isDragging.current = false;
//       nav.classList.remove("dragging");
//     };

//     nav.addEventListener("mousedown", onMouseDown);
//     nav.addEventListener("mousemove", onMouseMove);
//     nav.addEventListener("mouseup", stopDragging);
//     nav.addEventListener("mouseleave", stopDragging);

//     // Touch support
//     let touchStartX = 0;
//     let touchScrollStart = 0;

//     const onTouchStart = (e) => {
//       touchStartX = e.touches[0].pageX;
//       touchScrollStart = nav.scrollLeft;
//     };

//     const onTouchMove = (e) => {
//       const touchX = e.touches[0].pageX;
//       const walk = (touchX - touchStartX) * 1.5;
//       nav.scrollLeft = touchScrollStart - walk;
//     };

//     nav.addEventListener("touchstart", onTouchStart);
//     nav.addEventListener("touchmove", onTouchMove);

//     return () => {
//       nav.removeEventListener("mousedown", onMouseDown);
//       nav.removeEventListener("mousemove", onMouseMove);
//       nav.removeEventListener("mouseup", stopDragging);
//       nav.removeEventListener("mouseleave", stopDragging);
//       nav.removeEventListener("touchstart", onTouchStart);
//       nav.removeEventListener("touchmove", onTouchMove);
//     };
//   }, []);

//   // LOGOUT WITH SWEETALERT
//   const handleLogout = async () => {
//   const result = await Swal.fire({
//     title: "Logout Confirmation",
//     text: "Are you sure you want to logout?",
//     icon: "warning",
//     showCancelButton: true,
//     confirmButtonColor: "#d33",
//     cancelButtonColor: "#3085d6",
//     confirmButtonText: "Yes, Logout!",
//     cancelButtonText: "No, Stay",
//     reverseButtons: true,
//   });

//   if (result.isConfirmed) {
//     try {
//       // Optional: Call logout API
//       await api.post("auth/logout");
//     } catch (err) {
//       console.warn("Logout API failed (continuing anyway):", err);
//     }

//     // ✅ Preserve selectedTabs before clearing
//     const savedTabs = localStorage.getItem("selectedTabs");

//     // ❌ Clear only session-related data
//     localStorage.removeItem("accessToken");
//     localStorage.removeItem("userData");
//     localStorage.removeItem("authParams");
//     sessionStorage.clear();

//     // ✅ Restore saved tabs
//     if (savedTabs) {
//       localStorage.setItem("selectedTabs", savedTabs);
//     }

//     await Swal.fire({
//       title: "Logged Out!",
//       text: "You have been securely logged out.",
//       icon: "success",
//       timer: 1200,
//       showConfirmButton: false,
//     });

//     // ✅ Redirect to login
//     window.location.href = "/login";
//   }
// };
//   return (
//     <div className="d-flex flex-column vh-100 main-layout">
//       <header className="bgs-primary text-white header-container">
//         <div className="logo-container">
//           <img
//             src="/assets/images/WBLOGO.webp"
//             alt="Logo"
//             className="logo-img"
//           />
//         </div>

//         <nav
//           ref={navRef}
//           className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}
//         >
//           {availableTabs
//             .filter(({ tab }) => selectedTabs.includes(tab))
//             .map(({ tab, route, icon }) => (
//               <NavLink
//                 key={tab}
//                 to={`/${route}`}
//                 className={({ isActive }) =>
//                   `nav-link nav-custom-link ${isActive ? "active-tab" : ""}`
//                 }
//                 onClick={() => isMobileView && setIsMobileMenuOpen(false)}
//               >
//                 <i className={`bx ${icon} icon`}></i>
//                 <span className="link-text">{tab}</span>
//               </NavLink>
//             ))}
//         </nav>

//         <div className="header-controls">
//           {/* Desktop Dropdown */}
//           {!isMobileView && (
//             <div className="dropdown border-white border-right">
//               <button
//                 className="btn text-white dropdown-btn"
//                 type="button"
//                 data-bs-toggle="dropdown"
//                 aria-expanded="false"
//                 onMouseDown={(e) => e.preventDefault()}
//               >
//                 <i className="bx bx-dots-vertical-rounded"></i>
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end" onClick={(e) => e.stopPropagation()}>
//                 {allTabs.map(({ tab }, index) => {
//                   const id = `${tab.toLowerCase().replace(/\s+/g, "-")}Checkbox`;
//                   return (
//                     <li key={index} className="px-1">
//                       <div
//                         className="form-check"
//                         onClick={() => handleCheckboxChange(tab)}
//                         style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
//                       >
//                         <input
//                           className="form-check-input fs-12 mb-1 me-2"
//                           type="checkbox"
//                           id={id}
//                           checked={selectedTabs.includes(tab)}
//                           style={{ cursor: "pointer" }}
//                           readOnly
//                         />
//                         <label className="form-check-label fs-12" htmlFor={id}>
//                           {tab}
//                         </label>
//                       </div>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           )}

//           {/* Mobile Menu Toggle */}
//           {isMobileView && (
//             <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
//               <i className={`fs-20 bx ${isMobileMenuOpen ? "bx-x" : "bx-menu"}`}></i>
//             </button>
//           )}

//           <div className="user-section">
//             <div className="dropdown user-dropdown">
//               <button
//                 className="btn text-white user-btn d-flex align-items-center"
//                 type="button"
//                 data-bs-toggle="dropdown"
//               >
//                 {isMobileView ? (
//                   <img
//                     src="/assets/images/tgg_logo.png"
//                     alt="User"
//                     className="rounded-circle me-1"
//                     style={{
//                       width: "22px",
//                       height: "22px",
//                       objectFit: "cover",
//                     }}
//                   />
//                 ) : (
//                   <>
//                     <span className="user-name fs-13 me-1 text-capitalize">
//                       {username}
//                     </span>
//                     <i className="bx bx-chevron-down"></i>
//                   </>
//                 )}
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end p-0 m-0">
//                 {/* NEW: Change Password Item */}
//                 <li>
//                   <button
//                     className="dropdown-item fs-13 m-0"
//                     style={{ padding: "3px 0 3px 3px", lineHeight: "1.5rem" }}
//                     onClick={() => navigate("/reset-password")}
//                   >
//                     <i className="bx bx-key fs-13 me-2"></i>Change Password
//                   </button>
//                 </li>
//                 <li>
//                   <button
//                     className="dropdown-item fs-13 m-0"
//                     style={{ padding: "3px 0 3px 3px", lineHeight: "1.5rem" }}
//                     onClick={handleLogout}
//                   >
//                     <i className="bx bx-log-out fs-13 me-2"></i>Logout
//                   </button>
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </header>

//       <ResizableLayout />
//     </div>
//   );
// };

// export default Header;

//*-  common logout for password change and header.

// import React, { useState, useEffect, useRef } from "react";
// import { NavLink, useNavigate } from "react-router-dom";
// import ResizableLayout from "./ResizableLayout";
// import "../styles/Header.css";
// import { logoutAndShowMessage } from "../Apicalling/authService"; // <-- IMPORT shared function

// // ... (allTabs and oemTabs arrays remain the same)

// const allTabs = [
//   { tab: "Dashboard", route: "dashboard", icon: "bxs-home" },
//   { tab: "Monitoring", route: "monitoring", icon: "bxs-dashboard" },
//   { tab: "Track", route: "track", icon: "bxs-location-plus" },
//   { tab: "Messages", route: "messages", icon: "bxs-message" },
//   { tab: "Geofence", route: "geofence", icon: "bxs-map" },
//   { tab: "Vehicle Registration", route: "vehicle-registration", icon: "bxs-id-card" },
//   { tab: "Trip Details", route: "trip-details", icon: "bxs-file" },
//   { tab: "Paddy", route: "paddy", icon: "bxs-shopping-bag" },
//   { tab: "Movement To Godown", route: "movement-to-godown", icon: "bxs-truck" },
//   { tab: "Stage1", route: "stage1", icon: "bxs-layer" },
//   { tab: "Stage2", route: "stage2", icon: "bxs-layer-plus" },
//   { tab: "User Creation", route: "user-creation", icon: "bxs-user" },
// ];

// const oemTabs = ["Vehicle Registration", "Monitoring", "Messages"];

// const Header = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
//   const [selectedTabs, setSelectedTabs] = useState(() => {
//     const saved = localStorage.getItem("selectedTabs");
//     return saved ? JSON.parse(saved) : allTabs.map(t => t.tab);
//   });

//   const navigate = useNavigate();
//   const navRef = useRef(null);

//   const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//   const username = userData.username || "User";
//   const userRoles = userData.roles?.map(role => role.name) || [];
//   const isOem = userRoles.includes("oem");

//   const availableTabs = isOem ? allTabs.filter(tab => oemTabs.includes(tab.tab)) : allTabs;

//   useEffect(() => {
//     localStorage.setItem("selectedTabs", JSON.stringify(selectedTabs));
//   }, [selectedTabs]);

//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobileView(mobile);
//       if (!mobile) setIsMobileMenuOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//    const toggleMobileMenu = () => setIsMobileMenuOpen(prev => !prev);

//   const handleCheckboxChange = (tab) => {
//     setSelectedTabs(prev =>
//       prev.includes(tab) ? prev.filter(t => t !== tab) : [...prev, tab]
//     );
//   };

//   // DRAG TO SCROLL
//   useEffect(() => {
//     const nav = navRef.current;
//     if (!nav) return;

//     const onMouseDown = (e) => {
//       isDragging.current = true;
//       nav.classList.add("dragging");
//       startX.current = e.pageX - nav.offsetLeft;
//       scrollStart.current = nav.scrollLeft;
//     };

//     const onMouseMove = (e) => {
//       if (!isDragging.current) return;
//       e.preventDefault();
//       const x = e.pageX - nav.offsetLeft;
//       const walk = (x - startX.current) * 1.5;
//       nav.scrollLeft = scrollStart.current - walk;
//     };

//     const stopDragging = () => {
//       isDragging.current = false;
//       nav.classList.remove("dragging");
//     };

//     nav.addEventListener("mousedown", onMouseDown);
//     nav.addEventListener("mousemove", onMouseMove);
//     nav.addEventListener("mouseup", stopDragging);
//     nav.addEventListener("mouseleave", stopDragging);

//     // Touch support
//     let touchStartX = 0;
//     let touchScrollStart = 0;

//     const onTouchStart = (e) => {
//       touchStartX = e.touches[0].pageX;
//       touchScrollStart = nav.scrollLeft;
//     };

//     const onTouchMove = (e) => {
//       const touchX = e.touches[0].pageX;
//       const walk = (touchX - touchStartX) * 1.5;
//       nav.scrollLeft = touchScrollStart - walk;
//     };

//     nav.addEventListener("touchstart", onTouchStart);
//     nav.addEventListener("touchmove", onTouchMove);

//     return () => {
//       nav.removeEventListener("mousedown", onMouseDown);
//       nav.removeEventListener("mousemove", onMouseMove);
//       nav.removeEventListener("mouseup", stopDragging);
//       nav.removeEventListener("mouseleave", stopDragging);
//       nav.removeEventListener("touchstart", onTouchStart);
//       nav.removeEventListener("touchmove", onTouchMove);
//     };
//   }, []);

//   // LOGOUT WITH SWEETALERT
// //   const handleLogout = async () => {
// //   const result = await Swal.fire({
// //     title: "Logout Confirmation",
// //     text: "Are you sure you want to logout?",
// //     icon: "warning",
// //     showCancelButton: true,
// //     confirmButtonColor: "#d33",
// //     cancelButtonColor: "#3085d6",
// //     confirmButtonText: "Yes, Logout!",
// //     cancelButtonText: "No, Stay",
// //     reverseButtons: true,
// //   });

// //   if (result.isConfirmed) {
// //     try {
// //       // Optional: Call logout API
// //       await api.post("auth/logout");
// //     } catch (err) {
// //       console.warn("Logout API failed (continuing anyway):", err);
// //     }

// //     // ✅ Preserve selectedTabs before clearing
// //     const savedTabs = localStorage.getItem("selectedTabs");

// //     // ❌ Clear only session-related data
// //     localStorage.removeItem("accessToken");
// //     localStorage.removeItem("userData");
// //     localStorage.removeItem("authParams");
// //     sessionStorage.clear();

// //     // ✅ Restore saved tabs
// //     if (savedTabs) {
// //       localStorage.setItem("selectedTabs", savedTabs);
// //     }

// //     await Swal.fire({
// //       title: "Logged Out!",
// //       text: "You have been securely logged out.",
// //       icon: "success",
// //       timer: 1200,
// //       showConfirmButton: false,
// //     });

// //     // ✅ Redirect to login
// //     window.location.href = "/login";
// //   }
// // };

//  const handleLogoutClick = () => {
//     onLogout(); // Tell App.jsx the user is logging out
//     logoutAndShowMessage(); // Call the shared function
//   };

//   return (
//     <div className="d-flex flex-column vh-100 main-layout">
//       <header className="bgs-primary text-white header-container">
//         <div className="logo-container">
//           <img
//             src="/assets/images/WBLOGO.webp"
//             alt="Logo"
//             className="logo-img"
//           />
//         </div>

//         <nav
//           ref={navRef}
//           className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}
//         >
//           {availableTabs
//             .filter(({ tab }) => selectedTabs.includes(tab))
//             .map(({ tab, route, icon }) => (
//               <NavLink
//                 key={tab}
//                 to={`/${route}`}
//                 className={({ isActive }) =>
//                   `nav-link nav-custom-link ${isActive ? "active-tab" : ""}`
//                 }
//                 onClick={() => isMobileView && setIsMobileMenuOpen(false)}
//               >
//                 <i className={`bx ${icon} icon`}></i>
//                 <span className="link-text">{tab}</span>
//               </NavLink>
//             ))}
//         </nav>

//         <div className="header-controls">
//           {/* Desktop Dropdown */}
//           {!isMobileView && (
//             <div className="dropdown border-white border-right">
//               <button
//                 className="btn text-white dropdown-btn"
//                 type="button"
//                 data-bs-toggle="dropdown"
//                 aria-expanded="false"
//                 onMouseDown={(e) => e.preventDefault()}
//               >
//                 <i className="bx bx-dots-vertical-rounded"></i>
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end" onClick={(e) => e.stopPropagation()}>
//                 {allTabs.map(({ tab }, index) => {
//                   const id = `${tab.toLowerCase().replace(/\s+/g, "-")}Checkbox`;
//                   return (
//                     <li key={index} className="px-1">
//                       <div
//                         className="form-check"
//                         onClick={() => handleCheckboxChange(tab)}
//                         style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
//                       >
//                         <input
//                           className="form-check-input fs-12 mb-1 me-2"
//                           type="checkbox"
//                           id={id}
//                           checked={selectedTabs.includes(tab)}
//                           style={{ cursor: "pointer" }}
//                           readOnly
//                         />
//                         <label className="form-check-label fs-12" htmlFor={id}>
//                           {tab}
//                         </label>
//                       </div>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           )}

//           {/* Mobile Menu Toggle */}
//           {isMobileView && (
//             <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
//               <i className={`fs-20 bx ${isMobileMenuOpen ? "bx-x" : "bx-menu"}`}></i>
//             </button>
//           )}

//         <div className="user-section">
//           <div className="dropdown user-dropdown">
//             <button className="btn text-white user-btn d-flex align-items-center" type="button" data-bs-toggle="dropdown">
//               {isMobileView ? (
//                 <img src="/assets/images/tgg_logo.png" alt="User" className="rounded-circle me-1" style={{ width: "22px", height: "22px", objectFit: "cover" }}/>
//               ) : (
//                 <>
//                   <span className="user-name fs-13 me-1 text-capitalize">{username}</span>
//                   <i className="bx bx-chevron-down"></i>
//                 </>
//               )}
//             </button>
//             <ul className="dropdown-menu dropdown-menu-end p-0 m-0">
//               <li>
//                   <button className="dropdown-item fs-13 m-0" style={{ padding: "8px 12px" }} onClick={() => navigate('/reset-password')}>
//                   <i className="bx bx-key fs-13 me-2"></i>Change Password
//                 </button>
//               </li>
//               <li>
//                 {/* --- USE THE SHARED LOGOUT FUNCTION --- */}
//                 <button className="dropdown-item fs-13 m-0" style={{ padding: "8px 12px" }} onClick={logoutAndShowMessage}>
//                   <i className="bx bx-log-out fs-13 me-2"></i>Logout
//                 </button>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>
//       </header>

//       <ResizableLayout />
//     </div>
//   );
// };

// export default Header;

//*-------------------

// import React, { useState, useEffect, useRef } from "react";
// import { NavLink, useNavigate } from "react-router-dom";
// import ResizableLayout from "./ResizableLayout";
// import "../styles/Header.css";
// import { logoutAndShowMessage } from "../Apicalling/authService"; // Import the shared logout function

// const allTabs = [
//   { tab: "Dashboard", route: "dashboard", icon: "bxs-home" },
//   { tab: "Monitoring", route: "monitoring", icon: "bxs-dashboard" },
//   { tab: "Track", route: "track", icon: "bxs-location-plus" },
//   { tab: "Messages", route: "messages", icon: "bxs-message" },
//   { tab: "Geofence", route: "geofence", icon: "bxs-map" },
//   { tab: "Vehicle Registration", route: "vehicle-registration", icon: "bxs-id-card" },
//   { tab: "Trip Details", route: "trip-details", icon: "bxs-file" },
//   { tab: "Paddy", route: "paddy", icon: "bxs-shopping-bag" },
//   { tab: "Movement To Godown", route: "movement-to-godown", icon: "bxs-truck" },
//   { tab: "Stage1", route: "stage1", icon: "bxs-layer" },
//   { tab: "Stage2", route: "stage2", icon: "bxs-layer-plus" },
//   { tab: "User Creation", route: "user-creation", icon: "bxs-user" },
// ];

// // Define the specific tabs an OEM user can see
// const oemTabs = ["Vehicle Registration", "Monitoring", "Messages"];

// const Header = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
//   const [selectedTabs, setSelectedTabs] = useState(() => {
//     const saved = localStorage.getItem("selectedTabs");
//     return saved ? JSON.parse(saved) : allTabs.map(t => t.tab);
//   });

//   const navigate = useNavigate();
//   const navRef = useRef(null);

//   // Get user data for role-based filtering and username display
//   const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//   const username = userData.username || "User";
//   const userRoles = userData.roles?.map(role => role.name) || [];
//   const isOem = userRoles.includes("oem");

//   // Determine which tabs to display based on the user's role
//   const availableTabs = isOem ? allTabs.filter(tab => oemTabs.includes(tab.tab)) : allTabs;

//   // Save tab preferences to local storage
//   useEffect(() => {
//     localStorage.setItem("selectedTabs", JSON.stringify(selectedTabs));
//   }, [selectedTabs]);

//   // Handle window resize for mobile view
//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 768;
//       setIsMobileView(mobile);
//       if (!mobile) setIsMobileMenuOpen(false);
//     };
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   const toggleMobileMenu = () => setIsMobileMenuOpen(prev => !prev);

//   const handleCheckboxChange = (tab) => {
//     setSelectedTabs(prev =>
//       prev.includes(tab) ? prev.filter(t => t !== tab) : [...prev, tab]
//     );
//   };

//   // Drag-to-scroll for the navigation bar
//   useEffect(() => {
//     const nav = navRef.current;
//     if (!nav) return;
//     let isDown = false;
//     let startX;
//     let scrollLeft;

//     const onMouseDown = (e) => { isDown = true; nav.classList.add("dragging"); startX = e.pageX - nav.offsetLeft; scrollLeft = nav.scrollLeft; };
//     const onMouseLeave = () => { isDown = false; nav.classList.remove("dragging"); };
//     const onMouseUp = () => { isDown = false; nav.classList.remove("dragging"); };
//     const onMouseMove = (e) => { if (!isDown) return; e.preventDefault(); const x = e.pageX - nav.offsetLeft; const walk = (x - startX) * 2; nav.scrollLeft = scrollLeft - walk; };

//     nav.addEventListener("mousedown", onMouseDown);
//     nav.addEventListener("mouseleave", onMouseLeave);
//     nav.addEventListener("mouseup", onMouseUp);
//     nav.addEventListener("mousemove", onMouseMove);

//     return () => {
//       nav.removeEventListener("mousedown", onMouseDown);
//       nav.removeEventListener("mouseleave", onMouseLeave);
//       nav.removeEventListener("mouseup", onMouseUp);
//       nav.removeEventListener("mousemove", onMouseMove);
//     };
//   }, []);

//   return (
//     <div className="d-flex flex-column vh-100 main-layout">
//       <header className="bgs-primary text-white header-container">
//         <div className="logo-container">
//           <img src="/assets/images/WBLOGO.webp" alt="Logo" className="logo-img" />
//         </div>

//         <nav ref={navRef} className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}>
//           {availableTabs
//             .filter(({ tab }) => selectedTabs.includes(tab))
//             .map(({ tab, route, icon }) => (
//               <NavLink key={tab} to={`/${route}`} className={({ isActive }) => `nav-link nav-custom-link ${isActive ? "active-tab" : ""}`} onClick={() => isMobileView && setIsMobileMenuOpen(false)}>
//                 <i className={`bx ${icon} icon`}></i>
//                 <span className="link-text">{tab}</span>
//               </NavLink>
//             ))}
//         </nav>

//         <div className="header-controls">
//           {!isMobileView && (
//             <div className="dropdown border-white border-right">
//               <button className="btn text-white dropdown-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false" onMouseDown={(e) => e.preventDefault()}>
//                 <i className="bx bx-dots-vertical-rounded"></i>
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end" onClick={(e) => e.stopPropagation()}>
//                 {allTabs.map(({ tab }, index) => {
//                   const id = `${tab.toLowerCase().replace(/\s+/g, "-")}Checkbox`;
//                   return (
//                     <li key={index} className="px-1">
//                       <div className="form-check" onClick={() => handleCheckboxChange(tab)} style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
//                         <input className="form-check-input fs-12 mb-1 me-2" type="checkbox" id={id} checked={selectedTabs.includes(tab)} style={{ cursor: "pointer" }} readOnly/>
//                         <label className="form-check-label fs-12" htmlFor={id}>{tab}</label>
//                       </div>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </div>
//           )}

//           {isMobileView && (
//             <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
//               <i className={`fs-20 bx ${isMobileMenuOpen ? "bx-x" : "bx-menu"}`}></i>
//             </button>
//           )}

//           <div className="user-section">
//             <div className="dropdown user-dropdown">
//               <button className="btn text-white user-btn d-flex align-items-center" type="button" data-bs-toggle="dropdown">
//                 {isMobileView ? (
//                   <img src="/assets/images/tgg_logo.png" alt="User" className="rounded-circle me-1" style={{ width: "22px", height: "22px", objectFit: "cover" }}/>
//                 ) : (
//                   <>
//                     <span className="user-name fs-13 me-1 text-capitalize">{username}</span>
//                     <i className="bx bx-chevron-down"></i>
//                   </>
//                 )}
//               </button>
//               <ul className="dropdown-menu dropdown-menu-end p-0 m-0">
//                 <li>
//                    <button className="dropdown-item fs-13 m-0" style={{ padding: "8px 12px" }} onClick={() => navigate('/reset-password')}>
//                     <i className="bx bx-key fs-13 me-2"></i>Change Password
//                   </button>
//                 </li>
//                 <li>
//                   <button className="dropdown-item fs-13 m-0" style={{ padding: "8px 12px" }} onClick={logoutAndShowMessage}>
//                     <i className="bx bx-log-out fs-13 me-2"></i>Logout
//                   </button>
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </header>

//       <ResizableLayout />
//     </div>
//   );
// };

// export default Header;
import React, { useState, useEffect, useRef, useMemo } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import ResizableLayout from "./ResizableLayout";
import "../styles/Header.css";
import { logoutAndShowMessage } from "../Apicalling/authService";
import TripNotifications from "../Components/Notifications";
import api from "../Apicalling/api";
import {
  getVisibleTabs,
  hasAccessToPage,
  getUserRoleLevels,
  ROLE_LEVELS,
} from "../utils/roleConfig";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [selectedTabsState, setSelectedTabsState] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userData, setUserData] = useState(() =>
    JSON.parse(localStorage.getItem("userData") || "{}"),
  );

  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  const username = userData.username || "User";
  const userRoles = useMemo(() => userData.roles || [], [userData.roles]);

  // Get user role levels
  const roleLevels = useMemo(() => getUserRoleLevels(userRoles), [userRoles]);

  const isOem = roleLevels.includes(ROLE_LEVELS.OEM);
  const isDmo = roleLevels.includes(ROLE_LEVELS.DMO);
  const isAdmin = roleLevels.includes(ROLE_LEVELS.ADMIN);

  // Get tabs that this user can access
  const availableTabs = useMemo(() => getVisibleTabs(userRoles), [userRoles]);

  // Initialize selected tabs from localStorage or default to all available
  useEffect(() => {
    const saved = localStorage.getItem("selectedTabs");
    let initialSelected = [];

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Filter saved tabs to only include currently available tabs
        initialSelected = parsed.filter((tab) =>
          availableTabs.some((a) => a.tab === tab),
        );
        // If no valid tabs found, default to all available
        if (initialSelected.length === 0) {
          initialSelected = availableTabs.map((t) => t.tab);
        }
      } catch {
        initialSelected = availableTabs.map((t) => t.tab);
      }
    } else {
      // No saved preferences, default to all available tabs
      initialSelected = availableTabs.map((t) => t.tab);
    }

    setSelectedTabsState(initialSelected);
  }, [availableTabs]);

  // Save selected tabs to localStorage whenever they change
  useEffect(() => {
    if (selectedTabsState.length > 0) {
      localStorage.setItem("selectedTabs", JSON.stringify(selectedTabsState));
    }
  }, [selectedTabsState]);

  // Watch for userData changes in localStorage (multi-tab support)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "userData") {
        const newData = JSON.parse(e.newValue || "{}");
        setUserData(newData);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Handle window resize for mobile view
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileView(mobile);
      if (!mobile) setIsMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch notifications (only for non-admin users)
  useEffect(() => {
    if (isAdmin || isOem) return;

    const fetchNotifications = async () => {
      try {
        const res = await api.get("vehicle/deviation_alerts");
        if (res.data?.status === "success") {
          setNotifications(res.data.data);
        }
      } catch (error) {
        console.error("Notification API Error:", error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [isAdmin, isOem]);

  // Drag-to-scroll functionality for navigation bar
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    const onMouseDown = (e) => {
      isDown = true;
      nav.classList.add("dragging");
      startX = e.pageX - nav.offsetLeft;
      scrollLeft = nav.scrollLeft;
    };

    const onMouseLeave = () => {
      isDown = false;
      nav.classList.remove("dragging");
    };

    const onMouseUp = () => {
      isDown = false;
      nav.classList.remove("dragging");
    };

    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - nav.offsetLeft;
      const walk = (x - startX) * 2;
      nav.scrollLeft = scrollLeft - walk;
    };

    nav.addEventListener("mousedown", onMouseDown);
    nav.addEventListener("mouseleave", onMouseLeave);
    nav.addEventListener("mouseup", onMouseUp);
    nav.addEventListener("mousemove", onMouseMove);

    return () => {
      nav.removeEventListener("mousedown", onMouseDown);
      nav.removeEventListener("mouseleave", onMouseLeave);
      nav.removeEventListener("mouseup", onMouseUp);
      nav.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  // Protection: Redirect if current route is not accessible
  useEffect(() => {
    const currentRoute = location.pathname.split("/")[1];
    if (!currentRoute || currentRoute === "reset-password") return;

    const currentTab = availableTabs.find((t) => t.route === currentRoute);

    if (currentTab && !hasAccessToPage(userRoles, currentTab.tab)) {
      // User is on a route they shouldn't have access to
      const firstAvailableRoute = availableTabs[0]?.route || "dashboard";
      console.warn(
        `Redirecting from ${currentRoute} to ${firstAvailableRoute}`,
      );
      navigate(`/${firstAvailableRoute}`, { replace: true });
    }
  }, [location, availableTabs, navigate, userRoles]);

  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);

  const handleCheckboxChange = (tab) => {
    setSelectedTabsState((prev) =>
      prev.includes(tab) ? prev.filter((t) => t !== tab) : [...prev, tab],
    );
  };

  // Filter visible tabs in navigation (only show selected tabs)
  const visibleTabs = availableTabs.filter(({ tab }) =>
    selectedTabsState.includes(tab),
  );

  return (
    <div className="d-flex flex-column vh-100 main-layout">
      <header className="bgs-primary text-white header-container">
        <div className="logo-container">
          <img
            src="/assets/images/WBLOGO.webp"
            alt="Logo"
            className="logo-img"
          />
        </div>

        <nav
          ref={navRef}
          className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}
        >
          {visibleTabs.map(({ tab, route, icon }) => (
            <NavLink
              key={tab}
              to={`/${route}`}
              className={({ isActive }) =>
                `nav-link nav-custom-link ${isActive ? "active-tab" : ""}`
              }
              onClick={() => isMobileView && setIsMobileMenuOpen(false)}
            >
              <i className={`bx ${icon} icon`}></i>
              <span className="link-text">{tab}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-controls">
          {!isMobileView && (
            <div className="dropdown border-white border-right">
              <button
                className="btn text-white dropdown-btn"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                onMouseDown={(e) => e.preventDefault()}
              >
                <i className="bx bx-dots-vertical-rounded"></i>
              </button>

              <ul
                className="dropdown-menu dropdown-menu-end"
                onClick={(e) => e.stopPropagation()}
              >
                {availableTabs.map(({ tab }, index) => {
                  const id = `${tab.toLowerCase().replace(/\s+/g, "-")}Checkbox`;
                  return (
                    <li key={index} className="px-1">
                      <div
                        className="form-check"
                        onClick={() => handleCheckboxChange(tab)}
                        style={{
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <input
                          className="form-check-input fs-12 mb-1 me-2"
                          type="checkbox"
                          id={id}
                          checked={selectedTabsState.includes(tab)}
                          style={{ cursor: "pointer" }}
                          readOnly
                        />
                        <label className="form-check-label fs-12" htmlFor={id}>
                          {tab}
                        </label>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {isMobileView && (
            <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
              <i
                className={`fs-20 bx ${isMobileMenuOpen ? "bx-x" : "bx-menu"}`}
              ></i>
            </button>
          )}

          <div className="user-section">
            <div className="dropdown user-dropdown">
              {!isOem && !isAdmin && (
                <div className="dropdown border-right">
                  <button
                    className="btn text-white notification-btn position-relative"
                    type="button"
                    data-bs-toggle="dropdown"
                    title="Notifications"
                    aria-expanded="false"
                  >
                    <i className="bx bx-bell"></i>
                    {notifications && notifications.length > 0 && (
                      <span className="notification-dot"></span>
                    )}
                  </button>

                  <div className="dropdown-menu dropdown-menu-end p-0 m-0">
                    <TripNotifications notifications={notifications} />
                  </div>
                </div>
              )}

              <button
                className="btn text-white user-btn d-flex align-items-center"
                type="button"
                data-bs-toggle="dropdown"
              >
                <span className="user-name fs-13 me-1 text-capitalize">
                  {username}
                </span>
                <i className="bx bx-chevron-down"></i>
              </button>

              <ul className="dropdown-menu dropdown-menu-end p-0 m-0">
                {/* Show Change Password only for OEM */}
                {isOem && (
                  <li>
                    <button
                      className="dropdown-item fs-13 m-0"
                      style={{ padding: "8px 12px" }}
                      onClick={() => navigate("/reset-password")}
                    >
                      <i className="bx bx-key fs-13 me-2"></i>
                      Change Password
                    </button>
                  </li>
                )}
                <li>
                  <button
                    className="dropdown-item fs-13 m-0"
                    style={{ padding: "8px 12px" }}
                    onClick={logoutAndShowMessage}
                  >
                    <i className="bx bx-log-out fs-13 me-2"></i>
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      <ResizableLayout />
    </div>
  );
};

export default Header;
