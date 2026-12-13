import type { Order, Product, User } from "../data/types";

export const peso = (n: number) =>
  "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const priceRange = (p: Product) => {
  const prices = p.variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? peso(min) : `${peso(min)} – ${peso(max)}`;
};

/** Unpaid orders older than 3 days can be cancelled by BAO. */
export const isOverdue = (o: Order) =>
  o.status === "to_pay" && Date.now() - new Date(o.createdAt).getTime() > 3 * 24 * 3600 * 1000;

export const orderTotal = (o: Order) => o.items.reduce((s, i) => s + i.price * i.qty, 0);

export const fullName = (u: User) =>
  `${u.firstName} ${u.middleName ? u.middleName[0] + ". " : ""}${u.lastName}`;

/** "College of Engineering (CEng)" -> "CEng" */
export const deptShort = (college: string) => college.match(/\(([^)]+)\)/)?.[1] ?? college;

export const fmtDate = (iso: string, withTime = true) =>
  new Date(iso).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });

/** Unpaid orders are cancelled after 3 days. */
export const paymentDeadline = (iso: string) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + 3);
  return fmtDate(d.toISOString(), false);
};

export const timeAgo = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} hr ago`;
  return `${Math.round(m / 1440)} day${m >= 2880 ? "s" : ""} ago`;
};

export const isToday = (iso?: string) =>
  !!iso && new Date(iso).toDateString() === new Date().toDateString();

/** BAO-YYMMDD-#### */
export const newOrderId = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `BAO-${ymd}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
};
