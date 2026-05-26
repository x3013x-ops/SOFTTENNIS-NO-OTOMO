"use client";

import { useState } from "react";
import { usePlan } from "@/context/PlanProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function PassphraseUnlockCard() {
  const {
    planLabel,
    hasPremium,
    isUnlockedViaPassphrase,
    unlockedAt,
    submitPassphrase,
    revokePassphrase,
  } = usePlan();
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setMessage(null);
    const result = await submitPassphrase(input);
    setLoading(false);
    setIsError(!result.ok);
    setMessage(result.message);
    if (result.ok) setInput("");
  };

  return (
    <Card title="合言葉で解放（ベータ招待）">
      <p className="text-sm">
        現在のプラン:{" "}
        <span className="font-bold text-yellow-400">{planLabel}</span>
      </p>

      {hasPremium ? (
        <p className="mt-2 text-xs text-green-400">
          Premium 機能（データ分析・大会記録）が利用できます。
        </p>
      ) : (
        <p className="mt-2 text-xs text-app-text-muted">
          データ分析・大会記録は Premium 限定です。招待された方は合言葉を入力してください。
        </p>
      )}

      {isUnlockedViaPassphrase && unlockedAt ? (
        <p className="mt-2 text-[10px] text-app-text-muted">
          合言葉で解放済み（{new Date(unlockedAt).toLocaleString("ja-JP")}）
        </p>
      ) : null}

      <label className="mt-4 block text-xs text-app-text-muted">合言葉</label>
      <input
        type="password"
        autoComplete="off"
        className="field-input mt-1"
        placeholder="招待された合言葉を入力"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") void handleSubmit();
        }}
      />

      {message ? (
        <p
          className={`mt-2 text-xs ${isError ? "text-red-400" : "text-green-400"}`}
        >
          {message}
        </p>
      ) : null}

      <Button
        fullWidth
        className="mt-3"
        disabled={loading || !input.trim()}
        onClick={() => void handleSubmit()}
      >
        {loading ? "確認中…" : "合言葉を送信"}
      </Button>

      {isUnlockedViaPassphrase ? (
        <Button
          fullWidth
          variant="ghost"
          className="mt-2 text-xs"
          onClick={() => {
            if (confirm("合言葉による解放を解除しますか？")) {
              revokePassphrase();
              setMessage("解放を解除しました");
              setIsError(false);
            }
          }}
        >
          解放を解除
        </Button>
      ) : null}

      <p className="mt-3 text-[10px] leading-relaxed text-app-text-muted">
        合言葉は端末のブラウザに保存されます。別の端末では再度入力が必要です。
      </p>
    </Card>
  );
}
