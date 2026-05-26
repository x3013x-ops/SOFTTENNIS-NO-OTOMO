import { MISS_SHOTS, POINT_SHOTS } from "@/lib/constants/shots";
import type { MatchRecord, ShotLog } from "@/lib/types";
import { isMyScorePoint } from "@/lib/scoring";

export type PointHistoryEntry = {
  pointScore: string;
  gameCount: string;
  actorSide: string;
  actorPosition: string;
  isWinShot: boolean;
  gameEndScore: string | null;
  totalGames: number;
};

export function isMyPointLog(log: ShotLog): boolean {
  return (log.sideName === "自ペア" && log.isWin) || (log.sideName === "相手" && !log.isWin);
}

export function groupedLogsByGame(logs: ShotLog[]): ShotLog[][] {
  const grouped: ShotLog[][] = [];
  let currentGame: ShotLog[] = [];
  let myPoint = 0;
  let oppPoint = 0;

  for (const log of logs) {
    currentGame.push(log);
    if (isMyPointLog(log)) myPoint += 1;
    else oppPoint += 1;
    const isGameEnd =
      (myPoint >= 4 || oppPoint >= 4) && Math.abs(myPoint - oppPoint) >= 2;
    if (isGameEnd) {
      grouped.push(currentGame);
      currentGame = [];
      myPoint = 0;
      oppPoint = 0;
    }
  }
  if (currentGame.length > 0) grouped.push(currentGame);
  return grouped;
}

export function calculatePointHistory(logs: ShotLog[]): PointHistoryEntry[] {
  const result: PointHistoryEntry[] = [];
  let p1 = 0;
  let p2 = 0;
  let g1 = 0;
  let g2 = 0;

  for (const log of logs) {
    const isMeScored = isMyPointLog(log);
    if (isMeScored) p1 += 1;
    else p2 += 1;
    const isEnd = (p1 >= 4 || p2 >= 4) && Math.abs(p1 - p2) >= 2;
    if (isEnd) {
      if (p1 > p2) g1 += 1;
      else g2 += 1;
    }
    result.push({
      pointScore: `${p1}-${p2}`,
      gameCount: `${g1}-${g2}`,
      actorSide: log.sideName,
      actorPosition: log.position,
      isWinShot: log.isWin,
      gameEndScore: isEnd ? `${g1}-${g2}` : null,
      totalGames: g1 + g2,
    });
    if (isEnd) {
      p1 = 0;
      p2 = 0;
    }
  }
  return result;
}

export function pctText(value: number, total: number): string {
  if (total <= 0) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

export function rateText(numerator: number, denominator: number): string {
  if (denominator <= 0) return "0% (0/0)";
  const pctValue = (numerator / denominator) * 100;
  return `${pctValue.toFixed(0)}% (${numerator}/${denominator})`;
}

export function countByPlayer(
  logs: ShotLog[],
  side: string,
  pos: string,
  isWin: boolean,
  shot: string | null,
  group: "得点" | "ミス" | "合計",
): number {
  return logs.filter((l) => {
    if (l.sideName !== side || l.position !== pos || l.isWin !== isWin) return false;
    if (group === "合計") return true;
    return l.shotType === shot;
  }).length;
}

export type BalanceStats = {
  total: number;
  myWin: number;
  myErr: number;
  opWin: number;
  opErr: number;
};

export function balanceStats(logs: ShotLog[]): BalanceStats {
  const total = Math.max(1, logs.length);
  return {
    total,
    myWin: logs.filter((l) => l.sideName === "自ペア" && l.isWin).length,
    myErr: logs.filter((l) => l.sideName === "自ペア" && !l.isWin).length,
    opWin: logs.filter((l) => l.sideName === "相手" && l.isWin).length,
    opErr: logs.filter((l) => l.sideName === "相手" && !l.isWin).length,
  };
}

export function serveLaneStats(logs: ShotLog[], side: string, position: string) {
  const target = logs.filter((l) => l.sideName === side && l.position === position);
  const first = target.filter((l) => l.isFirstServe);
  const second = target.filter((l) => !l.isFirstServe);
  return {
    total: target.length,
    firstCount: first.length,
    firstWon: first.filter((l) => l.isWin).length,
    secondCount: second.length,
    secondWon: second.filter((l) => l.isWin).length,
    doubleFaults: target.filter((l) => l.shotType === "ダブルフォルト").length,
  };
}

export { POINT_SHOTS, MISS_SHOTS };

export function clutchLogsFromRecords(records: MatchRecord[]): ShotLog[] {
  const result: ShotLog[] = [];
  for (const record of records) {
    let myPoint = 0;
    let oppPoint = 0;
    for (const log of record.logs) {
      const isClutch =
        (myPoint >= 3 && oppPoint >= 3) ||
        (Math.max(myPoint, oppPoint) >= 2 && Math.abs(myPoint - oppPoint) <= 1);
      if (isClutch) result.push(log);
      if (isMyPointLog(log)) myPoint += 1;
      else oppPoint += 1;
      const gameEnded =
        (myPoint >= 4 || oppPoint >= 4) && Math.abs(myPoint - oppPoint) >= 2;
      if (gameEnded) {
        myPoint = 0;
        oppPoint = 0;
      }
    }
  }
  return result;
}

export function parseMatchScore(score: string): [number, number] {
  const values = score.split("-").map((s) => parseInt(s.trim(), 10) || 0);
  if (values.length < 2) return [0, 0];
  return [values[0], values[1]];
}

export type AggregateMatchMetrics = {
  matchCount: number;
  matchWins: number;
  gamesWon: number;
  gamesLost: number;
  deuceGames: number;
  deuceGamesWon: number;
};

export function aggregateMatchMetrics(records: MatchRecord[]): AggregateMatchMetrics {
  const m: AggregateMatchMetrics = {
    matchCount: 0,
    matchWins: 0,
    gamesWon: 0,
    gamesLost: 0,
    deuceGames: 0,
    deuceGamesWon: 0,
  };
  for (const record of records) {
    m.matchCount += 1;
    const [myGames, oppGames] = parseMatchScore(record.score);
    m.gamesWon += myGames;
    m.gamesLost += oppGames;
    if (myGames > oppGames) m.matchWins += 1;

    let myPoint = 0;
    let oppPoint = 0;
    let reachedDeuce = false;
    for (const log of record.logs) {
      if (isMyScorePoint(log)) myPoint += 1;
      else oppPoint += 1;
      if (myPoint >= 3 && oppPoint >= 3) reachedDeuce = true;
      const gameEnded =
        (myPoint >= 4 || oppPoint >= 4) && Math.abs(myPoint - oppPoint) >= 2;
      if (gameEnded) {
        if (reachedDeuce) {
          m.deuceGames += 1;
          if (myPoint > oppPoint) m.deuceGamesWon += 1;
        }
        myPoint = 0;
        oppPoint = 0;
        reachedDeuce = false;
      }
    }
  }
  return m;
}
