"use client";

import { useMemo, useState } from "react";
import { BalanceCard } from "@/components/BalanceCard";
import { FundAccountCard } from "@/components/FundAccountCard";
import { SessionMeterCard } from "@/components/SessionMeterCard";
import { TopUpCard } from "@/components/TopUpCard";
import { WalletCard } from "@/components/WalletCard";
import { usePrepaidSession } from "@/hooks/usePrepaidSession";
import { useWallet } from "@/hooks/useWallet";
import { Balances } from "@/lib/balances";
import { formatAmount, PRICE_PER_MB } from "@/lib/stellar";

export default function Home() {
  const { publicKey, connecting, error, connect, disconnect, signTransaction } = useWallet();
  const [balanceRefreshKey, setBalanceRefreshKey] = useState(0);
  const [walletBalances, setWalletBalances] = useState<Balances | null>(null);
  const {
    availableXlm,
    pricePerMb,
    mbUsed,
    costIncurred,
    serviceStatus,
    sessionActive,
    remainingMb,
    serviceWallet,
    creditBalance,
    setPaymentPending,
    acknowledgePayment,
    startSession,
    pauseSession,
    clearPrepaidWallet,
    setServiceWallet,
  } = usePrepaidSession();

  const demoMessage = useMemo(() => {
    if (!publicKey) {
      return "Connect Freighter.";
    }

    if ((walletBalances?.xlm ?? 0) <= 0) {
      return "Get testnet XLM.";
    }

    if (availableXlm <= 0) {
      return "Paste a receiver wallet and load credit.";
    }

    if (sessionActive) {
      return "Session running.";
    }

    return "Start session.";
  }, [availableXlm, publicKey, sessionActive, walletBalances]);

  const needsXlm = !!publicKey && (walletBalances?.xlm ?? 0) <= 0;

  return (
    <main className="min-h-screen">
      <div className="mx-auto w-full max-w-[1880px] px-6 py-8 sm:px-10 lg:px-12 2xl:px-16">
        <section className="border-b border-white/8 pb-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm text-emerald-200/80">Prepaid internet dashboard</p>
              <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">
                LoadNet
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Load credit, preview unlocked data, and track remaining balance in one place.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-slate-200">
              <Pill label={`Rate ${formatAmount(pricePerMb || PRICE_PER_MB)} XLM / MB`} />
              <Pill label="Freighter wallet" />
              <Pill label="Live meter" />
            </div>
          </div>
        </section>

        {!publicKey ? (
          <section className="mx-auto mt-12 max-w-4xl">
            <div className="rounded-lg border border-white/10 bg-white/6 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
              <p className="text-sm text-emerald-200/80">Next action</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Connect Freighter to start</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Connect your wallet first. The balance, top-up, and session panels will appear after connection.
              </p>
              <div className="mt-6">
                <WalletCard
                  publicKey={publicKey}
                  connecting={connecting}
                  error={error}
                  onConnect={connect}
                  onDisconnect={disconnect}
                />
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="mt-8 grid gap-8 2xl:grid-cols-[420px_minmax(0,1fr)]">
              <aside className="space-y-6">
                <div className="rounded-lg border border-white/10 bg-white/6 p-5">
                  <p className="text-sm text-emerald-200/80">Next action</p>
                  <p className="mt-3 text-lg font-medium text-white">{demoMessage}</p>
                </div>

                <WalletCard
                  publicKey={publicKey}
                  connecting={connecting}
                  error={error}
                  onConnect={connect}
                  onDisconnect={disconnect}
                />

                <BalanceCard
                  publicKey={publicKey}
                  refreshKey={balanceRefreshKey}
                  onBalancesLoaded={setWalletBalances}
                />
                {needsXlm ? <FundAccountCard publicKey={publicKey} /> : null}
              </aside>

              <section className="space-y-6">
                <div className="rounded-lg border border-white/10 bg-white/6 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-emerald-200/80">Overview</p>
                      <h2 className="mt-1 text-2xl font-semibold text-white">Connect, load, run</h2>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[560px]">
                      <SummaryPill label="Balance" value={`${formatAmount(availableXlm)} XLM`} />
                      <SummaryPill label="Remaining data" value={`${formatAmount(remainingMb)} MB`} />
                      <SummaryPill
                        label="Status"
                        value={sessionActive ? "Running" : availableXlm > 0 ? "Ready" : "Awaiting top-up"}
                      />
                    </div>
                  </div>
                </div>

                {!needsXlm && (
                  <TopUpCard
                    publicKey={publicKey}
                    walletXlmBalance={walletBalances?.xlm ?? 0}
                    signTransaction={signTransaction}
                    onSignedTopUp={(amount) => {
                      creditBalance(amount);
                      setBalanceRefreshKey((current) => current + 1);
                    }}
                    onPaymentPending={setPaymentPending}
                    onPaymentSettled={acknowledgePayment}
                    serviceWallet={serviceWallet}
                    setServiceWallet={setServiceWallet}
                  />
                )}
                <SessionMeterCard
                  availableXlm={availableXlm}
                  pricePerMb={pricePerMb}
                  mbUsed={mbUsed}
                  costIncurred={costIncurred}
                  remainingMb={remainingMb}
                  sessionActive={sessionActive}
                  serviceStatus={serviceStatus}
                  onStart={startSession}
                  onPause={pauseSession}
                  onClearWallet={clearPrepaidWallet}
                />
              </section>
            </section>

            <section className="mt-8 grid gap-4 xl:grid-cols-3">
              <InfoCard title="Wallet" body="Use the connected wallet to pay." />
              <InfoCard title="Receiver" body="Use a second wallet to receive XLM." />
              <InfoCard title="Session" body="Start when prepaid balance is loaded." />
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-sm text-slate-200">
      {label}
    </span>
  );
}

function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/6 p-5">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
    </div>
  );
}

function SummaryPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/25 px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
