"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePlan } from "@/context/PlanProvider";
import { Button } from "@/components/ui/Button";
import { PassphraseUnlockCard } from "@/components/plan/PassphraseUnlockCard";
import { StripeCheckoutCard } from "@/components/plan/StripeCheckoutCard";

type PremiumGateProps = {
  children: ReactNode;
  /** インラインで合言葉入力を表示（設定へ行かずに解除） */
  showInlineUnlock?: boolean;
  featureName?: string;
};

export function PremiumGate({
  children,
  showInlineUnlock = true,
  featureName = "この機能",
}: PremiumGateProps) {
  const { hasPremium, isReady } = usePlan();

  if (!isReady) {
    return (
      <p className="p-8 text-center text-sm text-app-text-muted">読み込み中…</p>
    );
  }

  if (hasPremium) {
    return <>{children}</>;
  }

  return (
    <div className="px-4 py-6 pb-8">
      <div className="rounded-2xl border border-yellow-500/30 bg-gradient-to-b from-yellow-500/10 to-transparent p-6 text-center">
        <p className="text-3xl">🔒</p>
        <h2 className="mt-3 text-lg font-bold">Premium 限定</h2>
        <p className="mt-2 text-sm text-app-text-muted">
          {featureName}は Premium プランでご利用いただけます。
          <br />
          ベータ招待は合言葉、一般公開は Stripe で Premium をご利用ください。
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link href="/settings?upgrade=1">
            <Button fullWidth variant="yellow">
              有料プランを申し込む（Stripe）
            </Button>
          </Link>
          <Link href="/settings?unlock=1">
            <Button fullWidth variant="secondary">
              合言葉を入力
            </Button>
          </Link>
        </div>
      </div>

      {showInlineUnlock ? (
        <div className="mt-6 space-y-4">
          <StripeCheckoutCard />
          <PassphraseUnlockCard />
        </div>
      ) : null}
    </div>
  );
}
