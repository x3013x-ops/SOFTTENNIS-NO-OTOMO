"use client";

import { useMemo, useState } from "react";
import type { TournamentPhotoItem } from "@/lib/types/tournament";
import { useTournamentHistory } from "@/context/TournamentHistoryProvider";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/PageHeader";

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function TournamentRecordView() {
  const { records, addRecord, deleteRecord, isReady } = useTournamentHistory();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tournamentName, setTournamentName] = useState("");
  const [result, setResult] = useState("");
  const [number, setNumber] = useState("");
  const [pairName, setPairName] = useState("");
  const [note, setNote] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [photos, setPhotos] = useState<TournamentPhotoItem[]>([]);
  const [coverPhotoID, setCoverPhotoID] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");

  const thisYear = new Date().getFullYear();
  const yearRecords = useMemo(
    () =>
      records.filter(
        (r) => new Date(r.date).getFullYear() === thisYear,
      ),
    [records, thisYear],
  );

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.tournamentName.toLowerCase().includes(q) ||
        r.result.toLowerCase().includes(q) ||
        r.pairName.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q) ||
        r.tags.join(" ").toLowerCase().includes(q),
    );
  }, [records, searchText]);

  const annualChampion = yearRecords.filter((r) => r.result.includes("優勝")).length;
  const awardKeywords = ["優勝", "準優勝", "3位", "ベスト4", "ベスト8", "入賞"];
  const annualAwards = yearRecords.filter((r) =>
    awardKeywords.some((k) => r.result.includes(k)),
  ).length;

  const handlePhotos = async (files: FileList | null) => {
    if (!files) return;
    const items: TournamentPhotoItem[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await fileToDataUrl(file);
      items.push({
        id: crypto.randomUUID(),
        dataUrl,
        category: "tournamentTable",
        memo: "",
      });
    }
    setPhotos((prev) => [...prev, ...items]);
    if (!coverPhotoID && items[0]) setCoverPhotoID(items[0].id);
  };

  const save = () => {
    const tags = tagsText
      .split(/[,、\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    addRecord({
      date: new Date(date),
      tournamentName,
      result,
      number,
      pairName,
      photos,
      coverPhotoID,
      tags,
      note,
    });
    setTournamentName("");
    setResult("");
    setNumber("");
    setPairName("");
    setNote("");
    setTagsText("");
    setPhotos([]);
    setCoverPhotoID(null);
    alert("大会記録を保存しました");
  };

  if (!isReady) {
    return <p className="p-4 text-center text-app-text-muted">読み込み中…</p>;
  }

  return (
    <div>
      <PageHeader title="大会記録" description="トーナメント・写真・成績を記録" />
      <div className="space-y-4 px-4 py-4 pb-8">
        <Card title={`${thisYear}年 サマリー`}>
          <div className="grid grid-cols-2 gap-2 text-center text-sm">
            <div>
              <p className="text-2xl font-bold text-yellow-400">{annualChampion}</p>
              <p className="text-xs text-app-text-muted">優勝</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-400">{annualAwards}</p>
              <p className="text-xs text-app-text-muted">入賞以上</p>
            </div>
          </div>
        </Card>

        <Card title="新規登録">
          <div className="space-y-2">
            <input
              type="date"
              className="field-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <input
              className="field-input"
              placeholder="大会名"
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value)}
            />
            <input
              className="field-input"
              placeholder="成績（例: 優勝）"
              value={result}
              onChange={(e) => setResult(e.target.value)}
            />
            <input
              className="field-input"
              placeholder="参加番号"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
            />
            <input
              className="field-input"
              placeholder="ペア名"
              value={pairName}
              onChange={(e) => setPairName(e.target.value)}
            />
            <input
              className="field-input"
              placeholder="タグ（カンマ区切り）"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
            <textarea
              className="field-input min-h-[80px]"
              placeholder="メモ"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <label className="block text-xs text-app-text-muted">写真を追加</label>
            <input
              type="file"
              accept="image/*"
              multiple
              className="text-xs"
              onChange={(e) => handlePhotos(e.target.files)}
            />
            {photos.length > 0 ? (
              <div className="flex gap-2 overflow-x-auto">
                {photos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCoverPhotoID(p.id)}
                    className={`relative shrink-0 overflow-hidden rounded-lg border-2 ${
                      coverPhotoID === p.id ? "border-yellow-400" : "border-transparent"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.dataUrl} alt="" className="h-20 w-20 object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
            <Button fullWidth onClick={save} disabled={!tournamentName.trim()}>
              保存
            </Button>
          </div>
        </Card>

        <input
          className="field-input"
          placeholder="大会名・成績で検索"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />

        <Card title="保存済み大会">
          {filtered.length === 0 ? (
            <p className="text-sm text-app-text-muted">記録がありません</p>
          ) : (
            <ul className="space-y-4">
              {filtered.map((r) => {
                const cover =
                  r.photos.find((p) => p.id === r.coverPhotoID) ?? r.photos[0];
                return (
                  <li
                    key={r.id}
                    className="rounded-lg border border-app-border bg-black/20 p-3"
                  >
                    <div className="flex gap-3">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover.dataUrl}
                          alt=""
                          className="h-16 w-16 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded bg-white/5 text-2xl">
                          🏆
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-bold">{r.tournamentName}</p>
                        <p className="text-xs text-app-text-muted">
                          {new Date(r.date).toLocaleDateString("ja-JP")} · {r.result}
                        </p>
                        <p className="text-xs">{r.pairName}</p>
                        {r.tags.length > 0 ? (
                          <p className="text-[10px] text-yellow-400">
                            {r.tags.map((t) => `#${t}`).join(" ")}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="text-xs text-red-400"
                        onClick={() => {
                          if (confirm("削除しますか？")) deleteRecord(r.id);
                        }}
                      >
                        削除
                      </button>
                    </div>
                    {r.photos.length > 1 ? (
                      <div className="mt-2 flex gap-1 overflow-x-auto">
                        {r.photos.map((p) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={p.id}
                            src={p.dataUrl}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded object-cover"
                          />
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
