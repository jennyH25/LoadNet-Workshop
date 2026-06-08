"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MB_PER_TICK, METER_TICK_MS, PRICE_PER_MB } from "@/lib/stellar";

export type ServiceStatus =
  | "ready"
  | "running"
  | "low-balance"
  | "stopped"
  | "exhausted"
  | "payment-pending"
  | "payment-confirmed";

type SessionState = {
  availableXlm: number;
  pricePerMb: number;
  sessionActive: boolean;
  mbUsed: number;
  costIncurred: number;
  serviceStatus: ServiceStatus;
  serviceWallet: string;
};

const STORAGE_KEY = "payg-internet-session";

const initialState: SessionState = {
  availableXlm: 0,
  pricePerMb: PRICE_PER_MB,
  sessionActive: false,
  mbUsed: 0,
  costIncurred: 0,
  serviceStatus: "ready",
  serviceWallet: "",
};

export function usePrepaidSession() {
  const [state, setState] = useState<SessionState>(() => {
    if (typeof window === "undefined") {
      return initialState;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return initialState;
      }

      const parsed = JSON.parse(raw) as Partial<SessionState>;
      return {
        ...initialState,
        ...parsed,
        sessionActive: false,
      };
    } catch {
      return initialState;
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!state.sessionActive) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setState((current) => {
        const tickCost = current.pricePerMb * MB_PER_TICK;
        const nextBalance = Number((current.availableXlm - tickCost).toFixed(2));

        if (current.availableXlm < tickCost) {
          return {
            ...current,
            sessionActive: false,
            serviceStatus: "exhausted",
          };
        }

        const nextStatus =
          nextBalance <= current.pricePerMb * 3 ? "low-balance" : "running";

        return {
          ...current,
          availableXlm: Math.max(nextBalance, 0),
          mbUsed: Number((current.mbUsed + MB_PER_TICK).toFixed(2)),
          costIncurred: Number((current.costIncurred + tickCost).toFixed(2)),
          serviceStatus: nextStatus,
          sessionActive: nextBalance > 0,
        };
      });
    }, METER_TICK_MS);

    return () => window.clearInterval(intervalId);
  }, [state.sessionActive]);

  const remainingMb = useMemo(() => {
    if (state.pricePerMb <= 0) {
      return 0;
    }

    return Number((state.availableXlm / state.pricePerMb).toFixed(2));
  }, [state.availableXlm, state.pricePerMb]);

  const setPaymentPending = useCallback(() => {
    setState((current) => ({
      ...current,
      serviceStatus: "payment-pending",
    }));
  }, []);

  const creditBalance = useCallback((amount: number) => {
    setState((current) => ({
      ...current,
      availableXlm: Number((current.availableXlm + amount).toFixed(2)),
      serviceStatus: "payment-confirmed",
    }));
  }, []);

  const acknowledgePayment = useCallback(() => {
    setState((current) => ({
      ...current,
      serviceStatus: current.availableXlm > 0 ? "ready" : "stopped",
    }));
  }, []);

  const startSession = useCallback(() => {
    setState((current) => {
      if (current.availableXlm < current.pricePerMb) {
        return {
          ...current,
          sessionActive: false,
          serviceStatus: "exhausted",
        };
      }

      return {
        ...current,
        sessionActive: true,
        serviceStatus:
          current.availableXlm <= current.pricePerMb * 3 ? "low-balance" : "running",
      };
    });
  }, []);

  const pauseSession = useCallback(() => {
    setState((current) => ({
      ...current,
      sessionActive: false,
      serviceStatus: current.availableXlm > 0 ? "stopped" : "exhausted",
    }));
  }, []);

  const resetSessionUsage = useCallback(() => {
    setState((current) => ({
      ...current,
      sessionActive: false,
      mbUsed: 0,
      costIncurred: 0,
      serviceStatus: current.availableXlm > 0 ? "ready" : "stopped",
    }));
  }, []);

  const clearPrepaidWallet = useCallback(() => {
    setState((current) => ({
      ...current,
      availableXlm: 0,
      sessionActive: false,
      mbUsed: 0,
      costIncurred: 0,
      serviceStatus: "stopped",
    }));
  }, []);

  const setServiceWallet = useCallback((wallet: string) => {
    setState((current) => ({
      ...current,
      serviceWallet: wallet,
    }));
  }, []);

  return {
    ...state,
    remainingMb,
    setPaymentPending,
    creditBalance,
    acknowledgePayment,
    startSession,
    pauseSession,
    resetSessionUsage,
    clearPrepaidWallet,
    setServiceWallet,
  };
}
