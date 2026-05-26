/**
 * Google AdSense 設定（環境変数のみ。シークレットは不要）
 */

export function getAdSenseClientId(): string | null {
  const id = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
  if (!id) return null;
  if (!/^ca-pub-\d+$/.test(id)) return null;
  return id;
}

/** 画面下部固定スロット用の広告ユニット ID（任意） */
export function getAdSenseBottomSlot(): string | null {
  const slot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM?.trim();
  if (!slot || !/^\d+$/.test(slot)) return null;
  return slot;
}

/** 開発環境でも広告スクリプトを読み込む（審査・デバッグ用） */
export function isAdSenseEnabled(): boolean {
  if (!getAdSenseClientId()) return false;
  if (process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true") return true;
  return process.env.NODE_ENV === "production";
}

export function isAdSenseDebugMode(): boolean {
  return process.env.NEXT_PUBLIC_ADSENSE_DEBUG === "true";
}
