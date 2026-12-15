
import { useState } from "react";
import {
  ChevronLeft,
  ShoppingCart,
  Minus,
  Plus,
  X,
  Info,
  Check,
} from "lucide-react";
import { btn, CodeTag } from "../../../components/ui";
import type { Product } from "../../../data";
import { peso, priceRange } from "../../../lib/format";

/** Popup for choosing size and quantity, then adding to cart or checking out. */
export default function OrderModal({
  product: p,
  onClose,
  onAddToCart,
  onCheckout,
}: {
  product: Product;
  onClose: () => void;
  onAddToCart: (size: string, qty: number) => void;
  onCheckout: (size: string, qty: number) => Promise<void>;
}) {
  const isBook = p.category === "Book";

  const firstAvailable = p.variants.find((v) => v.stock > 0);

  const [size, setSize] = useState(
    isBook
      ? firstAvailable?.size ?? ""
      : p.variants.length === 1
        ? (firstAvailable?.size ?? "")
        : "",
  );

  const [qty, setQty] = useState(1);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const v = p.variants.find((x) => x.size === size);
  const max = Math.min(v?.stock ?? 1, 5);
  const subtotal = v ? v.price * qty : 0;

  const handleCheckout = async () => {
    if (!v || isCheckingOut) return;

    setCheckoutError("");
    setIsCheckingOut(true);

    try {
      await onCheckout(size, qty);
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to place your order. Please try again.",
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleClose = () => {
    if (!isCheckingOut) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-rtu-navy/50 p-0 sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-xl bg-white sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-lg font-bold">
            {isBook ? "Order quantity" : "Choose size & quantity"}
          </h3>

          <button
            onClick={handleClose}
            disabled={isCheckingOut}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid gap-6 p-5 md:grid-cols-[220px_1fr]">
          <div>
            <img
              src={p.image}
              alt={p.name}
              className="aspect-square w-full rounded-md border border-line object-cover"
            />

            <CodeTag code={p.code} className="mt-3" />

            <div className="mt-1 font-bold leading-snug">{p.name}</div>

            <p className="mt-1 text-sm text-muted">{p.description}</p>
          </div>

          <div>
            <div className="font-display text-2xl font-bold text-rtu-gold-dark">
              {v ? peso(v.price) : priceRange(p)}
            </div>

            <div className="text-xs text-muted">
              {v
                ? isBook
                  ? "Book price"
                  : `Price for size ${v.size}`
                : "Select a size to see the exact price"}
            </div>

            {!isBook && (
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <b>{p.variants.length > 1 ? "Size" : "Type"}</b>

                  {p.variants.length > 1 && (
                    <span className="text-xs text-muted">
                      Not sure? Ask BAO for a fitting.
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {p.variants.map((x) => (
                    <button
                      key={x.size}
                      disabled={x.stock === 0 || isCheckingOut}
                      onClick={() => {
                        setSize(x.size);
                        setQty(1);
                        setCheckoutError("");
                      }}
                      className={`relative cursor-pointer rounded-md border px-2 py-2 text-center text-sm disabled:cursor-not-allowed disabled:bg-paper disabled:text-muted/60 ${
                        size === x.size
                          ? "border-rtu-blue bg-rtu-sky font-bold text-rtu-blue"
                          : "border-line hover:border-rtu-blue/50"
                      }`}
                    >
                      {x.size}

                      <div className="text-[10px] font-normal">
                        {x.stock === 0
                          ? "Sold out"
                          : peso(x.price).replace(".00", "")}
                      </div>

                      {size === x.size && (
                        <Check
                          size={12}
                          className="absolute right-1 top-1"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between">
              <b className="text-sm">Quantity</b>

              <div className="flex items-center gap-3">
                <span className="text-xs text-muted">
                  {v ? `${v.stock} pcs left · max 5` : ""}
                </span>

                <div className="flex items-center rounded-md border border-line">
                  <button
                    disabled={!v || qty <= 1 || isCheckingOut}
                    onClick={() => setQty(qty - 1)}
                    className="cursor-pointer px-2.5 py-2 disabled:opacity-30"
                  >
                    <Minus size={15} />
                  </button>

                  <span className="w-9 text-center font-mono text-sm">
                    {qty}
                  </span>

                  <button
                    disabled={!v || qty >= max || isCheckingOut}
                    onClick={() => setQty(qty + 1)}
                    className="cursor-pointer px-2.5 py-2 disabled:opacity-30"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-md border border-dashed border-rtu-gold bg-rtu-cream/50 p-4 text-sm">
              <div className="mb-2 font-bold">Price summary</div>

              <div className="flex justify-between">
                <span className="text-muted">
                  {v
                    ? isBook
                      ? p.name
                      : `${p.name} (${v.size})`
                    : "No size selected"}
                </span>

                <span>{v ? `${peso(v.price)} × ${qty}` : "—"}</span>
              </div>

              <div className="mt-1 flex justify-between">
                <span className="text-muted">Service fee</span>
                <span>{peso(0)}</span>
              </div>

              <div className="mt-3 flex justify-between border-t border-rtu-gold/40 pt-3 text-base font-bold">
                <span>Total</span>
                <span className="text-rtu-navy">{peso(subtotal)}</span>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
              <Info size={14} className="mt-px shrink-0" />
              Payment is done at the RTU Cashier. You'll get a printable order
              slip after checkout.
            </p>

            {checkoutError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {checkoutError}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={handleClose}
            disabled={isCheckingOut}
            className={btn.ghost}
          >
            <ChevronLeft size={16} /> Back to item page
          </button>

          <div className="flex gap-2">
            <button
              disabled={!v || isCheckingOut}
              onClick={() => onAddToCart(size, qty)}
              className={btn.outline + " flex-1"}
            >
              <ShoppingCart size={16} /> Add to cart
            </button>

            <button
              disabled={!v || isCheckingOut}
              onClick={handleCheckout}
              className={btn.primary + " flex-1 sm:px-6"}
            >
              {isCheckingOut ? "Placing order..." : "Proceed to checkout"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
