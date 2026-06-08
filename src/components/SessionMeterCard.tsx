"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { formatAmount, MB_PER_TICK, METER_TICK_MS } from "@/lib/stellar";
import { ServiceStatus } from "@/hooks/usePrepaidSession";

type SessionMeterCardProps = {
  availableXlm: number;
  pricePerMb: number;
  mbUsed: number;
  costIncurred: number;
  remainingMb: number;
  sessionActive: boolean;
  serviceStatus: ServiceStatus;
  onStart: () => void;
  onPause: () => void;
  onClearWallet: () => void;
};

export function SessionMeterCard({
  availableXlm,
  pricePerMb,
  mbUsed,
  costIncurred,
  remainingMb,
  sessionActive,
  serviceStatus,
  onStart,
  onPause,
  onClearWallet,
}: SessionMeterCardProps) {
  const nextTickCost = pricePerMb * MB_PER_TICK;
  const usageProgress = availableXlm + costIncurred > 0 ? (costIncurred / (availableXlm + costIncurred)) * 100 : 0;
  const balanceProgress = availableXlm + costIncurred > 0 ? (availableXlm / (availableXlm + costIncurred)) * 100 : 0;

  return (
    <section className="rounded-lg border border-white/10 bg-white/6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-emerald-200/80">Session Meter</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">Use prepaid data</h2>
        </div>
        <StatusBadge status={serviceStatus} />
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.35fr)_360px]">
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
          <Metric label="Prepaid balance" value={`${formatAmount(availableXlm)} XLM`} />
          <Metric label="Remaining data" value={`${formatAmount(remainingMb)} MB`} />
          <Metric label="Usage served" value={`${formatAmount(mbUsed)} MB`} />
          <Metric label="Cost incurred" value={`${formatAmount(costIncurred)} XLM`} />
        </div>

        <div className="rounded-md border border-white/8 bg-slate-950/30 p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Live dashboard</p>
          <div className="mt-4 space-y-4">
            <Gauge
              label="Credit left"
              value={`${formatAmount(availableXlm)} XLM`}
              width={balanceProgress}
              tone="bg-emerald-400"
            />
            <Gauge
              label="Credit used"
              value={`${formatAmount(costIncurred)} XLM`}
              width={usageProgress}
              tone="bg-sky-400"
            />
            <div className="rounded-md border border-white/8 bg-white/5 p-3">
              <p className="text-sm text-slate-200">Rate</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatAmount(pricePerMb)} XLM / MB</p>
              <p className="mt-2 text-xs text-slate-400">
                {MB_PER_TICK} MB every {METER_TICK_MS / 1000}s. Auto-stop below {formatAmount(nextTickCost)} XLM.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-md border border-white/8 bg-slate-950/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-200">Remaining data</p>
          <p className="text-sm font-semibold text-white">{formatAmount(remainingMb)} MB</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{
              width: `${Math.min(100, balanceProgress)}%`,
            }}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">Based on current prepaid balance and live meter usage.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {sessionActive ? (
          <button
            onClick={onPause}
            className="rounded-md border border-amber-300/35 px-4 py-2 text-sm font-medium text-amber-100 transition hover:bg-amber-400/10"
          >
            Pause Session
          </button>
        ) : (
          <button
            onClick={onStart}
            className="rounded-md bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            Start Session
          </button>
        )}
        <button
          onClick={onClearWallet}
          className="rounded-md border border-rose-300/25 px-4 py-2 text-sm text-rose-100 transition hover:bg-rose-400/10"
        >
          Clear Prepaid Wallet
        </button>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/8 bg-slate-950/30 p-5">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

function Gauge({
  label,
  value,
  width,
  tone,
}: {
  label: string;
  value: string;
  width: number;
  tone: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/8">
        <div className={`h-full rounded-full transition-all ${tone}`} style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
      </div>
    </div>
  );
}
