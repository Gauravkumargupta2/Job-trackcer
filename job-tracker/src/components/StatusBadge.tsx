import { STATUS_LABELS, type Status } from "@/lib/types";

export const STATUS_COLORS: Record<Status, string> = {
  Wishlist: "#94a3b8",
  Applied: "#3b82f6",
  OA: "#f59e0b",
  Interview: "#8b5cf6",
  Offer: "#10b981",
  Rejected: "#ef4444",
};

const STYLES: Record<Status, string> = {
  Wishlist: "bg-slate-100 text-slate-700",
  Applied: "bg-blue-100 text-blue-700",
  OA: "bg-amber-100 text-amber-700",
  Interview: "bg-violet-100 text-violet-700",
  Offer: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
