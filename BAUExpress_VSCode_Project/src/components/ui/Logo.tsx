
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const logoHeight = size === "lg" ? "h-22" : "h-18";

  return (
    <div className="flex items-center ml-[20px]">
      <img
        src="/bau-express-logo.png"
        alt="BAUExpress Logo"
        className={`${logoHeight} w-auto object-contain`}
      />
    </div>
  );
}
