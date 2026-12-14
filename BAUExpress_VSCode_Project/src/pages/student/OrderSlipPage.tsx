
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  Upload,
  ListOrdered,
  CheckCircle2,
  Download,
} from "lucide-react";

import { useStore } from "../../app/store";
import { btn } from "../../components/ui";
import { paymentDeadline } from "../../lib/format";
import { getAuthToken } from "../../lib/api";
import SlipPaper from "./components/SlipPaper";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function OrderSlipPage() {
  const { orderId = "" } = useParams();
  const { findOrder, user } = useStore();
  const navigate = useNavigate();
  const order = findOrder(orderId);

  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Students can only open their own slips.
  if (!order || order.student.studentNo !== user?.studentNo) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-rtu-navy">
          Order slip not found
        </h1>
        <p className="mt-1 font-mono text-sm text-muted">{orderId}</p>
        <Link to="/account/orders" className={btn.primary + " mt-6"}>
          Go to My Orders
        </Link>
      </main>
    );
  }

  const referenceNo = order.referenceNo || order.id;

  const onDownload = async () => {
    setErrorMessage("");
    setIsDownloading(true);

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error(
          "Your login session has expired. Please log in again."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/orders/${encodeURIComponent(order.id)}/slip`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        let message = "Unable to retrieve your PDF order slip.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const pdfUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `${referenceNo}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(pdfUrl);
      }, 1000);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to download your order slip."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const onOrders = () => navigate("/account/orders");
  const onUpload = () => navigate(`/account/orders?upload=${order.id}`);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 print:p-0">
      {order.status === "to_pay" && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 print:hidden">
          <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
          <div>
            <b>Order placed!</b> Print your order slip and pay at the RTU
            Cashier on or before{" "}
            <b>{paymentDeadline(order.createdAt)}</b>, or your order will be
            cancelled.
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
                "Download and print your order slip.",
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

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <button
            onClick={onDownload}
            disabled={isDownloading || !order.orderSlipUrl}
            className={btn.primary + " w-full py-3"}
          >
            <Download size={18} />
            {isDownloading ? "Downloading..." : "Download PDF"}
          </button>

          {!order.orderSlipUrl && (
            <p className="text-center text-xs text-muted">
              The PDF order slip is not available for this order.
            </p>
          )}

          {order.status === "to_pay" && (
            <button
              onClick={onUpload}
              className={btn.gold + " w-full py-3"}
            >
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
