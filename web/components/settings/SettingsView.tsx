"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useMatchHistory } from "@/context/MatchHistoryProvider";
import { usePlan } from "@/context/PlanProvider";
import { exportMatchHistoryJson } from "@/lib/storage/matchHistory";
import { PassphraseUnlockCard } from "@/components/plan/PassphraseUnlockCard";
import { StripeCheckoutCard } from "@/components/plan/StripeCheckoutCard";
import { StripeReturnHandler } from "@/components/plan/StripeReturnHandler";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";

export function SettingsView() {
  const { records } = useMatchHistory();
  const { planLabel, hasPremium } = usePlan();
  const searchParams = useSearchParams();
  const unlockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollTarget =
      searchParams.get("unlock") === "1"
        ? unlockRef.current
        : searchParams.get("upgrade") === "1"
          ? document.getElementById("stripe-checkout")
          : null;
    scrollTarget?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [searchParams]);

  const exportData = () => {
    const json = exportMatchHistoryJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `softtennis-matches-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    if (
      confirm(
        "すべての試合記録を削除します。この操作は取り消せません。よろしいですか？",
      )
    ) {
      localStorage.removeItem("softtennis_no_otomo_match_history_v1");
      window.location.reload();
    }
  };

  return (
    <div>
      <StripeReturnHandler />
      <PageHeader title="設定" description="プラン・データ管理" />
      <div className="space-y-4 px-4 py-4 pb-8">
        <Card title="プラン">
          <p className="text-lg font-bold text-yellow-400">{planLabel}</p>
          <p className="mt-2 text-xs text-app-text-muted">
            {hasPremium
              ? "Premium 機能が有効です（データ分析・大会記録）。"
              : "ゲーム記録・レポートは無料。分析・大会記録は Premium（合言葉または Stripe）で解放。"}
          </p>
        </Card>

        <StripeCheckoutCard />

        <div ref={unlockRef}>
          <PassphraseUnlockCard />
        </div>

        <Card title="データ">
          <p className="text-sm">保存済み試合: {records.length} 件</p>
          <Button fullWidth className="mt-3" variant="secondary" onClick={exportData}>
            JSON をエクスポート
          </Button>
          <Button fullWidth className="mt-2" variant="danger" onClick={clearData}>
            すべての記録を削除
          </Button>
        </Card>

        <Card title="アプリについて">
          <p className="text-sm font-bold">ソフトテニスのお供</p>
          <p className="mt-1 text-xs text-app-text-muted">
            データはお使いのブラウザ内（localStorage）にのみ保存されます。
          </p>
          <p className="mt-3 text-xs">
            <a href="/legal/terms" className="text-app-accent underline">
              利用規約
            </a>
            {" · "}
            <a href="/legal/privacy" className="text-app-accent underline">
              プライバシーポリシー
            </a>
          </p>
        </Card>

        <Card title="スマホでの使い方">
          <ol className="list-decimal space-y-2 pl-4 text-xs text-app-text-muted">
            <li>Safari / Chrome でこのページを開く</li>
            <li>
              iPhone: 共有 →「ホーム画面に追加」 / Android: メニュー →「アプリをインストール」
            </li>
            <li>アプリのように全画面で利用できます</li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
