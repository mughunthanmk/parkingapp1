import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import Toast from "../components/Toast";
import "./UserManagement.css";

export default function UserManagement() {
  const { users, currentUser } = useParkingContext();
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const filtered = users.filter(u => {
    const matchRole = filterRole === "all" || u.role === filterRole;
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const roleBadgeClass = { admin: "role-admin", staff: "role-staff", customer: "role-customer" };
  const roleCount = role => users.filter(u => u.role === role).length;

  return (
    <div className="user-mgmt-page">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">User Management</h2>
          <p className="page-sub">System users and role-based access control</p>
        </div>
      </div>

      {/* Role Summary */}
      <div className="role-summary mb-4">
        {["admin", "staff", "customer"].map(role => (
          <div key={role} className={`role-stat-card rs-${role}`}>
  <span className="rs-icon">
    <i
      className={`bi ${
        role === "admin"
          ? "bi-crown-fill"
          : role === "staff"
          ? "bi-tools"
          : "bi-person-fill"
      }`}
    ></i>
  </span>

  <div>
    <div className="rs-count">{roleCount(role)}</div>
    <div className="rs-label">
      {role.charAt(0).toUpperCase() + role.slice(1)}s
    </div>
  </div>
</div>
        ))}
        <div className="role-stat-card rs-total">
          <span className="rs-icon">👥</span>
          <div>
            <div className="rs-count">{users.length}</div>
            <div className="rs-label">Total Users</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="user-toolbar mb-3">
        <div className="tab-group">
          {["all", "admin", "staff", "customer"].map(r => (
            <button key={r} className={`tab-btn ${filterRole === r ? "active" : ""}`} onClick={() => setFilterRole(r)}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
              <span className="tab-count">{r === "all" ? users.length : roleCount(r)}</span>
            </button>
          ))}
        </div>
        <input
          className="form-control"
          style={{ maxWidth: 220 }}
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Users Table */}
      <div className="form-card">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center text-muted py-5">No users found</td></tr>
              )}
              {filtered.map((user, i) => (
                <tr key={user.id} className={user.id === currentUser?.id ? "current-user-row" : ""}>
                  <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{i + 1}</td>
                  <td>
                    <div className="user-cell">
                      <div className="uc-avatar">{user.name.charAt(0)}</div>
                      <div>
                        <div className="uc-name">{user.name}</div>
                        {user.id === currentUser?.id && <span className="current-you">You</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{user.email}</td>
                  <td>
                    <span className={ `role-badge ${roleBadgeClass[user.role]}`}>{user.role}</span>
                  </td>
                  <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td>
                    <span className="status-active">● Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions Matrix */}
      <div className="perm-matrix mt-4">
        <h5 className="form-card-title">Role Permissions Matrix</h5>
        <div className="table-responsive">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Permission</th>
                <th>Admin</th>
                <th>Staff</th>
                <th>Customer</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["View Dashboard", true, true, true],
                ["View Parking Map", true, true, true],
                ["Log Entry/Exit", true, true, false],
                ["Manage Reservations", true, true, true],
                ["View Billing", true, true, false],
                ["Manage Users", true, false, false],
                ["Update Slot Status", true, false, false],
              ].map(([perm, ...roles]) => (
                <tr key={perm}>
                  <td style={{ color: "var(--text-secondary)" }}>{perm}</td>
                  {roles.map((has, i) => (
                    <td key={i}>
                      <span className={has ? "perm-yes" : "perm-no"}>{has ? "✓" : "✕"}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
