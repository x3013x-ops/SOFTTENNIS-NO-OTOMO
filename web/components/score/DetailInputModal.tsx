"use client";

import { useEffect, useState } from "react";
import type { HandType, SheetMode, SideName } from "@/lib/types";
import { MISS_SHOTS, POINT_SHOTS } from "@/lib/constants/shots";
import { Button } from "@/components/ui/Button";

type DetailInputModalProps = {
  open: boolean;
  side: SideName;
  mode: SheetMode;
  isFirstServe: boolean;
  p1: string;
  p2: string;
  initialPlayer?: string;
  initialHand?: string;
  initialShot?: string;
  onClose: () => void;
  onConfirm: (player: string, handType: HandType, shot: string) => void;
};

export function DetailInputModal({
  open,
  side,
  mode,
  isFirstServe,
  p1,
  p2,
  initialPlayer = "",
  initialHand = "",
  initialShot = "",
  onClose,
  onConfirm,
}: DetailInputModalProps) {
  const [player, setPlayer] = useState("");
  const [hand, setHand] = useState<HandType | "">("");
  const [shot, setShot] = useState("");

  useEffect(() => {
    if (open) {
      setPlayer(initialPlayer);
      setHand((initialHand as HandType) || "");
      setShot(initialShot);
    }
  }, [open, initialPlayer, initialHand, initialShot]);

  if (!open) return null;

  const shots = mode === "得点" ? POINT_SHOTS : MISS_SHOTS;
  const canConfirm = player && hand && shot;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70">
      <div
        className="max-h-[90dvh] w-full max-w-[28rem] overflow-y-auto rounded-t-2xl bg-[#1a1a1a] p-4 pb-8"
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-cyan-400"
          >
            ← 戻る
          </button>
        </div>
        <h2 className="text-base font-bold">
          {side}の{mode}詳細
        </h2>
        <p className="mt-1 text-xs text-app-text-muted">
          サーブ球: {isFirstServe ? "1st" : "2nd"}
        </p>

        <p className="mt-4 text-xs text-app-text-muted">プレーヤー</p>
        <div className="mt-2 flex gap-3">
          {[p1, p2].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setPlayer(name)}
              className={`flex-1 rounded-lg py-3 text-sm ${
                player === name ? "bg-app-accent text-white" : "bg-white/10"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs text-app-text-muted">打法</p>
        <div className="mt-2 flex gap-3">
          {(["フォアハンド", "バックハンド"] as HandType[]).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHand(h)}
              className={`flex-1 rounded-lg py-3 text-sm ${
                hand === h ? "bg-app-accent text-white" : "bg-white/10"
              }`}
            >
              {h}
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs text-app-text-muted">ショット項目</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {shots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShot(s)}
              className={`rounded-lg py-3 text-xs ${
                shot === s ? "bg-app-accent text-white" : "bg-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setPlayer("");
              setHand("");
              setShot("");
            }}
          >
            再選択
          </Button>
          <Button
            fullWidth
            disabled={!canConfirm}
            onClick={() => {
              if (!canConfirm) return;
              onConfirm(player, hand, shot);
              onClose();
            }}
          >
            確定
          </Button>
        </div>
      </div>
    </div>
  );
}
