import { ServiceStatus } from "@/hooks/usePrepaidSession";

const styles: Record<ServiceStatus, string> = {
  ready: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30",
  running: "bg-sky-500/15 text-sky-200 ring-sky-400/30",
  "low-balance": "bg-amber-500/15 text-amber-100 ring-amber-300/30",
  stopped: "bg-slate-500/15 text-slate-200 ring-slate-300/30",
  exhausted: "bg-rose-500/15 text-rose-100 ring-rose-300/30",
  "payment-pending": "bg-violet-500/15 text-violet-100 ring-violet-300/30",
  "payment-confirmed": "bg-emerald-500/15 text-emerald-100 ring-emerald-300/30",
};

const labels: Record<ServiceStatus, string> = {
  ready: "Ready",
  running: "Serving data",
  "low-balance": "Low balance",
  stopped: "Stopped",
  exhausted: "Credit exhausted",
  "payment-pending": "Payment pending",
  "payment-confirmed": "Payment confirmed",
};

export function StatusBadge({ status }: { status: ServiceStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
