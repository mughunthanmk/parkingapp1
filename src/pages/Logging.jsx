import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import Toast from "../components/Toast";
import { formatDateTime, formatDuration } from "../utils/billingUtils";
import "./Logging.css";

export default function Logging() {
  const { slots, logs, logEntry, logExit } = useParkingContext();
  const [activeTab, setActiveTab] = useState("entry");
  const [form, setForm] = useState({ slotId: "", vehicleNumber: "", vehicleType: "4W", driverName: "", contactNo: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [exitResult, setExitResult] = useState(null);
  const [search, setSearch] = useState("");

  const availableSlots = slots.filter(s => s.status === "available");
  const activeLogs = logs.filter(l => l.status === "active");
  const allLogs = [...logs].reverse();
  const filtered = allLogs.filter(l =>
    l.vehicleNumber.includes(search.toUpperCase()) ||
    l.slotId.includes(search.toUpperCase()) ||
    (l.driverName || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleEntry = (e) => {
    e.preventDefault();
    setError("");
    if (!form.slotId) { setError("Please select a slot"); return; }
    if (!form.vehicleNumber) { setError("Vehicle number is required"); return; }
    setLoading(true);
    setTimeout(() => {
      const result = logEntry(form.slotId, form.vehicleNumber, form.vehicleType, form.driverName, form.contactNo);
      if (!result.ok) setError(result.error);
      else setForm({ slotId: "", vehicleNumber: "", vehicleType: "4W", driverName: "", contactNo: "" });
      setLoading(false);
    }, 300);
  };

  const handleExit = (logId) => {
    const result = logExit(logId);
    if (result.ok) setExitResult(result.invoice);
  };

  return (
    <div className="logging-page">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">Vehicle Entry / Exit</h2>
          <p className="page-sub">Log vehicle movements and manage active sessions</p>
        </div>
        <div className="tab-group">
          <button className={`tab-btn ${activeTab === "entry" ? "active" : ""}`} onClick={() => setActiveTab("entry")}>Entry Log</button>
          <button className={`tab-btn ${activeTab === "active" ? "active" : ""}`} onClick={() => setActiveTab("active")}>
            Active <span className="tab-count">{activeLogs.length}</span>
          </button>
          <button className={`tab-btn ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")}>History</button>
        </div>
      </div>

      {activeTab === "entry" && (
        <div className="row g-4">
          <div className="col-md-5">
            <div className="form-card">
              <h5 className="form-card-title">Log Vehicle Entry</h5>
              <form onSubmit={handleEntry}>
                <div className="mb-3">
                  <label className="form-label">Parking Slot *</label>
                  <select className="form-select" value={form.slotId} onChange={e => setForm(f => ({ ...f, slotId: e.target.value }))}>
                    <option value="">— Select Available Slot —</option>
                    {availableSlots.map(s => (
                      <option key={s.id} value={s.id}>{s.id} · Zone {s.zone} · {s.type} · Floor {s.floor}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Vehicle Number *</label>
                  <input className="form-control" placeholder="e.g. DL01AB1234" value={form.vehicleNumber} onChange={e => setForm(f => ({ ...f, vehicleNumber: e.target.value.toUpperCase() }))} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Vehicle Type</label>
                  <div className="type-toggle">
                    {["2W", "4W"].map(t => (
                      <button
                        key={t}
                        type="button"
                        className={`type-btn ${form.vehicleType === t ? "active" : ""}`}
                        onClick={() => setForm(f => ({ ...f, vehicleType: t }))}
                      >
                        {t === "2W" ? (
                          <>
                            <i className="bi bi-bicycle me-2"></i>
                            Two-Wheeler
                          </>
                        ) : (
                          <>
                            <i className="bi bi-car-front me-2"></i>
                            Four-Wheeler
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Driver Name</label>
                  <input className="form-control" placeholder="Optional" value={form.driverName} onChange={e => setForm(f => ({ ...f, driverName: e.target.value }))} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Contact No.</label>
                  <input className="form-control" placeholder="Optional" value={form.contactNo} onChange={e => setForm(f => ({ ...f, contactNo: e.target.value }))} />
                </div>
                {error && <div className="auth-error mb-3">{error}</div>}
                <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                  {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                  Log Entry
                </button>
              </form>
            </div>
          </div>
          <div className="col-md-7">
            <div className="form-card">
              <h5 className="form-card-title">Available Slots ({availableSlots.length})</h5>
              <div className="available-slots-list">
                {availableSlots.map(s => (
                  <div key={s.id} className={`avail-slot ${form.slotId === s.id ? "selected" : ""}`} onClick={() => setForm(f => ({ ...f, slotId: s.id }))}>
                    <span className="as-id">{s.id}</span>
                    <span className="as-zone">Zone {s.zone}</span>
                    <span className={`as-type type-${s.type}`}>{s.type}</span>
                    <span className="as-floor">Floor {s.floor}</span>
                    {s.premium && <span className="as-premium">★ Premium</span>}
                  </div>
                ))}
                {availableSlots.length === 0 && <p className="text-muted text-center py-4">No slots available</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "active" && (
        <div className="form-card">
          <h5 className="form-card-title">Active Vehicles ({activeLogs.length})</h5>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead><tr><th>Vehicle</th><th>Slot</th><th>Driver</th><th>Entry Time</th><th>Duration</th><th>Action</th></tr></thead>
              <tbody>
                {activeLogs.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-4">No active vehicles</td></tr>}
                {activeLogs.map(log => {
                  const dur = Math.round((Date.now() - new Date(log.entryTime)) / 60000);
                  return (
                    <tr key={log.id}>
                      <td><span className="vehicle-num">{log.vehicleNumber}</span><br /><small className="text-muted">{log.vehicleType}</small></td>
                      <td>{log.slotId}</td>
                      <td>{log.driverName || "—"}</td>
                      <td style={{ fontSize: 12 }}>{formatDateTime(log.entryTime)}</td>
                      <td><span className="duration-badge">{formatDuration(dur)}</span></td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => handleExit(log.id)}>Exit &amp; Bill</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="form-card">
          <div className="dc-header mb-3">
            <h5 className="form-card-title mb-0">All Logs ({logs.length})</h5>
            <input className="form-control" style={{ maxWidth: 220 }} placeholder="Search vehicle / slot..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="table-responsive">
            <table className="table table-hover">
              <thead><tr><th>ID</th><th>Vehicle</th><th>Slot</th><th>Entry</th><th>Exit</th><th>Duration</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-4">No logs found</td></tr>}
                {filtered.map(log => (
                  <tr key={log.id}>
                    <td style={{ fontSize: 11, color: "var(--text-muted)" }}>{log.id.slice(-6)}</td>
                    <td><span className="vehicle-num">{log.vehicleNumber}</span></td>
                    <td>{log.slotId}</td>
                    <td style={{ fontSize: 11 }}>{formatDateTime(log.entryTime)}</td>
                    <td style={{ fontSize: 11 }}>{formatDateTime(log.exitTime)}</td>
                    <td>{formatDuration(log.duration)}</td>
                    <td><span className={`badge bg-${log.status === "active" ? "success" : "secondary"}`}>{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exit Invoice Modal */}
      {exitResult && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">

                  <h5 className="modal-title">
                    <i className="bi bi-receipt me-2"></i>
                    Invoice Generated
                  </h5>
                <button className="btn-close" onClick={() => setExitResult(null)}></button>
              </div>
              <div className="modal-body">
                <div className="invoice-preview">
                  <div className="inv-row"><span>Invoice ID</span><strong>{exitResult.id}</strong></div>
                  <div className="inv-row"><span>Vehicle</span><strong>{exitResult.vehicleNumber}</strong></div>
                  <div className="inv-row"><span>Slot</span><strong>{exitResult.slotId}</strong></div>
                  <div className="inv-row"><span>Duration</span><strong>{formatDuration(exitResult.durationMins)}</strong></div>
                  <div className="inv-row"><span>Base Amount</span><strong>₹{exitResult.baseAmount}</strong></div>
                  <div className="inv-row"><span>GST (18%)</span><strong>₹{exitResult.taxAmount}</strong></div>
                  <div className="inv-row total-row"><span>Total</span><strong>₹{exitResult.totalAmount}</strong></div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setExitResult(null)}>Close</button>
                <button className="btn btn-primary" onClick={() => { setExitResult(null); }}>Done</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
