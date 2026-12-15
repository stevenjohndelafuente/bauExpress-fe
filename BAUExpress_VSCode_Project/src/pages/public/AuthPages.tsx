
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useStore } from "../../app/store";
import { Logo, Input, Select, Combobox, btn } from "../../components/ui";
import { departments, type Campus, type User } from "../../data";
import {
  registerStudent,
  loginStudent as loginStudentApi,
} from "../../lib/auth";

export const SignupPage = () => <AuthShell mode="signup" />;
export const LoginPage = () => <AuthShell mode="login" />;

function AuthShell({ mode }: { mode: "signup" | "login" }) {
  const { user, loginStudent, notify } = useStore();
  const navigate = useNavigate();
  const from =
    (useLocation().state as { from?: string } | null)?.from ?? "/shop";

  if (user) return <Navigate to={from} replace />;

  const onDone = (u: User) => {
    loginStudent(u);
    notify(
      mode === "signup"
        ? "Account created. Welcome!"
        : `Welcome back, ${u.firstName}!`
    );
    navigate(from, { replace: true });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[420px_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-rtu-blue p-10 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-rtu-gold/30" />

        <Link
          to="/"
          className="relative flex w-fit items-center gap-1.5 text-sm font-bold text-white/80 hover:text-white"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">
            {mode === "signup"
              ? "One account for all your BAU orders."
              : "Welcome back, Iskolar!"}
          </h2>

          <p className="mt-4 text-white/75">
            Use your RTU student number so the BAU staff can match your order
            slip when you claim your items.
          </p>
        </div>

        <div className="relative border-t border-white/20 pt-4 text-sm text-white/60">
          Rizal Technological University · Business Administration Office
        </div>
      </aside>

      <main className="flex justify-center px-4 py-10">
        <div className="w-full max-w-xl">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link to="/" className={btn.ghost}>
              <ArrowLeft size={16} /> Back
            </Link>
          </div>

          {mode === "signup" ? (
            <SignupForm onDone={onDone} />
          ) : (
            <LoginForm onDone={onDone} />
          )}

          <p className="mt-6 text-center text-sm text-muted">
            {mode === "signup"
              ? "Already have an account?"
              : "Don't have an account yet?"}{" "}
            <Link
              to={mode === "signup" ? "/login" : "/signup"}
              state={{ from }}
              className="font-bold text-rtu-blue underline-offset-2 hover:underline"
            >
              {mode === "signup" ? "Log in" : "Create one"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

// --------------------------------------------------
// STUDENT REGISTRATION
// --------------------------------------------------

function SignupForm({ onDone }: { onDone: (u: User) => void }) {
  const [f, setF] = useState({
    studentNo: "",
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    campus: "" as Campus | "",
    college: "",
    program: "",
    password: "",
    confirm: "",
  });

  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set =
    (k: keyof typeof f) =>
    (e: { target: { value: string } }) =>
      setF((current) => ({ ...current, [k]: e.target.value }));

  const dept = departments.find((d) => d.name === f.college);
  const needsProgram = !!dept && dept.programs.length > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!/^\d{4}-\d{6}$/.test(f.studentNo)) {
      return setError(
        "Student number should look like 2023-123456."
      );
    }

    if (f.password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }

    if (f.password !== f.confirm) {
      return setError("Passwords do not match.");
    }

    if (!f.campus) {
      return setError("Please select your campus.");
    }

    if (needsProgram && !f.program) {
      return setError("Please select your program.");
    }

    try {
      setLoading(true);

      const user = await registerStudent({
        studentNo: f.studentNo.trim(),
        firstName: f.firstName.trim(),
        middleName: f.middleName.trim(),
        lastName: f.lastName.trim(),
        email: f.email.trim(),
        password: f.password,
        campus: f.campus,
        college: f.college,
        program: needsProgram ? f.program : "—",
      });

      onDone(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h1 className="text-3xl font-extrabold text-rtu-navy">
        Create your account
      </h1>

      <p className="mt-1 text-muted">
        Fill in your details exactly as they appear on your RTU registration form.
      </p>

      <fieldset className="mt-8">
        <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
          1 · Student info
        </legend>

        <div className="grid gap-4">
          <Input
            label="Student number"
            placeholder="2023-123456"
            required
            value={f.studentNo}
            onChange={set("studentNo")}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="First name"
              required
              value={f.firstName}
              onChange={set("firstName")}
            />

            <Input
              label="Middle name"
              hint="optional"
              value={f.middleName}
              onChange={set("middleName")}
            />

            <Input
              label="Last name"
              required
              value={f.lastName}
              onChange={set("lastName")}
            />
          </div>

          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            required
            value={f.email}
            onChange={set("email")}
          />
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
          2 · Campus &amp; department
        </legend>

        <div className="mb-4">
          <span className="mb-1 block text-sm font-bold">Campus</span>

          <div className="grid grid-cols-2 gap-3">
            {(["Pasig", "Mandaluyong"] as Campus[]).map((c) => (
              <label
                key={c}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-[15px] ${
                  f.campus === c
                    ? "border-rtu-blue bg-rtu-sky font-bold text-rtu-blue"
                    : "border-line bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="campus"
                  required
                  checked={f.campus === c}
                  onChange={() =>
                    setF((current) => ({ ...current, campus: c }))
                  }
                  className="accent-rtu-blue"
                />
                {c}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <Combobox
            label="College / Institute"
            required
            placeholder="Type to search, e.g. ICS, Engineering, Psychology"
            value={f.college}
            onChange={(v) =>
              setF((current) => ({
                ...current,
                college: v,
                program: "",
              }))
            }
            options={departments.map((d) => ({
              value: d.name,
              group: d.group === "College" ? "Colleges" : "Institutes",
              keywords: d.programs,
            }))}
          />

          {needsProgram && (
            <Select
              label="Program"
              required
              value={f.program}
              onChange={set("program")}
            >
              <option value="">Select your program</option>

              {dept!.programs.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Select>
          )}
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
          3 · Password
        </legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Password"
            hint="min. 8 characters"
            type={show ? "text" : "password"}
            required
            value={f.password}
            onChange={set("password")}
          />

          <Input
            label="Confirm password"
            type={show ? "text" : "password"}
            required
            value={f.confirm}
            onChange={set("confirm")}
          />
        </div>

        <button
          type="button"
          onClick={() => setShow(!show)}
          className={btn.ghost + " mt-2 -ml-2"}
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
          {show ? "Hide" : "Show"} password
        </button>
      </fieldset>

      {error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        disabled={loading}
        className={
          btn.primary +
          " mt-6 w-full py-3 text-base disabled:opacity-50"
        }
      >
        {loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}

// --------------------------------------------------
// STUDENT LOGIN
// --------------------------------------------------

function LoginForm({ onDone }: { onDone: (u: User) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const user = await loginStudentApi(email.trim(), password);

      onDone(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mx-auto max-w-md pt-10"
    >
      <h1 className="text-3xl font-extrabold text-rtu-navy">
        Log in
      </h1>

      <p className="mt-1 text-muted">
        Use your registered email and password.
      </p>

      <div className="mt-8 grid gap-4">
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
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {error && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        disabled={loading}
        className={
          btn.primary +
          " mt-6 w-full py-3 text-base disabled:opacity-50"
        }
      >
        {loading ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}