"use client";

type WalletCardProps = {
  publicKey: string | null;
  connecting: boolean;
  error: string | null;
  onConnect: () => Promise<void>;
  onDisconnect: () => void;
};

function shortenKey(value: string) {
  return `${value.slice(0, 6)}...${value.slice(-6)}`;
}

export function WalletCard({
  publicKey,
  connecting,
  error,
  onConnect,
  onDisconnect,
}: WalletCardProps) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/6 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-emerald-200/80">Freighter Wallet</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Connect wallet</h2>
        </div>
        {publicKey ? (
          <button
            type="button"
            onClick={onDisconnect}
            className="relative z-10 rounded-md border border-white/12 px-3 py-2 text-sm text-slate-100 transition hover:border-white/25 hover:bg-white/5"
          >
            Disconnect
          </button>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            disabled={connecting}
            className="relative z-10 rounded-md bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/70"
          >
            {connecting ? "Connecting..." : "Connect Freighter"}
          </button>
        )}
      </div>

      {publicKey ? (
        <p className="mt-4 text-sm text-slate-300">Connected: {shortenKey(publicKey)}</p>
      ) : null}

      {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
    </section>
  );
}
