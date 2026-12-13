import type { ReactNode, InputHTMLAttributes, SelectHTMLAttributes } from "react";

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1 flex items-baseline justify-between text-sm font-bold text-ink">
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </span>
  );
}

export const fieldCls =
  "w-full rounded-md border border-line bg-white px-3 py-2.5 text-[15px] outline-none transition focus:border-rtu-blue focus:ring-2 focus:ring-rtu-blue/15 disabled:bg-paper disabled:text-muted";

export function Input({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <input {...props} className={fieldCls} />
    </label>
  );
}

export function Select({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select {...props} className={fieldCls + " cursor-pointer"}>
        {children}
      </select>
    </label>
  );
}
