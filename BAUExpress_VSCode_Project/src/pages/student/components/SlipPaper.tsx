
import type { Order, User } from "../../../data";
import { fmtDate, orderTotal, paymentDeadline, peso } from "../../../lib/format";

/** Printable BAUExpress order slip. Also used by BAO staff in the admin panel. */
export default function SlipPaper({ order, user }: { order: Order; user: User }) {
  const fullName = `${user.lastName}, ${user.firstName} ${user.middleName ? user.middleName[0] + "." : ""}`;

  const statusText =
    order.status === "to_pay"
      ? `TO PAY · PAY ON OR BEFORE ${paymentDeadline(order.createdAt)}`
      : order.status === "verifying"
        ? "PAYMENT SLIP UPLOADED · AWAITING BAO VERIFICATION"
        : order.status === "to_claim"
          ? "PAYMENT VERIFIED · READY TO CLAIM"
          : order.status === "claimed"
            ? "CLAIMED"
            : order.status === "cancelled"
              ? "ORDER CANCELLED"
              : "ORDER SLIP";

  const referenceNo = order.referenceNo || order.id;
  const totalAmount = order.totalAmount ?? orderTotal(order);

  return (
    <article
      id="slip"
      className="mx-auto w-full max-w-[800px] border border-line bg-white text-rtu-navy shadow-sm print:max-w-none print:border-0 print:shadow-none"
    >
      {/* University header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 md:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/rtu-logo.jpg"
            alt="Rizal Technological University Logo"
            className="h-14 w-14 shrink-0 rounded-full object-contain"
          />

          <div>
            <h1 className="font-display text-base font-extrabold">
              Rizal Technological University
            </h1>
            <p className="mt-0.5 text-xs font-bold">
              Business Affairs Unit · Official Order Slip
            </p>
            <p className="mt-1 text-[10px] text-muted">
              Issued {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[9px] uppercase tracking-wider text-muted">
            Official Order Reference
          </p>
          <p className="mt-1 font-mono text-sm font-bold">
            {referenceNo}
          </p>
        </div>
      </header>

      {/* Student and payment information */}
      <section className="border-b border-line bg-[#faf9f6] px-6 py-6 md:px-8">
        <div className="mb-5 border border-rtu-gold/50 bg-[#fff9e9] px-3 py-2">
          <p className="text-[10px] font-extrabold tracking-wide">
            {statusText}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] text-muted">Student name</p>
            <p className="mt-0.5 text-xs font-extrabold">{fullName}</p>
          </div>

          <div>
            <p className="text-[10px] text-muted">RTU student number</p>
            <p className="mt-0.5 text-xs font-extrabold">{user.studentNo}</p>
          </div>

          <div>
            <p className="text-[10px] text-muted">College / Institute</p>
            <p className="mt-0.5 text-xs font-extrabold">{user.college}</p>
          </div>

          <div>
            <p className="text-[10px] text-muted">Program</p>
            <p className="mt-0.5 text-xs font-extrabold">{user.program || "—"}</p>
          </div>

          <div>
            <p className="text-[10px] text-muted">Campus</p>
            <p className="mt-0.5 text-xs font-extrabold">{user.campus}</p>
          </div>

          <div>
            <p className="text-[10px] text-muted">Date ordered</p>
            <p className="mt-0.5 text-xs font-extrabold">
              {fmtDate(order.createdAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Claim information */}
      <section className="grid grid-cols-1 gap-5 border-b border-line px-6 py-6 sm:grid-cols-2 md:px-8">
        <div>
          <p className="text-[10px] text-muted">Claim location</p>
          <p className="mt-1 text-xs font-extrabold">
            BAU Office · {user.campus} Campus
          </p>
        </div>

        <div>
          <p className="text-[10px] text-muted">Pickup availability</p>
          <p className="mt-1 text-xs font-extrabold">
            After BAU payment verification
          </p>
        </div>
      </section>

      {/* Reserved items */}
      <section className="px-6 py-7 md:px-8">
        <h2 className="mb-4 text-xs font-extrabold">Reserved Items</h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border border-line bg-[#faf9f6]">
                <th className="px-3 py-3 font-extrabold">Item description</th>
                <th className="px-3 py-3 font-extrabold">Size</th>
                <th className="px-3 py-3 text-center font-extrabold">Qty</th>
                <th className="px-3 py-3 text-right font-extrabold">Amount</th>
              </tr>
            </thead>

            <tbody>
              {order.items.map((item) => (
                <tr key={item.name + item.size} className="border-x border-b border-line">
                  <td className="px-3 py-3">
                    <p className="font-extrabold">{item.name}</p>
                    {item.code && (
                      <p className="mt-0.5 text-[9px] text-muted">
                        Item code: {item.code}
                      </p>
                    )}
                    <p className="mt-0.5 text-[9px] text-muted">
                      Unit price: {peso(item.price)}
                    </p>
                  </td>

                  <td className="px-3 py-3">{item.size}</td>

                  <td className="px-3 py-3 text-center">{item.qty}</td>

                  <td className="px-3 py-3 text-right font-semibold">
                    {peso(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-x border-b border-line bg-[#faf9f6]">
                <td colSpan={3} className="px-3 py-3 font-extrabold">
                  Total amount to pay
                </td>
                <td className="px-3 py-3 text-right font-display text-base font-extrabold">
                  {peso(totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Cashier stamp area */}
        <div className="mt-7 min-h-[135px] border border-dashed border-gray-400 p-3">
          <p className="text-[10px] font-extrabold">CASHIER'S STAMP</p>

          <div className="mt-12 flex flex-wrap justify-between gap-6 text-[9px] text-muted">
            <span>Official receipt no. __________________</span>
            <span>Date __________________</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex flex-wrap justify-between gap-2 border-t border-line px-6 py-4 text-[8px] uppercase text-muted md:px-8">
        <span>Unpaid orders are cancelled after 3 days.</span>
        <span>BAUExpress · Order Slip</span>
      </footer>
    </article>
  );
}
