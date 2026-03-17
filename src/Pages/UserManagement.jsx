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

const UserManagement = () => {
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(true);

  // For editing districts per user
  const [editingUserId, setEditingUserId] = useState(null);
  const [selectedDistrictsForEdit, setSelectedDistrictsForEdit] = useState([]);
  const [savingUserId, setSavingUserId] = useState(null);

  // Search, Pagination, Sorting
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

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

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date)) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const fetchData = async () => {
    setLoading(true);
    setDistrictsLoading(true);

    try {
      const [usersRes, districtsRes] = await Promise.all([
        api.get("/user/otherusers"),
        api.get("/district/list"),
      ]);

      if (usersRes.data.status === "success") {
        // Normalize data – make sure districts is always array
        const normalizedUsers = usersRes.data.data.map((user) => ({
          ...user,
          districts: user.districts || [],
          role_name: user.roles?.join(", ") || "—",
        }));
        setAllUsers(normalizedUsers);
      } else {
        toast.error("Failed to load users");
      }

      if (Array.isArray(districtsRes.data)) {
        const options = districtsRes.data.map((d) => ({
          value: d.code,
          label: d.name,
        }));
        setDistrictOptions(options);
      } else {
        toast.error("Failed to load districts");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading data");
    } finally {
      setLoading(false);
      setDistrictsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Search
  const searchedUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return allUsers;

    return allUsers.filter((user) =>
      [
        user.username,
        user.id,
        user.role_name,
        ...(user.districts?.map((d) => d.name) || []),
      ].some((val) =>
        String(val || "")
          .toLowerCase()
          .includes(term),
      ),
    );
  }, [allUsers, searchTerm]);

  // Sorting
  const sortedUsers = useMemo(() => {
    let items = [...searchedUsers];
    if (!sortConfig.key) return items;

    items.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === "created_at") {
        aVal = new Date(aVal || 0);
        bVal = new Date(bVal || 0);
      } else if (sortConfig.key === "districts") {
        aVal = (a.districts || [])
          .map((d) => d.name)
          .join(", ")
          .toLowerCase();
        bVal = (b.districts || [])
          .map((d) => d.name)
          .join(", ")
          .toLowerCase();
      } else if (sortConfig.key === "role_name") {
        aVal = (a.role_name || "").toLowerCase();
        bVal = (b.role_name || "").toLowerCase();
      }

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return items;
  }, [searchedUsers, sortConfig]);

  // Pagination
  const { paginatedUsers, totalItems, totalPages, startItem, endItem } =
    useMemo(() => {
      const total = sortedUsers.length;
      const pages = Math.ceil(total / limit);
      const start = (page - 1) * limit;
      return {
        paginatedUsers: sortedUsers.slice(start, start + limit),
        totalItems: total,
        totalPages: pages || 1,
        startItem: total === 0 ? 0 : start + 1,
        endItem: Math.min(start + limit, total),
      };
    }, [sortedUsers, page, limit]);

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);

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
    return [...new Set(pages)].map((p, i) =>
      p === "..." ? (
        <button
          key={`dots-${i}`}
          className="btn btn-outline-primary btn-sm"
          disabled
        >
          ...
        </button>
      ) : (
        <button
          key={p}
          className={`btn btn-sm ${p === page ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => handlePageChange(p)}
        >
          {p}
        </button>
      ),
    );
  };

  // Export data (current page)
  const exportData = useMemo(
    () =>
      paginatedUsers.map((u, idx) => ({
        SNo: (page - 1) * limit + idx + 1,
        UserID: u.id,
        Username: u.username,
        Roles: u.role_name,
        Districts: (u.districts || []).map((d) => d.name).join(", ") || "—",
      })),
    [paginatedUsers, page],
  );

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `Users_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.text("Users List", 14, 15);
    autoTable(doc, {
      head: [["S.No", "User ID", "Username", "Roles", "Districts"]],
      body: exportData.map((row) => [
        row.SNo,
        row.UserID,
        row.Username,
        row.Roles,
        row.Districts,
      ]),
      startY: 20,
    });
    doc.save(`Users_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  // Update districts
  const startEditingDistricts = (user) => {
    const current = (user.districts || []).map((d) => ({
      value: d.id || d.code,
      label: d.name,
    }));
    setSelectedDistrictsForEdit(current);
    setEditingUserId(user.id);
  };

  const cancelEdit = () => {
    setEditingUserId(null);
    setSelectedDistrictsForEdit([]);
  };

  const saveDistricts = async (userId) => {
    if (!userId) return;

    setSavingUserId(userId);

    try {
      // Prepare the format the backend expects
      const payload = {
        users: [
          {
            user_id: userId,
            districtIds: selectedDistrictsForEdit.map((opt) => opt.value),
          },
        ],
        replace: true,
      };

      const res = await api.post("/user/update-districts", payload);

      // Adjust success check according to your real API response
      if (res.data?.status === "success" || res.status === 200) {
        toast.success("Districts updated successfully");

        // Update local state with the new districts
        setAllUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  districts: selectedDistrictsForEdit.map((opt) => ({
                    // Make sure these fields match what your table expects
                    id: opt.value, // or opt.id if your option has it
                    code: opt.value,
                    name: opt.label,
                  })),
                }
              : u,
          ),
        );

        cancelEdit();
      } else {
        toast.error("Failed to update districts");
      }
    } catch (err) {
      console.error("Update districts error:", err);
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSavingUserId(null);
    }
  };
  const customSelectStyles = {
    control: (base) => ({
      ...base,
      minHeight: 32,
      fontSize: 13,
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "2px 6px",
    }),
    option: (base) => ({
      ...base,
      fontSize: 13,
    }),
  };

  return (
    <div className="dashboard-container mb-5">
      <div className="p-3 mb-5">
        <ToastContainer position="top-right" autoClose={3000} />

        <div className="card mt-3">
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
              <i className="bx bxs-user-plus me-2"></i> User Management
            </h6>
          </div>

          <div className="card-body">
            <div className="row mb-3 align-items-center">
              <div className="col-md-6 mb-2">
                <button
                  className="btn btn-success btn-sm me-2"
                  onClick={handleExportExcel}
                >
                  <i className="bx bxs-spreadsheet me-1"></i> Export Excel
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={handleExportPDF}
                >
                  <i className="bx bxs-file-pdf me-1"></i> Export PDF
                </button>
              </div>

              <div className="col-md-3 ms-auto">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search by username, role, district..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered table-striped table-hover">
                <thead className="table-dark">
                  <tr>
                    <th>S.No</th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("id")}
                    >
                      User ID {getSortIndicator("id")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("username")}
                    >
                      Username {getSortIndicator("username")}
                    </th>
                    <th
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSort("role_name")}
                    >
                      Roles {getSortIndicator("role_name")}
                    </th>
                    <th
                      style={{ cursor: "pointer", minWidth: "220px" }}
                      onClick={() => handleSort("districts")}
                    >
                      Districts {getSortIndicator("districts")}
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4">
                        <img
                          src={LoaderGif}
                          alt="Loading..."
                          style={{ height: "50px" }}
                        />
                      </td>
                    </tr>
                  ) : paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user, index) => {
                      const isEditing = editingUserId === user.id;
                      const isSaving = savingUserId === user.id;

                      return (
                        <tr key={user.id}>
                          <td>{(page - 1) * limit + index + 1}</td>
                          <td>{user.id}</td>
                          <td>{user.username}</td>
                          <td>{user.role_name || "—"}</td>
                          <td>
                            {isEditing ? (
                              <Select
                                isMulti
                                options={districtOptions}
                                value={selectedDistrictsForEdit}
                                onChange={setSelectedDistrictsForEdit}
                                isLoading={districtsLoading}
                                styles={customSelectStyles}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                              />
                            ) : (
                              (user.districts || [])
                                .map((d) => d.name)
                                .join(", ") || "—"
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => saveDistricts(user.id)}
                                  disabled={isSaving}
                                >
                                  {isSaving ? (
                                    <span className="spinner-border spinner-border-sm"></span>
                                  ) : (
                                    <i className="bx bx-check"></i>
                                  )}
                                </button>
                                <button
                                  className="btn btn-sm btn-secondary"
                                  onClick={cancelEdit}
                                  disabled={isSaving}
                                >
                                  <i className="bx bx-x"></i>
                                </button>
                              </div>
                            ) : (
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => startEditingDistricts(user)}
                                title="Edit Districts"
                              >
                                <i className="bx bx-edit"></i>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalItems > 0 && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <div className="text-muted">
                  Showing {startItem} to {endItem} of {totalItems} entries
                </div>

                <div className="btn-group">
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
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default UserManagement;
