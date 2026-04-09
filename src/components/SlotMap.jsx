import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import "./SlotMap.css";

const STATUS_CONFIG = {
  available: { label: "Available", color: "#22c55e", bg: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.3)" },
  occupied: { label: "Occupied", color: "#ef4444", bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)" },
  reserved: { label: "Reserved", color: "#f0b429", bg: "rgba(240,180,41,0.12)", border: "rgba(240,180,41,0.3)" },
  maintenance: { label: "Maintenance", color: "#6b7280", bg: "rgba(107,114,128,0.12)", border: "rgba(107,114,128,0.3)" },
};

export default function SlotMap({ onSlotClick, filterType }) {
  const { slots } = useParkingContext();
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [activeZone, setActiveZone] = useState("all");

  const zones = ["all", "A", "B", "C"];
  const filtered = slots.filter(s => {
    if (activeZone !== "all" && s.zone !== activeZone) return false;
    if (filterType && s.type !== filterType) return false;
    return true;
  });

  const grouped = filtered.reduce((acc, slot) => {
    const key = slot.zone;
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {});

  return (
    <div className="slot-map-wrapper">
      <div className="slot-map-controls">
        <div className="zone-filters">
          {zones.map(z => (
            <button
              key={z}
              className={`zone-btn ${activeZone === z ? "active" : ""}`}
              onClick={() => setActiveZone(z)}
            >
              {z === "all" ? "All Zones" : `Zone ${z}`}
            </button>
          ))}
        </div>
        <div className="slot-legend">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="legend-item">
              <span className="legend-dot" style={{ background: cfg.color }}></span>
              <span>{cfg.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="zones-grid">
        {Object.entries(grouped).map(([zone, zoneSlots]) => (
          <div key={zone} className="zone-section">
            <div className="zone-header">
              <h5 className="zone-title">
                Zone {zone}
                <span className="zone-type-badge">{zoneSlots[0]?.type} {zoneSlots[0]?.premium ? "Premium" : ""}</span>
              </h5>
              <div className="zone-stats">
                <span className="zs-avail">{zoneSlots.filter(s => s.status === "available").length} free</span>
                <span className="zs-sep">/</span>
                <span className="zs-total">{zoneSlots.length} total</span>
              </div>
            </div>
            <div className="slots-grid">
              {zoneSlots.map(slot => {
                const cfg = STATUS_CONFIG[slot.status] || STATUS_CONFIG.available;
                const isHovered = hoveredSlot === slot.id;
                return (
                  <div
                    key={slot.id}
                    className={`slot-cell ${slot.status} ${isHovered ? "hovered" : ""} ${onSlotClick ? "interactive" : ""}`}
                    style={{
                      "--slot-color": cfg.color,
                      "--slot-bg": cfg.bg,
                      "--slot-border": cfg.border,
                    }}
                    onClick={() => onSlotClick && onSlotClick(slot)}
                    onMouseEnter={() => setHoveredSlot(slot.id)}
                    onMouseLeave={() => setHoveredSlot(null)}
                  >
                    <div className="slot-car-icon">
                      {slot.type === "2W" ? (
                        <i className="bi bi-bicycle me-1"></i>
                        ) : (
                        <i className="bi bi-car-front"></i>
                      )}
                     </div>
                    <div className="slot-id">{slot.id}</div>
                    <div className="slot-status-dot" style={{ background: cfg.color }}></div>
                    {slot.vehicleNumber && (
                      <div className="slot-vehicle">{slot.vehicleNumber}</div>
                    )}
                    {isHovered && (
                      <div className="slot-tooltip">
                        <strong>{slot.id}</strong>
                        <span>{cfg.label}</span>
                        {slot.vehicleNumber && <span>{slot.vehicleNumber}</span>}
                        <span>Floor {slot.floor}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <p>No slots found for the selected filter.</p>
        </div>
      )}
    </div>
  );
}
