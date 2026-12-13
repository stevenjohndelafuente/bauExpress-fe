import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { Label, fieldCls } from "./Field";

export type ComboOption = { value: string; group?: string; keywords?: string[] };

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-rtu-gold/40 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Type-to-search field that only accepts one of the given options. */
export function Combobox({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: ComboOption[];
  placeholder?: string;
  required?: boolean;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const q = query.trim().toLowerCase();
  const typing = q && query !== value;
  const results = options
    .map((o) => {
      if (!typing) return { o, via: "" };
      if (o.value.toLowerCase().includes(q)) return { o, via: "" };
      const kw = o.keywords?.find((k) => k.toLowerCase().includes(q));
      return kw ? { o, via: kw } : null;
    })
    .filter((r): r is { o: ComboOption; via: string } => r !== null);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (v: string) => {
    onChange(v);
    setQuery(v);
    setOpen(false);
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="block">
        <Label>{label}</Label>
      </label>
      <div className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={id + "-list"}
          autoComplete="off"
          required={required}
          placeholder={placeholder}
          value={query}
          onFocus={(e) => {
            setOpen(true);
            e.target.select();
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            if (value) onChange("");
          }}
          onBlur={() => {
            // Reject free text: snap back to the chosen option (or empty).
            setTimeout(() => {
              setOpen(false);
              setQuery((cur) => (cur === value ? cur : value));
            }, 120);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && open && results[active]) {
              e.preventDefault();
              choose(results[active].o.value);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className={fieldCls + " pl-9 pr-16"}
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center text-muted">
          {query && (
            <button
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery("");
                onChange("");
                setOpen(true);
              }}
              className="cursor-pointer rounded p-1 hover:bg-paper hover:text-ink"
              aria-label="Clear"
            >
              <X size={15} />
            </button>
          )}
          <ChevronDown size={17} className={`transition ${open ? "rotate-180" : ""}`} />
        </div>
      </div>

      {open && (
        <ul
          id={id + "-list"}
          ref={listRef}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-line bg-white py-1 shadow-[0_10px_30px_-12px_rgba(8,40,94,0.35)]"
        >
          {results.length === 0 && (
            <li className="px-3 py-3 text-sm text-muted">
              No match for “{query}”. Try an acronym like ICS or CEng.
            </li>
          )}
          {results.map(({ o, via }, i) => (
            <li key={o.value}>
              {o.group && o.group !== results[i - 1]?.o.group && (
                <div className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-rtu-gold-dark">
                  {o.group}
                </div>
              )}
              <button
                type="button"
                data-i={i}
                role="option"
                aria-selected={o.value === value}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o.value)}
                className={`block w-full cursor-pointer px-3 py-2 text-left text-[15px] ${i === active ? "bg-rtu-sky text-rtu-navy" : ""} ${o.value === value ? "font-bold" : ""}`}
              >
                <Highlight text={o.value} q={typing ? query.trim() : ""} />
                {via && (
                  <span className="mt-0.5 block text-xs text-muted">
                    offers <Highlight text={via} q={query.trim()} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
