import { Link } from "react-router";
import { Logo, btn } from "../../components/ui";

export default function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8 font-mono text-sm font-semibold text-rtu-gold-dark">ERROR 404</div>
        <h1 className="mt-2 text-3xl font-extrabold text-rtu-navy">This page doesn't exist.</h1>
        <p className="mt-2 text-muted">The link may be wrong or the page was moved.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className={btn.outline}>
            Go to home
          </Link>
          <Link to="/shop" className={btn.primary}>
            Go to shop
          </Link>
        </div>
      </div>
    </div>
  );
}
