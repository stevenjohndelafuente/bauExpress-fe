import { Link, useSearchParams } from "react-router";
import { Upload, FileText, MapPin } from "lucide-react";
import { useStore } from "../../app/store";
import { btn, CodeTag, StatusBadge, Tracker } from "../../components/ui";
import type { Order } from "../../data";
import { fmtDate, orderTotal, peso } from "../../lib/format";
import UploadSlipModal from "./components/UploadSlipModal";

type Tab = "ongoing" | "completed" | "cancelled";

export const tabFilter: Record<Tab, Order["status"][]> = {
  ongoing: ["to_pay", "verifying", "to_claim"],
  completed: ["claimed"],
  cancelled: ["cancelled"],
};

export default function MyOrdersPage() {
  const { myOrders: orders, cancelOrder, uploadSlip, notify } = useStore();
  // Tab and upload popup are in the URL: /account/orders?tab=completed  /account/orders?upload=<id>
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab | null) ?? "ongoing";
  const uploadFor = params.get("upload");
  const setTab = (t: Tab) => setParams(t === "ongoing" ? {} : { tab: t }, { replace: true });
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
  const count = (t: Tab) => orders.filter((o) => tabFilter[t].includes(o.status)).length;

  return (
    <>
      <h1 className="text-2xl font-extrabold text-rtu-navy">My Orders</h1>
      <div className="mt-4 grid grid-cols-3 rounded-lg border border-line bg-white">
        {(["ongoing", "completed", "cancelled"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`cursor-pointer border-b-[3px] py-3 text-sm font-bold capitalize ${tab === t ? "border-rtu-gold text-rtu-navy" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t} <span className="font-mono text-xs font-normal">({count(t)})</span>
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
          <article key={o.id} className="rounded-lg border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
              <div className="text-sm">
                <span className="font-mono font-semibold">{o.id}</span>
                <span className="ml-2 text-muted">· {fmtDate(o.createdAt)}</span>
              </div>
              <StatusBadge status={o.status} />
            </div>

            <ul className="divide-y divide-line px-5">
              {o.items.map((i) => (
                <li key={i.name + i.size} className="flex items-center gap-3 py-3">
                  <img
                    src={i.image}
                    alt=""
                    className="h-14 w-14 rounded border border-line object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">
                      {i.code && <CodeTag code={i.code} className="mr-1.5 align-middle" />}
                      {i.name}
                    </div>
                    <div className="text-xs text-muted">
                      Size: {i.size} · x{i.qty}
                    </div>
                  </div>
                  <div className="text-sm">{peso(i.price * i.qty)}</div>
                </li>
              ))}
            </ul>

            {o.status !== "cancelled" && (
              <div className="border-t border-line px-5 py-4">
                <Tracker status={o.status} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/60 px-5 py-3.5">
              <div className="text-sm">
                {o.status === "to_pay" && (
  <button onClick={() => onCancel(o.id)} className={btn.ghost}>
    Cancel
  </button>
)}

                {(o.status === "to_pay" || o.status === "verifying") && (
                  <button onClick={() => setUploadFor(o.id)} className={btn.gold + " !py-2"}>
                    <Upload size={15} />
                    {o.status === "verifying" ? "Replace uploaded slip" : "Upload stamped slip"}
                    </button>
                  )}
                {o.status === "verifying" && (
            <span className="flex items-center gap-2 text-rtu-blue">
                 {o.slipImage && (
                  <img
                  src={o.slipImage}
                  alt="Uploaded slip"
                  className="h-8 w-8 rounded border border-line object-cover"
                  />
                  )}
                  Slip uploaded. Waiting for BAO verification. You may replace the uploaded slip if needed.
                  </span>
)}
                {o.status === "to_claim" && (
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <MapPin size={15} /> Verified{o.orNo ? ` (${o.orNo})` : ""}! Claim at BAO
                    office. Bring your school ID.
                  </span>
                )}
                {o.status === "claimed" && (
                  <span className="text-muted">
                    Claimed{o.claimedAt ? ` on ${fmtDate(o.claimedAt, false)}` : ""}. Thank you!
                  </span>
                )}
                {o.status === "cancelled" && (
                  <span className="text-red-600">{o.cancelReason ?? "Cancelled by you"}</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm">
                  Total: <b className="text-base text-rtu-navy">{peso(orderTotal(o))}</b>
                </span>
                {o.status !== "cancelled" && (
                  <Link to={`/orders/${o.id}/slip`} className={btn.outline + " !px-3 !py-2"}>
                    <FileText size={15} /> Slip
                  </Link>
                )}
                {(o.status === "to_pay" || o.status === "verifying") && (
                  <>
                    <button onClick={() => onCancel(o.id)} className={btn.ghost}>
                      Cancel
                    </button>
                    <button onClick={() => setUploadFor(o.id)} className={btn.gold + " !py-2"}>
                      <Upload size={15} /> Upload stamped slip
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {uploadFor &&
     orders.some(
      (x) =>
        x.id === uploadFor &&
      (x.status === "to_pay" || x.status === "verifying")
    ) && (
    <UploadSlipModal
    orderId={uploadFor}
      onClose={() => setUploadFor(null)}
      onSubmit={(img) => {
        uploadSlip(uploadFor, img);
        setUploadFor(null);
        notify("Slip uploaded. Visit BAO for verification.");
         }}
       />
      )}
    </>
  );
}
