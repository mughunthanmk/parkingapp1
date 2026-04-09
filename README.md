# 🅿 ParkOS – Vehicle Parking Management System

A comprehensive, fully functional frontend for a Vehicle Parking Management System built with **React**, **Bootstrap 5**, and **Context API + LocalStorage**.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Demo Credentials

| Role     | Email               | Password  |
|----------|---------------------|-----------|
| Admin    | admin@park.com      | admin123  |
| Staff    | staff@park.com      | staff123  |
| Customer | john@example.com    | john123   |

> Or use the **Quick Demo Access** buttons on the login page.

---

## 📁 Project Structure

```
src/
├── App.jsx                    # Root component with routing
├── App.css                    # Global styles & CSS variables
├── index.js                   # React entry point
│
├── context/
│   └── ParkingContext.jsx     # Global state (Context API + LocalStorage)
│
├── utils/
│   └── billingUtils.js        # Billing calculation, formatting helpers
│
├── components/
│   ├── Navbar.jsx / .css      # Top navigation bar
│   ├── SlotMap.jsx / .css     # Real-time parking slot visualization
│   ├── StatCard.jsx / .css    # Dashboard stat cards
│   └── Toast.jsx / .css       # Notification toasts
│
└── pages/
    ├── AuthPage.jsx / .css     # Login & Signup
    ├── Dashboard.jsx / .css    # Overview & stats
    ├── ParkingMap.jsx / .css   # Full slot map page
    ├── Logging.jsx / .css      # Vehicle entry & exit logging
    ├── Reservations.jsx / .css # Reservation management
    ├── Billing.jsx / .css      # Invoice & payment tracking
    └── UserManagement.jsx/.css # User admin (Admin only)
```

---

## ✨ Features

### 🔐 User Management
- Login / Signup with role-based access
- Roles: **Admin**, **Staff**, **Customer**
- Session persisted via LocalStorage

### 🗺️ Parking Slot Map (SlotMap.jsx)
- 50 slots across 3 zones (A=2W, B=4W, C=4W Premium)
- **Real-time color updates**: Green (available) → Red (occupied) → Yellow (reserved)
- Zone filter, type filter (2W/4W), hover tooltips
- Admin can change slot status to maintenance

### 🚗 Vehicle Entry & Exit Logging
- Log vehicle entry (select slot → enter details)
- Auto-updates SlotMap status instantly via Context
- Exit flow generates invoice with duration & billing
- Full history log with search

### 📅 Reservation System
- Customers & staff can book slots in advance
- Set date/time window for reservation
- Cancel reservations, status tracking

### 💰 Billing & Payments
- Dynamic invoice generation on vehicle exit
- **Rates**: 2W = ₹20 base + ₹10/hr, 4W = ₹50 base + ₹30/hr
- **GST**: 18% applied automatically
- Mark invoices as paid, revenue summary

---

## 🎨 Tech Stack

| Technology | Usage |
|------------|-------|
| React 18 | UI framework |
| Bootstrap 5 | Layout, grid, modals, badges |
| Context API | Global state management |
| LocalStorage | Data persistence (no backend needed) |
| CSS Custom Properties | Design tokens & theming |
| Google Fonts (Syne + DM Mono) | Typography |

---

## 🏗️ Architecture Notes

- **No backend required** – all state managed via React Context + LocalStorage
- **Modular** – each page and component has its own `.jsx` + `.css` file
- **Role-based routing** – pages shown/hidden based on `currentUser.role`
- **Live updates** – Context state changes immediately propagate to `SlotMap`
