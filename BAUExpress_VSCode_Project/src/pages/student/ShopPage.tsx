
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { Search, X } from "lucide-react";
import { useStore } from "../../app/store";
import { CodeTag } from "../../components/ui";
import type { Category } from "../../data";
import { priceRange } from "../../lib/format";

const tabs: { key: "All" | Category; label: string }[] = [
  { key: "All", label: "All items" },
  { key: "Uniform", label: "Uniforms" },
  { key: "PE", label: "PE Uniforms" },
  { key: "Book", label: "Books & Modules" },
];

export default function ShopPage() {
  const {
    user,
    products,
    productsLoading,
    productsError,
  } = useStore();

  // Search and category live in the URL (?q=&category=).
  const [params, setParams] = useSearchParams();

  const q = params.get("q") ?? "";
  const tab = (params.get("category") as Category | null) ?? "All";

  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);

        if (value && value !== "All") {
          next.set(key, value);
        } else {
          next.delete(key);
        }

        return next;
      },
      { replace: true },
    );

  const setQ = (v: string) => setParam("q", v);
  const setTab = (v: "All" | Category) => setParam("category", v);

  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (tab === "All" || p.category === tab) &&
          (p.name + " " + (p.code ?? ""))
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      ),
    [q, tab, products],
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      <div className="mb-5">
        <p className="text-sm text-muted">
          Hi, <b className="text-ink">{user!.firstName}</b> ·{" "}
          {user!.campus} Campus
        </p>

        <h1 className="text-3xl font-extrabold text-rtu-navy">
          What do you need this sem?
        </h1>
      </div>

      {/* Backend loading message */}
      {productsLoading && (
        <div className="mb-4 rounded-lg border border-rtu-blue/20 bg-white p-3 text-sm text-muted">
          Loading products...
        </div>
      )}

      {/* Backend connection error */}
      {productsError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-bold">
            Unable to connect to the product server.
          </p>
          <p className="mt-1">
            {productsError}
          </p>
          <p className="mt-1">
            Displaying available saved products instead.
          </p>
        </div>
      )}

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          size={20}
        />

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search uniforms, PE shirt, books or book code (e.g. GEC 104)..."
          className="w-full rounded-lg border-2 border-rtu-blue/20 bg-white py-3.5 pl-12 pr-12 text-base outline-none focus:border-rtu-blue"
        />

        {q && (
          <button
            onClick={() => setQ("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted hover:bg-paper"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-b border-line">
        <div className="-mb-px flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`cursor-pointer whitespace-nowrap border-b-[3px] px-3 py-2.5 text-sm font-bold ${
                tab === t.key
                  ? "border-rtu-gold text-rtu-navy"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="hidden shrink-0 text-sm text-muted sm:block">
          {list.length} items
        </span>
      </div>

      {productsLoading && products.length === 0 ? (
        <div className="py-20 text-center text-muted">
          Retrieving products from BAUExpress...
        </div>
      ) : list.length === 0 ? (
        <div className="py-20 text-center text-muted">
          No items found for “{q}”. Try another keyword.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => {
            const soldOut = p.variants.every(
              (v) => v.stock === 0,
            );

            return (
              <Link
                key={p.id}
                to={`/shop/${p.id}`}
                className="group block cursor-pointer overflow-hidden rounded-lg border border-line bg-white text-left transition hover:-translate-y-0.5 hover:border-rtu-blue/40 hover:shadow-[0_6px_20px_-8px_rgba(11,61,145,0.35)]"
              >
                <div className="relative">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="aspect-square w-full object-cover"
                  />

                  <span className="absolute left-2 top-2 rounded bg-white/95 px-1.5 py-0.5 text-[11px] font-bold text-rtu-blue">
                    {p.category === "PE" ? "PE" : p.category}
                  </span>

                  {p.isNew && (
                    <span className="absolute right-2 top-2 rounded bg-rtu-gold px-1.5 py-0.5 text-[11px] font-bold uppercase text-rtu-navy">
                      New
                    </span>
                  )}

                  {soldOut && (
                    <div className="absolute inset-0 grid place-items-center bg-white/60">
                      <span className="rounded bg-ink px-2 py-1 text-xs font-bold text-white">
                        Out of stock
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-3">
                  <CodeTag code={p.code} className="mb-1" />

                  <div className="line-clamp-2 min-h-[2.6em] text-[15px] font-bold leading-snug text-ink group-hover:text-rtu-blue">
                    {p.name}
                  </div>

                  <div className="mt-2 font-display text-[15px] font-bold text-rtu-gold-dark">
                    {priceRange(p)}
                  </div>

                  <div className="mt-0.5 text-xs text-muted">
                    {p.sold} ordered
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
