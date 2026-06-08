"use client";

import { useCallback, useState } from "react";
import { NETWORK_PASSPHRASE } from "@/lib/stellar";

type FreighterSignResult = {
  signedTxXdr?: string;
  error?: string;
};

async function withTimeout<T>(promise: Promise<T>, ms = 3_000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error("Freighter request timed out.")), ms);
    }),
  ]);
}

export function useWallet() {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);

    try {
      const { isAllowed, isConnected, getAddress, requestAccess } = await import("@stellar/freighter-api");

      const connected = await withTimeout(isConnected());
      if (!connected.isConnected) {
        throw new Error("Freighter was not detected. Refresh the page and make sure the extension is enabled for this browser.");
      }

      const allowed = await withTimeout(isAllowed());
      if (!allowed.isAllowed) {
        const accessResult = await withTimeout(requestAccess(), 5_000);
        if (accessResult.error) {
          throw new Error(accessResult.error);
        }
      }

      const addressResult = await withTimeout(getAddress());
      if (addressResult.error) {
        throw new Error(addressResult.error);
      }

      setPublicKey(addressResult.address);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setPublicKey(null);
    setError(null);
  }, []);

  const signTransaction = useCallback(async (xdr: string) => {
    const { signTransaction } = await import("@stellar/freighter-api");
    const result = (await withTimeout(
      signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
      }),
      30_000,
    )) as FreighterSignResult;

    if (result.error || !result.signedTxXdr) {
      throw new Error(result.error ?? "Freighter did not return a signed transaction.");
    }

    return result.signedTxXdr;
  }, []);

  return { publicKey, connecting, error, connect, disconnect, signTransaction };
}
