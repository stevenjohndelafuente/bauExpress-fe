import { ArrowRight, BookOpen, Shirt, Dumbbell, Clock, MapPin } from "lucide-react";
import { useNavigate } from "react-router";
import { useStore } from "../../app/store";
import { Logo, btn, flowSteps } from "../../components/ui";
import polo from "../../assets/products/male polo.png";
import pe from "../../assets/products/pe shirt.png";
import books from "../../assets/products/books.jpg";

const stepNotes = [
  "Pick your items and sizes, then check out to get your order slip.",
  "Print the slip and pay at the RTU cashier. They will stamp it.",
  "Take a photo of the stamped slip and upload it in your account.",
  "BAU checks your uploaded slip and confirms your payment.",
  "Go to the BAU office and claim your items. No long lines!",
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, resetDemo, notify } = useStore();
  const onSignup = () => navigate("/signup");
  const onLogin = () => navigate(user ? "/shop" : "/login");
  const onStaff = () => navigate("/admin/login");

  return (
    <div className="min-h-screen">
      <header className="border-b-4 border-rtu-gold bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <button
              onClick={onStaff}
              className="hidden cursor-pointer px-2 text-xs font-bold text-muted hover:text-rtu-blue sm:block"
            >
              BAU Staff
            </button>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <button onClick={onLogin} className={btn.ghost + " !text-rtu-navy"}>
              Log in
            </button>
            <button onClick={onSignup} className={btn.primary}>
              Create account
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded bg-rtu-cream px-2.5 py-1 text-xs font-bold text-rtu-gold-dark">
            <MapPin size={13} /> Pasig &amp; Mandaluyong Campus
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] text-rtu-navy md:text-[56px]">
            Order your uniforms and books{" "}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10">without the line.</span>
              <span className="absolute inset-x-0 bottom-1 -z-0 h-3 bg-rtu-gold/60" />
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            BAUExpress is the online ordering system of the RTU Business Administration Office.
            Order online, pay at the cashier, and just claim your items at BAU.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={onSignup} className={btn.primary + " px-6 py-3 text-base"}>
              Get started <ArrowRight size={18} />
            </button>
            <button onClick={onLogin} className={btn.outline + " px-6 py-3 text-base"}>
              I already have an account
            </button>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-muted">
            <Clock size={15} /> BAU office hours: Mon–Fri, 8:00 AM – 5:00 PM
          </div>
        </div>

        {/* Item preview collage */}
        <div className="grid grid-cols-2 gap-3">
          <div className="row-span-2 overflow-hidden rounded-lg border border-line bg-white">
            <img
              src={polo}
              alt="RTU polo uniform"
              className="aspect-[3/4] h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-white">
            <img src={pe} alt="PE shirt" className="aspect-square w-full object-cover" />
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-white">
            <img src={books} alt="Books" className="aspect-square w-full object-cover" />
          </div>
        </div>
      </section>

      {/* What you can order */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-px bg-line sm:grid-cols-3">
          {[
            { icon: Shirt, title: "Uniforms", text: "Polo, blouse, slacks and skirt" },
            { icon: Dumbbell, title: "PE Uniforms", text: "PE shirt and jogging pants" },
            { icon: BookOpen, title: "Books & Modules", text: "GE course textbooks and modules" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4 bg-white px-6 py-6">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-rtu-sky text-rtu-blue">
                <Icon size={22} />
              </div>
              <div>
                <div className="font-display text-lg font-bold text-rtu-navy">{title}</div>
                <div className="text-sm text-muted">{text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-3xl font-extrabold text-rtu-navy">How it works</h2>
          <p className="text-sm text-muted">
            Online payment is not available yet, so we use the order slip.
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-5">
          {flowSteps.map((s, i) => (
            <li key={s} className="rounded-lg border border-line bg-white p-5">
              <div className="font-mono text-sm font-semibold text-rtu-gold-dark">0{i + 1}</div>
              <div className="mt-2 font-display text-lg font-bold text-rtu-navy">{s}</div>
              <p className="mt-1.5 text-sm text-muted">{stepNotes[i]}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="bg-rtu-navy text-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm">
          <span>
            © 2026 BAUExpress · Rizal Technological University ·{" "}
            <button
              onClick={() => {
                resetDemo();
                notify("Demo data reset");
              }}
              className="cursor-pointer underline-offset-2 hover:text-white hover:underline"
              title="Restore the original sample orders and stock"
            >
              Reset demo data
            </button>
          </span>
          <button
            onClick={onStaff}
            className="cursor-pointer font-bold text-rtu-gold hover:underline"
          >
            BAO staff? Log in to the admin panel →
          </button>
        </div>
      </footer>
    </div>
  );
}
