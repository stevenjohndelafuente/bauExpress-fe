import { useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router";
import { LayoutDashboard, ClipboardList, PackageCheck, Boxes, LogOut } from "lucide-react";
import { useStore } from "../app/store";
import { Logo } from "../components/ui";
import type { Campus, Order } from "../data";
import OrderPanel, { type AdminActions } from "../pages/admin/components/OrderPanel";

export type CampusFilter = "All" | Campus;

/** Shared with every admin page through <Outlet context>. Read it with useAdmin(). */
type AdminContext = {
  campus: CampusFilter;
  /** Orders filtered by the campus switch in the top bar. */
  orders: Order[];
  /** Opens the order panel by adding ?order=<id> to the current URL. */
  openOrder: (id: string) => void;
};

export const useAdmin = () => useOutletContext<AdminContext>();

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList, end: false },
  { to: "/admin/claim", label: "Claim Counter", icon: PackageCheck, end: false },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes, end: false },
];

const titles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/orders": "Orders",
  "/admin/claim": "Claim Counter",
  "/admin/inventory": "Inventory",
};

export default function AdminLayout() {
  const store = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [campus, setCampus] = useState<CampusFilter>("All");

  if (!store.staffLoggedIn) return <Navigate to="/admin/login" replace />;

  const orders =
    campus === "All" ? store.orders : store.orders.filter((o) => o.student.campus === campus);
  const badges: Record<string, number> = {
    "/admin/orders": orders.filter((o) => o.status === "verifying").length,
    "/admin/claim": orders.filter((o) => o.status === "to_claim").length,
    "/admin/inventory": store.products.reduce(
      (n, p) => n + p.variants.filter((v) => v.stock <= 5).length,
      0,
    ),
  };

  const openId = params.get("order");
  const openOrder = (id: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("order", id);
      return next;
    });
  const closeOrder = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("order");
      return next;
    });
  const open = openId ? store.findOrder(openId) : undefined;

  const actions: AdminActions = {
    approve: (id, orNo) => (
      store.approvePayment(id, orNo),
      store.notify("Payment verified. Student notified.")
    ),
    reject: (id, r) => (
      store.rejectSlip(id, r),
      store.notify("Slip rejected. Student asked to re-upload.")
    ),
    claim: (id) => (store.markClaimed(id), store.notify("Items released. Order completed.")),
    cancel: (id, r) => (store.cancelOrder(id, r), store.notify("Order cancelled. Stock returned.")),
  };

  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex min-h-screen bg-[#E8EFFF]">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-line bg-white">
        <div className="border-b-4 border-rtu-gold px-4 py-4">
          <Logo />
          <span className="mt-2 inline-block rounded bg-rtu-blue px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
            Admin panel
          </span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {nav.map(({ to, label, icon: Icon, end }) => {
            const badge = badges[to] ?? 0;
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-bold ${isActive ? "bg-rtu-sky text-rtu-blue" : "text-muted hover:bg-paper hover:text-ink"}`
                }
              >
                <Icon size={18} /> {label}
                {badge > 0 && (
                  <span
                    className={`ml-auto rounded-full px-1.5 text-[11px] ${to === "/admin/inventory" ? "bg-red-50 text-red-600" : "bg-rtu-gold text-rtu-navy"}`}
                  >
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="border-t border-line p-3">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-rtu-gold font-display text-sm font-bold text-rtu-navy">
              LB
            </div>
            <div className="min-w-0 text-sm leading-tight">
              <div className="truncate font-bold">Lorna Bautista</div>
              <div className="text-xs text-muted">BAO Staff</div>
            </div>
          </div>
          <button
            onClick={() => {
              // Leave the protected page first so the login guard doesn't kick in.
              navigate("/");
              store.logoutStaff();
              store.notify("Logged out of admin panel");
            }}
            className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm font-bold text-muted hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/95 px-6 py-3 backdrop-blur">
          <div>
            <h1 className="text-xl font-extrabold text-rtu-navy">
              {titles[pathname.replace(/\/$/, "")] ?? "Admin"}
            </h1>
            <div className="text-xs text-muted">{today}</div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted">Campus:</span>
            <div className="flex rounded-md border border-line bg-paper p-0.5">
              {(["All", "Pasig", "Mandaluyong"] as CampusFilter[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setCampus(c)}
                  className={`cursor-pointer rounded px-3 py-1 font-bold ${campus === c ? "bg-white text-rtu-blue shadow-sm" : "text-muted hover:text-ink"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet context={{ campus, orders, openOrder } satisfies AdminContext} />
        </main>
      </div>

      {open && <OrderPanel key={open.id} order={open} actions={actions} onClose={closeOrder} />}
    </div>
  );
}
