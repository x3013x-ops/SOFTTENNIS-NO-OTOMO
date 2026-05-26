"use client";

import { useMemo, useState } from "react";
import { useMatchHistory } from "@/context/MatchHistoryProvider";
import {
  aggregateLogs,
  aggregateMatchMetrics,
  clutchLogsFromRecords,
  doubleFaultRatePercent,
  insightFromLogs,
  missRatePercent,
  recordsMatchingPeriod,
  scoreRatePercent,
  shotTypeBreakdown,
  type AnalysisPeriodPreset,
} from "@/lib/analysis";
import { HEAT_ZONE_ORDER, heatmapCountsFromLogs } from "@/lib/heatmap";
import { isMyScorePoint } from "@/lib/scoring";
import { AnalysisDetailSection } from "@/components/report/AnalysisDetailSection";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import type { MatchRecord } from "@/lib/types";

type DisplayMode = "summary" | "detail";
type AnalysisTab = "period" | "opponent";

function syntheticRecordFromLogs(
  logs: MatchRecord["logs"],
  label: string,
): MatchRecord {
  return {
    id: "synthetic",
    date: new Date().toISOString(),
    opponent: label,
    score: "-",
    matchName: label,
    myBackName: "",
    myBackClub: "",
    myFrontName: "",
    myFrontClub: "",
    oppBackName: "",
    oppBackClub: "",
    oppFrontName: "",
    oppFrontClub: "",
    tossResult: 0,
    logs,
    tags: [],
    memo: "",
    nextActions: [],
  };
}

export function AnalysisView() {
  const { records, isReady } = useMatchHistory();
  const [displayMode, setDisplayMode] = useState<DisplayMode>("summary");
  const [tab, setTab] = useState<AnalysisTab>("period");
  const [preset, setPreset] = useState<AnalysisPeriodPreset>("last30");
  const [customFrom, setCustomFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [customTo, setCustomTo] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [opponentQuery, setOpponentQuery] = useState("");
  const [selectedOpponent, setSelectedOpponent] = useState("");

  const periodFiltered = useMemo(
    () =>
      recordsMatchingPeriod(
        records,
        preset,
        preset === "custom" ? new Date(customFrom) : undefined,
        preset === "custom" ? new Date(customTo) : undefined,
      ),
    [records, preset, customFrom, customTo],
  );

  const periodLogs = useMemo(
    () => aggregateLogs(periodFiltered),
    [periodFiltered],
  );

  const opponentCandidates = useMemo(() => {
    const names = periodFiltered.map((r) => r.opponent);
    const q = opponentQuery.trim().toLowerCase();
    const unique = [...new Set(names)].filter(
      (n) => !q || n.toLowerCase().includes(q),
    );
    return unique.sort((a, b) => a.localeCompare(b, "ja"));
  }, [periodFiltered, opponentQuery]);

  const opponentFiltered = useMemo(() => {
    if (!selectedOpponent) return [];
    return periodFiltered.filter((r) => r.opponent === selectedOpponent);
  }, [periodFiltered, selectedOpponent]);

  const opponentLogs = useMemo(
    () => aggregateLogs(opponentFiltered),
    [opponentFiltered],
  );

  const detailRecords = tab === "period" ? periodFiltered : opponentFiltered;
  const detailLogs = tab === "period" ? periodLogs : opponentLogs;

  const metrics = useMemo(
    () => aggregateMatchMetrics(detailRecords),
    [detailRecords],
  );

  const insight = useMemo(() => insightFromLogs(detailLogs), [detailLogs]);
  const clutchLogs = useMemo(
    () => clutchLogsFromRecords(detailRecords),
    [detailRecords],
  );
  const heatmap = useMemo(
    () => heatmapCountsFromLogs(detailLogs),
    [detailLogs],
  );
  const detailLabel =
    tab === "period"
      ? preset === "all"
        ? "全期間"
        : preset === "last30"
          ? "直近30日"
          : `${customFrom} 〜 ${customTo}`
      : selectedOpponent || "（相手未選択）";

  const opponentWeakPatterns = useMemo(() => {
    const losses = opponentLogs.filter((l) => !isMyScorePoint(l));
    const map = new Map<string, number>();
    for (const log of losses) {
      const key = `${log.position}-${log.shotType}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [opponentLogs]);

  if (!isReady) {
    return <p className="p-4 text-center text-app-text-muted">読み込み中…</p>;
  }

  return (
    <div>
      <PageHeader title="データ分析" description="PLAYER ANALYSIS（MVP）" />

      <div className="space-y-4 px-4 py-4 pb-8">
        <div className="flex gap-1">
          {(
            [
              ["period", "期間分析"],
              ["opponent", "相手分析"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
                tab === id ? "bg-app-accent text-white" : "bg-app-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {(
            [
              ["summary", "サマリー"],
              ["detail", "詳細"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setDisplayMode(id)}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
                displayMode === id ? "bg-yellow-500 text-black" : "bg-app-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "period" ? (
          <>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "全期間"],
                  ["last30", "直近30日"],
                  ["custom", "指定期間"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreset(id)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    preset === id ? "bg-app-accent text-white" : "bg-app-surface"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {preset === "custom" ? (
              <div className="flex gap-2">
                <input
                  type="date"
                  className="field-input flex-1"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                />
                <input
                  type="date"
                  className="field-input flex-1"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                />
              </div>
            ) : null}
          </>
        ) : (
          <>
            <input
              className="field-input"
              placeholder="相手名で検索"
              value={opponentQuery}
              onChange={(e) => setOpponentQuery(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {opponentCandidates.slice(0, 12).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedOpponent(name)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    selectedOpponent === name
                      ? "bg-app-accent text-white"
                      : "bg-app-surface"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </>
        )}

        <p className="text-xs text-app-text-muted">
          対象: {detailLabel} · {detailRecords.length} 試合 · {detailLogs.length}{" "}
          ポイント
        </p>

        {displayMode === "summary" ? (
          detailLogs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-app-border p-8 text-center text-sm text-app-text-muted">
              分析するデータがありません
            </p>
          ) : (
            <>
              <Card title="試合サマリー">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-2xl font-bold">{metrics.matchCount}</p>
                    <p className="text-xs text-app-text-muted">試合数</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-400">
                      {metrics.matchWins}
                    </p>
                    <p className="text-xs text-app-text-muted">試合勝利</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {metrics.gamesWon}-{metrics.gamesLost}
                    </p>
                    <p className="text-xs text-app-text-muted">ゲーム得失</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-400">
                      {metrics.deuceGames > 0
                        ? `${Math.round((metrics.deuceGamesWon / metrics.deuceGames) * 100)}%`
                        : "—"}
                    </p>
                    <p className="text-xs text-app-text-muted">デュース勝率</p>
                  </div>
                </div>
              </Card>

              <Card title="ポイント統計">
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div>
                    <p className="text-xl font-bold text-blue-400">
                      {scoreRatePercent(detailLogs).toFixed(0)}%
                    </p>
                    <p className="text-[10px] text-app-text-muted">得点率</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-red-400">
                      {missRatePercent(detailLogs).toFixed(0)}%
                    </p>
                    <p className="text-[10px] text-app-text-muted">失点率</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-orange-400">
                      {doubleFaultRatePercent(detailLogs).toFixed(0)}%
                    </p>
                    <p className="text-[10px] text-app-text-muted">DF率</p>
                  </div>
                </div>
              </Card>

              <Card title="インサイト">
                <p className="text-sm text-green-400">{insight.strength}</p>
                <p className="mt-2 text-sm text-red-400">{insight.weakness}</p>
                <p className="mt-2 text-sm text-yellow-400">{insight.action}</p>
              </Card>

              {tab === "period" ? (
                <Card title="軌道ヒートマップ（終点）">
                  <div className="grid grid-cols-4 gap-1 text-[9px]">
                    {HEAT_ZONE_ORDER.map((zone) => (
                      <div
                        key={zone}
                        className="rounded bg-white/10 p-1 text-center"
                        style={{
                          opacity: 0.3 + Math.min((heatmap[zone] ?? 0) / 5, 1) * 0.7,
                        }}
                      >
                        {zone}
                        <br />
                        {heatmap[zone] ?? 0}
                      </div>
                    ))}
                  </div>
                </Card>
              ) : null}

              {tab === "period" && clutchLogs.length > 0 ? (
                <Card title="クラッチ分析（接戦ポイント）">
                  <p className="text-sm">
                    得点率: {scoreRatePercent(clutchLogs).toFixed(1)}%
                  </p>
                  <p className="text-sm">
                    DF率: {doubleFaultRatePercent(clutchLogs).toFixed(1)}%
                  </p>
                  <p className="mt-2 text-xs text-app-text-muted">
                    {clutchLogs.length} ポイントが接戦ゾーン
                  </p>
                </Card>
              ) : null}

              {tab === "opponent" && selectedOpponent ? (
                <Card title="相手スカウト">
                  <p className="text-xs font-bold text-red-400">失点パターン TOP</p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {opponentWeakPatterns.map(([pattern, count]) => (
                      <li key={pattern} className="flex justify-between">
                        <span>{pattern}</span>
                        <span>{count}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs font-bold text-yellow-400">対策案</p>
                  <ul className="mt-1 list-disc pl-4 text-xs text-app-text-muted">
                    <li>序盤2ゲームで相手のミス形を観察する</li>
                    <li>2nd時は安全配球を優先する</li>
                    <li>得点源ショットを1つ決めて迷わない</li>
                  </ul>
                </Card>
              ) : null}

              <Card title="ショット内訳 TOP8">
                <ul className="space-y-1 text-sm">
                  {shotTypeBreakdown(detailLogs)
                    .slice(0, 8)
                    .map((b) => (
                      <li key={b.name} className="flex justify-between">
                        <span>{b.name}</span>
                        <span>{b.count}</span>
                      </li>
                    ))}
                </ul>
              </Card>
            </>
          )
        ) : detailLogs.length === 0 ? (
          <p className="text-sm text-app-text-muted">
            {tab === "opponent" && !selectedOpponent
              ? "相手を選択すると詳細を表示します"
              : "該当する試合がありません"}
          </p>
        ) : tab === "period" && periodFiltered.length === 1 ? (
          <AnalysisDetailSection
            record={periodFiltered[0]}
            contextLabel={`対象期間: ${detailLabel}`}
          />
        ) : (
          <AnalysisDetailSection
            record={syntheticRecordFromLogs(detailLogs, detailLabel)}
            contextLabel={`集計: ${detailLabel}（${detailRecords.length}試合）`}
          />
        )}
      </div>
    </div>
  );
}
