//*   fixing the excel and pdf isue.

// import React, { useState, useEffect, useMemo } from "react";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import Select from "react-select";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import Footer from "../Components/Footer";

// const UserCreation = () => {
//   // Main component state
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [allUsers, setAllUsers] = useState([]);
//   const [roleOptions, setRoleOptions] = useState([]);
//   const [rolesLoading, setRolesLoading] = useState(true);

//   // Form states
//   const [username, setUsername] = useState("");
//   const [userIdentification, setUserIdentification] = useState("");
//   const [companyName, setCompanyName] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [selectedRoles, setSelectedRoles] = useState([]);
//   const [errors, setErrors] = useState({});
//   const [passwordStrength, setPasswordStrength] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");

//   // Pagination state
//   const [page, setPage] = useState(1);
//   const limit = 10;

//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     const date = new Date(dateString);
//     if (isNaN(date)) return "N/A";
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}-${month}-${year}`;
//   };

//   const fetchInitialData = async () => {
//     setLoading(true);
//     setRolesLoading(true);
//     try {
//       const [usersResponse, rolesResponse] = await Promise.all([
//         api.get("/user/users"),
//         api.get("/roles"),
//       ]);
//       if (usersResponse.data.status === "success") {
//         setAllUsers(usersResponse.data.data);
//       } else {
//         toast.error("Failed to fetch users.");
//       }
//       if (rolesResponse.data.status === "success") {
//         const options = rolesResponse.data.roles.map((role) => ({
//           value: role.id,
//           label: role.name,
//         }));
//         setRoleOptions(options);
//       } else {
//         toast.error("Failed to fetch roles.");
//       }
//     } catch (error) {
//       toast.error("Failed to load initial data.");
//     } finally {
//       setLoading(false);
//       setRolesLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchInitialData();
//   }, []);

//   const searchedUsers = useMemo(() => {
//     const s = searchTerm.trim().toLowerCase();
//     if (!s) return allUsers;
//     return allUsers.filter((user) =>
//       Object.values(user).some((value) =>
//         String(value).toLowerCase().includes(s)
//       )
//     );
//   }, [allUsers, searchTerm]);

//   const { paginatedUsers, totalItems, totalPages, startItem, endItem } =
//     useMemo(() => {
//       const total = searchedUsers.length;
//       const pages = Math.ceil(total / limit);
//       const startIndex = (page - 1) * limit;
//       return {
//         paginatedUsers: searchedUsers.slice(startIndex, startIndex + limit),
//         totalItems: total,
//         totalPages: pages > 0 ? pages : 1,
//         startItem: total === 0 ? 0 : startIndex + 1,
//         endItem: Math.min(startIndex + limit, total),
//       };
//     }, [searchedUsers, page, limit]);

//   useEffect(() => {
//     if (page > totalPages) {
//       setPage(1);
//     }
//   }, [totalPages, page]);

//   const validateForm = () => {
//     const newErrors = {};
//     if (!username.trim() || username.length < 3)
//       newErrors.username = "Username is required (min 3 chars)";
//     if (!userIdentification.trim())
//       newErrors.userIdentification = "User ID is required";
//     if (!companyName.trim()) newErrors.companyName = "Company Name is required";
//     if (!/^\d{10}$/.test(phoneNumber))
//       newErrors.phoneNumber = "Phone must be exactly 10 digits";
//     if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
//       newErrors.email = "Invalid email format";
//     if (selectedRoles.length === 0)
//       newErrors.selectedRoles = "At least one role is required";
//     const passRegex =
//       /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!password) newErrors.password = "Password is required";
//     else if (password.length < 8)
//       newErrors.password = "Password must be at least 8 chars";
//     else if (!passRegex.test(password))
//       newErrors.password = "Complex password required";
//     if (confirmPassword !== password)
//       newErrors.confirmPassword = "Passwords do not match";
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // --- FORM HANDLERS ---
//   const handleSubmit = async () => {
//     if (!validateForm()) {
//       toast.error("Please fill the fileds before submitting.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = {
//         username,
//         email,
//         password,
//         phone_number: phoneNumber,
//         company_name: companyName,
//         user_identification: userIdentification,
//         role_names: selectedRoles.map((role) => role.label), // Pass an array of role names
//       };
//       await api.post("/auth/register", payload);
//       toast.success("User created successfully!");
//       handleReset();
//       fetchInitialData();
//     } catch (error) {
//       if (error.response?.data?.detail) {
//         toast.error(error.response.data.detail);
//       } else {
//         toast.error("Failed to create user. Please try again.");
//       }
//       console.error("Create User Error:", error);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleReset = () => {
//     setUsername("");
//     setUserIdentification("");
//     setCompanyName("");
//     setPhoneNumber("");
//     setEmail("");
//     setPassword("");
//     setConfirmPassword("");
//     setSelectedRoles([]);
//     setErrors({});
//     setPasswordStrength("");
//   };
//   const handlePageChange = (newPage) => {
//     if (newPage >= 1 && newPage <= totalPages) {
//       setPage(newPage);
//     }
//   };

//   const renderPageNumbers = () => {
//     const pages = [];
//     if (totalPages <= 5) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else {
//       pages.push(1);
//       if (page > 3) pages.push("...");
//       if (page > 2) pages.push(page - 1);
//       if (page !== 1 && page !== totalPages) pages.push(page);
//       if (page < totalPages - 1) pages.push(page + 1);
//       if (page < totalPages - 2) pages.push("...");
//       pages.push(totalPages);
//     }
//     const uniquePages = [...new Set(pages)];
//     return uniquePages.map((p, index) =>
//       p === "..." ? (
//         <button
//           key={`dots-${index}`}
//           className="btn btn-outline-primary btn-sm"
//           disabled
//         >
//           ...
//         </button>
//       ) : (
//         <button
//           key={p}
//           className={`btn btn-sm ${
//             p === page ? "btn-primary" : "btn-outline-primary"
//           }`}
//           onClick={() => handlePageChange(p)}
//         >
//           {p}
//         </button>
//       )
//     );
//   };

//   // *** FIX IS HERE: dataForExport now uses paginatedUsers ***
//   const dataForExport = useMemo(
//     () =>
//       paginatedUsers.map((u, index) => ({
//         SNo: (page - 1) * limit + index + 1, // Correct S.No for the current page
//         UserID: u.user_identification,
//         UserName: u.username,
//         Email: u.email,
//         CompanyName: u.company_name,
//         PhoneNo: u.phone_number,
//         Role: u.role_name,
//         CreatedDate: formatDate(u.created_at),
//       })),
//     [paginatedUsers, page, limit]
//   );

//   const handleExportExcel = () => {
//     const worksheet = XLSX.utils.json_to_sheet(dataForExport);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
//     const excelBuffer = XLSX.write(workbook, {
//       bookType: "xlsx",
//       type: "array",
//     });
//     const data = new Blob([excelBuffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
//     });
//     saveAs(
//       data,
//       `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.xlsx`
//     );
//   };

//   const handleExportPDF = () => {
//     const doc = new jsPDF();
//     doc.text(`User Details Report - Page ${page}`, 20, 10);
//     autoTable(doc, {
//       head: [
//         [
//           "S.No",
//           "User ID",
//           "User Name",
//           "Email",
//           "Company Name",
//           "Phone No",
//           "Role",
//           "Created Date",
//         ],
//       ],
//       body: dataForExport.map((u) => [
//         u.SNo,
//         u.UserID,
//         u.UserName,
//         u.Email,
//         u.CompanyName,
//         u.PhoneNo,
//         u.Role,
//         u.CreatedDate,
//       ]),
//     });
//     doc.save(
//       `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.pdf`
//     );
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
//   const checkPasswordStrength = (value) => {
//     let strength = "";
//     if (!value) strength = "";
//     else if (value.length < 8) strength = "Poor";
//     else if (
//       /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(
//         value
//       )
//     )
//       strength = "Strong";
//     else if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value))
//       strength = "Good";
//     else strength = "Normal";
//     setPasswordStrength(strength);
//   };
//   return (
//     <div className="dashboard-container  mb-5">
//       <div className=" p-3 mb-5">
//         <ToastContainer
//           position="top-right"
//           autoClose={3000}
//           hideProgressBar={false}
//         />

//         <div className="card1  border-0 mb-3 ">
//           <div
//             className="card-header py-2 px-3 bgs-primary text-white"
//             style={{
//               color: "#fff",
//               fontWeight: "600",
//               fontSize: "15px",
//               borderTopLeftRadius: "6px",
//               borderTopRightRadius: "6px",
//             }}
//           >
//             <h6 className="mb-0 fs-14 fw-bold">
//               <i className="bx bxs-user-plus me-2"></i> User Creation Form
//             </h6>
//           </div>
//           <div className="card-body p-3 border">
//             <div className="row">
//               {/* Row 1 */}
//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">User Name</label>
//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.username ? "is-invalid" : ""
//                   }`}
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   placeholder="Enter Name"
//                 />
//                 {errors.username && (
//                   <div className="validation-tooltip">{errors.username}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">User ID</label>
//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.userIdentification ? "is-invalid" : ""
//                   }`}
//                   value={userIdentification}
//                   onChange={(e) => setUserIdentification(e.target.value)}
//                   placeholder="Enter User ID"
//                 />
//                 {errors.userIdentification && (
//                   <div className="validation-tooltip">
//                     {errors.userIdentification}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Company Name</label>
//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.companyName ? "is-invalid" : ""
//                   }`}
//                   value={companyName}
//                   onChange={(e) => setCompanyName(e.target.value)}
//                   placeholder="Enter Company"
//                 />
//                 {errors.companyName && (
//                   <div className="validation-tooltip">{errors.companyName}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Email</label>
//                 <input
//                   type="email"
//                   className={`form-control form-control-sm ${
//                     errors.email ? "is-invalid" : ""
//                   }`}
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Enter Email"
//                 />
//                 {errors.email && (
//                   <div className="validation-tooltip">{errors.email}</div>
//                 )}
//               </div>

//               {/* Row 2 */}
//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Phone Number</label>
//                 <input
//                   type="text"
//                   maxLength="10"
//                   className={`form-control form-control-sm ${
//                     errors.phoneNumber ? "is-invalid" : ""
//                   }`}
//                   value={phoneNumber}
//                   onChange={(e) =>
//                     setPhoneNumber(e.target.value.replace(/\D/g, ""))
//                   }
//                   placeholder="Enter 10-digit number"
//                 />
//                 {errors.phoneNumber && (
//                   <div className="validation-tooltip">{errors.phoneNumber}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Roles</label>
//                 <Select
//                   options={roleOptions}
//                   isMulti
//                   value={selectedRoles}
//                   onChange={setSelectedRoles}
//                   isLoading={rolesLoading}
//                   className={`react-select-container ${
//                     errors.selectedRoles ? "is-invalid" : ""
//                   }`}
//                   classNamePrefix="react-select"
//                   placeholder="Select Role(s)"
//                   styles={customSelectStyles}
//                 />
//                 {errors.selectedRoles && (
//                   <div className="validation-tooltip">
//                     {errors.selectedRoles}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Password</label>
//                 <div className="input-group input-group-sm">
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     autoComplete="new-password"
//                     className={`form-control form-control-sm ${
//                       errors.password ? "is-invalid" : ""
//                     }`}
//                     value={password}
//                     onChange={(e) => {
//                       setPassword(e.target.value);
//                       checkPasswordStrength(e.target.value);
//                     }}
//                     placeholder="Enter Password"
//                   />
//                   <span
//                     className="input-group-text"
//                     onClick={() => setShowPassword(!showPassword)}
//                     style={{ cursor: "pointer" }}
//                   >
//                     <i
//                       className={`bx ${showPassword ? "bx-hide" : "bx-show"}`}
//                     ></i>
//                   </span>
//                 </div>
//                 {errors.password && (
//                   <div className="validation-tooltip">{errors.password}</div>
//                 )}
//                 {password && !errors.password && (
//                   <div
//                     className={`password-strength-indicator d-flex align-items-center gap-1 mt-1 px-2 py-1 rounded ${passwordStrength.toLowerCase()}`}
//                     style={{ fontSize: "12px", fontWeight: "500" }}
//                   >
//                     <i
//                       className={`bx me-1 ${
//                         passwordStrength === "Poor"
//                           ? "bx-x-circle"
//                           : passwordStrength === "Normal"
//                           ? "bx-error-circle"
//                           : passwordStrength === "Good"
//                           ? "bx-check-circle"
//                           : "bx-shield-quarter"
//                       }`}
//                     ></i>
//                     {passwordStrength}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">
//                   Confirm Password
//                 </label>
//                 <div className="input-group input-group-sm">
//                   <input
//                     type={showConfirmPassword ? "text" : "password"}
//                     autoComplete="new-password"
//                     className={`form-control form-control-sm ${
//                       errors.confirmPassword ? "is-invalid" : ""
//                     }`}
//                     value={confirmPassword}
//                     onChange={(e) => setConfirmPassword(e.target.value)}
//                     placeholder="Confirm Password"
//                   />
//                   <span
//                     className="input-group-text"
//                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                     style={{ cursor: "pointer" }}
//                   >
//                     <i
//                       className={`bx ${
//                         showConfirmPassword ? "bx-hide" : "bx-show"
//                       }`}
//                     ></i>
//                   </span>
//                 </div>
//                 {errors.confirmPassword && (
//                   <div className="validation-tooltip">
//                     {errors.confirmPassword}
//                   </div>
//                 )}
//               </div>

//               <div className="col-12 d-flex justify-content-end mt-3">
//                 <button
//                   className="btn btn-primary btn-sm"
//                   onClick={handleSubmit}
//                   disabled={submitting}
//                 >
//                   {submitting ? (
//                     <span className="spinner-border spinner-border-sm"></span>
//                   ) : (
//                     "Submit"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="card mt-3">
//           <div className="d-flex justify-content-between align-items-center mb-2">
//             {/* <h5 className="mb-0">Existing Users</h5> */}
//             <div className="d-flex align-items-center gap-2">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm"
//               >
//                 <i className="bx bxs-spreadsheet me-1"></i> Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm"
//               >
//                 <i className="bx bxs-file-pdf me-1"></i> PDF
//               </button>
//             </div>
//             <div>
//               <div style={{ minWidth: 220 }}>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search users..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="table-responsive">
//             <table className="table table-bordered table-striped table-hover mb-0">
//               <thead className="table-dark">
//                 <tr>
//                   <th>S.No</th>
//                   <th>User ID</th>
//                   <th>User Name</th>
//                   <th>Email</th>
//                   <th>Company Name</th>
//                   <th>Phone No</th>
//                   <th>Role</th>
//                   <th>Created Date</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan="8" className="text-center py-4">
//                       <img
//                         src={LoaderGif}
//                         alt="Loading..."
//                         style={{ height: "40px" }}
//                       />
//                     </td>
//                   </tr>
//                 ) : paginatedUsers.length > 0 ? (
//                   paginatedUsers.map((user, index) => (
//                     <tr key={user.id}>
//                       <td>{(page - 1) * limit + index + 1}</td>
//                       <td>{user.user_identification}</td>
//                       <td>{user.username}</td>
//                       <td>{user.email}</td>
//                       <td>{user.company_name}</td>
//                       <td>{user.phone_number}</td>
//                       <td>{user.role_name}</td>
//                       <td>{formatDate(user.created_at)}</td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="8" className="text-center text-muted py-4">
//                       No users found.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>

//             {totalItems > 0 && (
//               <div className="d-flex justify-content-between align-items-center">
//                 <div className="text-muted fs-13">
//                   {totalItems === 0
//                     ? "No items"
//                     : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
//                 </div>
//                 {totalPages > 0 && (
//                   <div className="d-flex justify-content-center mt-3">
//                     <div className="btn-group" role="group">
//                       <button
//                         className="btn btn-outline-primary btn-sm"
//                         disabled={page === 1}
//                         onClick={() => handlePageChange(page - 1)}
//                       >
//                         Previous
//                       </button>
//                       {renderPageNumbers()}
//                       <button
//                         className="btn btn-outline-primary btn-sm"
//                         disabled={page === totalPages}
//                         onClick={() => handlePageChange(page + 1)}
//                       >
//                         Next
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// };

// export default UserCreation;

//*----------

// import React, { useState, useEffect, useMemo } from "react";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import Select from "react-select";
// import api from "../Apicalling/api";
// import LoaderGif from "../assets/images/loading.gif";
// import Footer from "../Components/Footer";

// const UserCreation = () => {
//   // Main component state
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [allUsers, setAllUsers] = useState([]);
//   const [roleOptions, setRoleOptions] = useState([]);
//   const [rolesLoading, setRolesLoading] = useState(true);
//   const [districtOptions, setDistrictOptions] = useState([]);
//   const [stagesOptions, setStagesOptions] = useState([]);
//   const [districtsLoading, setDistrictsLoading] = useState(true);
//   const [stagesLoading, setStagesLoading] = useState(true);

//   // --- NEW STATE for download button ---
//   const [downloading, setDownloading] = useState(false);

//   // Form states
//   const [username, setUsername] = useState("");
//   const [userIdentification, setUserIdentification] = useState("");
//   const [loggedUser, setLoggedUser] = useState(null);
//   const [companyName, setCompanyName] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [selectedRoles, setSelectedRoles] = useState([]);
//   const [selectedDistricts, setSelectedDistricts] = useState([]);
//   const [selectedStages, setSelectedStages] = useState([]);
//   const [errors, setErrors] = useState({});
//   const [passwordStrength, setPasswordStrength] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");

//   // Pagination state
//   const [page, setPage] = useState(1);
//   const limit = 10;

//   // --- NEW useEffect: Get company name dynamically from login data ---
//   useEffect(() => {
//     const storedUser = localStorage.getItem("userData");
//     if (storedUser) {
//       const user = JSON.parse(storedUser);
//       setLoggedUser(user);

//       // If NOT admin → autofill company name
//       if (user.username?.toLowerCase() !== "admin") {
//         setCompanyName(user.company_name || "");
//       }
//     }
//   }, []);

//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     const date = new Date(dateString);
//     if (isNaN(date)) return "N/A";
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}-${month}-${year}`;
//   };

//   const fetchInitialData = async () => {
//     setLoading(true);
//     setRolesLoading(true);
//     setDistrictsLoading(true);
//     setStagesLoading(true);
//     try {
//       const [usersResponse, rolesResponse, districtsResponse, stagesResponse] =
//         await Promise.all([
//           api.get("/user/users"),
//           api.get("/roles"),
//           api.get("/district/list"),
//           api.get("/stages"),
//         ]);
//       if (usersResponse.data.status === "success") {
//         setAllUsers(usersResponse.data.data);
//       } else {
//         toast.error("Failed to fetch users.");
//       }
//       if (rolesResponse.data.status === "success") {
//         const options = rolesResponse.data.roles.map((role) => ({
//           value: role.id,
//           label: role.name,
//         }));
//         setRoleOptions(options);
//       } else {
//         toast.error("Failed to fetch roles.");
//       }
//       if (districtsResponse.data && districtsResponse.data.length > 0) {
//         const options = districtsResponse.data.map((district) => ({
//           value: district.id,
//           label: district.name,
//         }));
//         setDistrictOptions(options);
//       } else {
//         toast.error("Failed to fetch districts.");
//       }
//       if (stagesResponse.data.status === "success") {
//         const options = stagesResponse.data.data.map((stage) => ({
//           value: stage.stage_key,
//           label: stage.name,
//         }));
//         setStagesOptions(options);
//       } else {
//         toast.error("Failed to fetch stages.");
//       }
//     } catch (error) {
//       toast.error("Failed to load initial data.");
//     } finally {
//       setLoading(false);
//       setRolesLoading(false);
//       setDistrictsLoading(false);
//       setStagesLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchInitialData();
//   }, []);

//   const searchedUsers = useMemo(() => {
//     const s = searchTerm.trim().toLowerCase();
//     if (!s) return allUsers;
//     return allUsers.filter((user) =>
//       Object.values(user).some((value) =>
//         String(value).toLowerCase().includes(s)
//       )
//     );
//   }, [allUsers, searchTerm]);

//   const { paginatedUsers, totalItems, totalPages, startItem, endItem } =
//     useMemo(() => {
//       const total = searchedUsers.length;
//       const pages = Math.ceil(total / limit);
//       const startIndex = (page - 1) * limit;
//       return {
//         paginatedUsers: searchedUsers.slice(startIndex, startIndex + limit),
//         totalItems: total,
//         totalPages: pages > 0 ? pages : 1,
//         startItem: total === 0 ? 0 : startIndex + 1,
//         endItem: Math.min(startIndex + limit, total),
//       };
//     }, [searchedUsers, page, limit]);

//   useEffect(() => {
//     if (page > totalPages) {
//       setPage(1);
//     }
//   }, [totalPages, page]);

//   const validateForm = () => {
//     const newErrors = {};
//     if (!username.trim() || username.length < 3)
//       newErrors.username = "Username is required (min 3 chars)";
//     if (!userIdentification.trim())
//       newErrors.userIdentification = "User ID is required";
//     if (!companyName.trim()) newErrors.companyName = "Company Name is required";
//     if (!/^\d{10}$/.test(phoneNumber))
//       newErrors.phoneNumber = "Phone must be exactly 10 digits";
//     if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
//       newErrors.email = "Invalid email format";
//     if (selectedRoles.length === 0)
//       newErrors.selectedRoles = "At least one role is required";
//     if (selectedStages.length === 0)
//       newErrors.selectedStages = "At least one stage is required";
//     if (selectedDistricts.length === 0)
//       newErrors.selectedDistricts = "At least one district is required";
//     const passRegex =
//       /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
//     if (!password) newErrors.password = "Password is required";
//     else if (password.length < 8)
//       newErrors.password = "Password must be at least 8 chars";
//     else if (!passRegex.test(password))
//       newErrors.password = "Complex password required";
//     if (confirmPassword !== password)
//       newErrors.confirmPassword = "Passwords do not match";
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) {
//       // toast.error("Please fill all fields correctly before submitting.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = {
//         username,
//         email,
//         password,
//         phone_number: phoneNumber,
//         company_name: companyName, // <-- Include dynamic company name
//         user_identification: userIdentification,
//         role_names: selectedRoles.map((role) => role.label),
//         stage_keys: selectedStages.map((stage) => stage.value),
//         district_ids: selectedDistricts.map((district) => district.value),
//       };
//       await api.post("/auth/register", payload);
//       toast.success("User created successfully!");
//       handleReset();
//       fetchInitialData();
//     } catch (error) {
//       if (error.response?.data?.detail) {
//         toast.error(error.response.data.detail);
//       } else {
//         toast.error("Failed to create user. Please try again.");
//       }
//       console.error("Create User Error:", error);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleReset = () => {
//     setUsername("");
//     setUserIdentification("");
//     setPhoneNumber("");
//     setEmail("");
//     setPassword("");
//     setConfirmPassword("");
//     setSelectedRoles([]);
//     setSelectedDistricts([]);
//     setSelectedStages([]);
//     setErrors({});
//     setPasswordStrength("");
//   };

//   const handlePageChange = (newPage) => {
//     if (newPage >= 1 && newPage <= totalPages) {
//       setPage(newPage);
//     }
//   };

//   const renderPageNumbers = () => {
//     const pages = [];
//     if (totalPages <= 5) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else {
//       pages.push(1);
//       if (page > 3) pages.push("...");
//       if (page > 2) pages.push(page - 1);
//       if (page !== 1 && page !== totalPages) pages.push(page);
//       if (page < totalPages - 1) pages.push(page + 1);
//       if (page < totalPages - 2) pages.push("...");
//       pages.push(totalPages);
//     }
//     const uniquePages = [...new Set(pages)];
//     return uniquePages.map((p, index) =>
//       p === "..." ? (
//         <button
//           key={`dots-${index}`}
//           className="btn btn-outline-primary btn-sm"
//           disabled
//         >
//           ...
//         </button>
//       ) : (
//         <button
//           key={p}
//           className={`btn btn-sm ${
//             p === page ? "btn-primary" : "btn-outline-primary"
//           }`}
//           onClick={() => handlePageChange(p)}
//         >
//           {p}
//         </button>
//       )
//     );
//   };

//   const dataForExport = useMemo(
//     () =>
//       paginatedUsers.map((u, index) => ({
//         SNo: (page - 1) * limit + index + 1,
//         UserID: u.user_identification,
//         UserName: u.username,
//         Email: u.email,
//         CompanyName: u.company_name,
//         PhoneNo: u.phone_number,
//         Role: u.role_name,
//         CreatedDate: formatDate(u.created_at),
//       })),
//     [paginatedUsers, page, limit]
//   );

//   const handleExportExcel = () => {
//     const worksheet = XLSX.utils.json_to_sheet(dataForExport);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
//     const excelBuffer = XLSX.write(workbook, {
//       bookType: "xlsx",
//       type: "array",
//     });
//     const data = new Blob([excelBuffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
//     });
//     saveAs(
//       data,
//       `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.xlsx`
//     );
//   };

//   const handleExportPDF = () => {
//     const doc = new jsPDF();
//     doc.text(`User Details Report - Page ${page}`, 20, 10);
//     autoTable(doc, {
//       head: [
//         [
//           "S.No",
//           "User ID",
//           "User Name",
//           "Email",
//           "Company Name",
//           "Phone No",
//           "Role",
//           "Created Date",
//         ],
//       ],
//       body: dataForExport.map((u) => [
//         u.SNo,
//         u.UserID,
//         u.UserName,
//         u.Email,
//         u.CompanyName,
//         u.PhoneNo,
//         u.Role,
//         u.CreatedDate,
//       ]),
//     });
//     doc.save(
//       `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.pdf`
//     );
//   };

//   const handleDownloadReport = async () => {
//     setDownloading(true);
//     toast.info("Your download is starting...");
//     try {
//       const response = await api.get("/user-vehicle-report/download", {
//         responseType: "blob",
//       });

//       const blob = new Blob([response.data], {
//         type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//       });
//       const fileName = `OEM's Status Report ${
//         new Date().toISOString().split("T")[0]
//       }.xlsx`;
//       saveAs(blob, fileName);

//       toast.success("OEM's Status Report downloaded successfully!");
//     } catch (error) {
//       console.error("Download Error:", error);
//       toast.error("Failed to download the report. Please try again.");
//     } finally {
//       setDownloading(false);
//     }
//   };

//   const customSelectStyles = {
//     control: (provided, state) => ({
//       ...provided,
//       minHeight: 28,
//       height:
//         state.selectProps.isMulti &&
//         state.selectProps.value &&
//         state.selectProps.value.length > 0
//           ? "auto"
//           : 28,
//       overflow: "hidden",
//     }),
//     valueContainer: (provided, state) => ({
//       ...provided,
//       height: "auto",
//       padding: "2px 6px",
//       overflowY:
//         state.selectProps.isMulti &&
//         state.selectProps.value &&
//         state.selectProps.value.length > 3
//           ? "auto"
//           : "visible",
//       maxHeight: 100,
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
//       padding: "4px 8px",
//       lineHeight: "16px",
//     }),
//     menu: (p) => ({
//       ...p,
//       zIndex: 9999,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//     menuList: (p) => ({
//       ...p,
//       maxHeight: 120,
//       paddingTop: 0,
//       paddingBottom: 0,
//     }),
//     placeholder: (provided) => ({
//       ...provided,
//       fontSize: 12,
//     }),
//   };

//   const checkPasswordStrength = (value) => {
//     let strength = "";
//     if (!value) strength = "";
//     else if (value.length < 8) strength = "Poor";
//     else if (
//       /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(
//         value
//       )
//     )
//       strength = "Strong";
//     else if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value))
//       strength = "Good";
//     else strength = "Normal";
//     setPasswordStrength(strength);
//   };

//   return (
//     <div className="dashboard-container  mb-5">
//       <div className=" p-3 mb-5">
//         <ToastContainer
//           position="top-right"
//           autoClose={3000}
//           hideProgressBar={false}
//         />

//         <div className="card1  border-0 mb-3 ">
//           <div
//             className="card-header py-2 px-3 bgs-primary text-white"
//             style={{
//               color: "#fff",
//               fontWeight: "600",
//               fontSize: "15px",
//               borderTopLeftRadius: "6px",
//               borderTopRightRadius: "6px",
//             }}
//           >
//             <h6 className="mb-0 fs-14 fw-bold">
//               <i className="bx bxs-user-plus me-2"></i> User Creation Form
//             </h6>
//           </div>
//           <div className="card-body p-3 border">
//             <div className="row">
//               {/* Row 1: User Name, User ID, Company Name, Email */}
//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">User Name</label>
//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.username ? "is-invalid" : ""
//                   }`}
//                   value={username}
//                   onChange={(e) => {
//                     setUsername(e.target.value);
//                     setErrors((prev) => ({
//                       ...prev,
//                       username: "",
//                     }));
//                   }}
//                   placeholder="Enter Name"
//                 />
//                 {errors.username && (
//                   <div className="validation-tooltip">{errors.username}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">User ID</label>
//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.userIdentification ? "is-invalid" : ""
//                   }`}
//                   value={userIdentification}
//                   onChange={(e) => {
//                     setUserIdentification(e.target.value);
//                     setErrors((prev) => ({
//                       ...prev,
//                       userIdentification: "",
//                     }));
//                   }}
//                   placeholder="Enter User ID"
//                 />
//                 {errors.userIdentification && (
//                   <div className="validation-tooltip">
//                     {errors.userIdentification}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Company Name</label>

//                 <input
//                   type="text"
//                   autoComplete="off"
//                   className={`form-control form-control-sm ${
//                     errors.companyName ? "is-invalid" : ""
//                   }`}
//                   value={companyName}
//                   disabled={loggedUser?.username?.toLowerCase() !== "admin"}
//                   onChange={(e) => {
//                     if (loggedUser?.username?.toLowerCase() === "admin") {
//                       setCompanyName(e.target.value);
//                       setErrors((prev) => ({
//                         ...prev,
//                         companyName: "",
//                       }));
//                     }
//                   }}
//                   placeholder={
//                     loggedUser?.username?.toLowerCase() === "admin"
//                       ? "Enter Company Name"
//                       : ""
//                   }
//                 />

//                 {errors.companyName && (
//                   <div className="validation-tooltip">{errors.companyName}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Email</label>
//                 <input
//                   type="email"
//                   className={`form-control form-control-sm ${
//                     errors.email ? "is-invalid" : ""
//                   }`}
//                   value={email}
//                   onChange={(e) => {
//                     setEmail(e.target.value);
//                     setErrors((prev) => ({
//                       ...prev,
//                       email: "",
//                     }));
//                   }}
//                   placeholder="Enter Email"
//                 />
//                 {errors.email && (
//                   <div className="validation-tooltip">{errors.email}</div>
//                 )}
//               </div>
//             </div>

//             <div className="row">
//               {/* Row 2: Phone Number, Stage Key, Roles, District */}
//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Phone Number</label>
//                 <input
//                   type="text"
//                   maxLength="10"
//                   className={`form-control form-control-sm ${
//                     errors.phoneNumber ? "is-invalid" : ""
//                   }`}
//                   value={phoneNumber}
//                   onChange={(e) => {
//                     setPhoneNumber(e.target.value.replace(/\D/g, ""));
//                     setErrors((prev) => ({
//                       ...prev,
//                       phoneNumber: "",
//                     }));
//                   }}
//                   placeholder="Enter 10-digit number"
//                 />
//                 {errors.phoneNumber && (
//                   <div className="validation-tooltip">{errors.phoneNumber}</div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Stage Key</label>
//                 <Select
//                   options={stagesOptions}
//                   isMulti
//                   value={selectedStages}
//                   onChange={(selected) => {
//                     setSelectedStages(selected);
//                     setErrors((prev) => ({
//                       ...prev,
//                       selectedStages: "",
//                     }));
//                   }}
//                   isLoading={stagesLoading}
//                   className={`react-select-container ${
//                     errors.selectedStages ? "is-invalid" : ""
//                   }`}
//                   classNamePrefix="react-select"
//                   placeholder="Select Stage(s)"
//                   styles={customSelectStyles}
//                 />
//                 {errors.selectedStages && (
//                   <div className="validation-tooltip">
//                     {errors.selectedStages}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Roles</label>
//                 <Select
//                   options={roleOptions}
//                   isMulti
//                   value={selectedRoles}
//                   onChange={(selected) => {
//                     setSelectedRoles(selected);
//                     setErrors((prev) => ({
//                       ...prev,
//                       selectedRoles: "",
//                     }));
//                   }}
//                   isLoading={rolesLoading}
//                   className={`react-select-container ${
//                     errors.selectedRoles ? "is-invalid" : ""
//                   }`}
//                   classNamePrefix="react-select"
//                   placeholder="Select Role(s)"
//                   styles={customSelectStyles}
//                 />
//                 {errors.selectedRoles && (
//                   <div className="validation-tooltip">
//                     {errors.selectedRoles}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">District</label>
//                 <Select
//                   options={districtOptions}
//                   isMulti
//                   value={selectedDistricts}
//                   onChange={(selected) => {
//                     setSelectedDistricts(selected);
//                     setErrors((prev) => ({
//                       ...prev,
//                       selectedDistricts: "",
//                     }));
//                   }}
//                   isLoading={districtsLoading}
//                   className={`react-select-container ${
//                     errors.selectedDistricts ? "is-invalid" : ""
//                   }`}
//                   classNamePrefix="react-select"
//                   placeholder="Select District(s)"
//                   styles={customSelectStyles}
//                 />
//                 {errors.selectedDistricts && (
//                   <div className="validation-tooltip">
//                     {errors.selectedDistricts}
//                   </div>
//                 )}
//               </div>
//             </div>

//             <div className="row">
//               {/* Row 3: Password, Confirm Password */}
//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">Password</label>
//                 <div className="input-group input-group-sm">
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     autoComplete="new-password"
//                     className={`form-control form-control-sm ${
//                       errors.password ? "is-invalid" : ""
//                     }`}
//                     value={password}
//                     onChange={(e) => {
//                       setPassword(e.target.value);
//                       checkPasswordStrength(e.target.value);
//                       setErrors((prev) => ({
//                         ...prev,
//                         password: "",
//                       }));
//                     }}
//                     placeholder="Enter Password"
//                   />
//                   <span
//                     className="input-group-text"
//                     onClick={() => setShowPassword(!showPassword)}
//                     style={{ cursor: "pointer" }}
//                   >
//                     <i
//                       className={`bx ${showPassword ? "bx-hide" : "bx-show"}`}
//                     ></i>
//                   </span>
//                 </div>
//                 {errors.password && (
//                   <div className="validation-tooltip">{errors.password}</div>
//                 )}
//                 {password && !errors.password && (
//                   <div
//                     className={`password-strength-indicator d-flex align-items-center gap-1 mt-1 px-2 py-1 rounded ${passwordStrength.toLowerCase()}`}
//                     style={{
//                       fontSize: "12px",
//                       fontWeight: "500",
//                     }}
//                   >
//                     <i
//                       className={`bx me-1 ${
//                         passwordStrength === "Poor"
//                           ? "bx-x-circle"
//                           : passwordStrength === "Normal"
//                           ? "bx-error-circle"
//                           : passwordStrength === "Good"
//                           ? "bx-check-circle"
//                           : "bx-shield-quarter"
//                       }`}
//                     ></i>
//                     {passwordStrength}
//                   </div>
//                 )}
//               </div>

//               <div className="col-md-3 form-field-container">
//                 <label className="form-label fs-12 fw-bold">
//                   Confirm Password
//                 </label>
//                 <div className="input-group input-group-sm">
//                   <input
//                     type={showConfirmPassword ? "text" : "password"}
//                     autoComplete="new-password"
//                     className={`form-control form-control-sm ${
//                       errors.confirmPassword ? "is-invalid" : ""
//                     }`}
//                     value={confirmPassword}
//                     onChange={(e) => {
//                       setConfirmPassword(e.target.value);
//                       setErrors((prev) => ({
//                         ...prev,
//                         confirmPassword: "",
//                       }));
//                     }}
//                     placeholder="Confirm Password"
//                   />
//                   <span
//                     className="input-group-text"
//                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                     style={{ cursor: "pointer" }}
//                   >
//                     <i
//                       className={`bx ${
//                         showConfirmPassword ? "bx-hide" : "bx-show"
//                       }`}
//                     ></i>
//                   </span>
//                 </div>
//                 {errors.confirmPassword && (
//                   <div className="validation-tooltip">
//                     {errors.confirmPassword}
//                   </div>
//                 )}
//               </div>
//             </div>

//             <div className="row">
//               <div className="col-12 d-flex justify-content-end mt-3">
//                 <button
//                   className="btn btn-primary btn-sm"
//                   onClick={handleSubmit}
//                   disabled={submitting}
//                 >
//                   {submitting ? (
//                     <span className="spinner-border spinner-border-sm"></span>
//                   ) : (
//                     "Submit"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="card mt-3">
//           <div className=" row d-flex justify-content-between align-items-center mb-2">
//             {/* --- MODIFIED: Added the new download button here --- */}
//             <div className="me-2 gap-2 col-md-4  mt-2 ">
//               <button
//                 onClick={handleExportExcel}
//                 className="btn btn-success btn-sm me-2 "
//               >
//                 <i className="bx bxs-spreadsheet me-1"></i> Excel
//               </button>
//               <button
//                 onClick={handleExportPDF}
//                 className="btn btn-danger btn-sm me-2 "
//               >
//                 <i className="bx bxs-file-pdf me-1"></i> PDF
//               </button>
//               <button
//                 onClick={handleDownloadReport}
//                 className="btn btn-info btn-sm"
//                 disabled={downloading}
//               >
//                 {downloading ? (
//                   <>
//                     <span
//                       className="spinner-border spinner-border-sm me-1"
//                       role="status"
//                       aria-hidden="true"
//                     ></span>
//                     Downloading...
//                   </>
//                 ) : (
//                   <>
//                     <i className="bx bxs-download me-1"></i> OEM's Status Report
//                   </>
//                 )}
//               </button>
//             </div>
//             <div className="col-md-2 mt-2">
//               <div>
//                 <input
//                   type="text"
//                   className="form-control form-control-sm"
//                   placeholder="Search ..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//               </div>
//             </div>
//           </div>
//           <div className="table-responsive">
//             <table className="table table-bordered table-striped table-hover mb-0">
//               <thead className="table-dark">
//                 <tr>
//                   <th>S.No</th>
//                   <th>User ID</th>
//                   <th>User Name</th>
//                   <th>Email</th>
//                   <th>Company Name</th>
//                   <th>Phone No</th>
//                   <th>Role</th>
//                   <th>Created Date</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan="8" className="text-center py-4">
//                       <img
//                         src={LoaderGif}
//                         alt="Loading..."
//                         style={{ height: "40px" }}
//                       />
//                     </td>
//                   </tr>
//                 ) : paginatedUsers.length > 0 ? (
//                   paginatedUsers.map((user, index) => (
//                     <tr key={user.id}>
//                       <td>{(page - 1) * limit + index + 1}</td>
//                       <td>{user.user_identification}</td>
//                       <td>{user.username}</td>
//                       <td>{user.email}</td>
//                       <td>{user.company_name}</td>
//                       <td>{user.phone_number}</td>
//                       <td>{user.role_name}</td>
//                       <td>{formatDate(user.created_at)}</td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="8" className="text-center text-muted py-4">
//                       No users found.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>

//             {totalItems > 0 && (
//               <div className="d-flex justify-content-between align-items-center">
//                 <div className="text-muted fs-13">
//                   {totalItems === 0
//                     ? "No items"
//                     : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
//                 </div>
//                 {totalPages > 0 && (
//                   <div className="d-flex justify-content-center mt-3">
//                     <div className="btn-group" role="group">
//                       <button
//                         className="btn btn-outline-primary btn-sm"
//                         disabled={page === 1}
//                         onClick={() => handlePageChange(page - 1)}
//                       >
//                         Previous
//                       </button>
//                       {renderPageNumbers()}
//                       <button
//                         className="btn btn-outline-primary btn-sm"
//                         disabled={page === totalPages}
//                         onClick={() => handlePageChange(page + 1)}
//                       >
//                         Next
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// };

// export default UserCreation;

/////////////////////////////////////////////////
// !!!!!!!!!!!!  update !!!!!!!!!!!!!!!!!!!!!!!!!!!!

import React, { useState, useEffect, useMemo } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Select from "react-select";
import api from "../Apicalling/api";
import LoaderGif from "../assets/images/loading.gif";
import Footer from "../Components/Footer";
import { getUserRoleLevels, ROLE_LEVELS } from "../utils/roleConfig";

const UserCreation = () => {
  // Main component state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [stagesOptions, setStagesOptions] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);
  const [stagesLoading, setStagesLoading] = useState(true);

  const [downloading, setDownloading] = useState(false);

  // Form states
  const [username, setUsername] = useState("");
  const [userIdentification, setUserIdentification] = useState("");
  const [loggedUser, setLoggedUser] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedDistricts, setSelectedDistricts] = useState([]);
  const [selectedStages, setSelectedStages] = useState(null);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination state
  const [page, setPage] = useState(1);
  const limit = 10;

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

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

  const rolesToHideCompanyFor = [
    "DMO",
    "Officers (District)",
    "Clerical (District)",
    "Subdivisional Officers (District)",
    "Stakeholders",
    "DEO (District)",
    "Officers (Subdivisional)",
    "Clerical (Subdivisional)",
    "Deo (Subdivisional)",
    "Inspector / SI",
    "Block Area Inspector",
    "Rice Mill",
    "C M R Agency",
    "Distributor",
    "Flour Mill",
  ];

  const rolesToHideUserIdFor = [
    "DMO",
    "Officers (District)",
    "Clerical (District)",
    "Subdivisional Officers (District)",
    "Stakeholders",
    "DEO (District)",
    "Officers (Subdivisional)",
    "Clerical (Subdivisional)",
    "Deo (Subdivisional)",
    "Inspector / SI",
    "Block Area Inspector",
    "Rice Mill",
    "C M R Agency",
    "Distributor",
    "Flour Mill",
  ];

  // Get logged user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("userData");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setLoggedUser(user);
      if (user.username?.toLowerCase() !== "admin") {
        setCompanyName(user.company_name || "");
      }
    }
  }, []);

  // ── DMO detection ──────────────────────────────────────────────────────────
  const userRoles = useMemo(() => loggedUser?.roles || [], [loggedUser]);
  const roleLevels = useMemo(() => getUserRoleLevels(userRoles), [userRoles]);
  const isDmo = roleLevels.includes(ROLE_LEVELS.DMO);
  // ──────────────────────────────────────────────────────────────────────────

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date)) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const fetchInitialData = async () => {
    setLoading(true);
    setRolesLoading(true);
    setDistrictsLoading(true);
    setStagesLoading(true);
    try {
      const [usersResponse, rolesResponse, districtsResponse, stagesResponse] =
        await Promise.all([
          api.get("/user/users"),
          api.get("/roles"),
          api.get("/district/list"),
          api.get("/stages"),
        ]);
      if (usersResponse.data.status === "success") {
        setAllUsers(usersResponse.data.data);
      } else {
        toast.error("Failed to fetch users.");
      }
      if (rolesResponse.data.status === "success") {
        const options = rolesResponse.data.roles.map((role) => ({
          value: role.id,
          label: role.name,
        }));
        setRoleOptions(options);
      } else {
        toast.error("Failed to fetch roles.");
      }
      if (districtsResponse.data && districtsResponse.data.length > 0) {
        const options = districtsResponse.data.map((district) => ({
          value: district.code,
          label: district.name,
        }));
        setDistrictOptions(options);
      } else {
        toast.error("Failed to fetch districts.");
      }
      if (stagesResponse.data.status === "success") {
        const options = stagesResponse.data.data.map((stage) => ({
          value: stage.stage_key,
          label: `${stage.description}(${stage.name})`,
        }));
        setStagesOptions(options);
      } else {
        toast.error("Failed to fetch stages.");
      }
    } catch (error) {
      toast.error("Failed to load initial data.");
    } finally {
      setLoading(false);
      setRolesLoading(false);
      setDistrictsLoading(false);
      setStagesLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const searchedUsers = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    if (!s) return allUsers;
    return allUsers.filter((user) =>
      Object.values(user).some((value) =>
        String(value).toLowerCase().includes(s),
      ),
    );
  }, [allUsers, searchTerm]);

  const sortedUsers = useMemo(() => {
    let sortableItems = [...searchedUsers];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === "created_at") {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [searchedUsers, sortConfig]);

  const { paginatedUsers, totalItems, totalPages, startItem, endItem } =
    useMemo(() => {
      const total = sortedUsers.length;
      const pages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      return {
        paginatedUsers: sortedUsers.slice(startIndex, startIndex + limit),
        totalItems: total,
        totalPages: pages > 0 ? pages : 1,
        startItem: total === 0 ? 0 : startIndex + 1,
        endItem: Math.min(startIndex + limit, total),
      };
    }, [sortedUsers, page, limit]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(1);
    }
  }, [totalPages, page]);

  const validateForm = () => {
    const newErrors = {};
    if (!username.trim() || username.length < 3)
      newErrors.username = "Username is required (min 3 chars)";
    if (!shouldHideUserId && !userIdentification.trim())
      newErrors.userIdentification = "User ID is required";
    if (!companyName.trim()) newErrors.companyName = "Company Name is required";
    if (!/^\d{10}$/.test(phoneNumber))
      newErrors.phoneNumber = "Phone must be exactly 10 digits";
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Invalid email format";
    if (selectedRoles.length === 0)
      newErrors.selectedRoles = "At least one role is required";
    if (!selectedStages)
      newErrors.selectedStages = "At least one stage is required";
    if (selectedDistricts.length === 0)
      newErrors.selectedDistricts = "At least one district is required";
    const passRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 8)
      newErrors.password = "Password must be at least 8 chars";
    else if (!passRegex.test(password))
      newErrors.password = "Complex password required";
    if (confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const payload = {
        username,
        email,
        password,
        phone_number: phoneNumber,
        company_name: companyName,
        user_identification: userIdentification,
        role_names: selectedRoles.map((role) => role.label),
        stage_key: selectedStages?.value || "",
        districtId: selectedDistricts.map((district) => district.value),
      };
      await api.post("/auth/register", payload);
      toast.success("User created successfully!");
      handleReset();
      fetchInitialData();
    } catch (error) {
      if (error.response?.data?.detail) {
        toast.error(error.response.data.detail);
      } else {
        toast.error("Failed to create user. Please try again.");
      }
      console.error("Create User Error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setUsername("");
    setUserIdentification("");
    setPhoneNumber("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setSelectedRoles([]);
    setSelectedDistricts([]);
    setSelectedStages(null);
    setErrors({});
    setPasswordStrength("");
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      if (page > 2) pages.push(page - 1);
      if (page !== 1 && page !== totalPages) pages.push(page);
      if (page < totalPages - 1) pages.push(page + 1);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    const uniquePages = [...new Set(pages)];
    return uniquePages.map((p, index) =>
      p === "..." ? (
        <button
          key={`dots-${index}`}
          className="btn btn-outline-primary btn-sm"
          disabled
        >
          ...
        </button>
      ) : (
        <button
          key={p}
          className={`btn btn-sm ${
            p === page ? "btn-primary" : "btn-outline-primary"
          }`}
          onClick={() => handlePageChange(p)}
        >
          {p}
        </button>
      ),
    );
  };

  const dataForExport = useMemo(
    () =>
      paginatedUsers.map((u, index) => ({
        SNo: (page - 1) * limit + index + 1,
        UserID: u.user_identification,
        UserName: u.username,
        Email: u.email,
        CompanyName: u.company_name,
        PhoneNo: u.phone_number,
        Role: u.role_name,
        CreatedDate: formatDate(u.created_at),
      })),
    [paginatedUsers, page, limit],
  );

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(dataForExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const data = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(
      data,
      `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text(`User Details Report - Page ${page}`, 20, 10);
    autoTable(doc, {
      head: [
        [
          "S.No",
          "User ID",
          "User Name",
          "Email",
          "Company Name",
          "Phone No",
          "Role",
          "Created Date",
        ],
      ],
      body: dataForExport.map((u) => [
        u.SNo,
        u.UserID,
        u.UserName,
        u.Email,
        u.CompanyName,
        u.PhoneNo,
        u.Role,
        u.CreatedDate,
      ]),
    });
    doc.save(
      `Users_Page_${page}_${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    toast.info("Your download is starting...");
    try {
      const response = await api.get("/user-vehicle-report/download", {
        responseType: "blob",
      });
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const fileName = `OEM's Status Report ${
        new Date().toISOString().split("T")[0]
      }.xlsx`;
      saveAs(blob, fileName);
      toast.success("OEM's Status Report downloaded successfully!");
    } catch (error) {
      console.error("Download Error:", error);
      toast.error("Failed to download the report. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const customSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      minHeight: 28,
      height:
        state.selectProps.isMulti &&
        state.selectProps.value &&
        state.selectProps.value.length > 0
          ? "auto"
          : 28,
      overflow: "hidden",
    }),
    valueContainer: (provided, state) => ({
      ...provided,
      height: "auto",
      padding: "2px 6px",
      overflowY:
        state.selectProps.isMulti &&
        state.selectProps.value &&
        state.selectProps.value.length > 3
          ? "auto"
          : "visible",
      maxHeight: 100,
    }),
    input: (p) => ({ ...p, margin: 0, fontSize: 12 }),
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
    placeholder: (provided) => ({ ...provided, fontSize: 12 }),
    singleValue: (provided) => ({ ...provided, fontSize: 12 }),
    multiValue: (provided) => ({
      ...provided,
      backgroundColor: "#e9ecef",
      borderRadius: "4px",
      margin: "2px",
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      fontSize: 12,
      padding: "2px 6px",
      color: "#495057",
    }),
    multiValueRemove: (provided) => ({
      ...provided,
      color: "#6c757d",
      ":hover": {
        backgroundColor: "#dee2e6",
        color: "#dc3545",
      },
      padding: "2px",
    }),
  };

  const checkPasswordStrength = (value) => {
    let strength = "";
    if (!value) strength = "";
    else if (value.length < 8) strength = "Poor";
    else if (
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(
        value,
      )
    )
      strength = "Strong";
    else if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value))
      strength = "Good";
    else strength = "Normal";
    setPasswordStrength(strength);
  };

  const shouldHideCompany =
    loggedUser?.roles?.some((role) =>
      rolesToHideCompanyFor.includes(role.name),
    ) || false;

  const shouldHideUserId =
    loggedUser?.roles?.some((role) =>
      rolesToHideUserIdFor.includes(role.name),
    ) || false;

  const flexFieldStyle = {
    flex: "0 1 calc(25% - 11.25px)",
    minWidth: "200px",
  };

  return (
    <div className="dashboard-container mb-5">
      <div className="p-3 mb-5">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
        />

        {/* ── User Creation Form: hidden for DMO ── */}
        {!isDmo && (
          <div className="card1 border-0 mb-3">
            <div
              className="card-header py-2 px-3 bgs-primary text-white"
              style={{
                color: "#fff",
                fontWeight: "600",
                fontSize: "15px",
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px",
              }}
            >
              <h6 className="mb-0 fs-14 fw-bold">
                <i className="bx bxs-user-plus me-2"></i> User Creation Form
              </h6>
            </div>
            <div className="card-body p-3 border">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "15px",
                }}
              >
                {/* User Name */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">User Name</label>
                  <input
                    type="text"
                    autoComplete="off"
                    className={`form-control form-control-sm ${
                      errors.username ? "is-invalid" : ""
                    }`}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        username: "",
                      }));
                    }}
                    placeholder="Enter Name"
                  />
                  {errors.username && (
                    <div className="validation-tooltip">{errors.username}</div>
                  )}
                </div>

                {/* User ID - Conditional */}
                {!shouldHideUserId && (
                  <div style={flexFieldStyle} className="form-field-container">
                    <label className="form-label fs-12 fw-bold">User ID</label>
                    <input
                      type="text"
                      autoComplete="off"
                      className={`form-control form-control-sm ${
                        errors.userIdentification ? "is-invalid" : ""
                      }`}
                      value={userIdentification}
                      onChange={(e) => {
                        setUserIdentification(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          userIdentification: "",
                        }));
                      }}
                      placeholder="Enter User ID"
                    />
                    {errors.userIdentification && (
                      <div className="validation-tooltip">
                        {errors.userIdentification}
                      </div>
                    )}
                  </div>
                )}

                {/* Company Name - Conditional */}
                {!shouldHideCompany && (
                  <div style={flexFieldStyle} className="form-field-container">
                    <label className="form-label fs-12 fw-bold">
                      Company Name
                    </label>
                    <input
                      type="text"
                      autoComplete="off"
                      className={`form-control form-control-sm ${
                        errors.companyName ? "is-invalid" : ""
                      }`}
                      value={companyName}
                      disabled={loggedUser?.username?.toLowerCase() !== "admin"}
                      onChange={(e) => {
                        if (loggedUser?.username?.toLowerCase() === "admin") {
                          setCompanyName(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            companyName: "",
                          }));
                        }
                      }}
                      placeholder={
                        loggedUser?.username?.toLowerCase() === "admin"
                          ? "Enter Company Name"
                          : ""
                      }
                    />
                    {errors.companyName && (
                      <div className="validation-tooltip">
                        {errors.companyName}
                      </div>
                    )}
                  </div>
                )}

                {/* Email */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">Email</label>
                  <input
                    type="email"
                    className={`form-control form-control-sm ${
                      errors.email ? "is-invalid" : ""
                    }`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        email: "",
                      }));
                    }}
                    placeholder="Enter Email"
                  />
                  {errors.email && (
                    <div className="validation-tooltip">{errors.email}</div>
                  )}
                </div>

                {/* Phone Number */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    maxLength="10"
                    className={`form-control form-control-sm ${
                      errors.phoneNumber ? "is-invalid" : ""
                    }`}
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value.replace(/\D/g, ""));
                      setErrors((prev) => ({
                        ...prev,
                        phoneNumber: "",
                      }));
                    }}
                    placeholder="Enter 10-digit number"
                  />
                  {errors.phoneNumber && (
                    <div className="validation-tooltip">
                      {errors.phoneNumber}
                    </div>
                  )}
                </div>

                {/* Stage Key */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">Stage Key</label>
                  <Select
                    options={stagesOptions}
                    value={selectedStages}
                    onChange={(selected) => {
                      setSelectedStages(selected);
                      setErrors((prev) => ({
                        ...prev,
                        selectedStages: "",
                      }));
                    }}
                    isLoading={stagesLoading}
                    className={`react-select-container ${
                      errors.selectedStages ? "is-invalid" : ""
                    }`}
                    classNamePrefix="react-select"
                    placeholder="Select Stage"
                    styles={customSelectStyles}
                  />
                  {errors.selectedStages && (
                    <div className="validation-tooltip">
                      {errors.selectedStages}
                    </div>
                  )}
                </div>

                {/* Roles */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">Roles</label>
                  <Select
                    options={roleOptions}
                    isMulti
                    value={selectedRoles}
                    onChange={(selected) => {
                      setSelectedRoles(selected);
                      setErrors((prev) => ({
                        ...prev,
                        selectedRoles: "",
                      }));
                    }}
                    isLoading={rolesLoading}
                    className={`react-select-container ${
                      errors.selectedRoles ? "is-invalid" : ""
                    }`}
                    classNamePrefix="react-select"
                    placeholder="Select Role(s)"
                    styles={customSelectStyles}
                  />
                  {errors.selectedRoles && (
                    <div className="validation-tooltip">
                      {errors.selectedRoles}
                    </div>
                  )}
                </div>

                {/* District */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">District</label>
                  <Select
                    options={districtOptions}
                    isMulti
                    value={selectedDistricts}
                    onChange={(selected) => {
                      setSelectedDistricts(selected);
                      setErrors((prev) => ({
                        ...prev,
                        selectedDistricts: "",
                      }));
                    }}
                    isLoading={districtsLoading}
                    className={`react-select-container ${
                      errors.selectedDistricts ? "is-invalid" : ""
                    }`}
                    classNamePrefix="react-select"
                    placeholder="Select District(s)"
                    styles={customSelectStyles}
                  />
                  {errors.selectedDistricts && (
                    <div className="validation-tooltip">
                      {errors.selectedDistricts}
                    </div>
                  )}
                </div>

                {/* Password */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">Password</label>
                  <div className="input-group input-group-sm">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className={`form-control form-control-sm ${
                        errors.password ? "is-invalid" : ""
                      }`}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        checkPasswordStrength(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          password: "",
                        }));
                      }}
                      placeholder="Enter Password"
                    />
                    <span
                      className="input-group-text"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ cursor: "pointer" }}
                    >
                      <i
                        className={`bx ${showPassword ? "bx-hide" : "bx-show"}`}
                      ></i>
                    </span>
                  </div>
                  {errors.password && (
                    <div className="validation-tooltip">{errors.password}</div>
                  )}
                  {password && !errors.password && (
                    <div
                      className={`password-strength-indicator d-flex align-items-center gap-1 mt-1 px-2 py-1 rounded ${passwordStrength.toLowerCase()}`}
                      style={{
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      <i
                        className={`bx me-1 ${
                          passwordStrength === "Poor"
                            ? "bx-x-circle"
                            : passwordStrength === "Normal"
                              ? "bx-error-circle"
                              : passwordStrength === "Good"
                                ? "bx-check-circle"
                                : "bx-shield-quarter"
                        }`}
                      ></i>
                      {passwordStrength}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div style={flexFieldStyle} className="form-field-container">
                  <label className="form-label fs-12 fw-bold">
                    Confirm Password
                  </label>
                  <div className="input-group input-group-sm">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className={`form-control form-control-sm ${
                        errors.confirmPassword ? "is-invalid" : ""
                      }`}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: "",
                        }));
                      }}
                      placeholder="Confirm Password"
                    />
                    <span
                      className="input-group-text"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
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
                    <div className="validation-tooltip">
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>
              </div>

              <div className="row">
                <div className="col-12 d-flex justify-content-end mt-3">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      "Submit"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* ── End User Creation Form ── */}

        {/* ── Users Table (visible to all roles) ── */}
        <div className="card mt-3">
          <div className="row d-flex justify-content-between align-items-center mb-2">
            <div className="me-2 gap-2 col-md-4 mt-2">
              <button
                onClick={handleExportExcel}
                className="btn btn-success btn-sm me-2"
              >
                <i className="bx bxs-spreadsheet me-1"></i> Excel
              </button>
              <button
                onClick={handleExportPDF}
                className="btn btn-danger btn-sm me-2"
              >
                <i className="bx bxs-file-pdf me-1"></i> PDF
              </button>
              {!shouldHideCompany && (
                <button
                  onClick={handleDownloadReport}
                  className="btn btn-info btn-sm"
                  disabled={downloading}
                >
                  {downloading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-1"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Downloading...
                    </>
                  ) : (
                    <>
                      <i className="bx bxs-download me-1"></i> OEM's Status
                      Report
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="col-md-2 mt-2">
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
                    onClick={() => handleSort("user_identification")}
                  >
                    User ID {getSortIndicator("user_identification")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("username")}
                  >
                    User Name {getSortIndicator("username")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("email")}
                  >
                    Email {getSortIndicator("email")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("company_name")}
                  >
                    Company Name {getSortIndicator("company_name")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("phone_number")}
                  >
                    Phone No {getSortIndicator("phone_number")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("role_name")}
                  >
                    Role {getSortIndicator("role_name")}
                  </th>
                  <th
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSort("created_at")}
                  >
                    Created Date {getSortIndicator("created_at")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <img
                        src={LoaderGif}
                        alt="Loading..."
                        style={{ height: "40px" }}
                      />
                    </td>
                  </tr>
                ) : paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td>{(page - 1) * limit + index + 1}</td>
                      <td>{user.user_identification}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>{user.company_name}</td>
                      <td>{user.phone_number}</td>
                      <td>{user.role_name}</td>
                      <td>{formatDate(user.created_at)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {totalItems > 0 && (
              <div className="d-flex justify-content-between align-items-center">
                <div className="text-muted fs-13">
                  {totalItems === 0
                    ? "No items"
                    : `Showing ${startItem} to ${endItem} of ${totalItems} entries`}
                </div>
                {totalPages > 0 && (
                  <div className="d-flex justify-content-center mt-3">
                    <div className="btn-group" role="group">
                      <button
                        className="btn btn-outline-primary btn-sm"
                        disabled={page === 1}
                        onClick={() => handlePageChange(page - 1)}
                      >
                        Previous
                      </button>
                      {renderPageNumbers()}
                      <button
                        className="btn btn-outline-primary btn-sm"
                        disabled={page === totalPages}
                        onClick={() => handlePageChange(page + 1)}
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
      </div>
      <Footer />
    </div>
  );
};

export default UserCreation;
