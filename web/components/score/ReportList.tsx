"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMatchHistory } from "@/context/MatchHistoryProvider";

export function ReportList() {
  const { records, isReady, deleteRecord } = useMatchHistory();
  const [displayMode, setDisplayMode] = useState<0 | 1>(0);
  const [matchKeyword, setMatchKeyword] = useState("");
  const [opponentKeyword, setOpponentKeyword] = useState("");
  const [tagKeyword, setTagKeyword] = useState("");

  const filteredRecords = useMemo(() => {
    if (displayMode === 0) return records.slice(0, 5);
    return records.filter((record) => {
      const matchName = record.matchName || "練習試合";
      const matchOK =
        !matchKeyword ||
        matchName.toLowerCase().includes(matchKeyword.toLowerCase());
      const oppOK =
        !opponentKeyword ||
        record.opponent.toLowerCase().includes(opponentKeyword.toLowerCase());
      const tagOK =
        !tagKeyword ||
        record.tags.join(" ").toLowerCase().includes(tagKeyword.toLowerCase()) ||
        record.memo.toLowerCase().includes(tagKeyword.toLowerCase());
      return matchOK && oppOK && tagOK;
    });
  }, [records, displayMode, matchKeyword, opponentKeyword, tagKeyword]);

  if (!isReady) {
    return <p className="p-4 text-center text-app-text-muted">読み込み中…</p>;
  }

  return (
    <div>
      <div className="flex gap-1 p-4">
        {(["直近5試合", "条件指定"] as const).map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setDisplayMode(i as 0 | 1)}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              displayMode === i ? "bg-app-accent text-white" : "bg-app-surface"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {displayMode === 1 ? (
        <div className="space-y-2 px-4 pb-2">
          <input
            className="field-input"
            placeholder="大会名・試合名で絞り込み"
            value={matchKeyword}
            onChange={(e) => setMatchKeyword(e.target.value)}
          />
          <input
            className="field-input"
            placeholder="対戦相手で絞り込み"
            value={opponentKeyword}
            onChange={(e) => setOpponentKeyword(e.target.value)}
          />
          <input
            className="field-input"
            placeholder="タグ・メモで絞り込み"
            value={tagKeyword}
            onChange={(e) => setTagKeyword(e.target.value)}
          />
        </div>
      ) : null}

      {filteredRecords.length === 0 ? (
        <p className="mx-4 mt-4 rounded-xl border border-dashed border-app-border p-8 text-center text-sm text-app-text-muted">
          該当する試合がありません
        </p>
      ) : (
        <ul className="divide-y divide-app-border">
          {filteredRecords.map((r) => (
            <li key={r.id} className="flex items-stretch">
              <Link
                href={`/score/reports/${r.id}`}
                className="flex flex-1 flex-col gap-1 px-4 py-4 active:bg-white/5"
                prefetch
              >
                <span className="text-xs text-app-text-muted">
                  {new Date(r.date).toLocaleDateString("ja-JP")}
                </span>
                <span className="font-semibold">
                  {r.matchName || "練習試合"}
                </span>
                <span className="text-xs text-app-text-muted">
                  vs {r.opponent}
                </span>
                {r.tags.length > 0 ? (
                  <span className="text-[10px] text-yellow-400">
                    {r.tags.map((t) => `#${t}`).join(" ")}
                  </span>
                ) : null}
                <span className="text-lg font-bold text-yellow-400">
                  {r.score}
                </span>
              </Link>
              <button
                type="button"
                className="px-4 text-xs text-red-400"
                onClick={() => {
                  if (confirm("この試合記録を削除しますか？")) {
                    deleteRecord(r.id);
                  }
                }}
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
