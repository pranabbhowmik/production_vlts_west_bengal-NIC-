// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate(); // Keep for future use

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       if (response.data.access_token) {
//         localStorage.setItem("accessToken", response.data.access_token);
//         localStorage.setItem("userData", JSON.stringify({ username: username.trim() }));

//         if (onLogin) onLogin(username.trim());

//         // HARD REDIRECT — 100% WORKS
//         // window.location.href = "/monitoring";
//         navigate('/monitoring')
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div
//         className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`}
//         style={{ display: pageLoading ? "none" : "block" }}
//       >
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img
//                 src="/assets/images/logo.webp"
//                 alt="Logo"
//                 width={75}
//                 height={75}
//                 className="me-2"
//                 onError={(e) => (e.target.style.display = "none")}
//               />
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>

//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input
//                 type="text"
//                 id="username"
//                 className={`form-control ${error ? "is-invalid" : ""}`}
//                 placeholder="Enter Username"
//                 value={username}
//                 onChange={handleInputChange(setUsername)}
//                 autoFocus
//                 disabled={loading}
//               />
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   id="password"
//                   className={`form-control ${error ? "is-invalid" : ""}`}
//                   placeholder="Enter Password"
//                   value={password}
//                   onChange={handleInputChange(setPassword)}
//                   disabled={loading}
//                 />
//                 <button
//                   type="button"
//                   className="btn btn-outline-secondary password-toggle-btn"
//                   onClick={toggleShowPassword}
//                   disabled={loading}
//                   title={showPassword ? "Hide password" : "Show password"}
//                   style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
//                 >
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`}
//               disabled={loading || !username.trim() || !password.trim()}
//             >
//               {loading ? (
//                 <>
//                   <i className="bx bx-loader-alt bx-spin me-2"></i>
//                   Logging In...
//                 </>
//               ) : (
//                 "Login"
//               )}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*     30 oct 2025

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       const { access_token, user, first_login } = response.data;

//       if (access_token) {
//         // Store token and FULL user data
//         localStorage.setItem("accessToken", access_token);
//         localStorage.setItem("userData", JSON.stringify(user));

//         if (onLogin) onLogin(user.username);

//         // Check for first_login flag
//         if (first_login=="true") {
//           toast.info("This is your first login. Please reset your password.");
//           navigate('/reset-password');
//           return; // Stop further execution
//         }

//         // Role-based navigation
//         const isOem = user.roles.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         } else {
//           navigate('/monitoring');
//         }
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" autoClose={3000} />
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*  2nd version

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       const { access_token, user, first_login } = response.data;

//       if (access_token) {
//         localStorage.setItem("accessToken", access_token);
//         localStorage.setItem("userData", JSON.stringify(user));

//         if (onLogin) onLogin(user.username);

//         // --- CORRECTED NAVIGATION LOGIC ---
//         // Priority 1: Check for first login
//         if (first_login) {
//           toast.info("This is your first login. Please reset your password.", { autoClose: 5000 });
//           navigate('/reset-password');
//           return; // IMPORTANT: Stop further execution
//         }

//         // Priority 2: Check for OEM role
//         const isOem = user.roles.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         }
//         // Priority 3: Default navigation
//         else {
//           navigate('/monitoring');
//         }
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" />
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}

//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*--------------------

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       // Ensure we have data before proceeding
//       if (!response.data || !response.data.access_token) {
//         throw new Error("Invalid response from server.");
//       }

//       const { access_token, user, first_login } = response.data;

//       // 1. Store credentials and update parent state FIRST
//       localStorage.setItem("accessToken", access_token);
//       localStorage.setItem("userData", JSON.stringify(user));
//       if (onLogin) onLogin(user); // Pass the whole user object

//       // 2. Perform navigation logic AFTER state is set
//       // Use a small timeout to allow the parent component to re-render before we navigate
//       setTimeout(() => {
//         // Priority 1: Check for first login
//         if (first_login) {
//           toast.info("This is your first login. Please reset your password.", { autoClose: 5000 });
//           navigate('/reset-password');
//           return;
//         }

//         // Priority 2: Check for OEM role
//         const isOem = user.roles?.some(role => role.name === 'oem');
//         if (isOem) {
//           navigate('/vehicle-registration');
//         }
//         // Priority 3: Default navigation
//         else {
//           navigate('/monitoring');
//         }
//       }, 100); // A small delay is often enough to prevent the race condition

//     } catch (err) {
//       setError(err.response?.data?.detail || "Invalid Login Credentials.");
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword(s => !s);

//   return (
//     <>
//       <ToastContainer position="top-right" />
//         {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}
//       <div className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`} style={{ display: pageLoading ? "none" : "block" }}>
//        <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img src="/assets/images/logo.webp" alt="Logo" width={75} height={75} className="me-2" onError={(e) => (e.target.style.display = "none")}/>
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Welcome Back</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">Username</label>
//               <input type="text" id="username" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Username" value={username} onChange={handleInputChange(setUsername)} autoFocus disabled={loading}/>
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">Password</label>
//               <div className="input-group">
//                 <input type={showPassword ? "text" : "password"} id="password" className={`form-control ${error ? "is-invalid" : ""}`} placeholder="Enter Password" value={password} onChange={handleInputChange(setPassword)} disabled={loading}/>
//                 <button type="button" className="btn btn-outline-secondary password-toggle-btn" onClick={toggleShowPassword} disabled={loading} title={showPassword ? "Hide password" : "Show password"} style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
//                   <i className={`bx ${showPassword ? "bx-hide" : "bx-show"} fs-5`}></i>
//                 </button>
//               </div>
//             </div>

//             <button type="submit" className={`btn btn-primary w-100 mb-3 login-button ${error ? "shake" : ""}`} disabled={loading || !username.trim() || !password.trim()}>
//               {loading ? (<><i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...</>) : ("Login")}
//             </button>
//           </form>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Login;

//*--------------
// -----------------------------11 feb 2026-----------------------------
// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import "../styles/Login.css";
// import backgroundVideo from "../assets/video.mp4";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const Login = ({ onLogin }) => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [loginType, setLoginType] = useState("rice"); // Default to Rice Mill/CMR Agency
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);

//   // OTP related states
//   const [showOtpModal, setShowOtpModal] = useState(false);
//   const [loginToken, setLoginToken] = useState("");
//   const [transactionId, setTransactionId] = useState("");
//   const [otp, setOtp] = useState(["", "", "", ""]);
//   const [otpLoading, setOtpLoading] = useState(false);

//   const navigate = useNavigate();

//   useEffect(() => {
//     // If a user who is already logged in visits /login, redirect them away.
//     if (localStorage.getItem("accessToken")) {
//       navigate("/monitoring");
//     }
//     const timer = setTimeout(() => setPageLoading(false), 1500);
//     return () => clearTimeout(timer);
//   }, [navigate]);

//   const handleTypeChange = (e) => {
//     const newType = e.target.value;
//     setLoginType(newType);
//     setError("");
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!username.trim() || !password.trim()) {
//       setError("Please enter both username and password");
//       setLoading(false);
//       return;
//     }

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       let endpoint;

//       // Determine endpoint based on login type
//       if (loginType === "oem") {
//         // OEM/Sub-OEM uses the old flow (direct login)
//         endpoint = "auth/login";
//       } else {
//         // Rice Mill/CMR Agency and Others use new OTP flow
//         endpoint = "auth/login_new";
//       }

//       const response = await api.post(endpoint, formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       // Handle OEM direct login (old flow)
//       if (loginType === "oem") {
//         const { user, first_login } = response.data;
//         const apiTokenValue = user.api_token;

//         if (apiTokenValue) {
//           localStorage.setItem("accessToken", apiTokenValue);
//           localStorage.setItem("userData", JSON.stringify(user));

//           if (onLogin) onLogin();

//           if (first_login) {
//             setTimeout(() => {
//               navigate("/reset-password");
//             }, 500);
//             return;
//           }

//           const isOem = user.roles.some((role) => role.name === "oem");
//           if (isOem) {
//             navigate("/vehicles");
//           } else {
//             navigate("/vehicles");
//           }
//         }
//       } else {
//         // Handle Rice Mill/CMR Agency and Others (OTP flow)
//         if (response.data.status === "success") {
//           setLoginToken(response.data.data.loginToken);
//           setTransactionId(response.data.data.transactionId);
//           setShowOtpModal(true);
//           toast.success(
//             "OTP sent successfully to your registered mobile number",
//             {
//               autoClose: 3000,
//             },
//           );
//         }
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Server Busy, Please try again later.",
//       );
//       console.error("Login error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleOtpChange = (index, value) => {
//     // Only allow numbers
//     if (value && !/^\d$/.test(value)) return;

//     const newOtp = [...otp];
//     newOtp[index] = value;
//     setOtp(newOtp);

//     // Auto-focus next input
//     if (value && index < 3) {
//       document.getElementById(`otp-${index + 1}`)?.focus();
//     }
//   };

//   const handleOtpKeyDown = (index, e) => {
//     // Handle backspace
//     if (e.key === "Backspace" && !otp[index] && index > 0) {
//       document.getElementById(`otp-${index - 1}`)?.focus();
//     }
//   };

//   const handleOtpPaste = (e) => {
//     e.preventDefault();
//     const pastedData = e.clipboardData.getData("text").slice(0, 4);

//     if (/^\d+$/.test(pastedData)) {
//       const newOtp = pastedData.split("").concat(Array(4).fill("")).slice(0, 4);
//       setOtp(newOtp);

//       // Focus the last filled input or the first empty one
//       const nextIndex = Math.min(pastedData.length, 3);
//       document.getElementById(`otp-${nextIndex}`)?.focus();
//     }
//   };

//   const handleVerifyOtp = async () => {
//     const otpValue = otp.join("");

//     if (otpValue.length !== 4) {
//       toast.error("Please enter complete OTP");
//       return;
//     }

//     setOtpLoading(true);
//     setError("");

//     try {
//       const response = await api.post("auth/verify_otp", {
//         otp: otpValue,
//         loginToken: loginToken,
//         transactionId: transactionId,
//       });

//       if (response.data.status === "success") {
//         const { user, first_login, access_token } = response.data;
//         const apiTokenValue = user.api_token;

//         if (apiTokenValue) {
//           localStorage.setItem("accessToken", apiTokenValue);
//           localStorage.setItem("userData", JSON.stringify(user));

//           if (onLogin) onLogin();

//           toast.success("Login successful!", { autoClose: 2000 });

//           setTimeout(() => {
//             if (first_login) {
//               navigate("/reset-password");
//             } else {
//               navigate("/vehicles");
//             }
//           }, 500);
//         }
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           err.response?.data?.message ||
//           "Invalid OTP. Please try again.",
//       );
//       toast.error("Invalid OTP. Please try again.");
//       console.error("OTP verification error:", err);
//     } finally {
//       setOtpLoading(false);
//     }
//   };

//   const handleResendOtp = async () => {
//     setOtp(["", "", "", ""]);
//     setError("");
//     setOtpLoading(true);

//     try {
//       const formData = new URLSearchParams();
//       formData.append("username", username.trim());
//       formData.append("password", password);

//       const response = await api.post("auth/login_new", formData, {
//         headers: { "Content-Type": "application/x-www-form-urlencoded" },
//       });

//       if (response.data.status === "success") {
//         setLoginToken(response.data.data.loginToken);
//         setTransactionId(response.data.data.transactionId);
//         toast.success("OTP resent successfully", { autoClose: 3000 });
//       }
//     } catch (err) {
//       toast.error("Failed to resend OTP. Please try again.");
//       console.error("Resend OTP error:", err);
//     } finally {
//       setOtpLoading(false);
//     }
//   };

//   const handleCloseOtpModal = () => {
//     setShowOtpModal(false);
//     setOtp(["", "", "", ""]);
//     setLoginToken("");
//     setTransactionId("");
//     setError("");
//   };

//   const handleInputChange = (setter) => (e) => {
//     setter(e.target.value);
//     if (error) setError("");
//   };

//   const toggleShowPassword = () => setShowPassword((s) => !s);

//   const isButtonDisabled = loading || !username.trim() || !password.trim();

//   return (
//     <>
//       <ToastContainer position="top-right" />
//       {pageLoading && (
//         <div className="page-loader d-flex flex-column align-items-center justify-content-center">
//           <div className="loader-circle mb-3">
//             <i className="bx bx-loader-alt bx-spin fs-1 text-white"></i>
//           </div>
//           <h5 className="text-white fw-semibold text-center">
//             WEST BENGAL CIVIL SUPPLIES PORTAL...
//           </h5>
//         </div>
//       )}
//       <div
//         className={`login-container ${pageLoading ? "fade-out" : "fade-in"}`}
//         style={{ display: pageLoading ? "none" : "block" }}
//       >
//         <video autoPlay loop muted className="bg-video">
//           <source src={backgroundVideo} type="video/mp4" />
//         </video>

//         <div className="login-overlay d-flex justify-content-center align-items-center">
//           <form onSubmit={handleSubmit} className="login-form p-4 rounded">
//             <div className="d-flex align-items-center justify-content-center mb-4">
//               <img
//                 src="/assets/images/logo1.png"
//                 alt="Logo"
//                 width={75}
//                 height={75}
//                 className="me-2"
//                 onError={(e) => (e.target.style.display = "none")}
//               />
//             </div>

//             <h5 className="mb-4 text-center fw-semibold">Login</h5>
//             {error && <div className="login-error-text mb-3">{error}</div>}

//             <div className="mb-3">
//               <label htmlFor="loginType" className="form-label">
//                 Login As
//               </label>
//               <select
//                 id="loginType"
//                 className="form-select"
//                 value={loginType}
//                 onChange={handleTypeChange}
//                 disabled={loading}
//               >
//                 <option value="rice">Rice Mill/CMR Agency</option>
//                 <option value="oem">OEM/Sub-OEM</option>
//                 <option value="others">Others</option>
//               </select>
//             </div>

//             <div className="mb-3">
//               <label htmlFor="username" className="form-label">
//                 Username
//               </label>
//               <input
//                 type="text"
//                 id="username"
//                 className={`form-control ${error ? "is-invalid" : ""}`}
//                 placeholder="Enter Username"
//                 value={username}
//                 onChange={handleInputChange(setUsername)}
//                 autoFocus
//                 disabled={loading}
//               />
//             </div>

//             <div className="mb-4">
//               <label htmlFor="password" className="form-label">
//                 Password
//               </label>
//               <div className="input-group">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   id="password"
//                   className={`form-control ${error ? "is-invalid" : ""}`}
//                   placeholder="Enter Password"
//                   value={password}
//                   onChange={handleInputChange(setPassword)}
//                   disabled={loading}
//                 />
//                 <button
//                   type="button"
//                   className="btn btn-outline-secondary password-toggle-btn"
//                   onClick={toggleShowPassword}
//                   disabled={loading}
//                   title={showPassword ? "Hide password" : "Show password"}
//                   style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
//                 >
//                   <i
//                     className={`bx ${
//                       showPassword ? "bx-hide" : "bx-show"
//                     } fs-5`}
//                   ></i>
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               className={`btn btn-primary w-100 mb-3 login-button ${
//                 error ? "shake" : ""
//               }`}
//               disabled={isButtonDisabled}
//             >
//               {loading ? (
//                 <>
//                   <i className="bx bx-loader-alt bx-spin me-2"></i>Logging In...
//                 </>
//               ) : (
//                 "Login"
//               )}
//             </button>
//           </form>
//         </div>
//       </div>

//       {/* OTP Modal */}
//       {showOtpModal && (
//         <div
//           className="modal d-block"
//           style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
//           onClick={(e) => {
//             if (e.target.className.includes("modal")) {
//               handleCloseOtpModal();
//             }
//           }}
//         >
//           <div className="modal-dialog modal-dialog-centered">
//             <div className="modal-content">
//               <div className="modal-header">
//                 <h5 className="modal-title">Enter OTP</h5>
//                 <button
//                   type="button"
//                   className="btn-close"
//                   onClick={handleCloseOtpModal}
//                   disabled={otpLoading}
//                 ></button>
//               </div>
//               <div className="modal-body">
//                 <p className="text-center mb-4">
//                   Please enter the 4-digit OTP sent to your registered mobile
//                   number
//                 </p>

//                 {error && (
//                   <div className="alert alert-danger" role="alert">
//                     {error}
//                   </div>
//                 )}

//                 <div className="d-flex justify-content-center gap-3 mb-4">
//                   {otp.map((digit, index) => (
//                     <input
//                       key={index}
//                       id={`otp-${index}`}
//                       type="text"
//                       maxLength="1"
//                       className="form-control text-center"
//                       style={{
//                         width: "60px",
//                         height: "60px",
//                         fontSize: "24px",
//                         fontWeight: "bold",
//                       }}
//                       value={digit}
//                       onChange={(e) => handleOtpChange(index, e.target.value)}
//                       onKeyDown={(e) => handleOtpKeyDown(index, e)}
//                       onPaste={index === 0 ? handleOtpPaste : undefined}
//                       disabled={otpLoading}
//                       autoFocus={index === 0}
//                     />
//                   ))}
//                 </div>

//                 <div className="d-flex justify-content-between align-items-center">
//                   <button
//                     type="button"
//                     className="btn btn-link text-decoration-none"
//                     onClick={handleResendOtp}
//                     disabled={otpLoading}
//                   >
//                     Resend OTP
//                   </button>
//                 </div>
//               </div>
//               <div className="modal-footer">
//                 <button
//                   type="button"
//                   className="btn btn-secondary"
//                   onClick={handleCloseOtpModal}
//                   disabled={otpLoading}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   className="btn btn-primary"
//                   onClick={handleVerifyOtp}
//                   disabled={otpLoading || otp.join("").length !== 4}
//                 >
//                   {otpLoading ? (
//                     <>
//                       <i className="bx bx-loader-alt bx-spin me-2"></i>
//                       Verifying...
//                     </>
//                   ) : (
//                     "Verify OTP"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default Login;
// --------------------------------------11feb 2026-----------------------------
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Apicalling/api";
import backgroundVideo from "../assets/video.mp4";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getDefaultRoute,
  getUserRoleLevels,
  ROLE_LEVELS,
} from "../utils/roleConfig";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Page wrapper ── */
  .lp-root {
    font-family: 'Poppins', sans-serif;
    min-height: 100vh;
    width: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── Video — natural, no filter ── */
  .lp-video {
    position: fixed;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    min-width: 100%; min-height: 100%;
    width: auto; height: auto;
    z-index: 0;
    object-fit: cover;
  }

  /* ── Dark shadow overlay over the video (like original) ── */
  .lp-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    background: rgba(0, 0, 0, 0.52);
  }

  /* ── Login Card — solid white ── */
  .lp-card {
    position: relative;
    z-index: 2;
    background: #ffffff;
    border-radius: 28px;
    padding: 44px 40px;
    width: 100%;
    max-width: 450px;
    margin: 20px;
    box-shadow:
      0 20px 60px rgba(0,0,0,0.22),
      0 4px 16px rgba(0,0,0,0.12);
    animation: cardIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes cardIn {
    from { opacity: 0; transform: translateY(28px) scale(0.96); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* ── Logo ── */
  .lp-logo-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 14px;
  }

  .lp-logo-wrap img {
    width: 82px; height: 82px;
    object-fit: contain;
    filter: drop-shadow(0 4px 10px rgba(0,0,0,0.1));
    transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
  }

  .lp-logo-wrap img:hover { transform: scale(1.07) rotate(-2deg); }

  /* ── Title ── */
  .lp-title {
    text-align: center;
    font-size: 1.6rem;
    font-weight: 700;
    color: #1a3620;
    letter-spacing: -0.2px;
    margin-bottom: 24px;
  }

  /* ── Toggle Pills ── */
  .lp-toggle-group {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .lp-toggle-btn {
    flex: 1 1 auto;
    min-width: 108px;
    padding: 10px 12px;
    border-radius: 50px;
    border: 1.5px solid #c8e6c9;
    background: #f1faf2;
    color: #4a7c59;
    font-family: 'Poppins', sans-serif;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition:
      background   0.25s ease,
      border-color 0.25s ease,
      color        0.25s ease,
      transform    0.22s cubic-bezier(0.34,1.56,0.64,1),
      box-shadow   0.25s ease;
    outline: none;
    white-space: nowrap;
    text-align: center;
  }

  .lp-toggle-btn:hover {
    background: #d4f0da;
    border-color: #4caf50;
    color: #2e7d32;
    transform: translateY(-2px);
    box-shadow: 0 6px 18px rgba(76,175,80,0.22);
  }

  .lp-toggle-btn.active {
    background: linear-gradient(135deg, #43a047, #2e7d32);
    border-color: #43a047;
    color: #ffffff;
    font-weight: 600;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(67,160,71,0.38);
  }

  .lp-toggle-btn:active { transform: translateY(0) scale(0.97); }

  /* ── Error ── */
  .lp-error {
    background: #fff3f3;
    border: 1px solid #ffcdd2;
    border-left: 3px solid #e53935;
    border-radius: 10px;
    color: #c62828;
    font-size: 0.82rem;
    padding: 10px 14px;
    margin-bottom: 18px;
    animation: shake 0.4s ease;
  }

  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%     { transform: translateX(-6px); }
    40%     { transform: translateX(6px); }
    60%     { transform: translateX(-4px); }
    80%     { transform: translateX(4px); }
  }

  /* ── Fields ── */
  .lp-field { margin-bottom: 16px; }

  .lp-label {
    display: block;
    font-size: 0.73rem;
    font-weight: 600;
    color: #5a7a5c;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-bottom: 7px;
  }

  .lp-input-wrap { position: relative; }

  .lp-input {
    width: 100%;
    background: #f7fdf8;
    border: 1.5px solid #c8e6c9;
    border-radius: 14px;
    padding: 13px 18px;
    color: #1a3620;
    font-family: 'Poppins', sans-serif;
    font-size: 0.93rem;
    outline: none;
    transition: border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
  }

  .lp-input::placeholder { color: #a5c8a8; }
  .lp-input:hover { border-color: #81c784; background: #f2faf3; }
  .lp-input:focus {
    border-color: #43a047;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(67,160,71,0.13);
  }
  .lp-input.err { border-color: #ef9a9a; background: #fff8f8; }

  .lp-pw-input { padding-right: 52px; }

  .lp-eye-btn {
    position: absolute;
    right: 13px; top: 50%;
    transform: translateY(-50%);
    background: none; border: none;
    color: #a5c8a8;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    border-radius: 6px;
    transition: color 0.2s ease;
  }
  .lp-eye-btn:hover { color: #43a047; }

  /* ── Submit ── */
  .lp-submit {
    width: 100%;
    margin-top: 22px;
    padding: 14px;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, #43a047, #2e7d32);
    color: #ffffff;
    font-family: 'Poppins', sans-serif;
    font-size: 0.97rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition:
      background 0.25s ease,
      transform  0.22s cubic-bezier(0.34,1.56,0.64,1),
      box-shadow 0.25s ease;
    box-shadow: 0 6px 22px rgba(67,160,71,0.32);
  }

  .lp-submit:hover:not(:disabled) {
    background: linear-gradient(135deg, #388e3c, #1b5e20);
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(67,160,71,0.42);
  }
  .lp-submit:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: 0 3px 10px rgba(67,160,71,0.22);
  }
  .lp-submit:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

  /* ── Spinner ── */
  .lp-spin {
    width: 17px; height: 17px;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Page Loader — blue to orange gradient exactly like screenshot ── */
  .lp-page-loader {
    position: fixed; inset: 0;
    background: linear-gradient(135deg, #1a6fd4 0%, #6b8cba 40%, #c47a2e 75%, #d4721a 100%);
    z-index: 9999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  .lp-loader-ring {
    width: 48px; height: 48px;
    border: 2.5px solid rgba(255,255,255,0.3);
    border-top-color: rgba(255,255,255,0.9);
    border-radius: 50%;
    animation: spin 0.9s linear infinite;
  }

  .lp-loader-text {
    color: rgba(255, 255, 255, 0.92);
    font-family: 'Poppins', sans-serif;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }

  .lp-fade-in  { animation: fadeIn  0.5s ease both; }
  .lp-fade-out { animation: fadeOut 0.3s ease both; }
  @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
  @keyframes fadeOut { from { opacity: 1 } to { opacity: 0 } }

  /* ── OTP Modal ── */
  .lp-otp-backdrop {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.5);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fadeIn 0.2s ease;
  }

  .lp-otp-card {
    background: #ffffff;
    border-radius: 24px;
    padding: 38px 32px;
    width: 100%; max-width: 400px;
    text-align: center;
    box-shadow: 0 24px 60px rgba(0,0,0,0.2);
    animation: cardIn 0.4s cubic-bezier(0.22,1,0.36,1) both;
  }

  .lp-otp-logo {
    width: 68px; height: 68px;
    object-fit: contain;
    margin-bottom: 14px;
  }

  .lp-otp-title { color: #1a3620; font-size: 1.2rem; font-weight: 700; margin-bottom: 7px; }
  .lp-otp-sub { color: #7aab7d; font-size: 0.82rem; margin-bottom: 26px; line-height: 1.55; }

  .lp-otp-inputs {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-bottom: 18px;
  }

  .lp-otp-input {
    width: 56px; height: 58px;
    border-radius: 13px;
    border: 1.5px solid #c8e6c9;
    background: #f7fdf8;
    color: #1a3620;
    font-family: 'Poppins', sans-serif;
    font-size: 1.4rem;
    font-weight: 700;
    text-align: center;
    outline: none;
    transition: all 0.22s ease;
  }
  .lp-otp-input:focus {
    border-color: #43a047;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(67,160,71,0.13);
  }

  .lp-resend-btn {
    background: none; border: none;
    color: #43a047;
    font-family: 'Poppins', sans-serif;
    font-size: 0.83rem; font-weight: 500;
    cursor: pointer;
    padding: 6px 14px;
    border-radius: 8px;
    transition: all 0.2s ease;
    margin-bottom: 22px;
    display: inline-block;
  }
  .lp-resend-btn:hover:not(:disabled) { background: #e8f5e9; color: #2e7d32; }
  .lp-resend-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .lp-otp-footer { display: flex; gap: 12px; }

  .lp-btn-cancel {
    flex: 1; padding: 12px 18px;
    border-radius: 12px;
    border: 1.5px solid #c8e6c9;
    background: #f7fdf8;
    color: #5a7a5c;
    font-family: 'Poppins', sans-serif;
    font-size: 0.88rem; font-weight: 500;
    cursor: pointer;
    transition: all 0.22s ease;
  }
  .lp-btn-cancel:hover:not(:disabled) {
    border-color: #81c784; background: #e8f5e9; color: #2e7d32;
  }

  .lp-btn-verify {
    flex: 1; padding: 12px 18px;
    border-radius: 12px; border: none;
    background: linear-gradient(135deg, #43a047, #2e7d32);
    color: #fff;
    font-family: 'Poppins', sans-serif;
    font-size: 0.88rem; font-weight: 600;
    cursor: pointer;
    transition: all 0.25s ease;
    box-shadow: 0 4px 16px rgba(67,160,71,0.3);
    display: flex; align-items: center; justify-content: center; gap: 7px;
  }
  .lp-btn-verify:hover:not(:disabled) {
    background: linear-gradient(135deg, #388e3c, #1b5e20);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(67,160,71,0.4);
  }
  .lp-btn-verify:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  /* ── Responsive ── */
  @media (max-width: 480px) {
    .lp-card { padding: 32px 22px; border-radius: 22px; margin: 12px; }
    .lp-title { font-size: 1.4rem; }
    .lp-toggle-btn { font-size: 0.73rem; padding: 9px 9px; min-width: 88px; }
    .lp-otp-input { width: 50px; height: 52px; font-size: 1.2rem; }
    .lp-otp-card { padding: 28px 18px; }
  }
  @media (max-width: 360px) {
    .lp-toggle-group { gap: 6px; }
    .lp-toggle-btn { min-width: 80px; font-size: 0.7rem; padding: 8px 7px; }
    .lp-otp-inputs { gap: 8px; }
    .lp-otp-input { width: 46px; height: 48px; }
  }
  @media (min-width: 768px) {
    .lp-card { padding: 52px 48px; }
  }
`;

const LOGIN_TYPES = [
  { value: "rice", label: "Ricemiller / CMR / PO" },
  { value: "oem", label: "OEM / Sub-OEM" },
  { value: "others", label: "Other Officials" },
];

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState("rice");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [loginToken, setLoginToken] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("accessToken")) navigate("/monitoring");
    const t = setTimeout(() => setPageLoading(false), 1500);
    return () => clearTimeout(t);
  }, [navigate]);

  const getPostLoginRedirect = (user, first_login) => {
    const userRoles = user?.roles || [];
    const roleLevels = getUserRoleLevels(userRoles);
    const isOem = roleLevels.includes(ROLE_LEVELS.OEM);
    if (first_login && isOem) return "/reset-password";
    return `/${getDefaultRoute(userRoles)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password");
      setLoading(false);
      return;
    }
    try {
      const formData = new URLSearchParams();
      formData.append("username", username.trim());
      formData.append("password", password);
      const endpoint = loginType === "oem" ? "auth/login" : "auth/login_new";
      const response = await api.post(endpoint, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      const data = response.data;
      if (loginType === "oem") {
        const { user, first_login } = data;
        if (user?.api_token) {
          localStorage.setItem("accessToken", user.api_token);
          localStorage.setItem("userData", JSON.stringify(user));
          if (onLogin) onLogin();
          toast.success("Login successful!", { autoClose: 2000 });
          setTimeout(
            () => navigate(getPostLoginRedirect(user, first_login)),
            500,
          );
        } else {
          throw new Error(
            data.message || "Invalid credentials or server error",
          );
        }
      } else {
        if (data.status === "success") {
          setLoginToken(data.data?.loginToken);
          setTransactionId(data.data?.transactionId);
          setShowOtpModal(true);
          toast.success("OTP sent to your registered mobile number", {
            autoClose: 3000,
          });
        } else {
          const msg =
            data.message ||
            data.detail ||
            "Authentication failed. Please try again.";
          setError(msg);
          toast.error(msg);
        }
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "Server busy. Please try again later.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value && !/^\d$/.test(value)) return;
    const n = [...otp];
    n[index] = value;
    setOtp(n);
    if (value && index < 3)
      document.getElementById(`otp-${index + 1}`)?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0)
      document.getElementById(`otp-${index - 1}`)?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").slice(0, 4);
    if (/^\d+$/.test(pasted)) {
      setOtp(pasted.split("").concat(Array(4).fill("")).slice(0, 4));
      document.getElementById(`otp-${Math.min(pasted.length, 3)}`)?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 4) {
      toast.error("Please enter complete OTP");
      return;
    }
    setOtpLoading(true);
    setError("");
    try {
      const response = await api.post("auth/verify_otp", {
        otp: otpValue,
        loginToken,
        transactionId,
      });
      const { status, message, user, first_login } = response.data;
      if (status === "success" && user?.api_token) {
        localStorage.setItem("accessToken", user.api_token);
        localStorage.setItem("userData", JSON.stringify(user));
        if (onLogin) onLogin();
        toast.success("Login successful!", { autoClose: 2000 });
        setTimeout(
          () => navigate(getPostLoginRedirect(user, first_login)),
          500,
        );
      } else {
        const msg = message || "Verification failed. Please try again.";
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message || err.message || "Something went wrong.";
      setError(msg);
      toast.error(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp(["", "", "", ""]);
    setError("");
    setOtpLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append("username", username.trim());
      formData.append("password", password);
      const response = await api.post("auth/login_new", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      if (response.data.status === "success") {
        setLoginToken(response.data.data.loginToken);
        setTransactionId(response.data.data.transactionId);
        toast.success("OTP resent successfully", { autoClose: 3000 });
      }
    } catch {
      toast.error("Failed to resend OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleCloseOtpModal = () => {
    setShowOtpModal(false);
    setOtp(["", "", "", ""]);
    setLoginToken("");
    setTransactionId("");
    setError("");
  };

  const clearErr = (setter) => (e) => {
    setter(e.target.value);
    if (error) setError("");
  };

  return (
    <>
      <style>{styles}</style>
      <ToastContainer position="top-right" />

      {/* ── Page Loader: blue → orange gradient ── */}
      {pageLoading && (
        <div className="lp-page-loader">
          <div className="lp-loader-ring" />
          <span className="lp-loader-text">
            West Bengal Civil Supplies Portal...
          </span>
        </div>
      )}

      {/* ── Main Login Page ── */}
      <div
        className={`lp-root ${pageLoading ? "lp-fade-out" : "lp-fade-in"}`}
        style={{ display: pageLoading ? "none" : "flex" }}
      >
        {/* Video background */}
        <video autoPlay loop muted className="lp-video">
          <source src={backgroundVideo} type="video/mp4" />
        </video>

        {/* Dark shadow overlay — same as original */}
        <div className="lp-overlay" />

        {/* White login card */}
        <div className="lp-card">
          <div className="lp-logo-wrap">
            <img
              src="/assets/images/logo1.png"
              alt="WB Civil Supplies"
              onError={(e) => (e.target.style.display = "none")}
            />
          </div>

          <h2 className="lp-title">Log in</h2>

          {/* Toggle Pills */}
          <div className="lp-toggle-group" role="group" aria-label="Login type">
            {LOGIN_TYPES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={`lp-toggle-btn${loginType === value ? " active" : ""}`}
                onClick={() => {
                  setLoginType(value);
                  setError("");
                }}
                disabled={loading}
              >
                {label}
              </button>
            ))}
          </div>

          {error && <div className="lp-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="lp-field">
              <label htmlFor="username" className="lp-label">
                Username
              </label>
              <input
                id="username"
                type="text"
                className={`lp-input${error ? " err" : ""}`}
                placeholder="Enter your username"
                value={username}
                onChange={clearErr(setUsername)}
                autoFocus
                disabled={loading}
                autoComplete="username"
              />
            </div>

            <div className="lp-field">
              <label htmlFor="password" className="lp-label">
                Password
              </label>
              <div className="lp-input-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className={`lp-input lp-pw-input${error ? " err" : ""}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={clearErr(setPassword)}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="lp-eye-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="lp-submit"
              disabled={loading || !username.trim() || !password.trim()}
            >
              {loading ? (
                <>
                  <span className="lp-spin" />
                  Logging In...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* ── OTP Modal ── */}
      {showOtpModal && (
        <div className="lp-otp-backdrop">
          <div className="lp-otp-card">
            <img
              src="/assets/images/logo1.png"
              alt="Logo"
              className="lp-otp-logo"
              onError={(e) => (e.target.style.display = "none")}
            />
            <h3 className="lp-otp-title">Enter OTP</h3>
            <p className="lp-otp-sub">
              Enter the 4-digit code sent to your registered mobile number
            </p>

            {error && (
              <div className="lp-error" style={{ marginBottom: 18 }}>
                {error}
              </div>
            )}

            <div className="lp-otp-inputs">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength={1}
                  className="lp-otp-input"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  onPaste={i === 0 ? handleOtpPaste : undefined}
                  disabled={otpLoading}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              className="lp-resend-btn"
              onClick={handleResendOtp}
              disabled={otpLoading}
            >
              Resend OTP
            </button>

            <div className="lp-otp-footer">
              <button
                className="lp-btn-cancel"
                onClick={handleCloseOtpModal}
                disabled={otpLoading}
              >
                Cancel
              </button>
              <button
                className="lp-btn-verify"
                onClick={handleVerifyOtp}
                disabled={otpLoading || otp.join("").length !== 4}
              >
                {otpLoading ? (
                  <>
                    <span className="lp-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
