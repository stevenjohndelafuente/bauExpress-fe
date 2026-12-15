
import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useStore } from "../../app/store";
import { Logo, Input, btn } from "../../components/ui";
import { loginStaff as loginStaffApi } from "../../lib/auth";

export default function AdminLoginPage() {
  const { staffLoggedIn, loginStaff, notify } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onBack = () => navigate("/");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await loginStaffApi(email.trim(), pw);

      loginStaff();
      notify(`Welcome, ${user.firstName}!`);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (staffLoggedIn) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <button
          onClick={onBack}
          className={btn.ghost + " mb-4 -ml-2"}
          type="button"
        >
          <ArrowLeft size={16} /> Back to student site
        </button>

        <form
          onSubmit={onSubmit}
          className="rounded-lg border border-line border-t-4 border-t-rtu-gold bg-white p-7"
        >
          <div className="-ml-[20px]">

          <Logo />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-rtu-blue" />
            <h1 className="text-2xl font-extrabold text-rtu-navy">
              Staff log in
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted">
            For BAU personnel only. Accounts are given by the office head.
          </p>

          <div className="mt-6 grid gap-4">
            <Input
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>

          {error && (
            <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={btn.primary + " mt-5 w-full py-3"}
          >
            {loading ? "Logging in..." : "Log in to admin panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
