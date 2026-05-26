"use client";

import { useState } from "react";
import type { StripePlanId } from "@/lib/stripe/plans";
import { STRIPE_PLANS } from "@/lib/stripe/plans";
import { usePlan } from "@/context/PlanProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function StripeCheckoutCard() {
  const { hasPremium, planLabel, isStripeConfigured } = usePlan();
  const [loadingId, setLoadingId] = useState<StripePlanId | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isStripeConfigured) {
    return (
      <Card title="有料プラン（Stripe）">
        <p className="text-xs text-app-text-muted">
          Stripe の API キーと Price ID が未設定です。本番公開前に{" "}
          <code className="text-[10px]">.env.local</code> または Vercel の環境変数を設定してください。
        </p>
        <p className="mt-2 text-[10px] text-app-text-muted">
          詳細: <code>web/docs/MONETIZATION.md</code>
        </p>
      </Card>
    );
  }

  const startCheckout = async (planId: StripePlanId) => {
    setLoadingId(planId);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "決済の開始に失敗しました");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("ネットワークエラーが発生しました");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Card title="有料プラン（Stripe）">
      <p className="text-sm">
        現在: <span className="font-bold text-yellow-400">{planLabel}</span>
      </p>
      {hasPremium ? (
        <p className="mt-1 text-xs text-green-400">
          Premium 機能が有効です。
        </p>
      ) : (
        <p className="mt-1 text-xs text-app-text-muted">
          データ分析・大会記録は Premium が必要です（Pro 買い切りは分析対象外の場合あり）。
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {STRIPE_PLANS.map((plan) => (
          <li
            key={plan.id}
            className="rounded-xl border border-app-border bg-black/20 p-3"
          >
            <p className="font-semibold">{plan.name}</p>
            <p className="mt-1 text-xs text-app-text-muted">{plan.description}</p>
            <Button
              fullWidth
              className="mt-3"
              variant={plan.appPlan === "premium" ? "yellow" : "primary"}
              disabled={loadingId !== null}
              onClick={() => void startCheckout(plan.id)}
            >
              {loadingId === plan.id ? "Stripe へ移動中…" : `${plan.priceLabel} を申し込む`}
            </Button>
          </li>
        ))}
      </ul>

      {error ? <p className="mt-3 text-xs text-red-400">{error}</p> : null}

      <p className="mt-3 text-[10px] leading-relaxed text-app-text-muted">
        決済は Stripe の安全な Checkout ページで行われます。サブスクリプションは Stripe
        から解約・管理できます。
      </p>
    </Card>
  );
}
