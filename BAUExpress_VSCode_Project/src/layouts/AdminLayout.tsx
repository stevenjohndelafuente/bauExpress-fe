
import { useEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router";

import {
  LayoutDashboard,
  ClipboardList,
  PackageCheck,
  Boxes,
  LogOut,
} from "lucide-react";

import { useStore } from "../app/store";
import { Logo } from "../components/ui";
import type { Campus, Order, User } from "../data";

import OrderPanel, {
  type AdminActions,
} from "../pages/admin/components/OrderPanel";

import { getCurrentUser } from "../lib/auth";
import { clearAuthToken } from "../lib/api";

import {
  approveStaffPayment,
  rejectStaffPayment,
  claimStaffOrder,
} from "../lib/orders";

export type CampusFilter = "All" | Campus;

type AdminContext = {
  campus: CampusFilter;
  orders: Order[];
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
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [staffVerified, setStaffVerified] = useState(false);
  const [staffUser, setStaffUser] = useState<User | null>(null);

  // Validate the staff session using the backend.
  useEffect(() => {
    let active = true;

    const verifyStaffSession = async () => {
      try {
        const user = await getCurrentUser();

        if (user.role !== "STAFF") {
          throw new Error("This account is not authorized for the admin panel.");
        }

        if (!active) return;

        setStaffUser(user);
        store.loginStaff();
        setStaffVerified(true);

        // Load actual student orders from PostgreSQL.
        try {
          await store.loadStaffOrders();
        } catch (error) {
          console.error("Unable to load BAO orders:", error);
          store.notify("Unable to load orders. Please refresh the page.");
        }
      } catch {
        clearAuthToken();
        store.logoutStaff();

        if (active) {
          setStaffVerified(false);
          navigate("/admin/login", { replace: true });
        }
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    };

    verifyStaffSession();

    return () => {
      active = false;
    };
  }, [navigate]);

  const orders =
    campus === "All"
      ? store.orders
      : store.orders.filter((o) => o.student.campus === campus);

  const badges: Record<string, number> = {
    "/admin/orders": orders.filter((o) => o.status === "verifying").length,
    "/admin/claim": orders.filter((o) => o.status === "to_claim").length,
    "/admin/inventory": store.products.reduce(
      (n, p) => n + p.variants.filter((v) => v.stock <= 5).length,
      0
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

  // BAO staff actions
  const actions: AdminActions = {
    approve: async (id, orNo) => {
      // Save approval to PostgreSQL.
      await approveStaffPayment(id, orNo);

      // Reload orders after successful approval.
      try {
        await store.loadStaffOrders();
      } catch (error) {
        console.error("Unable to refresh orders after approval:", error);
        store.notify("Payment approved, but orders could not refresh. Please reload.");
        return;
      }

      store.notify("Payment verified successfully.");
    },

    reject: async (id, reason) => {
      // Save rejection to PostgreSQL.
      await rejectStaffPayment(id, reason);

      // Reload orders after successful rejection.
      try {
        await store.loadStaffOrders();
      } catch (error) {
        console.error("Unable to refresh orders after rejection:", error);
        store.notify("Payment rejected, but orders could not refresh. Please reload.");
        return;
      }

      store.notify("Slip rejected. Student can upload a replacement.");
    },

    // Save claiming to PostgreSQL.
    claim: async (id) => {
      await claimStaffOrder(id);

      try {
        await store.loadStaffOrders();
      } catch (error) {
        console.error("Unable to refresh orders after claiming:", error);
        store.notify(
          "Order claimed successfully, but the dashboard could not refresh. Please reload."
        );
        return;
      }

      store.notify("Items released. Order successfully claimed.");
      },

    // Existing cancellation behavior remains unchanged for now.
    cancel: (id, r) => (
      store.cancelOrder(id, r),
      store.notify("Order cancelled. Stock returned.")
    ),
  };

  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const staffName = staffUser
    ? `${staffUser.firstName} ${staffUser.lastName}`
    : "BAO Staff";

  const staffInitials = staffUser
    ? `${staffUser.firstName.charAt(0)}${staffUser.lastName.charAt(0)}`
    : "BS";

  // Do not render the admin panel while authentication is being checked.
  if (checkingAuth) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#E8EFFF]">
        <div className="text-center">
          <div className="font-bold text-rtu-navy">
            Verifying staff account...
          </div>
          <p className="mt-1 text-sm text-muted">
            Please wait while we check your session.
          </p>
        </div>
      </div>
    );
  }

  if (!staffVerified) {
    return <Navigate to="/admin/login" replace />;
  }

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
                  `flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-bold ${
                    isActive
                      ? "bg-rtu-sky text-rtu-blue"
                      : "text-muted hover:bg-paper hover:text-ink"
                  }`
                }
              >
                <Icon size={18} /> {label}

                {badge > 0 && (
                  <span
                    className={`ml-auto rounded-full px-1.5 text-[11px] ${
                      to === "/admin/inventory"
                        ? "bg-red-50 text-red-600"
                        : "bg-rtu-gold text-rtu-navy"
                    }`}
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
              {staffInitials.toUpperCase()}
            </div>

            <div className="min-w-0 text-sm leading-tight">
              <div className="truncate font-bold">{staffName}</div>
              <div className="text-xs text-muted">BAO Staff</div>
            </div>
          </div>

          <button
            onClick={() => {
              clearAuthToken();
              store.logoutStaff();
              navigate("/", { replace: true });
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
              {(["All", "Pasig", "Mandaluyong"] as CampusFilter[]).map(
                (c) => (
                  <button
                    key={c}
                    onClick={() => setCampus(c)}
                    className={`cursor-pointer rounded px-3 py-1 font-bold ${
                      campus === c
                        ? "bg-white text-rtu-blue shadow-sm"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {c}
                  </button>
                )
              )}
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet context={{ campus, orders, openOrder } satisfies AdminContext} />
        </main>
      </div>

      {open && (
        <OrderPanel
          key={open.id}
          order={open}
          actions={actions}
          onClose={closeOrder}
        />
      )}
    </div>
  );
}
