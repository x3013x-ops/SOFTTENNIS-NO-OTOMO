export const POINT_SHOTS = [
  "サービスエース",
  "レシーブエース",
  "パッシング",
  "ロブ",
  "ツイスト",
  "ボレー",
  "ローボレー",
  "スマッシュ",
  "その他",
] as const;

export const MISS_SHOTS = [
  "ダブルフォルト",
  "レシーブミス(ネット)",
  "レシーブミス(アウト)",
  "ネットアウト",
  "サイドアウト",
  "バックアウト",
  "ボレー",
  "ローボレー",
  "スマッシュ",
  "その他",
] as const;

export const GAME_FORMATS = [
  { value: 0, label: "1G", games: 1 },
  { value: 1, label: "3G", games: 3 },
  { value: 2, label: "5G", games: 5 },
  { value: 3, label: "7G", games: 7 },
  { value: 4, label: "9G", games: 9 },
] as const;

export const COURT_TYPES = ["オムニ", "クレー", "ハード"] as const;
export const WIND_POWERS = ["弱", "中", "強"] as const;

export const MATCH_INFO_SESSION_KEY = "softtennis_active_match_info";
