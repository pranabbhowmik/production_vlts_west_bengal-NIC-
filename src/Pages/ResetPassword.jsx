// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../Apicalling/api";
// import Swal from "sweetalert2";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const ResetPassword = () => {
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const navigate = useNavigate();

//   const validateForm = () => {
//     const newErrors = {};
//     const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!newPassword) {
//       newErrors.newPassword = "New Password is required";
//     } else if (newPassword.length < 8) {
//       newErrors.newPassword = "Password must be at least 8 characters";
//     } else if (!passRegex.test(newPassword)) {
//       newErrors.newPassword = "Must be complex (upper, lower, num, special)";
//     }
//     if (confirmPassword !== newPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) {
//       toast.error("Please fix the errors.");
//       return;
//     }
//     setLoading(true);

//     try {
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       if (!userData || !userData.id) {
//         throw new Error("User data not found. Please log in again.");
//       }

//       const payload = {
//         user_id: userData.id,
//         new_password: newPassword,
//       };

//       await api.post("auth/reset-password", payload);

//       await Swal.fire({
//         title: "Success!",
//         text: "Password changed successfully. Please log in again.",
//         icon: "success",
//         timer: 2000,
//         showConfirmButton: false,
//       });

//       // Log out user after successful password change
//       localStorage.removeItem("accessToken");
//       localStorage.removeItem("userData");
//       navigate("/login");

//     } catch (err) {
//       const errorMessage = err.response?.data?.detail || "Failed to reset password. Please try again.";
//       toast.error(errorMessage);
//       console.error("Reset Password Error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 120px)' }}>
//         <ToastContainer position="top-right" autoClose={3000} />
//         <div className="col-md-5 col-lg-4">
//             <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
//                 <h3 className="text-center mb-4">Reset Password</h3>

//                 <div className="mb-3 position-relative">
//                     <label className="form-label">New Password</label>
//                     <div className="input-group">
//                         <input type={showNewPassword ? "text" : "password"} className={`form-control ${errors.newPassword ? "is-invalid" : ""}`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"/>
//                         <span className="input-group-text" onClick={() => setShowNewPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showNewPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                     {errors.newPassword && <small className="text-danger">{errors.newPassword}</small>}
//                 </div>

//                 <div className="mb-4 position-relative">
//                     <label className="form-label">Confirm New Password</label>
//                     <div className="input-group">
//                         <input type={showConfirmPassword ? "text" : "password"} className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password"/>
//                         <span className="input-group-text" onClick={() => setShowConfirmPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showConfirmPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                      {errors.confirmPassword && <small className="text-danger">{errors.confirmPassword}</small>}
//                 </div>

//                 <button type="submit" className="btn btn-primary w-100" disabled={loading}>
//                     {loading ? <span className="spinner-border spinner-border-sm"></span> : "Submit"}
//                 </button>
//             </form>
//         </div>
//     </div>
//   );
// };

// export default ResetPassword;

//*    2nd version

// import React, { useState } from "react";
// import api from "../Apicalling/api";
// import Swal from "sweetalert2";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const ResetPassword = () => {
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const validateForm = () => {
//     const newErrors = {};
//     const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!newPassword) {
//       newErrors.newPassword = "New Password is required";
//     } else if (newPassword.length < 8) {
//       newErrors.newPassword = "Password must be at least 8 characters";
//     } else if (!passRegex.test(newPassword)) {
//       newErrors.newPassword = "Must be complex (upper, lower, num, special)";
//     }
//     if (confirmPassword !== newPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) {
//       toast.error("Please fix the errors.");
//       return;
//     }
//     setLoading(true);

//     try {
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       if (!userData || !userData.id) {
//         throw new Error("User data not found. Please log in again.");
//       }

//       const payload = {
//         user_id: userData.id,
//         new_password: newPassword,
//       };

//       await api.post("auth/reset-password", payload);

//       await Swal.fire({
//         title: "Success!",
//         text: "Password changed successfully. You will be redirected to the login page.",
//         icon: "success",
//         timer: 2500,
//         showConfirmButton: false,
//       });

//       // Log out user and force a hard redirect to the login page
//       localStorage.removeItem("accessToken");
//       localStorage.removeItem("userData");
//       window.location.href = "/login"; // <-- CORRECTED REDIRECT

//     } catch (err) {
//       const errorMessage = err.response?.data?.detail || "Failed to reset password. Please try again.";
//       toast.error(errorMessage);
//       console.error("Reset Password Error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 120px)' }}>
//         <ToastContainer position="top-right" />
//         <div className="col-md-5 col-lg-4">
//             <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
//                 <h3 className="text-center mb-4">Reset Password</h3>

//                 <div className="mb-3 position-relative">
//                     <label className="form-label">New Password</label>
//                     <div className="input-group">
//                         <input type={showNewPassword ? "text" : "password"} className={`form-control ${errors.newPassword ? "is-invalid" : ""}`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"/>
//                         <span className="input-group-text" onClick={() => setShowNewPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showNewPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                     {errors.newPassword && <small className="text-danger">{errors.newPassword}</small>}
//                 </div>

//                 <div className="mb-4 position-relative">
//                     <label className="form-label">Confirm New Password</label>
//                     <div className="input-group">
//                         <input type={showConfirmPassword ? "text" : "password"} className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password"/>
//                         <span className="input-group-text" onClick={() => setShowConfirmPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showConfirmPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                      {errors.confirmPassword && <small className="text-danger">{errors.confirmPassword}</small>}
//                 </div>

//                 <button type="submit" className="btn btn-primary w-100" disabled={loading}>
//                     {loading ? <span className="spinner-border spinner-border-sm"></span> : "Submit"}
//                 </button>
//             </form>
//         </div>
//     </div>
//   );
// };

// export default ResetPassword;

//*--------------

// import React, { useState } from "react";
// import api from "../Apicalling/api";
// import Swal from "sweetalert2";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const ResetPassword = () => {
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const validateForm = () => {
//     const newErrors = {};
//     const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!newPassword) {
//       newErrors.newPassword = "New Password is required";
//     } else if (newPassword.length < 8) {
//       newErrors.newPassword = "Password must be at least 8 characters";
//     } else if (!passRegex.test(newPassword)) {
//       newErrors.newPassword = "Must be complex (upper, lower, num, special)";
//     }
//     if (confirmPassword !== newPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) {
//       toast.error("Please fix the errors.");
//       return;
//     }
//     setLoading(true);

//     try {
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       if (!userData || !userData.id) {
//         throw new Error("User data not found. Please log in again.");
//       }

//       const payload = {
//         user_id: userData.id,
//         new_password: newPassword,
//       };

//       await api.post("auth/reset-password", payload);

//       await Swal.fire({
//         title: "Success!",
//         text: "Password changed successfully. You will be redirected to the login page.",
//         icon: "success",
//         timer: 2500,
//         showConfirmButton: false,
//       });

//       // Log out user and force a HARD redirect to the login page
//       localStorage.removeItem("accessToken");
//       localStorage.removeItem("userData");
//       window.location.href = "/login"; // <-- Ensures a clean redirect

//     } catch (err) {
//       const errorMessage = err.response?.data?.detail || "Failed to reset password. Please try again.";
//       toast.error(errorMessage);
//       console.error("Reset Password Error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 120px)' }}>
//         <ToastContainer position="top-right" />
//         <div className="col-md-5 col-lg-4">
//             <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
//                 <h3 className="text-center mb-4">Reset Password</h3>

//                 <div className="mb-3 position-relative">
//                     <label className="form-label">New Password</label>
//                     <div className="input-group">
//                         <input type={showNewPassword ? "text" : "password"} className={`form-control ${errors.newPassword ? "is-invalid" : ""}`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"/>
//                         <span className="input-group-text" onClick={() => setShowNewPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showNewPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                     {errors.newPassword && <small className="text-danger">{errors.newPassword}</small>}
//                 </div>

//                 <div className="mb-4 position-relative">
//                     <label className="form-label">Confirm New Password</label>
//                     <div className="input-group">
//                         <input type={showConfirmPassword ? "text" : "password"} className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password"/>
//                         <span className="input-group-text" onClick={() => setShowConfirmPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showConfirmPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                      {errors.confirmPassword && <small className="text-danger">{errors.confirmPassword}</small>}
//                 </div>

//                 <button type="submit" className="btn btn-primary w-100" disabled={loading}>
//                     {loading ? <span className="spinner-border spinner-border-sm"></span> : "Submit"}
//                 </button>
//             </form>
//         </div>
//     </div>
//   );
// };

// export default ResetPassword;

//*   common logout function for passwprd change and header.

// import React, { useState } from "react";
// import Swal from "sweetalert2";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import api from "../Apicalling/api";
// import { logout } from "../Apicalling/authService"; // <-- IMPORT the shared function

// const ResetPassword = () => {
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const validateForm = () => {
//     const newErrors = {};
//     const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!newPassword) {
//       newErrors.newPassword = "New Password is required";
//     } else if (newPassword.length < 8) {
//       newErrors.newPassword = "Password must be at least 8 characters";
//     } else if (!passRegex.test(newPassword)) {
//       newErrors.newPassword = "Must be complex (upper, lower, num, special)";
//     }
//     if (confirmPassword !== newPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) {
//       toast.error("Please fix the errors.");
//       return;
//     }
//     setLoading(true);

//     try {
//       const userData = JSON.parse(localStorage.getItem("userData"));
//       if (!userData || !userData.id) {
//         throw new Error("User data not found. Please log in again.");
//       }

//       const payload = {
//         user_id: userData.id,
//         new_password: newPassword,
//       };

//       await api.post("auth/reset-password", payload);

//       await Swal.fire({
//         title: "Success!",
//         text: "Password changed successfully. You will now be logged out.",
//         icon: "success",
//         timer: 2500,
//         showConfirmButton: false,
//       });

//       // --- CORRECTED LOGOUT PROCESS ---
//       // Call the shared, robust logout function.
//       await logout();

//     } catch (err) {
//       const errorMessage = err.response?.data?.detail || "Failed to reset password. Please try again.";
//       toast.error(errorMessage);
//       console.error("Reset Password Error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 120px)' }}>
//         <ToastContainer position="top-right" />
//         <div className="col-md-5 col-lg-4">
//             <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
//                 <h3 className="text-center mb-4">Reset Password</h3>
//                 {/* ... The rest of your JSX form remains the same ... */}
//                  <div className="mb-3 position-relative">
//                     <label className="form-label">New Password</label>
//                     <div className="input-group">
//                         <input type={showNewPassword ? "text" : "password"} className={`form-control ${errors.newPassword ? "is-invalid" : ""}`} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password"/>
//                         <span className="input-group-text" onClick={() => setShowNewPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showNewPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                     {errors.newPassword && <small className="text-danger">{errors.newPassword}</small>}
//                 </div>

//                 <div className="mb-4 position-relative">
//                     <label className="form-label">Confirm New Password</label>
//                     <div className="input-group">
//                         <input type={showConfirmPassword ? "text" : "password"} className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password"/>
//                         <span className="input-group-text" onClick={() => setShowConfirmPassword(s => !s)} style={{cursor: "pointer"}}>
//                             <i className={`bx ${showConfirmPassword ? 'bx-hide' : 'bx-show'}`}></i>
//                         </span>
//                     </div>
//                      {errors.confirmPassword && <small className="text-danger">{errors.confirmPassword}</small>}
//                 </div>

//                 <button type="submit" className="btn btn-primary w-100" disabled={loading}>
//                     {loading ? <span className="spinner-border spinner-border-sm"></span> : "Submit"}
//                 </button>
//             </form>
//         </div>
//     </div>
//   );
// };

// export default ResetPassword;

//*------------------

import React, { useState } from "react";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../Apicalling/api";
import "../styles/ResetPassword.css";
import { logout } from "../Apicalling/authService";
import Footer from "../Components/Footer";
const ResetPassword = () => {
  // ... state variables remain the same ...
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    const passRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!newPassword) {
      newErrors.newPassword = "New Password is required";
    } else if (newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters";
    } else if (!passRegex.test(newPassword)) {
      newErrors.newPassword = "Must be complex (upper, lower, num, special)";
    }
    if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the errors.");
      return;
    }
    setLoading(true);

    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (!userData || !userData.id) {
        throw new Error("User data not found. Please log in again.");
      }

      const payload = {
        user_id: userData.id,
        new_password: newPassword,
      };

      await api.post("auth/reset-password", payload);

      await Swal.fire({
        title: "Success!",
        text: "Password changed successfully. You will now be logged out.",
        icon: "success",
        timer: 2500,
        showConfirmButton: false,
      });

      // --- CORRECTED LOGOUT PROCESS ---
      await logout();
    } catch (err) {
      const errorMessage =
        err.response?.data?.detail ||
        "Failed to reset password. Please try again.";
      toast.error(errorMessage);
      console.error("Reset Password Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-bg-image">
      <div
        className="d-flex justify-content-center align-items-center "
        style={{ minHeight: "calc(100vh - 120px)" }}
      >
        <ToastContainer position="top-right" />
        <div className="col-md-5 col-lg-3">
          <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
            <div className="reseticon">
              <i className="bx bx-reset"></i>
            </div>
            <h4 className="text-center mb-4">Reset Password</h4>

            <div className="mb-3 position-relative">
              <label className="form-label fs-12 fw-bold">New Password</label>
              <div className="input-group">
                <input
                  type={showNewPassword ? "text" : "password"}
                  className={`form-control  form-control-sm${
                    errors.newPassword ? "is-invalid" : ""
                  }`}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <span
                  className="input-group-text"
                  onClick={() => setShowNewPassword((s) => !s)}
                  style={{ cursor: "pointer" }}
                >
                  <i
                    className={`bx ${showNewPassword ? "bx-hide" : "bx-show"}`}
                  ></i>
                </span>
              </div>
              {errors.newPassword && (
                <small className="text-danger">{errors.newPassword}</small>
              )}
            </div>

            <div className="mb-4 position-relative">
              <label className="form-label fs-12 fw-bold">
                Confirm New Password
              </label>
              <div className="input-group">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className={`form-control  form-control-sm ${
                    errors.confirmPassword ? "is-invalid" : ""
                  }`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <span
                  className="input-group-text"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  style={{ cursor: "pointer" }}
                >
                  <i
                    className={`bx ${
                      showConfirmPassword ? "bx-hide" : "bx-show"
                    }`}
                  ></i>
                </span>
              </div>
              {errors.confirmPassword && (
                <small className="text-danger">{errors.confirmPassword}</small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-sm w-100"
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm"></span>
              ) : (
                "Update"
              )}
            </button>
          </form>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default ResetPassword;
