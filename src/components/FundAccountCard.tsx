"use client";

import { useState } from "react";
import { fundTestnetAccount } from "@/lib/stellar";

export function FundAccountCard({ publicKey }: { publicKey: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleFund() {
    setStatus("loading");
    setMessage("");

    try {
      await fundTestnetAccount(publicKey);
      setStatus("done");
      setMessage("Friendbot funded the wallet with testnet XLM.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Friendbot request failed.");
    }
  }

  return (
    <section className="rounded-lg border border-white/10 bg-white/6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-emerald-200/80">Step 2</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Get testnet XLM</h2>
        </div>
        <button
          onClick={handleFund}
          disabled={status === "loading"}
          className="rounded-md border border-emerald-300/35 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "loading" ? "Funding..." : "Use Friendbot"}
        </button>
      </div>

      <p className="mt-4 text-sm text-slate-300">Use this only if your XLM balance is zero.</p>
      {message ? (
        <p className={`mt-3 text-sm ${status === "error" ? "text-rose-300" : "text-emerald-200"}`}>
          {message}
        </p>
      ) : null}
    </section>
  );
}
