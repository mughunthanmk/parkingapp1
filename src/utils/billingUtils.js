// Billing rates
export const RATES = {
  "2W": { baseHours: 1, baseAmount: 20, perHour: 10, label: "Two-Wheeler" },
  "4W": { baseHours: 1, baseAmount: 50, perHour: 30, label: "Four-Wheeler" },
  "4W-PREMIUM": { baseHours: 1, baseAmount: 80, perHour: 50, label: "Four-Wheeler Premium" },
};

export const TAX_RATE = 0.18; // 18% GST

export function calculateBill(vehicleType, durationMins, isPremium = false) {
  const key = vehicleType === "4W" && isPremium ? "4W-PREMIUM" : vehicleType;
  const rate = RATES[key] || RATES["2W"];

  const hours = durationMins / 60;
  const billableHours = Math.ceil(hours); // round up to nearest hour

  let baseAmount = rate.baseAmount;
  if (billableHours > rate.baseHours) {
    baseAmount += (billableHours - rate.baseHours) * rate.perHour;
  }

  const taxAmount = parseFloat((baseAmount * TAX_RATE).toFixed(2));
  const totalAmount = parseFloat((baseAmount + taxAmount).toFixed(2));

  return {
    vehicleType,
    rateKey: key,
    durationMins,
    billableHours,
    baseAmount,
    taxAmount,
    taxRate: TAX_RATE * 100,
    totalAmount,
    rateLabel: rate.label,
  };
}

export function formatDuration(minutes) {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount || 0);
}

export function formatDateTime(isoStr) {
  if (!isoStr) return "—";
  return new Date(isoStr).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

export function formatTime(isoStr) {
  if (!isoStr) return "—";
  return new Date(isoStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
