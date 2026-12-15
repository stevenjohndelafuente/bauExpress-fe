
import { useEffect, useState } from "react";
import { ArrowRight, AlertTriangle, Clock } from "lucide-react";
import { btn } from "../../components/ui";
import { useNavigate } from "react-router";
import { useStore } from "../../app/store";
import { useAdmin } from "../../layouts/AdminLayout";
import type { Order } from "../../data";
import { apiImageRequest } from "../../lib/api";

import {
  deptShort,
  fmtDate,
  fullName,
  isOverdue,
  isToday,
  orderTotal,
  peso,
  timeAgo,
} from "../../lib/format";

export default function DashboardPage() {
  const { orders, openOrder: onOpen } = useAdmin();
  const { products } = useStore();
  const navigate = useNavigate();

  const onGoOrders = (status: string) =>
    navigate(`/admin/orders?status=${status}`);

  const onGoInventory = () => navigate("/admin/inventory");

  const by = (s: Order["status"]) =>
    orders.filter((o) => o.status === s);

  const queue = by("verifying").sort((a, b) =>
    (a.uploadedAt ?? "").localeCompare(b.uploadedAt ?? "")
  );

  const overdue = orders.filter(isOverdue);
  const claimedToday = orders.filter((o) => isToday(o.claimedAt));

  const collectedToday = orders
    .filter((o) => isToday(o.verifiedAt))
    .reduce((s, o) => s + orderTotal(o), 0);

  const low = products
    .flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= 5)
        .map((v) => ({ p, v }))
    )
    .sort((a, b) => a.v.stock - b.v.stock);

  const stats = [
    {
      label: "For verification",
      value: queue.length,
      note: "Uploaded slips to check",
      tab: "verifying",
      cls: "border-l-rtu-blue",
    },
    {
      label: "To pay",
      value: by("to_pay").length,
      note: `${overdue.length} past 3-day limit`,
      tab: "to_pay",
      cls: "border-l-rtu-gold",
    },
    {
      label: "Ready to claim",
      value: by("to_claim").length,
      note: "Waiting at the counter",
      tab: "to_claim",
      cls: "border-l-emerald-500",
    },
    {
      label: "Claimed today",
      value: claimedToday.length,
      note: `${peso(collectedToday)} verified today`,
      tab: "claimed",
      cls: "border-l-slate-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dashboard statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            onClick={() => onGoOrders(s.tab)}
            className={`cursor-pointer rounded-lg border border-l-4 border-line bg-white p-4 text-left hover:border-rtu-blue/40 ${s.cls}`}
          >
            <div className="text-sm font-bold text-muted">
              {s.label}
            </div>

            <div className="mt-1 font-display text-4xl font-extrabold text-ink">
              {s.value}
            </div>

            <div className="mt-1 text-xs text-muted">
              {s.note}
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* Verification queue */}
        <section className="rounded-lg border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <h2 className="text-lg font-bold">
                Verification queue
              </h2>

              <p className="text-xs text-muted">
                Oldest uploads first. Compare the slip photo with the order total.
              </p>
            </div>

            <button
              onClick={() => onGoOrders("verifying")}
              className={btn.ghost}
            >
              See all <ArrowRight size={15} />
            </button>
          </div>

          {queue.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted">
              All caught up. No slips to verify.
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {queue.slice(0, 6).map((o) => (
                <li
                  key={o.id}
                  className="flex items-center gap-4 px-5 py-3"
                >
                  {/* Authenticated payment-slip thumbnail */}
                  <PaymentSlipThumbnail order={o} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-bold">
                        {fullName(o.student)}
                      </span>

                      <span className="font-mono text-xs text-muted">
                        {o.student.studentNo}
                      </span>
                    </div>

                    <div className="text-xs text-muted">
                      <span className="font-mono">{o.id}</span>
                      {" · "}
                      {deptShort(o.student.college)}
                      {" · "}
                      {o.student.campus}
                    </div>
                  </div>

                  <div className="hidden text-right sm:block">
                    <div className="font-bold text-rtu-navy">
                      {peso(orderTotal(o))}
                    </div>

                    <div className="flex items-center justify-end gap-1 text-xs text-muted">
                      <Clock size={11} />
                      {timeAgo(o.uploadedAt!)}
                    </div>
                  </div>

                  <button
                    onClick={() => onOpen(o.id)}
                    className={btn.primary + " !py-2"}
                  >
                    Review
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* Low stock */}
          <section className="rounded-lg border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h2 className="text-lg font-bold">
                Low stock
              </h2>

              <button
                onClick={onGoInventory}
                className={btn.ghost}
              >
                Manage
              </button>
            </div>

            <ul className="max-h-64 divide-y divide-line overflow-y-auto">
              {low.length === 0 && (
                <li className="px-5 py-6 text-sm text-muted">
                  Stock levels look fine.
                </li>
              )}

              {low.map(({ p, v }) => (
                <li
                  key={p.id + v.size}
                  className="flex items-center justify-between px-5 py-2.5 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {p.name}
                    <span className="text-muted">
                      {" "}· {v.size}
                    </span>
                  </span>

                  <span
                    className={`shrink-0 rounded px-1.5 font-mono text-xs font-semibold ${
                      v.stock === 0
                        ? "bg-red-50 text-red-600"
                        : "bg-rtu-cream text-rtu-gold-dark"
                    }`}
                  >
                    {v.stock === 0 ? "OUT" : `${v.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Overdue orders */}
          <section className="rounded-lg border border-line bg-white">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <AlertTriangle
                size={17}
                className="text-rtu-gold-dark"
              />

              <h2 className="text-lg font-bold">
                Unpaid past 3 days
              </h2>
            </div>

            <ul className="divide-y divide-line">
              {overdue.length === 0 && (
                <li className="px-5 py-6 text-sm text-muted">
                  No overdue orders.
                </li>
              )}

              {overdue.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold">
                      {fullName(o.student)}
                    </div>

                    <div className="text-xs text-muted">
                      Ordered {fmtDate(o.createdAt, false)}
                    </div>
                  </div>

                  <button
                    onClick={() => onOpen(o.id)}
                    className={btn.outline + " !px-3 !py-1.5"}
                  >
                    Open
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

// Retrieves and displays a payment-slip thumbnail using staff authentication.
function PaymentSlipThumbnail({ order }: { order: Order }) {
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    setImageUrl("");
    setError(false);

    if (!order.slipImage || !order.paymentSubmissionId) {
      setLoading(false);
      return;
    }

    async function loadThumbnail() {
      try {
        setLoading(true);

        const blob = await apiImageRequest(
          `/orders/admin/${encodeURIComponent(order.id)}/payment-slips/${encodeURIComponent(
            order.paymentSubmissionId!
          )}`
        );

        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      } catch (err) {
        if (!active) return;

        console.error(
          `Unable to load payment slip thumbnail for order ${order.id}:`,
          err
        );

        setError(true);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadThumbnail();

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [order.id, order.slipImage, order.paymentSubmissionId]);

  if (loading) {
    return (
      <div className="flex h-14 w-11 shrink-0 items-center justify-center rounded border border-line bg-paper text-[9px] text-muted">
        Loading
      </div>
    );
  }

  if (error || !imageUrl) {
    return (
      <div className="flex h-14 w-11 shrink-0 items-center justify-center rounded border border-line bg-paper px-1 text-center text-[9px] text-muted">
        {error ? "Unavailable" : "No slip"}
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt="Payment slip thumbnail"
      className="h-14 w-11 shrink-0 rounded border border-line object-cover"
    />
  );
}
