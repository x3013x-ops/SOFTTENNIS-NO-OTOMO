"use client";

import { useEffect, useRef } from "react";
import {
  getAdSenseBottomSlot,
  getAdSenseClientId,
  isAdSenseDebugMode,
  isAdSenseEnabled,
} from "@/lib/ads/adsense";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

/**
 * 画面最下部の固定バナー領域。
 * - スロット ID あり: 横長ディスプレイ広告をこの枠に表示
 * - スロットなし: 自動広告のアンカー枠用にスクリプトのみ（管理画面でアンカー有効化）
 */
export function AdSenseAnchorBar() {
  const clientId = getAdSenseClientId();
  const slotId = getAdSenseBottomSlot();
  const enabled = isAdSenseEnabled() || isAdSenseDebugMode();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !clientId || !slotId || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // 広告ブロッカー等
    }
  }, [enabled, clientId, slotId]);

  if (!enabled || !clientId) {
    return (
      <aside className="ad-slot" aria-hidden data-ad-placeholder>
        {/* AdSense 未設定時はレイアウト用の予約領域のみ */}
      </aside>
    );
  }

  if (!slotId) {
    return (
      <aside
        className="ad-slot ad-slot--anchor-auto"
        aria-label="広告"
        data-ad-anchor-auto
      />
    );
  }

  return (
    <aside className="ad-slot" aria-label="広告">
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%", height: "50px" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="horizontal"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
