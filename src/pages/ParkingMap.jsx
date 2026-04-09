import React, { useState } from "react";
import SlotMap from "../components/SlotMap";
import { useParkingContext } from "../context/ParkingContext";
import Toast from "../components/Toast";
import "./ParkingMap.css";

export default function ParkingMap() {
  const { slots, currentUser, updateSlot, showToast } = useParkingContext();
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [filterType, setFilterType] = useState("");

  const isAdmin = currentUser?.role === "admin";

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
  };

  const handleStatusChange = (newStatus) => {
    if (!isAdmin) return;
    updateSlot(selectedSlot.id, { status: newStatus });
    showToast(`Slot ${selectedSlot.id} marked as ${newStatus}`);
    setSelectedSlot(null);
  };

  const totals = {
    available: slots.filter(s => s.status === "available").length,
    occupied: slots.filter(s => s.status === "occupied").length,
    reserved: slots.filter(s => s.status === "reserved").length,
    maintenance: slots.filter(s => s.status === "maintenance").length,
  };

  return (
    <div className="parking-map-page">
      <Toast />
      <div className="page-header">
        <div>
          <h2 className="page-title">Parking Slot Map</h2>
          <p className="page-sub">Real-time slot occupancy across all zones</p>
        </div>
        <div className="filter-group">
          <button className={`filter-btn ${!filterType ? "active" : ""}`} onClick={() => setFilterType("")}>All</button>
          <button className={`filter-btn ${filterType === "2W" ? "active" : ""}`} onClick={() => setFilterType("2W")}>2W</button>
          <button className={`filter-btn ${filterType === "4W" ? "active" : ""}`} onClick={() => setFilterType("4W")}>4W</button>
        </div>
      </div>

      <div className="map-summary-bar">
        {Object.entries(totals).map(([key, val]) => (
          <div key={key} className={`summary-chip chip-${key}`}>
            <span className="chip-val">{val}</span>
            <span className="chip-lbl">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
          </div>
        ))}
      </div>

      <SlotMap onSlotClick={handleSlotClick} filterType={filterType} />

      {/* Slot Detail Modal */}
      {selectedSlot && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Slot {selectedSlot.id}</h5>
                <button className="btn-close" onClick={() => setSelectedSlot(null)}></button>
              </div>
              <div className="modal-body">
                <div className="slot-detail-grid">
                  <div className="detail-row"><span>Zone</span><strong>{selectedSlot.zone}</strong></div>
                  <div className="detail-row"><span>Type</span><strong>{selectedSlot.type === "2W" ? "Two-Wheeler" : "Four-Wheeler"}{selectedSlot.premium ? " (Premium)" : ""}</strong></div>
                  <div className="detail-row"><span>Floor</span><strong>{selectedSlot.floor}</strong></div>
                  <div className="detail-row"><span>Status</span>
                    <span className={`status-pill pill-${selectedSlot.status}`}>{selectedSlot.status}</span>
                  </div>
                  {selectedSlot.vehicleNumber && (
                    <div className="detail-row"><span>Vehicle</span><strong>{selectedSlot.vehicleNumber}</strong></div>
                  )}
                </div>
                {isAdmin && (
                  <div className="slot-actions mt-3">
                    <p className="text-muted" style={{ fontSize: 12, marginBottom: 10 }}>Change slot status:</p>
                    <div className="d-flex gap-2 flex-wrap">
                      {["available", "maintenance"].map(s => (
                        <button key={s} className="btn btn-sm btn-outline-secondary" onClick={() => handleStatusChange(s)}>
                          Mark {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
