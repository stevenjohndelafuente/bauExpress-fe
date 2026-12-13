import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useStore } from "../../app/store";
import { Logo, Input, btn } from "../../components/ui";

export default function AdminLoginPage() {
  const { staffLoggedIn, loginStaff, notify } = useStore();
  const navigate = useNavigate();
  const onBack = () => navigate("/");
  const onDone = () => {
    loginStaff();
    notify("Welcome, Lorna!");
    navigate("/admin", { replace: true });
  };
  const [id, setId] = useState("bao-staff01");
  const [pw, setPw] = useState("password123");
  if (staffLoggedIn) return <Navigate to="/admin" replace />;

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <button onClick={onBack} className={btn.ghost + " mb-4 -ml-2"}>
          <ArrowLeft size={16} /> Back to student site
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onDone();
          }}
          className="rounded-lg border border-line border-t-4 border-t-rtu-gold bg-white p-7"
        >
          <Logo />
          <div className="mt-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-rtu-blue" />
            <h1 className="text-2xl font-extrabold text-rtu-navy">Staff log in</h1>
          </div>
          <p className="mt-1 text-sm text-muted">
            For BAO personnel only. Accounts are given by the office head.
          </p>
          <div className="mt-6 grid gap-4">
            <Input label="Staff ID" required value={id} onChange={(e) => setId(e.target.value)} />
            <Input
              label="Password"
              type="password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>
          <p className="mt-3 rounded-md bg-rtu-cream px-3 py-2 text-xs text-rtu-gold-dark">
            Prototype: demo staff account is pre-filled.
          </p>
          <button className={btn.primary + " mt-5 w-full py-3"}>Log in to admin panel</button>
        </form>
      </div>
    </div>
  );
}
