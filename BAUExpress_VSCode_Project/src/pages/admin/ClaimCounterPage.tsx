import { useState } from "react";
import { Search, PackageCheck } from "lucide-react";
import { useStore } from "../../app/store";
import { useAdmin } from "../../layouts/AdminLayout";
import { btn, StatusBadge } from "../../components/ui";
import type { Order } from "../../data";
import { fullName, orderTotal, peso } from "../../lib/format";

export default function ClaimCounterPage() {
  const { orders, openOrder: onOpen } = useAdmin();
  const { markClaimed, notify } = useStore();
  const onClaim = (id: string) => {
    markClaimed(id);
    notify("Items released. Order completed.");
  };
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const matches = needle
    ? orders.filter(
        (o) => o.id.toLowerCase().includes(needle) || o.student.studentNo.includes(needle),
      )
    : [];
  const ready = orders.filter((o) => o.status === "to_claim");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-lg border border-line border-t-4 border-t-rtu-gold bg-white p-6">
        <h2 className="text-lg font-bold">Who's claiming?</h2>
        <p className="text-sm text-muted">
          Type the order number from the slip or the student number from the ID.
        </p>
        <div className="relative mt-4">
          <Search
            size={20}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="BAO-250815-1166 or 2024-305511"
            className="w-full rounded-lg border-2 border-rtu-blue/20 bg-white py-3.5 pl-12 pr-4 font-mono text-base outline-none focus:border-rtu-blue"
          />
        </div>

        {needle && (
          <div className="mt-4 space-y-3">
            {matches.length === 0 && <p className="text-sm text-muted">No order found.</p>}
            {matches.map((o) => (
              <ClaimCard key={o.id} order={o} onClaim={onClaim} onOpen={onOpen} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">
          Ready to claim{" "}
          <span className="font-mono text-sm font-normal text-muted">({ready.length})</span>
        </h2>
        <div className="space-y-3">
          {ready.length === 0 && (
            <div className="rounded-lg border border-dashed border-line bg-white py-10 text-center text-sm text-muted">
              Nothing waiting at the counter.
            </div>
          )}
          {ready.map((o) => (
            <ClaimCard key={o.id} order={o} onClaim={onClaim} onOpen={onOpen} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ClaimCard({
  order: o,
  onClaim,
  onOpen,
}: {
  order: Order;
  onClaim: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const [checked, setChecked] = useState(false);
  const ready = o.status === "to_claim";
  return (
    <article className="rounded-lg border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-bold">{fullName(o.student)}</div>
          <div className="font-mono text-xs text-muted">
            {o.student.studentNo} · {o.id}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {o.orNo && <span className="font-mono text-xs text-muted">{o.orNo}</span>}
          <StatusBadge status={o.status} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {o.items.map((i) => (
          <span
            key={i.name + i.size}
            className="flex items-center gap-2 rounded border border-line bg-paper py-1 pl-1 pr-2.5 text-sm"
          >
            <img src={i.image} alt="" className="h-7 w-7 rounded object-cover" />
            {i.code && (
              <span className="font-mono text-xs font-semibold text-rtu-blue">{i.code}</span>
            )}
            {i.name} · <b>{i.size}</b> × {i.qty}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        {ready ? (
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="h-4 w-4 accent-rtu-blue"
            />
            Checked school ID and stamped slip
          </label>
        ) : (
          <span className="text-sm text-muted">
            {o.status === "verifying"
              ? "Payment not verified yet. Open the order to review the slip."
              : "This order can't be claimed."}
          </span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{peso(orderTotal(o))}</span>
          <button onClick={() => onOpen(o.id)} className={btn.ghost}>
            Details
          </button>
          {ready && (
            <button
              disabled={!checked}
              onClick={() => onClaim(o.id)}
              className={btn.primary + " !py-2"}
            >
              <PackageCheck size={16} /> Release
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
