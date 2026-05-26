import type { AppPlan } from "@/lib/types";
import { STORAGE_KEYS } from "@/lib/storage/keys";

export type StripePurchaseState = {
  plan: AppPlan;
  stripeSessionId: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  purchasedAt: string;
};

export function getStripePurchase(): StripePurchaseState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.stripePurchase);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StripePurchaseState;
    if (parsed.plan !== "pro" && parsed.plan !== "premium") return null;
    if (!parsed.stripeSessionId || !parsed.purchasedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStripePurchase(state: StripePurchaseState): void {
  localStorage.setItem(STORAGE_KEYS.stripePurchase, JSON.stringify(state));
}

export function clearStripePurchase(): void {
  localStorage.removeItem(STORAGE_KEYS.stripePurchase);
}
