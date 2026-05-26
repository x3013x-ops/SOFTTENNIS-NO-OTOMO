import Script from "next/script";
import {
  getAdSenseClientId,
  isAdSenseDebugMode,
  isAdSenseEnabled,
} from "@/lib/ads/adsense";

/**
 * AdSense 本体スクリプト（1ページ1回）。
 * アンカー広告は AdSense 管理画面の「自動広告」で有効化し、
 * 本スクリプト経由で配信されます。
 */
export function AdSenseScript() {
  const clientId = getAdSenseClientId();
  const enabled = isAdSenseEnabled() || isAdSenseDebugMode();

  if (!clientId || !enabled) {
    return null;
  }

  return (
    <Script
      id="adsense-init"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
