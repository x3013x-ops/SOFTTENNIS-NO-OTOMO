"use client";

import type { MatchRecord } from "@/lib/types";
import { AnalysisDetailSection } from "@/components/report/AnalysisDetailSection";
import { Button } from "@/components/ui/Button";

type BenchAdviceModalProps = {
  open: boolean;
  record: MatchRecord;
  completedGames: number;
  liveScore: string;
  onContinue: () => void;
};

export function BenchAdviceModal({
  open,
  record,
  completedGames,
  liveScore,
  onContinue,
}: BenchAdviceModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#0f0f0f]">
      <header className="shrink-0 border-b border-app-border px-4 py-4 text-center">
        <h2 className="text-xl font-bold text-yellow-400">ベンチアドバイス</h2>
        <p className="mt-1 text-xs text-app-text-muted">
          第{completedGames}ゲーム終了時点（チェンジサイド）
        </p>
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <AnalysisDetailSection
          record={record}
          contextLabel="この時点までの記録に基づく分析"
          liveGameScore={liveScore}
          showPointTimeline
        />
      </div>
      <footer className="shrink-0 border-t border-app-border p-4">
        <Button fullWidth variant="yellow" onClick={onContinue}>
          ゲームの続きを記録
        </Button>
      </footer>
    </div>
  );
}
