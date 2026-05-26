"use client";

import { LockedMenuButton } from "@/components/plan/LockedMenuButton";
import { MenuButton } from "@/components/ui/MenuButton";

export function ScoreHome() {
  return (
    <div className="min-h-full bg-gradient-to-b from-[#262626] to-black">
      <div className="rounded-b-2xl bg-blue-500/10 px-5 pb-6 pt-10 text-center">
        <div className="text-5xl">🎾</div>
        <h1 className="mt-2 font-mono text-xl font-black tracking-tight">
          SOFTTENNIS NO OTOMO
        </h1>
        <p className="text-sm text-app-text-muted">ソフトテニスのお供</p>
      </div>

      <div className="space-y-4 px-5 py-6">
        <MenuButton
          href="/score/setup"
          title="ゲーム記録"
          subTitle="GAME RECORD"
          accentClass="border-yellow-500/30"
          icon="✏️"
        />
        <MenuButton
          href="/score/reports"
          title="レポート"
          subTitle="REPORT"
          accentClass="border-green-500/30"
          icon="📋"
        />
        <LockedMenuButton
          href="/score/tournament"
          title="大会記録"
          subTitle="TOURNAMENT RECORD"
          accentClass="border-orange-500/30"
          icon="🏆"
        />
        <LockedMenuButton
          href="/analysis"
          title="分析"
          subTitle="PLAYER ANALYSIS"
          accentClass="border-blue-500/30"
          icon="📊"
        />
      </div>
    </div>
  );
}
