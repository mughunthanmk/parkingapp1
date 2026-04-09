import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { calculateBill } from "../utils/billingUtils";

const ParkingContext = createContext(null);

const STORAGE_KEYS = {
  USERS: "pms_users",
  SLOTS: "pms_slots",
  LOGS: "pms_logs",
  RESERVATIONS: "pms_reservations",
  INVOICES: "pms_invoices",
  SESSION: "pms_session",
};

// ── Seed helpers ──────────────────────────────────────────────────────────────
const generateSlots = () => {
  const slots = [];
  // Zone A – 2-Wheeler (20 slots)
  for (let i = 1; i <= 20; i++) {
    slots.push({
      id: `A${String(i).padStart(2, "0")}`,
      zone: "A",
      type: "2W",
      status: "available", // available | occupied | reserved | maintenance
      vehicleNumber: null,
      logId: null,
      floor: i <= 10 ? "G" : "1",
    });
  }
  // Zone B – 4-Wheeler (20 slots)
  for (let i = 1; i <= 20; i++) {
    slots.push({
      id: `B${String(i).padStart(2, "0")}`,
      zone: "B",
      type: "4W",
      status: i <= 3 ? "occupied" : "available",
      vehicleNumber: i <= 3 ? `DL${i}234AB` : null,
      logId: null,
      floor: i <= 10 ? "G" : "1",
    });
  }
  // Zone C – 4-Wheeler Premium (10 slots)
  for (let i = 1; i <= 10; i++) {
    slots.push({
      id: `C${String(i).padStart(2, "0")}`,
      zone: "C",
      type: "4W",
      status: "available",
      vehicleNumber: null,
      logId: null,
      floor: "P1",
      premium: true,
    });
  }
  return slots;
};

const seedUsers = () => [
  { id: "u1", name: "Admin User", email: "admin@park.com", password: "admin123", role: "admin", createdAt: new Date().toISOString() },
  { id: "u2", name: "Staff Member", email: "staff@park.com", password: "staff123", role: "staff", createdAt: new Date().toISOString() },
  { id: "u3", name: "John Customer", email: "john@example.com", password: "john123", role: "customer", createdAt: new Date().toISOString() },
];

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// ── Provider ──────────────────────────────────────────────────────────────────
export function ParkingProvider({ children }) {
  const [users, setUsers] = useState(() => load(STORAGE_KEYS.USERS, seedUsers()));
  const [slots, setSlots] = useState(() => load(STORAGE_KEYS.SLOTS, generateSlots()));
  const [logs, setLogs] = useState(() => load(STORAGE_KEYS.LOGS, []));
  const [reservations, setReservations] = useState(() => load(STORAGE_KEYS.RESERVATIONS, []));
  const [invoices, setInvoices] = useState(() => load(STORAGE_KEYS.INVOICES, []));
  const [currentUser, setCurrentUser] = useState(() => load(STORAGE_KEYS.SESSION, null));
  const [activePage, setActivePage] = useState("dashboard");
  const [toast, setToast] = useState(null);

  // Persist on change
  useEffect(() => { save(STORAGE_KEYS.USERS, users); }, [users]);
  useEffect(() => { save(STORAGE_KEYS.SLOTS, slots); }, [slots]);
  useEffect(() => { save(STORAGE_KEYS.LOGS, logs); }, [logs]);
  useEffect(() => { save(STORAGE_KEYS.RESERVATIONS, reservations); }, [reservations]);
  useEffect(() => { save(STORAGE_KEYS.INVOICES, invoices); }, [invoices]);
  useEffect(() => { save(STORAGE_KEYS.SESSION, currentUser); }, [currentUser]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // ── Auth ───────────────────────────────────────────────────────────────────
  const login = useCallback((email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { ok: false, error: "Invalid credentials" };
    setCurrentUser(user);
    return { ok: true, user };
  }, [users]);

  const signup = useCallback((name, email, password, role = "customer") => {
    if (users.find(u => u.email === email)) return { ok: false, error: "Email already registered" };
    const newUser = { id: `u${Date.now()}`, name, email, password, role, createdAt: new Date().toISOString() };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    return { ok: true, user: newUser };
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActivePage("dashboard");
  }, []);

  // ── Slot actions ───────────────────────────────────────────────────────────
  const updateSlot = useCallback((slotId, patch) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, ...patch } : s));
  }, []);

  // ── Vehicle Entry ──────────────────────────────────────────────────────────
  const logEntry = useCallback((slotId, vehicleNumber, vehicleType, driverName, contactNo) => {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return { ok: false, error: "Slot not found" };
    if (slot.status === "occupied") return { ok: false, error: "Slot already occupied" };

    const logEntry = {
      id: `LOG${Date.now()}`,
      slotId,
      vehicleNumber: vehicleNumber.toUpperCase(),
      vehicleType,
      driverName,
      contactNo,
      entryTime: new Date().toISOString(),
      exitTime: null,
      duration: null,
      status: "active",
      staffId: currentUser?.id,
    };
    setLogs(prev => [...prev, logEntry]);
    updateSlot(slotId, { status: "occupied", vehicleNumber: vehicleNumber.toUpperCase(), logId: logEntry.id });
    showToast(`Vehicle ${vehicleNumber.toUpperCase()} entered slot ${slotId}`);
    return { ok: true, log: logEntry };
  }, [slots, currentUser, updateSlot, showToast]);

  // ── Vehicle Exit ───────────────────────────────────────────────────────────
  const logExit = useCallback((logId) => {
    const log = logs.find(l => l.id === logId);
    if (!log) return { ok: false, error: "Log not found" };

    const exitTime = new Date().toISOString();
    const entryDate = new Date(log.entryTime);
    const exitDate = new Date(exitTime);
    const durationMs = exitDate - entryDate;
    const durationMins = Math.max(1, Math.round(durationMs / 60000));
    const bill = calculateBill(log.vehicleType, durationMins);

    const updatedLog = { ...log, exitTime, duration: durationMins, status: "completed" };
    setLogs(prev => prev.map(l => l.id === logId ? updatedLog : l));
    updateSlot(log.slotId, { status: "available", vehicleNumber: null, logId: null });

    const invoice = {
      id: `INV${Date.now()}`,
      logId,
      slotId: log.slotId,
      vehicleNumber: log.vehicleNumber,
      vehicleType: log.vehicleType,
      driverName: log.driverName,
      entryTime: log.entryTime,
      exitTime,
      durationMins,
      ...bill,
      status: "unpaid",
      createdAt: exitTime,
      userId: log.staffId,
    };
    setInvoices(prev => [...prev, invoice]);
    showToast(`Vehicle exited. Invoice generated: ₹${bill.totalAmount}`);
    return { ok: true, invoice, log: updatedLog };
  }, [logs, updateSlot, showToast]);

  // ── Reservations ───────────────────────────────────────────────────────────
  const createReservation = useCallback((slotId, vehicleNumber, vehicleType, fromTime, toTime, driverName, contactNo) => {
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return { ok: false, error: "Slot not found" };
    if (slot.status !== "available") return { ok: false, error: "Slot not available" };

    const res = {
      id: `RES${Date.now()}`,
      slotId,
      vehicleNumber: vehicleNumber.toUpperCase(),
      vehicleType,
      driverName,
      contactNo,
      fromTime,
      toTime,
      status: "confirmed",
      userId: currentUser?.id,
      createdAt: new Date().toISOString(),
    };
    setReservations(prev => [...prev, res]);
    updateSlot(slotId, { status: "reserved" });
    showToast(`Slot ${slotId} reserved for ${vehicleNumber.toUpperCase()}`);
    return { ok: true, reservation: res };
  }, [slots, currentUser, updateSlot, showToast]);

  const cancelReservation = useCallback((resId) => {
    const res = reservations.find(r => r.id === resId);
    if (!res) return;
    setReservations(prev => prev.map(r => r.id === resId ? { ...r, status: "cancelled" } : r));
    const hasOtherActive = reservations.some(r => r.id !== resId && r.slotId === res.slotId && r.status === "confirmed");
    if (!hasOtherActive) updateSlot(res.slotId, { status: "available" });
    showToast("Reservation cancelled", "warning");
  }, [reservations, updateSlot, showToast]);

  const markInvoicePaid = useCallback((invoiceId) => {
    setInvoices(prev => prev.map(inv => inv.id === invoiceId ? { ...inv, status: "paid", paidAt: new Date().toISOString() } : inv));
    showToast("Payment recorded successfully");
  }, [showToast]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = {
    totalSlots: slots.length,
    available: slots.filter(s => s.status === "available").length,
    occupied: slots.filter(s => s.status === "occupied").length,
    reserved: slots.filter(s => s.status === "reserved").length,
    activeLogs: logs.filter(l => l.status === "active").length,
    todayRevenue: invoices
      .filter(inv => new Date(inv.createdAt).toDateString() === new Date().toDateString())
      .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0),
    pendingPayments: invoices.filter(inv => inv.status === "unpaid").length,
  };

  return (
    <ParkingContext.Provider value={{
      currentUser, users, slots, logs, reservations, invoices, stats,
      activePage, setActivePage, toast,
      login, signup, logout,
      updateSlot, logEntry, logExit,
      createReservation, cancelReservation, markInvoicePaid,
      showToast,
    }}>
      {children}
    </ParkingContext.Provider>
  );
}

export function useParkingContext() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error("useParkingContext must be used within ParkingProvider");
  return ctx;
}
