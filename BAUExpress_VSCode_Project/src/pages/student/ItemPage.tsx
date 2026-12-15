import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ChevronLeft, ShoppingCart } from "lucide-react";
import { useStore } from "../../app/store";
import { btn } from "../../components/ui";
import { priceRange } from "../../lib/format";
import OrderModal from "./components/OrderModal";

export default function ItemPage() {
  const { productId = "" } = useParams();
  const store = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const p = store.findProduct(productId);

  if (!p)
    return (
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-rtu-navy">
          Item not found
        </h1>
        <p className="mt-1 text-muted">
          It may have been removed by BAO.
        </p>
        <Link to="/shop" className={btn.primary + " mt-6"}>
          Back to shop
        </Link>
      </main>
    );

  const isBook = p.category === "Book";
  const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-5">
      <nav className="mb-4 flex items-center gap-1 text-sm text-muted">
        <Link to="/shop" className={btn.ghost + " -ml-2"}>
          <ChevronLeft size={16} /> All items
        </Link>
        <span>/</span>
        <span className="truncate text-ink">{p.name}</span>
      </nav>

      <div className="grid gap-8 rounded-lg border border-line bg-white p-5 md:grid-cols-[minmax(0,440px)_1fr] md:p-6">
        <div>
          <img
            src={p.image}
            alt={p.name}
            className="aspect-square w-full rounded-md border border-line object-cover"
          />

          <div className="mt-3 grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <img
                key={i}
                src={p.image}
                alt=""
                className={`aspect-square w-full rounded border object-cover ${
                  i === 0
                    ? "border-rtu-gold ring-2 ring-rtu-gold/40"
                    : "border-line opacity-70"
                }`}
                style={{
                  objectPosition: [
                    "50% 50%",
                    "20% 30%",
                    "80% 40%",
                    "50% 90%",
                  ][i],
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="w-fit rounded bg-rtu-sky px-2 py-0.5 text-xs font-bold text-rtu-blue">
              {p.category === "PE" ? "PE Uniform" : p.category}
            </span>

            {p.code && (
              <span className="text-sm text-muted">
                Book code <b className="font-mono text-ink">{p.code}</b>
              </span>
            )}
          </div>

          <h1 className="mt-2 text-3xl font-extrabold leading-tight text-ink">
            {p.name}
          </h1>

          <div className="mt-1 text-sm text-muted">
            {p.sold} ordered ·{" "}
            {totalStock > 0
              ? `${totalStock} pcs available`
              : "Out of stock"}
          </div>

          <div className="mt-5 rounded-md bg-paper px-5 py-4">
            <div className="font-display text-3xl font-bold text-rtu-gold-dark">
              {priceRange(p)}
            </div>

            {!isBook && p.variants.length > 1 && (
              <div className="mt-0.5 text-xs text-muted">
                Price depends on size
              </div>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-3 text-sm">
            {!isBook && (
              <>
                <dt className="text-muted">
                  {p.variants.length > 1 ? "Sizes" : "Type"}
                </dt>

                <dd className="flex flex-wrap gap-1.5">
                  {p.variants.map((v) => (
                    <span
                      key={v.size}
                      className={`rounded border px-2 py-0.5 ${
                        v.stock
                          ? "border-line"
                          : "border-line text-muted line-through"
                      }`}
                    >
                      {v.size}
                    </span>
                  ))}
                </dd>
              </>
            )}

            <dt className="text-muted">Claim at</dt>
            <dd>BAO Office, your campus</dd>

            <dt className="text-muted">Payment</dt>
            <dd>Cash at RTU Cashier (with order slip)</dd>
          </dl>

          <div className="mt-auto flex flex-wrap gap-3 pt-7">
            <button
              onClick={() => setOpen(true)}
              disabled={totalStock === 0}
              className={btn.outline + " px-5 py-3"}
              aria-label={isBook ? "Add book to cart" : "Choose size and add to cart"}
            >
              <ShoppingCart size={18} /> Add to cart
            </button>

            <button
              onClick={() => setOpen(true)}
              disabled={totalStock === 0}
              className={btn.primary + " flex-1 px-5 py-3 sm:flex-none sm:px-10"}
            >
              Order now
            </button>
          </div>
        </div>
      </div>

      <section className="mt-5 rounded-lg border border-line bg-white p-5 md:p-6">
        <h2 className="mb-3 rounded bg-paper px-3 py-2 text-base font-bold uppercase tracking-wide text-ink">
          Item details
        </h2>

        <p className="px-3 text-[15px]">{p.description}</p>

        <ul className="mt-3 list-inside list-disc px-3 text-[15px] text-muted">
          {p.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      {open && (
        <OrderModal
          product={p}
          onClose={() => setOpen(false)}
          onAddToCart={(size, qty) => {
            store.addToCart(p.id, size, qty);
            store.notify("Added to cart");
            setOpen(false);
          }}
          onCheckout={async (size, qty) => {
            const id = await store.placeOrder([
              { productId: p.id, size, qty },
            ]);

            navigate(`/orders/${id}/slip`);
          }}
        />
      )}
    </main>
  );
}
