import { useSearchParams } from "react-router";
import { Search, ChevronRight } from "lucide-react";
import { useAdmin } from "../../layouts/AdminLayout";
import { StatusBadge } from "../../components/ui";
import { deptShort, fmtDate, fullName, isOverdue, orderTotal, peso } from "../../lib/format";

const tabs: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "verifying", label: "For Verification" },
  { key: "to_pay", label: "To Pay" },
  { key: "to_claim", label: "Ready to Claim" },
  { key: "claimed", label: "Claimed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function OrdersPage() {
  const { orders, openOrder: onOpen } = useAdmin();
  // Filters live in the URL: /admin/orders?status=verifying&q=maria
  const [params, setParams] = useSearchParams();
  const tab = params.get("status") ?? "verifying";
  const q = params.get("q") ?? "";
  const update = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  const onTab = (t: string) => update("status", t);
  const setQ = (v: string) => update("q", v);
  const needle = q.trim().toLowerCase();
  const list = orders
    .filter((o) => tab === "all" || o.status === tab)
    .filter(
      (o) =>
        !needle ||
        o.id.toLowerCase().includes(needle) ||
        o.student.studentNo.includes(needle) ||
        o.items.some((i) => i.code?.toLowerCase().includes(needle)) ||
        fullName(o.student).toLowerCase().includes(needle),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 pt-3">
        <div className="-mb-px flex overflow-x-auto">
          {tabs.map((t) => {
            const n =
              t.key === "all" ? orders.length : orders.filter((o) => o.status === t.key).length;
            return (
              <button
                key={t.key}
                onClick={() => onTab(t.key)}
                className={`cursor-pointer whitespace-nowrap border-b-[3px] px-3 pb-2.5 pt-1 text-sm font-bold ${tab === t.key ? "border-rtu-gold text-rtu-navy" : "border-transparent text-muted hover:text-ink"}`}
              >
                {t.label} <span className="font-mono text-xs font-normal">{n}</span>
              </button>
            );
          })}
        </div>
        <div className="relative mb-2.5 w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order no., student no., name or book code"
            className="w-full rounded-md border border-line bg-paper py-2 pl-9 pr-3 text-sm outline-none focus:border-rtu-blue focus:bg-white"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-line bg-paper text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-2.5">Order no.</th>
              <th className="px-4 py-2.5">Student</th>
              <th className="px-4 py-2.5">Dept · Campus</th>
              <th className="px-4 py-2.5">Items</th>
              <th className="px-4 py-2.5 text-right">Total</th>
              <th className="px-4 py-2.5">Ordered</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((o) => (
              <tr
                key={o.id}
                onClick={() => onOpen(o.id)}
                className="cursor-pointer hover:bg-rtu-sky/50"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold">{o.id}</td>
                <td className="px-4 py-3">
                  <div className="font-bold">{fullName(o.student)}</div>
                  <div className="font-mono text-xs text-muted">{o.student.studentNo}</div>
                </td>
                <td className="px-4 py-3 text-muted">
                  {deptShort(o.student.college)} · {o.student.campus}
                </td>
                <td className="max-w-[220px] px-4 py-3">
                  <div className="truncate">
                    {o.items
                      .map((i) => (i.code ? `[${i.code}] ${i.name}` : `${i.name} (${i.size})`))
                      .join(", ")}
                  </div>
                  <div className="text-xs text-muted">
                    {o.items.reduce((s, i) => s + i.qty, 0)} pcs
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-bold">{peso(orderTotal(o))}</td>
                <td className="px-4 py-3 text-muted">{fmtDate(o.createdAt, false)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={o.status} />
                    {isOverdue(o) && (
                      <span className="text-[11px] font-bold text-red-600">Overdue</span>
                    )}
                    {o.status === "to_pay" && o.rejectReason && (
                      <span className="text-[11px] font-bold text-red-600">Slip rejected</span>
                    )}
                  </div>
                </td>
                <td className="pr-3 text-muted">
                  <ChevronRight size={16} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <div className="py-16 text-center text-sm text-muted">No orders here.</div>
        )}
      </div>
    </div>
  );
}
