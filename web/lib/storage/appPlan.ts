import type { AppPlan } from "@/lib/types";
import { hasPremiumFeatures } from "@/lib/passphrase";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { getPassphraseUnlock } from "@/lib/storage/passphraseUnlock";
import { getStripePurchase } from "@/lib/storage/stripePurchase";

function planFromStripe(): AppPlan | null {
  const purchase = getStripePurchase();
  return purchase?.plan ?? null;
}

/** 合言葉 > Stripe 購入 > free */
export function getEffectiveAppPlan(): AppPlan {
  const passphrase = getPassphraseUnlock();
  if (passphrase) return passphrase.plan;

  const stripe = planFromStripe();
  if (stripe) return stripe;

  return "free";
}

export function getAppPlan(): AppPlan {
  return getEffectiveAppPlan();
}

export function hasPremiumAccess(plan: AppPlan): boolean {
  return hasPremiumFeatures(plan);
}

export function isPassphraseUnlocked(): boolean {
  return getPassphraseUnlock() !== null;
}

export function isStripeUnlocked(): boolean {
  return getStripePurchase() !== null;
}
