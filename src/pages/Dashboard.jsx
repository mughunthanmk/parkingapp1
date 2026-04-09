import React from "react";
import { useParkingContext } from "../context/ParkingContext";
import StatCard from "../components/StatCard";
import Toast from "../components/Toast";
import { formatCurrency, formatDateTime } from "../utils/billingUtils";
import "./Dashboard.css";

export default function Dashboard() {
  const { stats, logs, invoices, slots, currentUser, setActivePage } = useParkingContext();

  const recentLogs = [...logs].reverse().slice(0, 5);
  const recentInvoices = [...invoices].reverse().slice(0, 5);
  const occupancyPct = slots.length ? Math.round((stats.occupied / slots.length) * 100) : 0;

  return (
    <div className="dashboard">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-sub">Welcome back, <strong>{currentUser?.name}</strong> · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setActivePage("logging")}>+ Log Entry</button>
      </div>

      {/* Stats */}
     <div className="row g-3 mb-4">
  <div className="col-6 col-md-3">
    <StatCard
      icon={<i className="bi bi-circle-fill text-success"></i>}
      label="Available"
      value={stats.available}
      accent="black"
      onClick={() => setActivePage("parking-map")}
    />
  </div>

  <div className="col-6 col-md-3">
    <StatCard
      icon={<i className="bi bi-circle-fill text-danger"></i>}
      label="Occupied"
      value={stats.occupied}
      accent="black"
    />
  </div>

  <div className="col-6 col-md-3">
    <StatCard
      icon={<i className="bi bi-clock-fill text-warning"></i>}
      label="Reserved"
      value={stats.reserved}
      accent="black"
    />
  </div>

  <div className="col-6 col-md-3">
    <StatCard
      icon={<i className="bi bi-currency-rupee text-info"></i>}
      label="Total Charges"
      value={formatCurrency(stats.todayRevenue)}
      accent="black"
    />
  </div>
</div>

      {/* Occupancy + Quick stats */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="occupancy-card">
            <div className="oc-header">
              <span className="oc-label">Occupancy Rate</span>
              <span className="oc-pct">{occupancyPct}%</span>
            </div>
            <div className="oc-bar-track">
              <div className="oc-bar-fill" style={{ width: `${occupancyPct}%` }}></div>
            </div>
            <div className="oc-details">
              <span>{stats.occupied} occupied of {stats.totalSlots} total slots</span>
            </div>
            <div className="oc-zones">
              {["A", "B", "C"].map(zone => {
                const zSlots = slots.filter(s => s.zone === zone);
                const zOcc = zSlots.filter(s => s.status === "occupied").length;
                const pct = zSlots.length ? Math.round(zOcc / zSlots.length * 100) : 0;
                return (
                  <div key={zone} className="oc-zone-row">
                    <span>Zone {zone}</span>
                    <div className="oc-mini-bar">
                      <div style={{ width: `${pct}%`, background: pct > 80 ? "var(--accent-red)" : pct > 50 ? "var(--accent-primary)" : "var(--accent-green)" }}></div>
                    </div>
                    <span>{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-md-8">
  <div className="info-grid">

    <div className="info-tile">
      <span className="info-icon text-sucess">
        <i className="bi bi-car-front-fill"></i>
      </span>
      <span className="info-val">{stats.activeLogs}</span>
      <span className="info-lbl">Active Vehicles</span>
    </div>

    <div className="info-tile">
      <span className="info-icon text-warning">
        <i className="bi bi-calendar-event-fill"></i>
      </span>
      <span className="info-val">{stats.reserved}</span>
      <span className="info-lbl">Reservations</span>
    </div>

    <div className="info-tile">
      <span className="info-icon text-danger">
        <i className="bi bi-hourglass-split"></i>
      </span>
      <span className="info-val">{stats.pendingPayments}</span>
      <span className="info-lbl">Pending Bills</span>
    </div>

    <div className="info-tile">
      <span className="info-icon text-info">
        <i className="bi bi-journal-text"></i>
      </span>
      <span className="info-val">{logs.length}</span>
      <span className="info-lbl">Total Logs</span>
    </div>

  </div>
  </div>
      </div>

      {/* Recent logs & invoices */}
      <div className="row g-3">
        <div className="col-md-6">
          <div className="data-card">
            <div className="dc-header">
              <h5>Recent Activity</h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setActivePage("logging")}>View All</button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Vehicle</th><th>Slot</th><th>Time</th><th>Status</th></tr></thead>
                <tbody>
                  {recentLogs.length === 0 && (
                    <tr><td colSpan={4} className="text-center text-muted py-4">No activity yet</td></tr>
                  )}
                  {recentLogs.map(log => (
                    <tr key={log.id}>
                      <td><span className="vehicle-num">{log.vehicleNumber}</span></td>
                      <td>{log.slotId}</td>
                      <td style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatDateTime(log.entryTime)}</td>
                      <td>
                        <span className={`badge bg-${log.status === "active" ? "success" : "secondary"}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="data-card">
            <div className="dc-header">
              <h5>Recent Invoices</h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setActivePage("billing")}>View All</button>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead><tr><th>Invoice</th><th>Vehicle</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {recentInvoices.length === 0 && (
                    <tr><td colSpan={4} className="text-center text-muted py-4">No invoices yet</td></tr>
                  )}
                  {recentInvoices.map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontSize: 11, color: "var(--text-muted)" }}>{inv.id.slice(-6)}</td>
                      <td><span className="vehicle-num">{inv.vehicleNumber}</span></td>
                      <td style={{ color: "var(--accent-primary)", fontFamily: "", fontWeight: 700 }}>{formatCurrency(inv.totalAmount)}</td>
                      <td>
                        <span className={`badge bg-${inv.status === "paid" ? "success" : "warning"} text-dark`}>
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
