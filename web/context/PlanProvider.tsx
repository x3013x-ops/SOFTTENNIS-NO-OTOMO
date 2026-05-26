"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppPlan } from "@/lib/types";
import {
  hasPremiumFeatures,
  planDisplayName,
  verifyPassphrase,
} from "@/lib/passphrase";
import { isStripeConfigured } from "@/lib/stripe/plans";
import { getEffectiveAppPlan } from "@/lib/storage/appPlan";
import {
  clearPassphraseUnlock,
  getPassphraseUnlock,
  setPassphraseUnlock,
} from "@/lib/storage/passphraseUnlock";
import {
  getStripePurchase,
  setStripePurchase,
} from "@/lib/storage/stripePurchase";

type PlanContextValue = {
  plan: AppPlan;
  isReady: boolean;
  hasPremium: boolean;
  isUnlockedViaPassphrase: boolean;
  isUnlockedViaStripe: boolean;
  unlockedAt: string | null;
  isStripeConfigured: boolean;
  refresh: () => void;
  submitPassphrase: (input: string) => Promise<{ ok: boolean; message: string }>;
  revokePassphrase: () => void;
  applyStripeSession: (
    sessionId: string,
  ) => Promise<{ ok: boolean; message: string }>;
  planLabel: string;
};

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlan] = useState<AppPlan>("free");
  const [isReady, setIsReady] = useState(false);
  const [unlockedAt, setUnlockedAt] = useState<string | null>(null);
  const [isUnlockedViaPassphrase, setIsUnlockedViaPassphrase] = useState(false);
  const [isUnlockedViaStripe, setIsUnlockedViaStripe] = useState(false);

  const refresh = useCallback(() => {
    const passphrase = getPassphraseUnlock();
    const stripe = getStripePurchase();
    setPlan(getEffectiveAppPlan());
    setUnlockedAt(passphrase?.unlockedAt ?? stripe?.purchasedAt ?? null);
    setIsUnlockedViaPassphrase(passphrase !== null);
    setIsUnlockedViaStripe(stripe !== null);
  }, []);

  useEffect(() => {
    refresh();
    setIsReady(true);
  }, [refresh]);

  const submitPassphrase = useCallback(
    async (input: string) => {
      const result = await verifyPassphrase(input);
      if (!result.ok) {
        return { ok: false, message: result.error };
      }
      setPassphraseUnlock(result.plan, result.entryId);
      refresh();
      return {
        ok: true,
        message: `${planDisplayName(result.plan)} プランを解放しました`,
      };
    },
    [refresh],
  );

  const revokePassphrase = useCallback(() => {
    clearPassphraseUnlock();
    refresh();
  }, [refresh]);

  const applyStripeSession = useCallback(
    async (sessionId: string) => {
      try {
        const res = await fetch("/api/stripe/verify-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          plan?: AppPlan;
          error?: string;
          customerId?: string;
          subscriptionId?: string;
        };

        if (!res.ok || !data.ok || !data.plan) {
          return {
            ok: false,
            message: data.error ?? "支払いの確認に失敗しました",
          };
        }

        setStripePurchase({
          plan: data.plan,
          stripeSessionId: sessionId,
          stripeCustomerId: data.customerId,
          stripeSubscriptionId: data.subscriptionId,
          purchasedAt: new Date().toISOString(),
        });
        refresh();

        return {
          ok: true,
          message: `${planDisplayName(data.plan)} プランが有効になりました`,
        };
      } catch {
        return { ok: false, message: "ネットワークエラーが発生しました" };
      }
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      plan,
      isReady,
      hasPremium: hasPremiumFeatures(plan),
      isUnlockedViaPassphrase,
      isUnlockedViaStripe,
      unlockedAt,
      isStripeConfigured: isStripeConfigured(),
      refresh,
      submitPassphrase,
      revokePassphrase,
      applyStripeSession,
      planLabel: planDisplayName(plan),
    }),
    [
      plan,
      isReady,
      isUnlockedViaPassphrase,
      isUnlockedViaStripe,
      unlockedAt,
      refresh,
      submitPassphrase,
      revokePassphrase,
      applyStripeSession,
    ],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) {
    throw new Error("usePlan must be used within PlanProvider");
  }
  return ctx;
}
