import type { AppPlan } from "@/lib/types";

export type StripePlanId = "pro_lifetime" | "premium_monthly" | "premium_yearly";

export type StripePlanConfig = {
  id: StripePlanId;
  appPlan: AppPlan;
  name: string;
  description: string;
  mode: "payment" | "subscription";
  /** Stripe Dashboard の Price ID（price_xxx） */
  priceIdEnvKey: string;
  priceLabel: string;
};

export const STRIPE_PLANS: StripePlanConfig[] = [
  {
    id: "pro_lifetime",
    appPlan: "pro",
    name: "Pro 買い切り",
    description: "買い切りで Pro 機能を利用（Web版）",
    mode: "payment",
    priceIdEnvKey: "STRIPE_PRICE_PRO_LIFETIME",
    priceLabel: "Pro 買い切り",
  },
  {
    id: "premium_monthly",
    appPlan: "premium",
    name: "Premium 月額",
    description: "データ分析・大会記録を含む Premium（毎月自動更新）",
    mode: "subscription",
    priceIdEnvKey: "STRIPE_PRICE_PREMIUM_MONTHLY",
    priceLabel: "Premium 月額",
  },
  {
    id: "premium_yearly",
    appPlan: "premium",
    name: "Premium 年額",
    description: "データ分析・大会記録を含む Premium（年額・お得）",
    mode: "subscription",
    priceIdEnvKey: "STRIPE_PRICE_PREMIUM_YEARLY",
    priceLabel: "Premium 年額",
  },
];

export function getStripePlan(planId: StripePlanId): StripePlanConfig | undefined {
  return STRIPE_PLANS.find((p) => p.id === planId);
}

export function resolvePriceId(plan: StripePlanConfig): string | null {
  const map: Record<string, string | undefined> = {
    STRIPE_PRICE_PRO_LIFETIME: process.env.STRIPE_PRICE_PRO_LIFETIME,
    STRIPE_PRICE_PREMIUM_MONTHLY: process.env.STRIPE_PRICE_PREMIUM_MONTHLY,
    STRIPE_PRICE_PREMIUM_YEARLY: process.env.STRIPE_PRICE_PREMIUM_YEARLY,
  };
  const id = map[plan.priceIdEnvKey]?.trim();
  return id && id.startsWith("price_") ? id : null;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function getAppBaseUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (!url) return "http://localhost:3000";
  if (url.startsWith("http")) return url.replace(/\/$/, "");
  return `https://${url}`;
}
