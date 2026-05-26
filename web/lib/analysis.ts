import type { MatchRecord, ShotLog } from "@/lib/types";
import { isMyScorePoint } from "@/lib/scoring";

export type AnalysisPeriodPreset = "all" | "last30" | "custom";

export function aggregateLogs(records: MatchRecord[]): ShotLog[] {
  return records.flatMap((r) => r.logs);
}

export function missRatePercent(logs: ShotLog[]): number {
  if (logs.length === 0) return 0;
  const misses = logs.filter((l) => !isMyScorePoint(l)).length;
  return (misses / logs.length) * 100;
}

export function scoreRatePercent(logs: ShotLog[]): number {
  if (logs.length === 0) return 0;
  const wins = logs.filter((l) => isMyScorePoint(l)).length;
  return (wins / logs.length) * 100;
}

export function doubleFaultRatePercent(logs: ShotLog[]): number {
  if (logs.length === 0) return 0;
  const df = logs.filter((l) => l.shotType === "ダブルフォルト").length;
  return (df / logs.length) * 100;
}

export function recordsMatchingPeriod(
  records: MatchRecord[],
  preset: AnalysisPeriodPreset,
  startDate?: Date,
  endDate?: Date,
): MatchRecord[] {
  const now = new Date();
  switch (preset) {
    case "all":
      return records;
    case "last30": {
      const start = new Date(now);
      start.setDate(start.getDate() - 30);
      return records.filter((r) => new Date(r.date) >= start);
    }
    case "custom": {
      if (!startDate || !endDate) return records;
      const lower = startDate < endDate ? startDate : endDate;
      const upper = startDate < endDate ? endDate : startDate;
      const start = new Date(lower);
      start.setHours(0, 0, 0, 0);
      const end = new Date(upper);
      end.setHours(23, 59, 59, 999);
      return records.filter((r) => {
        const d = new Date(r.date);
        return d >= start && d <= end;
      });
    }
  }
}

export function shotTypeBreakdown(logs: ShotLog[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const log of logs) {
    map.set(log.shotType, (map.get(log.shotType) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function insightFromLogs(logs: ShotLog[]): {
  strength: string;
  weakness: string;
  action: string;
} {
  if (logs.length === 0) {
    return {
      strength: "記録がありません",
      weakness: "試合を記録すると分析できます",
      action: "スコア入力からゲームを記録してください",
    };
  }
  const rate = scoreRatePercent(logs);
  const df = doubleFaultRatePercent(logs);
  const topWin = shotTypeBreakdown(logs.filter(isMyScorePoint))[0];
  const topMiss = shotTypeBreakdown(logs.filter((l) => !isMyScorePoint(l)))[0];

  return {
    strength: topWin
      ? `得点ショットで「${topWin.name}」が多い（得点率 ${rate.toFixed(1)}%）`
      : `得点率 ${rate.toFixed(1)}%`,
    weakness: topMiss
      ? `失点要因は「${topMiss.name}」が目立つ`
      : `ミス率 ${missRatePercent(logs).toFixed(1)}%`,
    action:
      df > 8
        ? "ダブルフォルトが多いので、セカンドサーブの安定化を優先"
        : "接戦ポイントのミスを減らす練習メニューを検討",
  };
}
