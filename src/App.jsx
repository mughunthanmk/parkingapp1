import React from "react";
import { ParkingProvider, useParkingContext } from "./context/ParkingContext";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import ParkingMap from "./pages/ParkingMap";
import Logging from "./pages/Logging";
import Reservations from "./pages/Reservations";
import Billing from "./pages/Billing";
import UserManagement from "./pages/UserManagement";
import "./App.css";
import "bootstrap-icons/font/bootstrap-icons.css";

function AppContent() {
  const { currentUser, activePage } = useParkingContext();

  if (!currentUser) return <AuthPage />;

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <Dashboard />;
      case "parking-map": return <ParkingMap />;
      case "logging": return <Logging />;
      case "reservations": return <Reservations />;
      case "billing": return <Billing />;
      case "users": return <UserManagement />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">{renderPage()}</main>
    </div>
  );
}

export default function App() {
  return (
    <ParkingProvider>
      <AppContent />
    </ParkingProvider>
  );
}
