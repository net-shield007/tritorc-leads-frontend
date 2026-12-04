import { cn } from "@/lib/utils";
import { statusInfo } from "./status";

export default function StatusBadge({ status, className }) {
  const info = statusInfo(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        info.badge,
        className
      )}
    >
      {info.label}
    </span>
  );
}
