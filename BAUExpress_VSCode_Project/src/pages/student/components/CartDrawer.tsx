import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { btn, CodeTag } from "../../../components/ui";
import type { CartItem, Product } from "../../../data";
import { peso } from "../../../lib/format";

type Props = {
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onQty: (i: number, qty: number) => void;
  onRemove: (i: number) => void;
  onCheckout: () => Promise<void>;
  isCheckingOut: boolean;
  checkoutError: string;
};

export default function CartDrawer({
  cart,
  products,
  onClose,
  onQty,
  onRemove,
  onCheckout,
  isCheckingOut,
  checkoutError,
}: Props) {
  const rows = cart.map((c) => {
    const p = products.find((x) => x.id === c.productId)!;
    const v = p.variants.find((x) => x.size === c.size)!;

    return { ...c, p, v };
  });

  const total = rows.reduce((s, r) => s + r.v.price * r.qty, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-rtu-navy/40"
      onClick={() => {
        if (!isCheckingOut) onClose();
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-lg font-bold">My Cart ({cart.length})</h3>

          <button
            onClick={onClose}
            disabled={isCheckingOut}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center text-muted">
            <div>
              <ShoppingCart className="mx-auto mb-3 text-line" size={48} />
              Your cart is empty.
            </div>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
            {rows.map((r, i) => (
              <li key={r.productId + r.size} className="flex gap-3 py-4">
                <img
                  src={r.p.image}
                  alt=""
                  className="h-20 w-20 rounded border border-line object-cover"
                />

                <div className="min-w-0 flex-1">
                  <CodeTag code={r.p.code} />

                  <div className="truncate font-bold">{r.p.name}</div>

                  {r.p.category !== "Book" && (
                    <div className="text-sm text-muted">
                      Size: {r.size}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded border border-line">
                      <button
                        disabled={r.qty <= 1 || isCheckingOut}
                        onClick={() => onQty(i, r.qty - 1)}
                        className="cursor-pointer px-2 py-1 disabled:opacity-30"
                      >
                        <Minus size={13} />
                      </button>

                      <span className="w-7 text-center font-mono text-xs">
                        {r.qty}
                      </span>

                      <button
                        disabled={
                          r.qty >= Math.min(5, r.v.stock) ||
                          isCheckingOut
                        }
                        onClick={() => onQty(i, r.qty + 1)}
                        className="cursor-pointer px-2 py-1 disabled:opacity-30"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <span className="font-bold text-rtu-gold-dark">
                      {peso(r.v.price * r.qty)}
                    </span>
                  </div>
                </div>

                <button
                  disabled={isCheckingOut}
                  onClick={() => onRemove(i)}
                  className="h-fit cursor-pointer rounded p-1 text-muted hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-line bg-paper px-5 py-4">
          <div className="mb-3 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-rtu-navy">{peso(total)}</span>
          </div>

          {checkoutError && (
            <div
              role="alert"
              className="mb-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {checkoutError}
            </div>
          )}

          <button
            disabled={rows.length === 0 || isCheckingOut}
            onClick={onCheckout}
            className={btn.primary + " w-full py-3"}
          >
            {isCheckingOut
              ? "Placing order..."
              : "Checkout & get order slip"}
          </button>
        </div>
      </aside>
    </div>
  );
}
