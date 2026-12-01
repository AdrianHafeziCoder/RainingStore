const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (n) => usd.format(Number.isFinite(n) ? n : 0);
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const fmtDate = (t) =>
  new Date(t).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
export const fmtDateTime = (t) =>
  new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("") || "?";
