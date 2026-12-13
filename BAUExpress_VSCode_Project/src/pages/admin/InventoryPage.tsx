import { useState } from "react";
import { Save, Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import { useStore } from "../../app/store";
import { btn, CodeTag } from "../../components/ui";
import type { Category, Product } from "../../data";
import AddItemModal from "./components/AddItemModal";

const cats: ("All" | Category)[] = ["All", "Uniform", "PE", "Book"];

export default function InventoryPage() {
  const { products, saveProduct, addProduct, notify } = useStore();
  const onSave = (p: Product) => {
    saveProduct(p);
    notify(`${p.name} updated`);
  };
  const onAdd = (p: Product) => {
    addProduct(p);
    notify(`${p.name} added to the shop`);
  };
  // ?category=Book keeps the filter when coming back to this page.
  const [params, setParams] = useSearchParams();
  const cat = (params.get("category") as Category | null) ?? "All";
  const setCat = (c: "All" | Category) =>
    setParams(c === "All" ? {} : { category: c }, { replace: true });
  const [adding, setAdding] = useState(false);
  const list = products.filter((p) => cat === "All" || p.category === cat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md border border-line bg-white p-1">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`cursor-pointer rounded px-3 py-1.5 text-sm font-bold ${cat === c ? "bg-rtu-sky text-rtu-blue" : "text-muted hover:text-ink"}`}
            >
              {c === "All" ? "All items" : c === "Book" ? "Books" : c === "PE" ? "PE" : "Uniforms"}
            </button>
          ))}
        </div>
        <button onClick={() => setAdding(true)} className={btn.primary}>
          <Plus size={17} /> Add new item
        </button>
      </div>
      <p className="text-xs text-muted">
        Stock is reserved when a student checks out and returned if the order is cancelled.
      </p>
      {list.map((p) => (
        <ProductRow key={p.id + JSON.stringify(p.variants)} product={p} onSave={onSave} />
      ))}
      {adding && (
        <AddItemModal
          existingNames={products.map((p) => p.name)}
          existingCodes={products.flatMap((p) => (p.code ? [p.code] : []))}
          onClose={() => setAdding(false)}
          onAdd={(p) => {
            onAdd(p);
            setAdding(false);
            setCat(p.category);
          }}
        />
      )}
    </div>
  );
}

function ProductRow({ product, onSave }: { product: Product; onSave: (p: Product) => void }) {
  const [variants, setVariants] = useState(product.variants);
  const dirty = JSON.stringify(variants) !== JSON.stringify(product.variants);
  const total = variants.reduce((s, v) => s + v.stock, 0);

  const set = (i: number, k: "price" | "stock", val: string) =>
    setVariants((vs) =>
      vs.map((v, j) => (j === i ? { ...v, [k]: Math.max(0, Number(val) || 0) } : v)),
    );

  return (
    <article
      className={`rounded-lg border bg-white p-4 ${dirty ? "border-rtu-gold" : "border-line"}`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <img
          src={product.image}
          alt=""
          className="h-14 w-14 rounded border border-line object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="font-bold">
            {product.code && <CodeTag code={product.code} className="mr-2 align-middle" />}
            {product.name}
            {product.isNew && (
              <span className="ml-2 rounded bg-rtu-gold px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase text-rtu-navy">
                New
              </span>
            )}
          </div>
          <div className="text-xs text-muted">
            {product.category} · {total} pcs total · {product.sold} sold
          </div>
        </div>
        {dirty && (
          <div className="flex gap-2">
            <button onClick={() => setVariants(product.variants)} className={btn.ghost}>
              Discard
            </button>
            <button
              onClick={() => onSave({ ...product, variants })}
              className={btn.gold + " !py-2"}
            >
              <Save size={15} /> Save
            </button>
          </div>
        )}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {variants.map((v, i) => (
          <div
            key={v.size}
            className={`rounded-md border p-2 ${v.stock === 0 ? "border-red-200 bg-red-50/50" : v.stock <= 5 ? "border-rtu-gold/50 bg-rtu-cream/40" : "border-line"}`}
          >
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <b>{v.size}</b>
              {v.stock === 0 ? (
                <span className="font-bold text-red-600">Out</span>
              ) : v.stock <= 5 ? (
                <span className="font-bold text-rtu-gold-dark">Low</span>
              ) : null}
            </div>
            <label className="flex items-center gap-1 text-[11px] text-muted">
              ₱
              <input
                type="number"
                value={v.price}
                onChange={(e) => set(i, "price", e.target.value)}
                className="w-full rounded border border-line bg-white px-1.5 py-1 text-sm text-ink outline-none focus:border-rtu-blue"
              />
            </label>
            <label className="mt-1 flex items-center gap-1 text-[11px] text-muted">
              Qty
              <input
                type="number"
                value={v.stock}
                onChange={(e) => set(i, "stock", e.target.value)}
                className="w-full rounded border border-line bg-white px-1.5 py-1 font-mono text-sm text-ink outline-none focus:border-rtu-blue"
              />
            </label>
          </div>
        ))}
      </div>
    </article>
  );
}
