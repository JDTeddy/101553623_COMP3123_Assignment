export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }) : "-";

export const formatSalary = (value) =>
  typeof value === "number" ? value.toLocaleString("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }) : "-";

// "2025-01-15T00:00:00.000Z" -> "2025-01-15" (the format <input type="date"> needs)
export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");