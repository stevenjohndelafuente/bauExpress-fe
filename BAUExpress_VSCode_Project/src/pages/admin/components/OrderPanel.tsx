
import { useEffect, useState } from "react";
import {
  X,
  ZoomIn,
  Check,
  Ban,
  RotateCcw,
  PackageCheck,
} from "lucide-react";

import {
  btn,
  CodeTag,
  Input,
  StatusBadge,
  Tracker,
} from "../../../components/ui";

import type { Order } from "../../../data";

import {
  fmtDate,
  fullName,
  isOverdue,
  orderTotal,
  peso,
} from "../../../lib/format";

import { apiImageRequest } from "../../../lib/api";

export type AdminActions = {
  approve: (id: string, orNo: string) => Promise<void>;
  reject: (id: string, reason: string) => Promise<void>;
  claim: (id: string) => Promise<void>;
  cancel: (id: string, reason: string) => void;
};

const rejectReasons = [
  "Photo is blurry or unreadable",
  "No cashier stamp on the slip",
  "Amount paid does not match the order total",
  "Slip belongs to a different order",
];

export default function OrderPanel({
  order: o,
  actions,
  onClose,
}: {
  order: Order;
  actions: AdminActions;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(false);

  // Protected payment slip image state
  const [protectedSlipUrl, setProtectedSlipUrl] = useState("");
  const [slipLoading, setSlipLoading] = useState(false);
  const [slipError, setSlipError] = useState("");

  // Retrieve the payment slip using the authenticated backend endpoint.
  useEffect(() => {
    let active = true;
    let objectUrl = "";

    setProtectedSlipUrl("");
    setSlipError("");

    if (!o.slipImage || !o.paymentSubmissionId) {
      setSlipLoading(false);
      return;
    }

    async function loadSlip() {
      try {
        setSlipLoading(true);

        const blob = await apiImageRequest(
          `/orders/admin/${encodeURIComponent(o.id)}/payment-slips/${encodeURIComponent(
            o.paymentSubmissionId!
          )}`
        );

        if (!active) return;

        objectUrl = URL.createObjectURL(blob);
        setProtectedSlipUrl(objectUrl);
      } catch (error) {
        if (!active) return;

        setSlipError(
          error instanceof Error
            ? error.message
            : "Unable to load payment slip."
        );
      } finally {
        if (active) {
          setSlipLoading(false);
        }
      }
    }

    loadSlip();

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [o.id, o.slipImage, o.paymentSubmissionId]);

  const s = o.student;

  const timeline = [
    { label: "Order placed", at: o.createdAt },
    { label: "Stamped slip uploaded", at: o.uploadedAt },
    {
      label: `Payment verified${o.orNo ? ` · ${o.orNo}` : ""}`,
      at: o.verifiedAt,
    },
    { label: "Items claimed", at: o.claimedAt },
  ].filter((t) => t.at);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-rtu-navy/40"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-3xl flex-col bg-paper"
      >
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-3.5">
          <div className="flex items-center gap-3">
            <h2 className="font-mono text-base font-semibold">{o.id}</h2>

            <StatusBadge status={o.status} />

            {isOverdue(o) && (
              <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
                Overdue
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid gap-5 md:grid-cols-[1fr_250px]">
            <div className="space-y-5">
              {/* Student information */}
              <section className="rounded-lg border border-line bg-white p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
                  Student
                </h3>

                <div className="text-lg font-bold">{fullName(s)}</div>

                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Student no.</dt>
                    <dd className="font-mono font-semibold">
                      {s.studentNo}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-muted">Campus</dt>
                    <dd className="font-bold">{s.campus}</dd>
                  </div>

                  <div className="col-span-2">
                    <dt className="text-xs text-muted">
                      College / Program
                    </dt>

                    <dd className="font-bold">
                      {s.college}

                      {s.program !== "—" && (
                        <span className="font-normal text-muted">
                          {" "}· {s.program}
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Ordered items */}
              <section className="rounded-lg border border-line bg-white">
                <h3 className="px-4 pt-4 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
                  Items
                </h3>

                <ul className="divide-y divide-line px-4">
                  {o.items.map((i) => (
                    <li
                      key={i.name + i.size}
                      className="flex items-center gap-3 py-2.5 text-sm"
                    >
                      <img
                        src={i.image}
                        alt=""
                        className="h-10 w-10 rounded border border-line object-cover"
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
                          {i.size} · {peso(i.price)} × {i.qty}
                        </div>
                      </div>

                      <span>{peso(i.price * i.qty)}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-between border-t-2 border-rtu-navy px-4 py-3 font-bold">
                  <span>Total to verify</span>

                  <span className="font-display text-lg text-rtu-navy">
                    {peso(orderTotal(o))}
                  </span>
                </div>
              </section>

              {/* Order progress */}
              {o.status !== "cancelled" && (
                <section className="rounded-lg border border-line bg-white p-4">
                  <Tracker status={o.status} />
                </section>
              )}

              {/* BAU actions */}
              <ActionBox
                order={o}
                actions={actions}
                onDone={onClose}
              />
            </div>

            <div className="space-y-5">
              {/* Uploaded payment slip */}
              <section className="rounded-lg border border-line bg-white p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
                  Uploaded slip
                </h3>

                {o.slipImage ? (
                  slipLoading ? (
                    <div className="grid aspect-[3/4] place-items-center rounded border border-line text-sm text-muted">
                      Loading payment slip...
                    </div>
                  ) : slipError ? (
                    <div className="grid aspect-[3/4] place-items-center rounded border border-line p-4 text-center text-sm text-red-600">
                      {slipError}
                    </div>
                  ) : protectedSlipUrl ? (
                    <button
                      onClick={() => setZoom(true)}
                      className="group relative block w-full cursor-zoom-in overflow-hidden rounded border border-line"
                    >
                      <img
                        src={protectedSlipUrl}
                        alt="Stamped order slip"
                        className="aspect-[3/4] w-full object-cover"
                      />

                      <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-white/95 px-2 py-1 text-xs font-bold text-rtu-blue opacity-0 group-hover:opacity-100">
                        <ZoomIn size={13} />
                        Enlarge
                      </span>
                    </button>
                  ) : (
                    <div className="grid aspect-[3/4] place-items-center rounded border border-line p-4 text-center text-sm text-muted">
                      Payment slip unavailable.
                    </div>
                  )
                ) : (
                  <div className="grid aspect-[3/4] place-items-center rounded border-2 border-dashed border-line px-4 text-center text-sm text-muted">
                    {o.rejectReason
                      ? "Previous slip was rejected. Waiting for a new upload."
                      : "No slip uploaded yet."}
                  </div>
                )}
              </section>

              {/* Order activity */}
              <section className="rounded-lg border border-line bg-white p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
                  Activity
                </h3>

                <ol className="space-y-3 border-l-2 border-line pl-4">
                  {timeline.map((t) => (
                    <li key={t.label} className="relative text-sm">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-rtu-blue" />

                      <div className="font-bold">{t.label}</div>

                      <div className="text-xs text-muted">
                        {fmtDate(t.at!)}
                      </div>
                    </li>
                  ))}

                  {o.rejectReason && (
                    <li className="relative text-sm">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-red-500" />

                      <div className="font-bold text-red-600">
                        Slip rejected
                      </div>

                      <div className="text-xs text-muted">
                        {o.rejectReason}
                      </div>
                    </li>
                  )}

                  {o.status === "cancelled" && (
                    <li className="relative text-sm">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-red-500" />

                      <div className="font-bold text-red-600">
                        Cancelled
                      </div>

                      <div className="text-xs text-muted">
                        {o.cancelReason}
                      </div>
                    </li>
                  )}
                </ol>
              </section>
            </div>
          </div>
        </div>
      </aside>

      {/* Enlarged payment slip */}
      {zoom && protectedSlipUrl && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-6"
          onClick={(e) => {
            e.stopPropagation();
            setZoom(false);
          }}
        >
          <img
            src={protectedSlipUrl}
            alt="Stamped order slip"
            className="max-h-full max-w-full rounded"
          />
        </div>
      )}
    </div>
  );
}

function ActionBox({
  order: o,
  actions,
  onDone,
}: {
  order: Order;
  actions: AdminActions;
  onDone: () => void;
}) {
  const [orNo, setOrNo] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState(rejectReasons[0]);
  const [checks, setChecks] = useState({
    id: false,
    slip: false,
  });

  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState("");

  if (o.status === "verifying")
    return (
      <section className="rounded-lg border-2 border-rtu-blue/30 bg-white p-4">
        <h3 className="font-bold">Verify payment</h3>

        <p className="mb-3 text-sm text-muted">
          Check that the slip has the cashier stamp and the amount is{" "}
          {peso(orderTotal(o))}.
        </p>

        {!rejecting ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();

              setProcessing(true);
              setActionError("");

              try {
                await actions.approve(o.id, orNo.trim());
                onDone();
              } catch (error) {
                setActionError(
                  error instanceof Error
                    ? error.message
                    : "Unable to approve payment. Please try again."
                );
              } finally {
                setProcessing(false);
              }
            }}
            className="space-y-3"
          >
            <Input
              label="O.R. number (from the stamp)"
              placeholder="e.g. OR-0048231"
              required
              value={orNo}
              onChange={(e) => setOrNo(e.target.value)}
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={processing}
                className={btn.primary}
              >
                <Check size={16} />
                {processing ? "Processing..." : "Approve payment"}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => setRejecting(true)}
                className={
                  btn.ghost + " !text-red-600 hover:!bg-red-50"
                }
              >
                <Ban size={15} />
                Reject slip
              </button>
            </div>

            {actionError && (
              <p className="text-sm font-medium text-red-600">
                {actionError}
              </p>
            )}
          </form>
        ) : (
          <div className="space-y-2">
            <div className="text-sm font-bold">
              Reason for rejecting
            </div>

            {rejectReasons.map((r) => (
              <label
                key={r}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name="reason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  disabled={processing}
                  className="accent-rtu-blue"
                />

                {r}
              </label>
            ))}

            <p className="pt-1 text-xs text-muted">
              The order goes back to "To Pay" and the student will be asked to upload again.
            </p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={processing}
                onClick={async () => {
                  setProcessing(true);
                  setActionError("");

                  try {
                    await actions.reject(o.id, reason);
                    onDone();
                  } catch (error) {
                    setActionError(
                      error instanceof Error
                        ? error.message
                        : "Unable to reject payment. Please try again."
                    );
                  } finally {
                    setProcessing(false);
                  }
                }}
                className={
                  btn.primary + " !bg-red-600 hover:!bg-red-700"
                }
              >
                <RotateCcw size={15} />
                {processing ? "Processing..." : "Send back to student"}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => setRejecting(false)}
                className={btn.ghost}
              >
                Back
              </button>
            </div>

            {actionError && (
              <p className="text-sm font-medium text-red-600">
                {actionError}
              </p>
            )}
          </div>
        )}
      </section>
    );

  if (o.status === "to_claim")
    return (
      <section className="rounded-lg border-2 border-emerald-200 bg-white p-4">
        <h3 className="font-bold">Release items</h3>

        <p className="mb-3 text-sm text-muted">
          Before handing over the items, check the following:
        </p>

        {[
          ["id", "Student showed their RTU school ID"],
          ["slip", "Collected / checked the stamped printed slip"],
        ].map(([k, label]) => (
          <label
            key={k}
            className="mb-2 flex cursor-pointer items-center gap-2 text-sm"
          >
            <input
              type="checkbox"
              checked={checks[k as "id" | "slip"]}
              onChange={(e) =>
                setChecks({ ...checks, [k]: e.target.checked })
              }
              className="h-4 w-4 accent-rtu-blue"
            />

            {label}
          </label>
        ))}

        <button
        disabled={!checks.id || !checks.slip || processing}
        onClick={async () => {
          setProcessing(true);
          setActionError("");

          try {
            await actions.claim(o.id);
            onDone();
          } catch (error) {
            setActionError(
              error instanceof Error
                ? error.message
                : "Unable to claim this order. Please try again."
            );
          } finally {
            setProcessing(false);
          }
        }}
        className={btn.primary + " mt-2"}
      >
        <PackageCheck size={16} />
        {processing ? "Processing..." : "Mark as claimed"}
      </button>

      {actionError && (
        <p className="mt-2 text-sm font-medium text-red-600">
          {actionError}
        </p>
      )}
      </section>
    );

  if (o.status === "to_pay")
    return (
      <section className="rounded-lg border border-line bg-white p-4">
        <h3 className="font-bold">Waiting for payment</h3>

        <p className="mb-3 text-sm text-muted">
          {isOverdue(o)
            ? "This order is past the 3-day payment limit. You can cancel it to return the items to stock."
            : "The student has not uploaded a stamped slip yet."}
        </p>

        <button
          onClick={() => {
            actions.cancel(
              o.id,
              isOverdue(o)
                ? "Not paid within 3 days"
                : "Cancelled by BAU"
            );
            onDone();
          }}
          className={
            btn.outline +
            " !border-red-300 !text-red-600 hover:!bg-red-50"
          }
        >
          <Ban size={15} />
          Cancel order
        </button>
      </section>
    );

  return null;
}
