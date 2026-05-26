import type { MatchInfo, ShotLog } from "@/lib/types";
import { GAME_FORMATS } from "@/lib/constants/shots";

export function isMyScorePoint(log: ShotLog): boolean {
  return (
    (log.sideName === "自ペア" && log.isWin) ||
    (log.sideName === "相手" && !log.isWin)
  );
}

export function winNeeded(gameFormat: MatchInfo["gameFormat"]): number {
  const games = GAME_FORMATS[gameFormat]?.games ?? 5;
  return Math.floor(games / 2) + 1;
}

export function pointThreshold(
  myGame: number,
  oppGame: number,
  winNeededGames: number,
): number {
  return myGame === winNeededGames - 1 && oppGame === winNeededGames - 1
    ? 7
    : 4;
}

export interface GameScore {
  myGame: number;
  oppGame: number;
  myPoint: number;
  oppPoint: number;
  isGameSet: boolean;
}

export function replayScoreFromLogs(
  logs: ShotLog[],
  gameFormat: MatchInfo["gameFormat"],
): GameScore {
  const needed = winNeeded(gameFormat);
  let myGame = 0;
  let oppGame = 0;
  let myPoint = 0;
  let oppPoint = 0;

  for (const log of logs) {
    const mode = log.isWin ? "得点" : "ミス";
    const isMeWinner =
      (log.sideName === "自ペア" && mode === "得点") ||
      (log.sideName === "相手" && mode === "ミス");
    if (isMeWinner) myPoint += 1;
    else oppPoint += 1;

    const threshold = pointThreshold(myGame, oppGame, needed);
    if (myPoint >= threshold && myPoint - oppPoint >= 2) {
      myGame += 1;
      myPoint = 0;
      oppPoint = 0;
    } else if (oppPoint >= threshold && oppPoint - myPoint >= 2) {
      oppGame += 1;
      myPoint = 0;
      oppPoint = 0;
    }
  }

  return {
    myGame,
    oppGame,
    myPoint,
    oppPoint,
    isGameSet: myGame === needed || oppGame === needed,
  };
}

export function opponentLabel(info: MatchInfo): string {
  const back = info.oppBackName || "相手正";
  const front = info.oppFrontName || "相手逆";
  return `${back}/${front}`;
}

export function playerLabels(
  info: MatchInfo,
  side: "自ペア" | "相手",
): { p1: string; p2: string } {
  if (side === "自ペア") {
    return {
      p1: info.myBackName || "正クロス",
      p2: info.myFrontName || "逆クロス",
    };
  }
  return {
    p1: info.oppBackName || "相手正クロス",
    p2: info.oppFrontName || "相手逆クロス",
  };
}

export function positionForPlayer(
  info: MatchInfo,
  side: "自ペア" | "相手",
  player: string,
): "正クロス" | "逆クロス" {
  const { p1 } = playerLabels(info, side);
  return player === p1 ? "正クロス" : "逆クロス";
}
