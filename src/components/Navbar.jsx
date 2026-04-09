import React, { useState } from "react";
import { useParkingContext } from "../context/ParkingContext";
import "./Navbar.css";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <i className="bi bi-speedometer2"></i>,
    roles: ["admin", "staff", "customer"],
  },
  {
    id: "parking-map",
    label: "Slot Map",
    icon: <i className="bi bi-map-fill"></i>,
    roles: ["admin", "staff", "customer"],
  },
  {
    id: "logging",
    label: "Entry / Exit",
    icon: <i className="bi bi-car-front-fill"></i>,
    roles: ["admin", "staff"],
  },
  {
    id: "reservations",
    label: "Reservations",
    icon: <i className="bi bi-calendar-event-fill"></i>,
    roles: ["admin", "staff", "customer"],
  },
  {
    id: "billing",
    label: "Billing",
    icon: <i className="bi bi-currency-rupee"></i>,
    roles: ["admin", "staff"],
  },
  {
    id: "users",
    label: "Users",
    icon: <i className="bi bi-people-fill"></i>,
    roles: ["admin"],
  },
];

export default function Navbar() {
  const { currentUser, activePage, setActivePage, logout, stats } = useParkingContext();
  const [menuOpen, setMenuOpen] = useState(false);

  const allowed = NAV_ITEMS.filter(i => i.roles.includes(currentUser?.role));

  return (
    <nav className="pms-navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <span className="brand-icon fs-3 text-primary">
            <b className='brand-icon'>🅿</b>
          </span>

          <div>
            <span className="brand-name">ParkOS</span>
            <span className="brand-sub">Management System</span>
          </div>
        </div>

        <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
          {allowed.map(item => (
            <button
              key={item.id}
              className={`nav-link-btn ${activePage === item.id ? "active" : ""}`}
              onClick={() => { setActivePage(item.id); setMenuOpen(false); }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="navbar-right">
          <div className="live-badge">
            <span className="live-dot"></span>
            <span className="free">{stats.available} Free</span>
          </div>
          <div className="user-info">
            <div className="user-avatar">{currentUser?.name?.charAt(0)}</div>
            <div className="user-details">
              <span className="user-name">{currentUser?.name}</span>
              <span className={`role-badge role-${currentUser?.role}`}>{currentUser?.role}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={logout} title="Logout">⏻</button>
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>
    </nav>
  );
}
