"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { buildTopUpTransaction, pollTransaction, submitSignedTransaction } from "@/lib/payment";
import { formatAmount, PRICE_PER_MB, SERVICE_WALLET } from "@/lib/stellar";

type TopUpCardProps = {
  publicKey: string;
  walletXlmBalance: number;
  onSignedTopUp: (amount: number) => void;
  onPaymentPending: () => void;
  onPaymentSettled: () => void;
  signTransaction: (xdr: string) => Promise<string>;
  serviceWallet: string;
  setServiceWallet: (wallet: string) => void;
};

const amountOptions = ["1.00", "2.50", "5.00"];

export function TopUpCard({
  publicKey,
  walletXlmBalance,
  onSignedTopUp,
  onPaymentPending,
  onPaymentSettled,
  signTransaction,
  serviceWallet,
  setServiceWallet,
}: TopUpCardProps) {
  const [amount, setAmount] = useState("1.00");
  const [customAmount, setCustomAmount] = useState("");
  const [status, setStatus] = useState("Send XLM to load prepaid credit.");
  const [submitting, setSubmitting] = useState(false);

  const selectedAmount = customAmount.trim() || amount;
  const parsedAmount = Number(selectedAmount);
  const projectedMb = useMemo(() => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return 0;
    }

    return Number((parsedAmount / PRICE_PER_MB).toFixed(2));
  }, [parsedAmount]);
  const estimatedNetworkReserve = 0.01;

  useEffect(() => {
    if (!serviceWallet && SERVICE_WALLET) {
      setServiceWallet(SERVICE_WALLET);
    }
  }, [serviceWallet, setServiceWallet]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const destination = serviceWallet.trim();

    if (!destination) {
      setStatus("Paste the receiver wallet address first.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setStatus("Choose a valid XLM amount greater than zero.");
      return;
    }

    if (parsedAmount + estimatedNetworkReserve > walletXlmBalance) {
      setStatus(
        `Not enough XLM. Wallet balance is ${formatAmount(walletXlmBalance, 4)} XLM.`,
      );
      return;
    }

    setSubmitting(true);
    onPaymentPending();
    setStatus("Building transaction...");

    try {
      const xdr = await buildTopUpTransaction(publicKey, destination, parsedAmount.toFixed(2));
      setStatus("Waiting for Freighter signature...");

      const signedXdr = await signTransaction(xdr);
      setStatus("Submitting to network...");

      const hash = await submitSignedTransaction(signedXdr);
      setStatus("Waiting for on-chain confirmation...");

      await pollTransaction(hash);
      onSignedTopUp(parsedAmount);
      onPaymentSettled();
      setStatus(`Top-up confirmed. ${parsedAmount.toFixed(2)} XLM credited to the prepaid meter.`);
      setCustomAmount("");
    } catch (err) {
      onPaymentSettled();
      setStatus(err instanceof Error ? err.message : "Top-up failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg border border-white/10 bg-white/6 p-6">
      <div>
        <p className="text-sm text-emerald-200/80">Top-up</p>
        <h2 className="mt-1 text-2xl font-semibold text-white">Load prepaid balance</h2>
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.2fr)_420px]">
        <div className="rounded-md border border-white/8 bg-slate-950/30 p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Top-up preview</p>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <PreviewMetric label="Wallet balance" value={`${formatAmount(walletXlmBalance, 4)} XLM`} />
            <PreviewMetric label="XLM to load" value={`${Number.isFinite(parsedAmount) ? formatAmount(parsedAmount) : "0.00"} XLM`} />
            <PreviewMetric label="Data unlocked" value={`${formatAmount(projectedMb)} MB`} />
          </div>
          <div className="mt-5 rounded-md border border-white/8 bg-white/5 p-4">
            <div className="flex items-center justify-between gap-2 text-sm text-slate-200">
              <span>Projected data meter</span>
              <span className="font-medium">{formatAmount(projectedMb)} MB</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${Math.min(100, projectedMb / 2)}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-slate-400">
              At {formatAmount(PRICE_PER_MB, 4)} XLM / MB, this top-up adds {formatAmount(projectedMb)} MB.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs uppercase tracking-[0.18em] text-slate-400">Receiver wallet</label>
            <input
              value={serviceWallet}
              onChange={(event) => setServiceWallet(event.target.value)}
              placeholder="Paste the other wallet address here"
              className="mt-2 w-full rounded-md border border-white/12 bg-slate-950/40 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/50"
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-[0.18em] text-slate-400">Top-up amount</label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {amountOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setAmount(option);
                    setCustomAmount("");
                  }}
                  className={`rounded-md px-3 py-3 text-sm transition ${
                    amount === option && !customAmount
                      ? "bg-emerald-400 text-slate-950"
                      : "border border-white/12 bg-slate-950/40 text-slate-200 hover:border-white/25"
                  }`}
                >
                  {option} XLM
                </button>
              ))}
            </div>
            <input
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value)}
              inputMode="decimal"
              placeholder="Custom amount"
              className="mt-3 w-full rounded-md border border-white/12 bg-slate-950/40 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/50"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-emerald-400 px-4 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/70"
          >
            {submitting ? "Processing..." : "Load Prepaid Balance"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-sm text-slate-300">{status}</p>
    </section>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
