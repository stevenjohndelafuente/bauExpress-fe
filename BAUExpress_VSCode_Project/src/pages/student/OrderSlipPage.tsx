import { Link, useNavigate, useParams } from "react-router";
import { Printer, Upload, ListOrdered, CheckCircle2 } from "lucide-react";
import { useStore } from "../../app/store";
import { btn } from "../../components/ui";
import { paymentDeadline } from "../../lib/format";
import SlipPaper from "./components/SlipPaper";

export default function OrderSlipPage() {
  const { orderId = "" } = useParams();
  const { findOrder, user } = useStore();
  const navigate = useNavigate();
  const order = findOrder(orderId);

  // Students can only open their own slips.
  if (!order || order.student.studentNo !== user?.studentNo)
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-rtu-navy">Order slip not found</h1>
        <p className="mt-1 font-mono text-sm text-muted">{orderId}</p>
        <Link to="/account/orders" className={btn.primary + " mt-6"}>
          Go to My Orders
        </Link>
      </main>
    );

  const onOrders = () => navigate("/account/orders");
  const onUpload = () => navigate(`/account/orders?upload=${order.id}`);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 print:p-0">
      {order.status === "to_pay" && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 print:hidden">
          <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
          <div>
            <b>Order placed!</b> Print your order slip and pay at the RTU Cashier on or before{" "}
            <b>{paymentDeadline(order.createdAt)}</b>, or your order will be cancelled.
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <SlipPaper order={order} user={order.student} />

        <aside className="h-fit space-y-4 print:hidden">
          <div className="rounded-lg border border-line bg-white p-5">
            <h3 className="mb-3 text-lg font-bold">What's next?</h3>
            <ol className="space-y-3 text-sm">
              {[
                "Print this order slip.",
                "Pay at the RTU Cashier. Ask them to stamp your slip.",
                "Take a clear photo of the stamped slip and upload it.",
                "Wait for BAO to verify, then claim your items.",
              ].map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rtu-gold font-mono text-[11px] font-semibold text-rtu-navy">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <button onClick={() => window.print()} className={btn.primary + " w-full py-3"}>
            <Printer size={18} /> Print order slip
          </button>
          {order.status === "to_pay" && (
            <button onClick={onUpload} className={btn.gold + " w-full py-3"}>
              <Upload size={18} /> I've paid, upload stamped slip
            </button>
          )}
          <button onClick={onOrders} className={btn.outline + " w-full"}>
            <ListOrdered size={18} /> Go to My Orders
          </button>
        </aside>
      </div>
    </main>
  );
}
