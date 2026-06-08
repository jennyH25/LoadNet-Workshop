"use client";

import { useEffect, useState } from "react";
import { fetchBalances, type Balances } from "@/lib/balances";
import { formatAmount } from "@/lib/stellar";

type BalanceCardProps = {
  publicKey: string;
  refreshKey: number;
  onBalancesLoaded?: (balances: Balances) => void;
};

export function BalanceCard({
  publicKey,
  refreshKey,
  onBalancesLoaded,
}: BalanceCardProps) {
  const [balances, setBalances] = useState<Balances | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const nextBalances = await fetchBalances(publicKey);
        if (active) {
          setBalances(nextBalances);
          onBalancesLoaded?.(nextBalances);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load balances.");
          setBalances(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [onBalancesLoaded, publicKey, refreshKey]);

  if (loading) {
    return (
      <section className="rounded-lg border border-white/10 bg-white/6 p-5">
        <p className="text-sm text-slate-300">Loading balances...</p>
      </section>
    );
  }

  if (error || !balances) {
    return (
      <section className="rounded-lg border border-rose-400/20 bg-rose-500/8 p-5">
        <p className="text-sm text-rose-200">{error ?? "Failed to load balances."}</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-white/10 bg-white/6 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-emerald-200/80">Step 1</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Check wallet</h2>
        </div>
      </div>

      <div className="mt-5">
        <div className="rounded-md border border-white/8 bg-slate-950/35 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">XLM</p>
          <p className="mt-3 text-3xl font-semibold text-white">{formatAmount(balances.xlm, 4)}</p>
        </div>
      </div>
    </section>
  );
}
