
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Upload, FileText, MapPin, AlertCircle } from "lucide-react";
import { useStore } from "../../app/store";
import { btn, CodeTag, StatusBadge, Tracker } from "../../components/ui";
import type { Order } from "../../data";
import { fmtDate, orderTotal, peso } from "../../lib/format";
import { getMyPaymentSlipImage } from "../../lib/orders";
import UploadSlipModal from "./components/UploadSlipModal";

type Tab = "ongoing" | "completed" | "cancelled";

export const tabFilter: Record<Tab, Order["status"][]> = {
  ongoing: ["to_pay", "verifying", "to_claim"],
  completed: ["claimed"],
  cancelled: ["cancelled"],
};

// Fetch and display a protected payment slip image.
function PaymentSlipPreview({
  orderId,
  submissionId,
}: {
  orderId: string;
  submissionId?: string;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!submissionId) {
      setImageUrl(null);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    setImageUrl(null);
    setError(false);

    getMyPaymentSlipImage(orderId, submissionId)
      .then((blob) => {
        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      })
      .catch((err) => {
        console.error("Unable to load payment slip image:", err);

        if (!cancelled) {
          setError(true);
        }
      });

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [orderId, submissionId]);

  if (!submissionId) {
    return null;
  }

  if (error) {
    return (
      <span className="text-xs text-red-600">
        Unable to load payment slip image.
      </span>
    );
  }

  if (!imageUrl) {
    return (
      <span className="text-xs text-muted">
        Loading payment slip image...
      </span>
    );
  }

  return (
    <img
      src={imageUrl}
      alt="Uploaded payment slip"
      className="mt-2 h-24 w-24 rounded border border-line object-cover"
    />
  );
}

export default function MyOrdersPage() {
  const { myOrders: orders, cancelOrder, uploadSlip, notify } = useStore();

  // Tab and upload popup are in the URL.
  const [params, setParams] = useSearchParams();

  const tab = (params.get("tab") as Tab | null) ?? "ongoing";
  const uploadFor = params.get("upload");

  const setTab = (t: Tab) =>
    setParams(t === "ongoing" ? {} : { tab: t }, { replace: true });

  const setUploadFor = (id: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);

      if (id) next.set("upload", id);
      else next.delete("upload");

      return next;
    });

  const onCancel = (id: string) => {
    cancelOrder(id, "Cancelled by you");
    notify("Order cancelled");
  };

  const list = orders.filter((o) => tabFilter[tab].includes(o.status));

  const count = (t: Tab) =>
    orders.filter((o) => tabFilter[t].includes(o.status)).length;

  return (
    <>
      <h1 className="text-2xl font-extrabold text-rtu-navy">
        My Orders
      </h1>

      <div className="mt-4 grid grid-cols-3 rounded-lg border border-line bg-white">
        {(["ongoing", "completed", "cancelled"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`cursor-pointer border-b-[3px] py-3 text-sm font-bold capitalize ${
              tab === t
                ? "border-rtu-gold text-rtu-navy"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t}{" "}
            <span className="font-mono text-xs font-normal">
              ({count(t)})
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {list.length === 0 && (
          <div className="rounded-lg border border-dashed border-line bg-white py-16 text-center text-muted">
            No {tab} orders.
          </div>
        )}

        {list.map((o) => (
          <article
            key={o.id}
            className="rounded-lg border border-line bg-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <div className="text-sm">
                <span className="font-mono font-semibold">
                  {o.referenceNo ?? o.id}
                </span>
                <span className="ml-2 text-muted">
                  · {fmtDate(o.createdAt)}
                </span>
              </div>

              <StatusBadge status={o.status} />
            </div>

            <ul className="divide-y divide-line px-5">
              {o.items.map((i) => (
                <li
                  key={i.name + i.size}
                  className="flex items-center gap-3 py-3"
                >
                  <img
                    src={i.image}
                    alt=""
                    className="h-14 w-14 rounded border border-line object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">
                      {i.code && (
                        <CodeTag
                          code={i.code}
                          className="mr-1.5 align-middle"
                        />
                      )}
                      {i.name}
                    </div>

                    <div className="text-xs text-muted">
                    {i.size && i.size !== "Standard" && (
                      <>Size: {i.size} · </>
                    )}
                    x{i.qty}
                  </div>
                  </div>

                  <div className="text-sm">
                    {peso(i.price * i.qty)}
                  </div>
                </li>
              ))}
            </ul>

            {/* Order tracking */}
            {o.status !== "cancelled" && (
              <div className="border-t border-line px-5 py-4">
                <Tracker status={o.status} />
              </div>
            )}

            {/* Payment rejection notice */}
            {o.status === "to_pay" && o.rejectReason && (
              <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle
                    size={20}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <div>
                    <p className="font-bold text-red-700">
                      Payment Slip Rejected
                    </p>

                    <p className="mt-1 text-sm text-red-700">
                      BAO staff has rejected your submitted payment slip.
                    </p>

                    <div className="mt-2 rounded-md bg-white p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-red-700">
                        Reason for rejection
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                        {o.rejectReason}
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-red-700">
                      Please review the reason and upload a new stamped
                      payment slip.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/60 px-5 py-3.5">
              <div className="text-sm">
                {/* Cancel order */}
                {o.status === "to_pay" && (
                  <button
                    onClick={() => onCancel(o.id)}
                    className={btn.ghost}
                  >
                    Cancel
                  </button>
                )}

                {/* Upload or replace payment slip */}
                {(o.status === "to_pay" || o.status === "verifying") && (
                  <button
                    onClick={() => setUploadFor(o.id)}
                    className={btn.gold + " !py-2"}
                  >
                    <Upload size={15} />
                    {o.status === "verifying"
                      ? "Replace uploaded slip"
                      : o.rejectReason
                        ? "Upload new stamped slip"
                        : "Upload stamped slip"}
                  </button>
                )}

                {/* Waiting for payment verification */}
                {o.status === "verifying" && (
                  <div className="mt-2 text-rtu-blue">
                    <p>
                      Slip uploaded. Waiting for BAO verification.
                      You may replace the uploaded slip if needed.
                    </p>

                    <PaymentSlipPreview
                      orderId={o.id}
                      submissionId={o.paymentSubmissionId}
                    />
                  </div>
                )}

                {/* Ready to claim */}
                {o.status === "to_claim" && (
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <MapPin size={15} />
                    Verified{o.orNo ? ` (${o.orNo})` : ""}! Claim at BAO
                    office. Bring your school ID.
                  </span>
                )}

                {/* Claimed */}
                {o.status === "claimed" && (
                  <span className="text-muted">
                    Claimed
                    {o.claimedAt
                      ? ` on ${fmtDate(o.claimedAt, false)}`
                      : ""}
                    . Thank you!
                  </span>
                )}

                {/* Cancelled */}
                {o.status === "cancelled" && (
                  <span className="text-red-600">
                    {o.cancelReason ?? "Cancelled by you"}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm">
                  Total:{" "}
                  <b className="text-base text-rtu-navy">
                    {peso(orderTotal(o))}
                  </b>
                </span>

                {o.status !== "cancelled" && (
                  <Link
                    to={`/orders/${o.id}/slip`}
                    className={btn.outline + " !px-3 !py-2"}
                  >
                    <FileText size={15} />
                    Slip
                  </Link>
                )}

                {o.status === "to_pay" && (
                  <button
                    onClick={() => onCancel(o.id)}
                    className={btn.ghost}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Payment slip upload modal */}
      {uploadFor &&
        orders.some(
          (x) =>
            x.id === uploadFor &&
            (x.status === "to_pay" || x.status === "verifying"),
        ) && (
          <UploadSlipModal
            orderId={uploadFor}
            onClose={() => setUploadFor(null)}
            onSubmit={async (file) => {
              await uploadSlip(uploadFor, file);
              setUploadFor(null);
              notify("Slip uploaded. Visit BAO for verification.");
            }}
          />
        )}
    </>
  );
}
