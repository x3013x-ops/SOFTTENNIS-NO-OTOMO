"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ChecklistItem } from "@/lib/types";
import { useMatchHistory } from "@/context/MatchHistoryProvider";
import { AnalysisDetailSection } from "@/components/report/AnalysisDetailSection";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function ReportDetailView({ id }: { id: string }) {
  const { records, updateSupplement } = useMatchHistory();
  const record = records.find((r) => r.id === id);
  const [tagText, setTagText] = useState("");
  const [memoText, setMemoText] = useState("");
  const [nextActions, setNextActions] = useState<ChecklistItem[]>([]);
  const [newActionTitle, setNewActionTitle] = useState("");

  useEffect(() => {
    if (record) {
      setTagText(record.tags.join(", "));
      setMemoText(record.memo);
      setNextActions(record.nextActions);
    }
  }, [record]);

  if (!record) {
    return (
      <div className="p-6 text-center">
        <p className="text-app-text-muted">記録が見つかりません</p>
        <Link href="/score/reports" className="mt-4 inline-block text-app-accent">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const saveSupplement = () => {
    const tags = tagText
      .split(/[,、\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    updateSupplement(record.id, tags, memoText, nextActions);
    alert("保存しました");
  };

  const addAction = () => {
    const title = newActionTitle.trim();
    if (!title) return;
    setNextActions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), title, isDone: false },
    ]);
    setNewActionTitle("");
  };

  return (
    <div className="space-y-4 px-4 py-4 pb-8">
      <Link href="/score/reports" className="text-sm text-cyan-400">
        ← レポート一覧
      </Link>

      <AnalysisDetailSection record={record} showPointTimeline />

      <Card title="７：試合後メモ">
        <label className="block text-xs text-app-text-muted">
          タグ（カンマ区切り）
        </label>
        <input
          className="field-input mt-1"
          value={tagText}
          onChange={(e) => setTagText(e.target.value)}
          placeholder="左利き相手, 雨天, 県大会"
        />
        <label className="mt-3 block text-xs text-app-text-muted">メモ</label>
        <textarea
          className="field-input mt-1 min-h-[100px]"
          value={memoText}
          onChange={(e) => setMemoText(e.target.value)}
        />
        <p className="mt-4 text-xs font-bold text-yellow-400">次回のアクション</p>
        <ul className="mt-2 space-y-2">
          {nextActions.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={item.isDone}
                onChange={() =>
                  setNextActions((prev) =>
                    prev.map((a) =>
                      a.id === item.id ? { ...a, isDone: !a.isDone } : a,
                    ),
                  )
                }
              />
              <span className={item.isDone ? "line-through opacity-50" : ""}>
                {item.title}
              </span>
              <button
                type="button"
                className="ml-auto text-xs text-red-400"
                onClick={() =>
                  setNextActions((prev) => prev.filter((a) => a.id !== item.id))
                }
              >
                削除
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-2">
          <input
            className="field-input flex-1"
            placeholder="アクションを追加"
            value={newActionTitle}
            onChange={(e) => setNewActionTitle(e.target.value)}
          />
          <Button variant="secondary" onClick={addAction}>
            追加
          </Button>
        </div>
        <Button fullWidth className="mt-4" onClick={saveSupplement}>
          保存
        </Button>
      </Card>
    </div>
  );
}
