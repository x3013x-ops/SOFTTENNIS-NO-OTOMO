"use client";

import type { MatchRecord } from "@/lib/types";
import {
  MISS_SHOTS,
  POINT_SHOTS,
  balanceStats,
  calculatePointHistory,
  countByPlayer,
  groupedLogsByGame,
  isMyPointLog,
  pctText,
  rateText,
  serveLaneStats,
} from "@/lib/reportAnalytics";
import { Card } from "@/components/ui/Card";

type AnalysisDetailSectionProps = {
  record: MatchRecord;
  contextLabel?: string;
  liveGameScore?: string;
  showPointTimeline?: boolean;
};

export function AnalysisDetailSection({
  record,
  contextLabel,
  liveGameScore,
  showPointTimeline = true,
}: AnalysisDetailSectionProps) {
  const logs = record.logs;
  const bal = balanceStats(logs);
  const history = calculatePointHistory(logs);
  const scoreDisplay = liveGameScore ?? record.score;

  const lanes = [
    { key: "myBack", side: "自ペア", pos: "正クロス", label: "自正" },
    { key: "myFront", side: "自ペア", pos: "逆クロス", label: "自逆" },
    { key: "opBack", side: "相手", pos: "正クロス", label: "相正" },
    { key: "opFront", side: "相手", pos: "逆クロス", label: "相逆" },
  ] as const;

  const laneStats = lanes.map((l) => ({
    ...l,
    stats: serveLaneStats(logs, l.side, l.pos),
  }));

  return (
    <div className="space-y-4">
      {contextLabel ? (
        <p className="text-center text-xs text-app-text-muted">{contextLabel}</p>
      ) : null}

      <Card title="１：スコア">
        <p className="text-center text-xs text-app-text-muted">
          {record.matchName || "練習試合"}
        </p>
        <p className="text-center text-5xl font-black text-yellow-400">
          {scoreDisplay}
        </p>
        <p className="text-center text-sm">vs {record.opponent}</p>
      </Card>

      <Card title="２：得失点バランス">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span className="text-blue-400">
            自得点: {pctText(bal.myWin, bal.total)}
          </span>
          <span className="text-red-400">
            自ミス: {pctText(bal.myErr, bal.total)}
          </span>
          <span className="text-blue-400/70">
            相手得点: {pctText(bal.opWin, bal.total)}
          </span>
          <span className="text-red-400/70">
            相手ミス: {pctText(bal.opErr, bal.total)}
          </span>
        </div>
      </Card>

      <Card title="３：サーブ統計">
        <div className="overflow-x-auto text-[10px]">
          <table className="w-full min-w-[280px]">
            <thead>
              <tr className="bg-white/5">
                <th className="p-2 text-left">種別</th>
                {laneStats.map((l) => (
                  <th key={l.key} className="p-2">
                    {l.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2">1st確率</td>
                {laneStats.map((l) => (
                  <td key={l.key} className="p-2 text-center">
                    {rateText(l.stats.firstCount, l.stats.total)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2">1st得点率</td>
                {laneStats.map((l) => (
                  <td key={l.key} className="p-2 text-center">
                    {rateText(l.stats.firstWon, l.stats.firstCount)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2">2nd得点率</td>
                {laneStats.map((l) => (
                  <td key={l.key} className="p-2 text-center">
                    {rateText(l.stats.secondWon, l.stats.secondCount)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2">Dフォルト</td>
                {laneStats.map((l) => (
                  <td key={l.key} className="p-2 text-center">
                    {l.stats.doubleFaults} 回
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="４：得失点内訳（抜粋）">
        <p className="mb-2 text-[10px] font-bold text-blue-400">得点項目</p>
        <BreakdownTable logs={logs} shots={POINT_SHOTS} isWin />
        <p className="mb-2 mt-3 text-[10px] font-bold text-red-400">ミス項目</p>
        <BreakdownTable logs={logs} shots={MISS_SHOTS} isWin={false} />
      </Card>

      {showPointTimeline && logs.length > 0 ? (
        <Card title="５：得失点推移">
          <div className="max-h-48 space-y-1 overflow-y-auto text-[10px]">
            {history.map((entry, i) => (
              <div key={i}>
                <div className="flex justify-center gap-1 font-mono text-white">
                  <PointMarker
                    show={
                      entry.actorSide === "自ペア" &&
                      entry.actorPosition === "正クロス"
                    }
                    win={entry.isWinShot}
                    color="blue"
                  />
                  <PointMarker
                    show={
                      entry.actorSide === "自ペア" &&
                      entry.actorPosition === "逆クロス"
                    }
                    win={entry.isWinShot}
                    color="blue"
                  />
                  <span className="w-14 text-center">[{entry.pointScore}]</span>
                  <PointMarker
                    show={
                      entry.actorSide === "相手" &&
                      entry.actorPosition === "正クロス"
                    }
                    win={entry.isWinShot}
                    color="red"
                  />
                  <PointMarker
                    show={
                      entry.actorSide === "相手" &&
                      entry.actorPosition === "逆クロス"
                    }
                    win={entry.isWinShot}
                    color="red"
                  />
                </div>
                {entry.gameEndScore ? (
                  <p className="py-1 text-center text-[9px] font-bold text-yellow-400">
                    GAME END ({entry.gameCount})
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card title="６：ポイント軌道マップ">
        <TrajectoryMap logs={logs} />
      </Card>
    </div>
  );
}

function PointMarker({
  show,
  win,
  color,
}: {
  show: boolean;
  win: boolean;
  color: "blue" | "red";
}) {
  if (!show) return <span className="w-8" />;
  return (
    <span
      className={`inline-flex h-5 w-8 items-center justify-center rounded text-[9px] font-bold ${
        color === "blue" ? "bg-blue-600" : "bg-red-600"
      }`}
    >
      {win ? "○" : "×"}
    </span>
  );
}

function BreakdownTable({
  logs,
  shots,
  isWin,
}: {
  logs: MatchRecord["logs"];
  shots: readonly string[];
  isWin: boolean;
}) {
  return (
    <div className="space-y-0.5 text-[10px]">
      {shots.map((shot) => {
        const total =
          countByPlayer(logs, "自ペア", "正クロス", isWin, shot, isWin ? "得点" : "ミス") +
          countByPlayer(logs, "自ペア", "逆クロス", isWin, shot, isWin ? "得点" : "ミス") +
          countByPlayer(logs, "相手", "正クロス", isWin, shot, isWin ? "得点" : "ミス") +
          countByPlayer(logs, "相手", "逆クロス", isWin, shot, isWin ? "得点" : "ミス");
        if (total === 0) return null;
        return (
          <div key={shot} className="flex justify-between gap-1">
            <span className="truncate">{shot}</span>
            <span>
              {countByPlayer(logs, "自ペア", "正クロス", isWin, shot, isWin ? "得点" : "ミス")}/
              {countByPlayer(logs, "自ペア", "逆クロス", isWin, shot, isWin ? "得点" : "ミス")}/
              {countByPlayer(logs, "相手", "正クロス", isWin, shot, isWin ? "得点" : "ミス")}/
              {countByPlayer(logs, "相手", "逆クロス", isWin, shot, isWin ? "得点" : "ミス")}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function TrajectoryMap({ logs }: { logs: MatchRecord["logs"] }) {
  const grouped = groupedLogsByGame(logs);
  if (grouped.length === 0) {
    return <p className="text-xs text-app-text-muted">軌道データなし</p>;
  }
  return (
    <div className="max-h-64 space-y-3 overflow-y-auto">
      {grouped.map((gameLogs, gi) => (
        <div key={gi}>
          <p className="mb-1 text-[11px] font-bold text-yellow-400">
            {gi + 1}ゲーム目
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {gameLogs.map((log, pi) => (
              <MiniTrajectoryCard
                key={pi}
                title={`${pi + 1}pt`}
                log={log}
                isMy={isMyPointLog(log)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniTrajectoryCard({
  title,
  log,
  isMy,
}: {
  title: string;
  log: MatchRecord["logs"][0];
  isMy: boolean;
}) {
  const pts = log.trajectory;
  const path =
    pts.length > 0
      ? pts
          .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x * 48} ${p.y * 64}`)
          .join(" ")
      : "";
  return (
    <div
      className={`shrink-0 rounded border p-1 ${
        isMy ? "border-blue-500/50" : "border-red-500/50"
      }`}
    >
      <p className="text-[9px] font-bold">{title}</p>
      <svg viewBox="0 0 48 64" className="h-16 w-12 bg-green-800/50">
        <rect x="2" y="2" width="44" height="60" fill="none" stroke="#fff" strokeWidth="0.5" />
        {path ? (
          <path d={path} fill="none" stroke="#facc15" strokeWidth="1.5" />
        ) : null}
      </svg>
      <p className="max-w-[3rem] truncate text-[8px]">{log.shotType}</p>
    </div>
  );
}
