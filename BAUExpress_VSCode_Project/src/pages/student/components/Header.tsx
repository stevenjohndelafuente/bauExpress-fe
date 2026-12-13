import { Link, NavLink } from "react-router";
import { ShoppingCart, UserRound } from "lucide-react";
import { Logo } from "../../../components/ui";

export default function Header({
  cartCount,
  onCart,
  userInitials,
}: {
  cartCount: number;
  onCart: () => void;
  userInitials: string;
}) {
  return (
    <header className="sticky top-0 z-30 border-b-4 border-rtu-gold bg-white print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/shop" aria-label="BAOExpress home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={onCart}
            className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-md text-rtu-navy hover:bg-rtu-sky"
            aria-label="Cart"
          >
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rtu-gold px-1 text-[11px] font-bold text-rtu-navy">
                {cartCount}
              </span>
            )}
          </button>
          <NavLink
            to="/account/orders"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-md py-1 pl-1 pr-3 text-sm font-bold text-rtu-navy hover:bg-rtu-sky ${isActive ? "bg-rtu-sky" : ""}`
            }
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-rtu-blue text-xs text-white">
              {userInitials || <UserRound size={16} />}
            </span>
            <span className="hidden sm:inline">My Account</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
