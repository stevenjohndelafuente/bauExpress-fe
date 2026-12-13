import type { OrderStatus } from "../../data";

export const statusMeta: Record<OrderStatus, { label: string; cls: string }> = {
  to_pay: { label: "To Pay", cls: "bg-rtu-cream text-rtu-gold-dark" },
  verifying: { label: "For Verification", cls: "bg-rtu-sky text-rtu-blue" },
  to_claim: { label: "Ready to Claim", cls: "bg-emerald-50 text-emerald-700" },
  claimed: { label: "Claimed", cls: "bg-slate-100 text-slate-600" },
  cancelled: { label: "Cancelled", cls: "bg-red-50 text-red-600" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const m = statusMeta[status];
  return <span className={`rounded px-2 py-0.5 text-xs font-bold ${m.cls}`}>{m.label}</span>;
}

export const flowSteps = [
  "Order slip",
  "Pay at cashier",
  "Upload stamped slip",
  "BAO verification",
  "Claim order",
];

export function stepIndex(status: OrderStatus) {
  return { to_pay: 1, verifying: 3, to_claim: 4, claimed: 5, cancelled: -1 }[status];
}

export function Tracker({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);
  return (
    <ol className="grid grid-cols-5 gap-1">
      {flowSteps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="text-center">
            <div
              className={`h-1.5 rounded-full ${done ? "bg-rtu-blue" : active ? "bg-rtu-gold" : "bg-line"}`}
            />
            <div
              className={`mt-1.5 text-[11px] leading-tight ${done ? "text-rtu-blue" : active ? "font-bold text-ink" : "text-muted"}`}
            >
              {s}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
