import React from "react";
import { useParkingContext } from "../context/ParkingContext";
import "./Toast.css";

export default function Toast() {
  const { toast } = useParkingContext();
  if (!toast) return null;

  const icons = {
  success: "bi-check-circle-fill",
  error: "bi-x-circle-fill",
  warning: "bi-exclamation-triangle-fill",
};


  return (
    <div className={`toast-container toast-${toast.type}`} key={toast.id}>
      <span className="toast-icon">{icons[toast.type] || icons.success}</span>
      <span className="toast-msg">{toast.message}</span>
    </div>
  );
}
