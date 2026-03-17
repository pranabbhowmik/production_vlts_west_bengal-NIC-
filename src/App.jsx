// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";
// import Monitoring from "./Pages/Monitoring";
// // import { GeofenceProvider } from "./context/GeofenceContext";  context provider

// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [userName, setUserName] = useState("");
//   const [loading, setLoading] = useState(true);

//   const handleLogin = (name) => {
//     setIsAuthenticated(true);
//     setUserName(name);
//     sessionStorage.setItem("isAuthenticated", "true");
//     sessionStorage.setItem("userName", name);
//   };

//   const handleLogout = () => {
//     setIsAuthenticated(false);
//     setUserName("");
//     sessionStorage.removeItem("isAuthenticated");
//     sessionStorage.removeItem("userName");
//   };

//   useEffect(() => {
//     const storedAuth = sessionStorage.getItem("isAuthenticated");
//     const storedName = sessionStorage.getItem("userName");
//     if (storedAuth === "true" && storedName) {
//       setIsAuthenticated(true);
//       setUserName(storedName);
//     }
//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div
//         style={{
//           height: "100vh",
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         Loading...
//       </div>
//     );
//   }

//   return (
//     <Router>
//       {/* <GeofenceProvider>  */}
//         <ScrollToTop />
//         <Routes>
//           <Route
//             path="/login"
//             element={
//               isAuthenticated ? (
//                 <Navigate to="/monitoring" replace />
//               ) : (
//                 <Login onLogin={handleLogin} />
//               )
//             }
//           />

//           <Route
//             path="/*"
//             element={
//               isAuthenticated ? (
//                 <Header onLogout={handleLogout} userName={userName} />
//               ) : (
//                 <Navigate to="/login" replace />
//               )
//             }
//           >
//             <Route path="monitoring" element={<Monitoring />} />
//             {/* 👇 you will add your other pages here */}
//             {/* <Route path="geofences" element={<Geofence />} /> */}
//             {/* <Route path="track" element={<Track />} /> */}
//           </Route>

//           <Route
//             path="/"
//             element={
//               <Navigate
//                 to={isAuthenticated ? "/monitoring" : "/login"}
//                 replace
//               />
//             }
//           />
//         </Routes>
//       {/* </GeofenceProvider> */}
//     </Router>
//   );
// };

// export default App;

//*--------------

// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";

// import { ToastContainer } from "react-toastify";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";

// import Monitoring from "./Pages/Monitoring";
// import Messages from "./Pages/Messages";
// import Track from "./Pages/Track";
// import Reports from "./Pages/Trips";
// import Geofence from "./Pages/Geofence";
// import Units from "./Pages/Units";
// import Dashboard from "./Pages/Dashboard";
// import TripDetails from "./Pages/TripDetails";
// import Paddy from "./Pages/Paddy";
// import VehicleRegistration from "./Pages/VehicleRegistration";
// import MovementToGodown from "./Pages/MovementToGodown";
// import Stage1 from "./Pages/Stage1";
// import Stage2 from "./Pages/Stage2";
// import UserCreation from "./Pages/UserCreation";
// import ResetPassword from "./Pages/ResetPassword";
// import TripReport from "./Pages/TripReport";
// import AllNotifications from "./Pages/AllNotification";
// import StageKey from "./Pages/StageKey";
// import TripRoute from "./Pages/TripRoute";
// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";
// import "./styles/ResetPassword.css";
// import "./styles/NetworkStatus.css";
// import "./styles/TripNotifications.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(
//     !!localStorage.getItem("accessToken")
//   );
//   const [loading, setLoading] = useState(true);

//   //-------code added for session persist on refresh

//   // Simplified handleLogin - just updates the state
//   const handleLogin = () => {
//     setIsAuthenticated(true);
//     sessionStorage.setItem("session-alive", "true"); // <-- IMPORTANT
//   };

//   // Simplified handleLogout
//   const handleLogout = () => {
//     localStorage.clear();
//     sessionStorage.clear();
//     setIsAuthenticated(false);
//   };
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     const sessionAlive = sessionStorage.getItem("session-alive");

//     if (!token) {
//       // No token means user is not logged in
//       setIsAuthenticated(false);
//       return;
//     }

//     if (!sessionAlive) {
//       // Tab closed previously → clear everything
//       localStorage.clear();
//       setIsAuthenticated(false);
//     } else {
//       // Session still alive → keep user logged in
//       setIsAuthenticated(true);
//     }

//     // Restore session alive for this tab
//     sessionStorage.setItem("session-alive", "true");
//   }, []);

//   //---------code added for session persist on refresh

//   useEffect(() => {
//     // Main authentication check based on the reliable access token
//     const token = localStorage.getItem("accessToken");
//     setIsAuthenticated(!!token);
//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//         <h5 className="text-white fw-semibold text-center">Loading...</h5>
//         <div className="loader-circle mt-3">
//           <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <Router>
//       <ToastContainer position="bottom-right" />
//       <ScrollToTop />

//       <Routes>
//         {/* 🔓 PUBLIC */}
//         <Route path="/" element={<Login onLogin={handleLogin} />} />
//         <Route path="/trip-route" element={<TripRoute />} />
//         {/* 🔐 PROTECTED */}
//         <Route
//           path="/*"
//           element={
//             isAuthenticated ? (
//               <Header onLogout={handleLogout} />
//             ) : (
//               <Navigate to="/" replace />
//             )
//           }
//         >
//           <Route path="dashboard" element={<Dashboard />} />
//           <Route path="monitoring" element={<Monitoring />} />
//           <Route path="messages" element={<Messages />} />
//           <Route path="track" element={<Track />} />
//           <Route path="reports" element={<Reports />} />
//           <Route path="geofence" element={<Geofence />} />
//           <Route path="units" element={<Units />} />
//           <Route path="trips" element={<TripDetails />} />
//           <Route path="tripreport" element={<TripReport />} />
//           <Route path="paddy" element={<Paddy />} />
//           <Route path="movement-to-godown" element={<MovementToGodown />} />
//           <Route path="stage1" element={<Stage1 />} />
//           <Route path="stage2" element={<Stage2 />} />
//           <Route path="vehicles" element={<VehicleRegistration />} />
//           <Route path="users" element={<UserCreation />} />
//           <Route path="reset-password" element={<ResetPassword />} />
//           <Route path="all-notifications" element={<AllNotifications />} />
//           <Route path="stage-key" element={<StageKey />} />
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;

// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
//   useLocation,
// } from "react-router-dom";

// import { ToastContainer } from "react-toastify";
// import Login from "./Components/LoginPage";
// import Header from "./Components/Header";
// import ResizableLayout from "./Components/ResizableLayout";
// import TripRoute from "./Pages/TripRoute";

// import "leaflet/dist/leaflet.css";
// import "./App.css";
// import "./styles/Constants.css";
// import "animate.css";
// import "./styles/UserCreation.css";
// import "./styles/MapComponent.css";
// import "./styles/ResetPassword.css";
// import "./styles/NetworkStatus.css";
// import "./styles/TripNotifications.css";

// const ScrollToTop = () => {
//   const { pathname } = useLocation();
//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);
//   return null;
// };

// const App = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(
//     !!localStorage.getItem("accessToken")
//   );
//   const [loading, setLoading] = useState(true);

//   const handleLogin = () => {
//     setIsAuthenticated(true);
//     sessionStorage.setItem("session-alive", "true");
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     sessionStorage.clear();
//     setIsAuthenticated(false);
//   };

//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     const sessionAlive = sessionStorage.getItem("session-alive");

//     if (!token || !sessionAlive) {
//       localStorage.clear();
//       setIsAuthenticated(false);
//     } else {
//       setIsAuthenticated(true);
//       sessionStorage.setItem("session-alive", "true");
//     }

//     setLoading(false);
//   }, []);

//   if (loading) {
//     return (
//       <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//         <h5 className="text-white fw-semibold">Loading...</h5>
//         <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//       </div>
//     );
//   }

//   return (
//     <Router>
//       <ToastContainer position="bottom-right" />
//       <ScrollToTop />

//       <Routes>
//         {/* 🔓 PUBLIC */}
//         <Route path="/" element={<Login onLogin={handleLogin} />} />
//         <Route path="/trip-route" element={<TripRoute />} />

//         {/* 🔐 PROTECTED */}
//         <Route
//           path="/*"
//           element={
//             isAuthenticated ? (
//               <Header onLogout={handleLogout} />
//             ) : (
//               <Navigate to="/" replace />
//             )
//           }
//         >
//           {/* 🔥 ALL PAGES COME FROM ResizableLayout */}
//           <Route path="*" element={<ResizableLayout />} />
//         </Route>

//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;

import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { ToastContainer } from "react-toastify";
import Header from "./Components/Header";
import Login from "./Components/LoginPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import TripRoute from "./Pages/TripRoute";

// Page imports
import Dashboard from "./Pages/Dashboard";
import Monitoring from "./Pages/Monitoring";
import Messages from "./Pages/Messages";
import Track from "./Pages/Track";
import Reports from "./Pages/Trips";
import Geofence from "./Pages/Geofence";
import Units from "./Pages/Units";
import TripDetails from "./Pages/TripDetails";
import TripReport from "./Pages/TripReport";
import Paddy from "./Pages/Paddy";
import MovementToGodown from "./Pages/MovementToGodown";
import Stage1 from "./Pages/Stage1";
import Stage2 from "./Pages/Stage2";
import VehicleRegistration from "./Pages/VehicleRegistration";
import UserCreation from "./Pages/UserCreation";
import ResetPassword from "./Pages/ResetPassword";
import AllNotifications from "./Pages/AllNotification";
import StageKey from "./Pages/StageKey";
import UserManagement from "./Pages/UserManagement";

import { getDefaultRoute, hasAccessToPage } from "./utils/roleConfig";
import DashboardNew from "./Pages/DashboardNew";
import Movement from "./Pages/Movement";
import IMEIChecker from "./Pages/imeichecker";
import Hello from "./Components/Hello";

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Special Protected Route for Reset Password (Admin & OEM only)
const ResetPasswordRoute = ({ children }) => {
  const userData = JSON.parse(localStorage.getItem("userData") || "{}");
  const userRoles = userData.roles || [];

  // Only Admin and OEM can access reset password
  const hasAccess = hasAccessToPage(userRoles, "Reset Password");

  if (!hasAccess) {
    const defaultRoute = getDefaultRoute(userRoles);
    return <Navigate to={`/${defaultRoute}`} replace />;
  }

  return children;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setIsAuthenticated(false);
  };

  useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem("accessToken");
    const userData = localStorage.getItem("userData");

    // If token exists, user is authenticated
    if (token && userData) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }

    setLoading(false);
  }, []);

  // Listen for storage changes (e.g., logout in another tab)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "accessToken") {
        if (!e.newValue) {
          // Token was removed, log out
          setIsAuthenticated(false);
        } else {
          // Token was added, log in
          setIsAuthenticated(true);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  if (loading) {
    return (
      <div className="page-loader d-flex flex-column align-items-center justify-content-center">
        <h5 className="text-white fw-semibold">Loading...</h5>
        <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
      </div>
    );
  }

  return (
    <Router>
      <ToastContainer position="bottom-right" />
      <ScrollToTop />

      <Routes>
        {/* PUBLIC ROUTES */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route path="/trip-route" element={<TripRoute />} />

        {/* PROTECTED ROUTES */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <Header onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        >
          {/* Dashboard */}
          <Route
            path="dashboard"
            element={
              <ProtectedRoute requiredTab="Dashboard">
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Monitoring */}
          <Route
            path="monitoring"
            element={
              <ProtectedRoute requiredTab="Monitoring">
                <Monitoring />
              </ProtectedRoute>
            }
          />

          {/* Messages */}
          <Route
            path="messages"
            element={
              <ProtectedRoute requiredTab="Messages">
                <Messages />
              </ProtectedRoute>
            }
          />

          {/* Track */}
          <Route
            path="track"
            element={
              <ProtectedRoute requiredTab="Track">
                <Track />
              </ProtectedRoute>
            }
          />

          {/* Reports/Trips */}
          <Route
            path="reports"
            element={
              <ProtectedRoute requiredTab="Trips">
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="hello-world"
            element={
              <ProtectedRoute requiredTab="hello_world">
                <Hello />
              </ProtectedRoute>
            }
          />
          {/* Geofence */}
          <Route
            path="geofence"
            element={
              <ProtectedRoute requiredTab="Geofence">
                <Geofence />
              </ProtectedRoute>
            }
          />

          {/* Units/Vehicles */}
          <Route
            path="units"
            element={
              <ProtectedRoute requiredTab="Vehicles">
                <Units />
              </ProtectedRoute>
            }
          />

          {/* Trips */}
          <Route
            path="trips"
            element={
              <ProtectedRoute requiredTab="Trips">
                <TripDetails />
              </ProtectedRoute>
            }
          />

          {/* Trip Report */}
          <Route
            path="tripreport"
            element={
              <ProtectedRoute requiredTab="Trips">
                <TripReport />
              </ProtectedRoute>
            }
          />

          {/* Paddy */}
          <Route
            path="paddy"
            element={
              <ProtectedRoute requiredTab="Paddy">
                <Paddy />
              </ProtectedRoute>
            }
          />

          {/* Movement to Godown */}
          <Route
            path="movement-to-godown"
            element={
              <ProtectedRoute requiredTab="Movement To Godown">
                <MovementToGodown />
              </ProtectedRoute>
            }
          />

          {/* Stage1 */}
          <Route
            path="stage1"
            element={
              <ProtectedRoute requiredTab="Stage1">
                <Stage1 />
              </ProtectedRoute>
            }
          />

          {/* Stage2 */}
          <Route
            path="stage2"
            element={
              <ProtectedRoute requiredTab="Stage2">
                <Stage2 />
              </ProtectedRoute>
            }
          />

          {/* Vehicles */}
          <Route
            path="vehicles"
            element={
              <ProtectedRoute requiredTab="Vehicles">
                <VehicleRegistration />
              </ProtectedRoute>
            }
          />

          {/* Users */}
          <Route
            path="users"
            element={
              <ProtectedRoute requiredTab="Users">
                <UserCreation />
              </ProtectedRoute>
            }
          />
          <Route
            path="dashboard_new"
            element={
              <ProtectedRoute requiredTab="Dashboard New">
                <DashboardNew />
              </ProtectedRoute>
            }
          />

          {/* Users Management - Admin Only */}
          <Route
            path="user-management"
            element={
              <ProtectedRoute requiredTab="Users Management">
                <UserManagement />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="movement"
            element={
              <ProtectedRoute requiredTab="Movement">
                <Movement />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="imei-checker"
            element={
              <ProtectedRoute requiredTab="IMEI Checker">
                <IMEIChecker />
              </ProtectedRoute>
            }
          />

          {/* Reset Password - Admin & OEM Only */}
          <Route
            path="reset-password"
            element={
              <ResetPasswordRoute>
                <ResetPassword />
              </ResetPasswordRoute>
            }
          />

          {/* All Notifications */}
          <Route
            path="all-notifications"
            element={
              <ProtectedRoute requiredTab="Dashboard">
                <AllNotifications />
              </ProtectedRoute>
            }
          />

          {/* Stage Key - Admin Only */}
          <Route
            path="stage-key"
            element={
              <ProtectedRoute requiredTab="Stage Key">
                <StageKey />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
