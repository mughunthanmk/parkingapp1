import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import Toast from "../components/Toast";
import { formatCurrency, formatDateTime, formatDuration, RATES, TAX_RATE } from "../utils/billingUtils";
import "./Billing.css";

export default function Billing() {
  const { invoices, markInvoicePaid } = useParkingContext();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = invoices
    .filter(inv => filter === "all" || inv.status === filter)
    .filter(inv =>
      inv.vehicleNumber?.includes(search.toUpperCase()) ||
      inv.id?.includes(search.toUpperCase()) ||
      inv.slotId?.includes(search.toUpperCase())
    )
    .reverse();

  const totalRevenue = invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.totalAmount, 0);
  const pendingRevenue = invoices.filter(i => i.status === "unpaid").reduce((s, i) => s + i.totalAmount, 0);

  return (
    <div className="billing-page">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">Billing & Payments</h2>
          <p className="page-sub">Invoice management and payment tracking</p>
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="rev-summary mb-4">
        <div className="rev-card rev-total">
          <span className="rev-icon">💰</span>
          <div>
            <div className="rev-val">{formatCurrency(totalRevenue)}</div>
            <div className="rev-lbl">Total Collected</div>
          </div>
        </div>
        <div className="rev-card rev-pending">
          <span className="rev-icon">⏳</span>
          <div>
            <div className="rev-val">{formatCurrency(pendingRevenue)}</div>
            <div className="rev-lbl">Pending Collection</div>
          </div>
        </div>
        <div className="rev-card rev-count">
          <span className="rev-icon">🧾</span>
          <div>
            <div className="rev-val">{invoices.length}</div>
            <div className="rev-lbl">Total Invoices</div>
          </div>
        </div>
        <div className="rev-card rev-rate-info">
          <div className="rate-table">
  <div className="rate-row">
    <span>
      <i className="bi bi-bicycle me-2"></i>
      2W Base
    </span>
    <strong>
      ₹{RATES["2W"].baseAmount}/hr + ₹{RATES["2W"].perHour}/hr
    </strong>
  </div>

  <div className="rate-row">
    <span>
      <i className="bi bi-car-front me-2"></i>
      4W Base
    </span>
    <strong>
      ₹{RATES["4W"].baseAmount}/hr + ₹{RATES["4W"].perHour}/hr
    </strong>
  </div>

  <div className="rate-row">
    <span>
      <i className="bi bi-car-front-fill me-2 text-warning"></i>
      4W Premium
    </span>
    <strong>
      ₹{RATES["4W-PREMIUM"].baseAmount}/hr + ₹{RATES["4W-PREMIUM"].perHour}/hr
    </strong>
  </div>

  <div className="rate-row">
    <span>
      <i className="bi bi-receipt me-2"></i>
      GST
    </span>
    <strong>{TAX_RATE * 100}%</strong>
  </div>
</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="billing-toolbar mb-3">
        <div className="tab-group">
          {["all", "unpaid", "paid"].map(f => (
            <button key={f} className={`tab-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="tab-count">{invoices.filter(i => f === "all" || i.status === f).length}</span>
            </button>
          ))}
        </div>
        <input
          className="form-control"
          style={{ maxWidth: 220 }}
          placeholder="Search invoice / vehicle..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Invoices Table */}
      <div className="form-card">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Vehicle</th>
                <th>Slot</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Base</th>
                <th>GST</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="text-center text-muted py-5">No invoices found</td></tr>
              )}
              {filtered.map(inv => (
                <tr key={inv.id} className={inv.status === "unpaid" ? "row-unpaid" : ""}>
                  <td style={{ fontSize: 11 }}><span className="inv-id-tag">{inv.id.slice(-8)}</span></td>
                  <td><span className="vehicle-num">{inv.vehicleNumber}</span></td>
                  <td>{inv.slotId}</td>
                  <td><span className="type-pill">{inv.vehicleType}</span></td>
                  <td>{formatDuration(inv.durationMins)}</td>
                  <td>{formatCurrency(inv.baseAmount)}</td>
                  <td style={{ color: "var(--text-muted)" }}>{formatCurrency(inv.taxAmount)}</td>
                  <td><strong style={{ color: "var(--accent-primary)", fontFamily: "Verdana" }}>{formatCurrency(inv.totalAmount)}</strong></td>
                  <td>
                    <span className={`badge bg-${inv.status === "paid" ? "success" : "warning"} text-dark`}>
                      {inv.status}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => setSelected(inv)}>View</button>
                      {inv.status === "unpaid" && (
                        <button className="btn btn-sm btn-success" onClick={() => markInvoicePaid(inv.id)}>Pay</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      {selected && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.75)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                    <h5 className="modal-title">
                      <i className="bi bi-receipt me-2"></i>
                      Invoice Detail
                    </h5>
                <button className="btn-close" onClick={() => setSelected(null)}></button>
              </div>
              <div className="modal-body">
                <div className="inv-detail-header">
                  <div className="inv-num">{selected.vehicleNumber}</div>
                  <span className={`badge bg-${selected.status === "paid" ? "success" : "warning"} text-dark`}>{selected.status}</span>
                </div>
                <div className="invoice-preview">
                  <div className="inv-row"><span>Invoice ID</span><strong>{selected.id}</strong></div>
                  <div className="inv-row"><span>Slot</span><strong>{selected.slotId}</strong></div>
                  <div className="inv-row"><span>Vehicle Type</span><strong>{selected.rateLabel}</strong></div>
                  <div className="inv-row"><span>Driver</span><strong>{selected.driverName || "—"}</strong></div>
                  <div className="inv-row"><span>Entry Time</span><strong>{formatDateTime(selected.entryTime)}</strong></div>
                  <div className="inv-row"><span>Exit Time</span><strong>{formatDateTime(selected.exitTime)}</strong></div>
                  <div className="inv-row"><span>Duration</span><strong>{formatDuration(selected.durationMins)}</strong></div>
                  <div className="inv-row"><span>Billable Hours</span><strong>{selected.billableHours}h</strong></div>
                  <div className="inv-row"><span>Base Amount</span><strong>{formatCurrency(selected.baseAmount)}</strong></div>
                  <div className="inv-row"><span>GST ({selected.taxRate}%)</span><strong>{formatCurrency(selected.taxAmount)}</strong></div>
                  <div className="inv-row total-row"><span>Total</span><strong>{formatCurrency(selected.totalAmount)}</strong></div>
                </div>
                {selected.paidAt && <p className="text-muted mt-3" style={{ fontSize: 12 }}>Paid at: {formatDateTime(selected.paidAt)}</p>}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setSelected(null)}>Close</button>
                {selected.status === "unpaid" && (
                  <button className="btn btn-success" onClick={() => { markInvoicePaid(selected.id); setSelected(null); }}>Mark as Paid</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
