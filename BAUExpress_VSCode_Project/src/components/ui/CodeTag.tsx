/** Small monospace tag for a book's subject code. Renders nothing if there is no code. */
export function CodeTag({ code, className = "" }: { code?: string; className?: string }) {
  if (!code) return null;
  return (
    <span
      className={`inline-block rounded border border-rtu-blue/25 bg-rtu-sky px-1.5 py-px font-mono text-[11px] font-semibold text-rtu-blue ${className}`}
    >
      {code}
    </span>
  );
}
