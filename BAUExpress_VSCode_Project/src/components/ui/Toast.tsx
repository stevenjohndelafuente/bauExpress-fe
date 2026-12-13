import { CheckCircle2 } from "lucide-react";

export function Toast({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-md bg-rtu-navy px-4 py-2.5 text-sm font-bold text-white shadow-lg print:hidden"
    >
      <CheckCircle2 size={16} className="text-rtu-gold" /> {message}
    </div>
  );
}
