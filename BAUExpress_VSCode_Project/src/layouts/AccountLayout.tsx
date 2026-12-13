import { NavLink, Outlet, useNavigate } from "react-router";
import { Package, UserRound, LogOut } from "lucide-react";
import { useStore } from "../app/store";
import { tabFilter } from "../pages/student/MyOrdersPage";

/** Sidebar for /account/* : My Orders and Profile Details are separate sections. */
export default function AccountLayout() {
  const { user, myOrders, logoutStudent, notify } = useStore();
  const navigate = useNavigate();
  const ongoing = myOrders.filter((o) => tabFilter.ongoing.includes(o.status)).length;
  if (!user) return null;

  const links = [
    { to: "/account/orders", label: "My Orders", icon: Package, badge: ongoing },
    { to: "/account/profile", label: "Profile Details", icon: UserRound, badge: 0 },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#E8EFFF]">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 pt-8 md:grid-cols-[240px_1fr]">
      <aside className="h-fit">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-rtu-blue font-display font-bold text-white">
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div className="min-w-0">
            <div className="truncate font-bold">
              {user.firstName} {user.lastName}
            </div>
            <div className="font-mono text-xs text-muted">{user.studentNo}</div>
          </div>
        </div>
        <nav className="mt-3 flex gap-1 md:flex-col">
          {links.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-1 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-bold md:flex-none ${isActive ? "bg-rtu-sky text-rtu-blue" : "text-muted hover:bg-white hover:text-ink"}`
              }
            >
              <Icon size={18} /> {label}
              {badge > 0 && (
                <span className="ml-auto rounded-full bg-rtu-gold px-1.5 text-[11px] text-rtu-navy">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
          <button
            onClick={() => {
              // Leave the protected page first so the login guard doesn't kick in.
              navigate("/");
              logoutStudent();
              notify("Logged out");
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-bold text-muted hover:bg-red-50 hover:text-red-600 md:mt-4"
          >
            <LogOut size={18} /> <span className="hidden md:inline">Log out</span>
          </button>
        </nav>
      </aside>

      <section className="min-w-0">
        <Outlet />
      </section>
      </div>
    </main>
  );
}
