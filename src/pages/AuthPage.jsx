import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import "./AuthPage.css";

export default function AuthPage() {
  const { login, signup } = useParkingContext();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      let result;
      if (mode === "login") {
        result = login(form.email, form.password);
      } else {
        if (!form.name.trim()) { setError("Name is required"); setLoading(false); return; }
        result = signup(form.name, form.email, form.password, form.role);
      }
      if (!result.ok) setError(result.error);
      setLoading(false);
    }, 400);
  };

  const quickLogins = [
    { label: "Admin", email: "admin@park.com", password: "admin123", role: "admin" },
    { label: "Staff", email: "staff@park.com", password: "staff123", role: "staff" },
    { label: "Customer", email: "john@example.com", password: "john123", role: "customer" },
  ];

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="bg-grid"></div>
        <div className="bg-glow"></div>
      </div>

      <div className="auth-container">
        <div className="auth-brand">
          <div className="auth-logo">🅿</div>
          <h1 className="auth-title">ParkOS</h1>
          <p className="auth-tagline">Vehicle Parking Management System</p>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button className={`auth-tab ${mode === "login" ? "active" : ""}`} onClick={() => { setMode("login"); setError(""); }}>Sign In</button>
            <button className={`auth-tab ${mode === "signup" ? "active" : ""}`} onClick={() => { setMode("signup"); setError(""); }}>Register</button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input name="name" type="text" className="form-control" placeholder="Enter your name" value={form.name} onChange={handleChange} required />
              </div>
            )}
            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <input name="email" type="email" className="form-control" placeholder="Enter email" value={form.email} onChange={handleChange} 
              required />
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input name="password" type="password" className="form-control" placeholder="Enter password" value={form.password} onChange={handleChange} required />
            </div>
            {mode === "signup" && (
              <div className="mb-3">
                <label className="form-label">Account Role</label>
                <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
            )}
            {error && <div className="auth-error">{error}</div>}
            <button type="submit" className="btn btn-primary w-100 auth-submit" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
              {mode === "login" ? "Sign In to ParkOS" : "Create Account"}
            </button>
          </form>

          <div className="quick-access">
            <div className="qa-label">Quick Demo Access</div>
            <div className="qa-btns">
              {quickLogins.map(q => (
                <button
                  key={q.label}
                  className={`qa-btn role-${q.role}`}
                  onClick={() => {
                    setForm({ ...form, email: q.email, password: q.password });
                    setMode("login");
                    setTimeout(() => login(q.email, q.password), 50);
                  }}
                >
                  <span className="qa-role">{q.label}</span>
                  <span className="qa-email">{q.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
