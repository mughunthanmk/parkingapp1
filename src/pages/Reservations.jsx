import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import Toast from "../components/Toast";
import { formatDateTime } from "../utils/billingUtils";
import "./Reservations.css";

export default function Reservations() {
  const { slots, reservations, createReservation, cancelReservation, currentUser } = useParkingContext();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ slotId: "", vehicleNumber: "", vehicleType: "4W", driverName: "", contactNo: "", fromTime: "", toTime: "" });
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const isCustomer = currentUser?.role === "customer";
  const myReservations = isCustomer ? reservations.filter(r => r.userId === currentUser.id) : reservations;
  const filtered = myReservations.filter(r => filter === "all" || r.status === filter);
  const availableSlots = slots.filter(s => s.status === "available");

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!form.slotId) { setError("Select a slot"); return; }
    if (!form.vehicleNumber) { setError("Vehicle number required"); return; }
    if (!form.fromTime || !form.toTime) { setError("Set reservation time window"); return; }
    if (new Date(form.toTime) <= new Date(form.fromTime)) { setError("End time must be after start time"); return; }
    const result = createReservation(form.slotId, form.vehicleNumber, form.vehicleType, form.fromTime, form.toTime, form.driverName, form.contactNo);
    if (!result.ok) { setError(result.error); return; }
    setShowForm(false);
    setForm({ slotId: "", vehicleNumber: "", vehicleType: "4W", driverName: "", contactNo: "", fromTime: "", toTime: "" });
  };

  const statusColors = { confirmed: "success", cancelled: "secondary", completed: "primary" };

  return (
    <div className="reservations-page">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">Reservations</h2>
          <p className="page-sub">Advance slot bookings and management</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Reservation</button>
      </div>

      {/* Filter Tabs */}
      <div className="res-filters mb-4">
        {["all", "confirmed", "cancelled"].map(f => (
          <button key={f} className={`filter-chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="chip-badge">{myReservations.filter(r => f === "all" || r.status === f).length}</span>
          </button>
        ))}
      </div>

      {/* Reservations Grid */}
      {filtered.length === 0 ? (
        <div className="empty-res">
          <div className="empty-icon">📅</div>
          <h5>No Reservations</h5>
          <p>No {filter !== "all" ? filter : ""} reservations found.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>Make a Reservation</button>
        </div>
      ) : (
        <div className="res-grid">
  {filtered.map(res => (
    <div key={res.id} className={`res-card status-${res.status}`}>
      
      <div className="res-card-header">
        <div className="res-id">{res.id.slice(-8)}</div>
        <span className={`badge bg-${statusColors[res.status] || "secondary"}`}>
          {res.status}
        </span>
      </div>

      <div className="res-vehicle">{res.vehicleNumber}</div>

      <div className="res-type-badge">
        {res.vehicleType === "2W" ? (
          <i className="bi bi-bicycle me-1"></i>
        ) : (
          <i className="bi bi-car-front me-1"></i>
        )}
        {res.vehicleType}
      </div>

      <div className="res-info-rows">
        <div className="res-info-row">
          <span>
            <i className="bi bi-geo-alt me-2"></i>
            Slot
          </span>
          <strong>{res.slotId}</strong>
        </div>

        <div className="res-info-row">
          <span>
            <i className="bi bi-bicycle me-1"></i>
            Driver
          </span>
          <strong>{res.driverName || "—"}</strong>
        </div>

        <div className="res-info-row">
          <span>
            <i className="bi bi-clock me-2"></i>
            From
          </span>
          <strong>{formatDateTime(res.fromTime)}</strong>
        </div>

        <div className="res-info-row">
          <span>
            <i className="bi bi-clock me-2"></i>
            To
          </span>
          <strong>{formatDateTime(res.toTime)}</strong>
        </div>
      </div>

      {res.status === "confirmed" && (
        <button
          className="btn btn-sm btn-outline-secondary w-100 mt-2"
          onClick={() => cancelReservation(res.id)}
        >
          Cancel Reservation
        </button>
      )}
    </div>
  ))}
</div>
      )}

      {/* New Reservation Modal */}
      {showForm && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.75)" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">📅 New Reservation</h5>
                <button className="btn-close" onClick={() => { setShowForm(false); setError(""); }}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Parking Slot *</label>
                      <select name="slotId" className="form-select" value={form.slotId} onChange={handleChange}>
                        <option value="">— Select Slot —</option>
                        {availableSlots.map(s => (
                          <option key={s.id} value={s.id}>{s.id} · Zone {s.zone} · {s.type} · Floor {s.floor}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Vehicle Number *</label>
                      <input name="vehicleNumber" className="form-control" placeholder="e.g. DL01AB1234" value={form.vehicleNumber} onChange={e => setForm(f => ({ ...f, vehicleNumber: e.target.value.toUpperCase() }))} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Vehicle Type</label>
                      <select name="vehicleType" className="form-select" value={form.vehicleType} onChange={handleChange}>
                        <option value="2W">Two-Wheeler</option>
                        <option value="4W">Four-Wheeler</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Driver Name</label>
                      <input name="driverName" className="form-control" placeholder="Optional" value={form.driverName} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Contact No.</label>
                      <input name="contactNo" className="form-control" placeholder="Optional" value={form.contactNo} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">From Date &amp; Time *</label>
                      <input name="fromTime" type="datetime-local" className="form-control" value={form.fromTime} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">To Date &amp; Time *</label>
                      <input name="toTime" type="datetime-local" className="form-control" value={form.toTime} onChange={handleChange} />
                    </div>
                  </div>
                  {error && <div className="auth-error mt-3">{error}</div>}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => { setShowForm(false); setError(""); }}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Confirm Reservation</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
