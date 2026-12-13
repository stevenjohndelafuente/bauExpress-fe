export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-12 w-12 text-lg" : "h-9 w-9 text-sm";
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${box} grid place-items-center rounded-full border-[3px] border-rtu-gold bg-rtu-blue font-display font-extrabold text-white`}
      >
        B
      </div>
      <div className="leading-none">
        <div
          className={`font-display font-extrabold text-rtu-navy ${size === "lg" ? "text-2xl" : "text-lg"}`}
        >
          BAO<span className="text-rtu-gold-dark">Express</span>
        </div>
        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
          RTU Business Admin Office
        </div>
      </div>
    </div>
  );
}
