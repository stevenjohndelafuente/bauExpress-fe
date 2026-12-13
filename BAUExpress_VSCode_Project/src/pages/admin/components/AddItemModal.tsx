import { useRef, useState, type FormEvent } from "react";
import { X, ImagePlus, BookOpen, Shirt, Dumbbell } from "lucide-react";
import { btn, CodeTag, Input, Label } from "../../../components/ui";
import type { Category, Product, Variant } from "../../../data";
import { priceRange } from "../../../lib/format";
import { compressImage } from "../../../lib/image";
import polo from "../../../assets/products/male polo.png";
import pe from "../../../assets/products/pe shirt.png";
import books from "../../../assets/products/books.jpg";

const defaultImage: Record<Category, string> = { Book: books, Uniform: polo, PE: pe };
const SIZES = ["XS", "S", "M", "L", "XL", "2XL"];

type SizeRow = { on: boolean; price: string; stock: string };

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") +
  "-" +
  Date.now().toString(36);

export default function AddItemModal({
  existingNames,
  existingCodes,
  onClose,
  onAdd,
}: {
  existingNames: string[];
  existingCodes: string[];
  onClose: () => void;
  onAdd: (p: Product) => void;
}) {
  const [category, setCategory] = useState<Category>("Book");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [bookPrice, setBookPrice] = useState("");
  const [bookStock, setBookStock] = useState("");
  const [sizes, setSizes] = useState<SizeRow[]>(
    SIZES.map(() => ({ on: true, price: "", stock: "" })),
  );
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const isBook = category === "Book";
  const variants: Variant[] = isBook
    ? [{ size: "Standard", price: Number(bookPrice) || 0, stock: Number(bookStock) || 0 }]
    : SIZES.map((size, i) => ({
        size,
        price: Number(sizes[i].price) || 0,
        stock: Number(sizes[i].stock) || 0,
      })).filter((_, i) => sizes[i].on);

  const preview: Product = {
    id: "preview",
    name: name || (isBook ? "New book title" : "New item name"),
    code: isBook ? code.trim() || "CODE" : undefined,
    category,
    image: image ?? defaultImage[category],
    description,
    details: [],
    variants: variants.length ? variants : [{ size: "-", price: 0, stock: 0 }],
    sold: 0,
  };

  const setSize = (i: number, patch: Partial<SizeRow>) =>
    setSizes((s) => s.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const fillAll = (k: "price" | "stock") => {
    const first = sizes.find((r) => r.on && r[k]);
    if (first) setSizes((s) => s.map((r) => (r.on ? { ...r, [k]: first[k] } : r)));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (existingNames.some((x) => x.toLowerCase() === n.toLowerCase()))
      return setError("An item with this name already exists.");
    const c = code.trim().replace(/\s+/g, " ");
    if (isBook && existingCodes.some((x) => x.toUpperCase() === c))
      return setError(`Book code ${c} is already used by another item.`);
    if (variants.length === 0) return setError("Pick at least one size.");
    if (variants.some((v) => v.price <= 0)) return setError("Every size needs a price.");
    onAdd({
      id: slug(n),
      name: n,
      code: isBook ? c : undefined,
      category,
      image: image ?? defaultImage[category],
      description:
        description.trim() || (isBook ? "Official course material." : "Official RTU item."),
      details: details
        .split("\n")
        .map((d) => d.trim())
        .filter(Boolean),
      variants,
      sold: 0,
      isNew: true,
    });
  };

  const numCls =
    "w-full rounded border border-line bg-white px-2 py-1.5 text-sm outline-none focus:border-rtu-blue disabled:bg-paper disabled:text-muted/50";

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-rtu-navy/50 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-lg font-bold">Add new item</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-5 md:grid-cols-[1fr_220px]">
          <div className="space-y-5">
            <div>
              <Label>Category</Label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["Book", "Book / Module", BookOpen],
                    ["Uniform", "Uniform", Shirt],
                    ["PE", "PE Uniform", Dumbbell],
                  ] as const
                ).map(([c, label, Icon]) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-bold ${category === c ? "border-rtu-blue bg-rtu-sky text-rtu-blue" : "border-line text-muted hover:text-ink"}`}
                  >
                    <Icon size={17} /> {label}
                  </button>
                ))}
              </div>
            </div>

            {isBook && (
              <Input
                label="Book code"
                hint="subject / course code"
                required
                placeholder="e.g. GEC 105"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                style={{ fontFamily: "var(--font-mono)" }}
              />
            )}
            <Input
              label={isBook ? "Book / module title" : "Item name"}
              required
              placeholder={isBook ? "e.g. Understanding the Self (Module)" : "e.g. RTU Lanyard"}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Short description"
              hint="shown to students"
              placeholder={
                isBook ? "Official module for GE Understanding the Self. 1st semester." : ""
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <label className="block">
              <Label hint="one per line, optional">Details</Label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  isBook
                    ? "Paperback, 150 pages\nGE course\nAY 2025-2026 edition"
                    : "Cotton blend\nUnisex"
                }
                className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-[15px] outline-none focus:border-rtu-blue focus:ring-2 focus:ring-rtu-blue/15"
              />
            </label>

            <div>
              <Label>{isBook ? "Price & stock" : "Sizes, prices & stock"}</Label>
              {isBook ? (
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Price (₱)"
                    type="number"
                    min={1}
                    required
                    value={bookPrice}
                    onChange={(e) => setBookPrice(e.target.value)}
                  />
                  <Input
                    label="Copies in stock"
                    type="number"
                    min={0}
                    required
                    value={bookStock}
                    onChange={(e) => setBookStock(e.target.value)}
                  />
                </div>
              ) : (
                <div className="overflow-hidden rounded-md border border-line">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-paper text-left text-[11px] uppercase tracking-wider text-muted">
                        <th className="px-3 py-2">Size</th>
                        <th className="px-2 py-2">
                          Price (₱){" "}
                          <button
                            type="button"
                            onClick={() => fillAll("price")}
                            className="cursor-pointer normal-case tracking-normal text-rtu-blue hover:underline"
                          >
                            copy to all
                          </button>
                        </th>
                        <th className="px-2 py-2">
                          Stock{" "}
                          <button
                            type="button"
                            onClick={() => fillAll("stock")}
                            className="cursor-pointer normal-case tracking-normal text-rtu-blue hover:underline"
                          >
                            copy to all
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {SIZES.map((s, i) => (
                        <tr key={s}>
                          <td className="px-3 py-1.5">
                            <label className="flex cursor-pointer items-center gap-2 font-bold">
                              <input
                                type="checkbox"
                                checked={sizes[i].on}
                                onChange={(e) => setSize(i, { on: e.target.checked })}
                                className="accent-rtu-blue"
                              />
                              {s}
                            </label>
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              min={0}
                              disabled={!sizes[i].on}
                              value={sizes[i].price}
                              onChange={(e) => setSize(i, { price: e.target.value })}
                              className={numCls}
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              min={0}
                              disabled={!sizes[i].on}
                              value={sizes[i].stock}
                              onChange={(e) => setSize(i, { stock: e.target.value })}
                              className={numCls + " font-mono"}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label hint="optional">Photo</Label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-md border-2 border-dashed border-rtu-blue/30 hover:border-rtu-blue"
              >
                <img
                  src={image ?? defaultImage[category]}
                  alt=""
                  className={`aspect-square w-full object-cover ${image ? "" : "opacity-40"}`}
                />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="flex items-center gap-1.5 rounded bg-white/95 px-2.5 py-1.5 text-xs font-bold text-rtu-blue">
                    <ImagePlus size={14} /> {image ? "Change photo" : "Upload photo"}
                  </span>
                </span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f)
                    compressImage(f, 800).then(setImage, () => setImage(URL.createObjectURL(f)));
                }}
              />
              {!image && (
                <p className="mt-1 text-[11px] text-muted">
                  A default {isBook ? "book" : "uniform"} photo is used if empty.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 text-xs font-bold uppercase tracking-widest text-rtu-gold-dark">
                Student preview
              </div>
              <div className="overflow-hidden rounded-lg border border-line">
                <img src={preview.image} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="p-2.5">
                  {preview.code && <CodeTag code={preview.code} className="mb-1" />}
                  <div className="line-clamp-2 text-sm font-bold leading-snug">{preview.name}</div>
                  <div className="mt-1 font-display text-sm font-bold text-rtu-gold-dark">
                    {priceRange(preview)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3.5">
          <span className="text-sm text-red-600">{error}</span>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={btn.ghost}>
              Cancel
            </button>
            <button className={btn.primary}>Add to shop</button>
          </div>
        </div>
      </form>
    </div>
  );
}
