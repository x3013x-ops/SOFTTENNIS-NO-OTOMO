export type WindDirection = "↑" | "↓" | "→" | "←" | "ー";

export const WIND_DIRECTIONS: WindDirection[] = ["↑", "↓", "→", "←", "ー"];

export const WIND_DESCRIPTIONS: Record<WindDirection, string> = {
  "↑": "向かい風",
  "↓": "追い風",
  "→": "右横風",
  "←": "左横風",
  "ー": "無風",
};

export type SideName = "自ペア" | "相手";
export type SheetMode = "得点" | "ミス";
export type CourtPosition = "正クロス" | "逆クロス";
export type HandType = "フォアハンド" | "バックハンド";

export interface StrokePoint {
  x: number;
  y: number;
}

export interface ShotLog {
  player: string;
  handType: HandType;
  shotType: string;
  isWin: boolean;
  sideName: SideName;
  windDirection: WindDirection;
  isFirstServe: boolean;
  position: CourtPosition;
  trajectory: StrokePoint[];
}

export interface ChecklistItem {
  id: string;
  title: string;
  isDone: boolean;
}

export interface MatchRecord {
  id: string;
  date: string;
  opponent: string;
  score: string;
  matchName: string;
  myBackName: string;
  myBackClub: string;
  myFrontName: string;
  myFrontClub: string;
  oppBackName: string;
  oppBackClub: string;
  oppFrontName: string;
  oppFrontClub: string;
  tossResult: 0 | 1;
  logs: ShotLog[];
  tags: string[];
  memo: string;
  nextActions: ChecklistItem[];
}

export interface MatchInfo {
  matchName: string;
  eventType: 0 | 1;
  courtType: 0 | 1 | 2;
  gameFormat: 0 | 1 | 2 | 3 | 4;
  windPower: 0 | 1 | 2;
  myBackName: string;
  myBackHand: 0 | 1;
  myFrontName: string;
  myFrontHand: 0 | 1;
  oppBackName: string;
  oppBackHand: 0 | 1;
  oppFrontName: string;
  oppFrontHand: 0 | 1;
  myBackClub: string;
  myFrontClub: string;
  oppBackClub: string;
  oppFrontClub: string;
  tossResult: 0 | 1;
}

export const DEFAULT_MATCH_INFO: MatchInfo = {
  matchName: "",
  eventType: 0,
  courtType: 0,
  gameFormat: 2,
  windPower: 1,
  myBackName: "",
  myBackHand: 0,
  myFrontName: "",
  myFrontHand: 0,
  oppBackName: "",
  oppBackHand: 0,
  oppFrontName: "",
  oppFrontHand: 0,
  myBackClub: "",
  myFrontClub: "",
  oppBackClub: "",
  oppFrontClub: "",
  tossResult: 0,
};

export type AppPlan = "free" | "pro" | "premium";
