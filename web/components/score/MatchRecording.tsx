"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type {
  MatchInfo,
  MatchRecord,
  SheetMode,
  ShotLog,
  SideName,
  StrokePoint,
  WindDirection,
} from "@/lib/types";
import { MATCH_INFO_SESSION_KEY } from "@/lib/constants/shots";
import { useMatchHistory } from "@/context/MatchHistoryProvider";
import {
  opponentLabel,
  playerLabels,
  pointThreshold,
  positionForPlayer,
  replayScoreFromLogs,
  winNeeded,
} from "@/lib/scoring";
import { BenchAdviceModal } from "@/components/score/BenchAdviceModal";
import { DetailInputModal } from "@/components/score/DetailInputModal";
import { TennisCourtCanvas } from "@/components/score/TennisCourtCanvas";
import { Button } from "@/components/ui/Button";

type ActiveSheet = { side: SideName; mode: SheetMode };

export function MatchRecording() {
  const router = useRouter();
  const { addRecord } = useMatchHistory();
  const [info, setInfo] = useState<MatchInfo | null>(null);
  const [myGame, setMyGame] = useState(0);
  const [oppGame, setOppGame] = useState(0);
  const [myPoint, setMyPoint] = useState(0);
  const [oppPoint, setOppPoint] = useState(0);
  const [drawingPoints, setDrawingPoints] = useState<StrokePoint[]>([]);
  const [matchLogs, setMatchLogs] = useState<ShotLog[]>([]);
  const [currentWind, setCurrentWind] = useState<WindDirection>("ー");
  const [serveIsFirst, setServeIsFirst] = useState(true);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet | null>(null);
  const [correctingLast, setCorrectingLast] = useState<ShotLog | null>(null);
  const [isGameSet, setIsGameSet] = useState(false);
  const [isBenchBreak, setIsBenchBreak] = useState(false);
  const [showBenchAdvice, setShowBenchAdvice] = useState(false);
  const [didAutoSave, setDidAutoSave] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(MATCH_INFO_SESSION_KEY);
    if (!raw) {
      router.replace("/score/setup");
      return;
    }
    try {
      setInfo(JSON.parse(raw) as MatchInfo);
    } catch {
      router.replace("/score/setup");
    }
  }, [router]);

  const needed = info ? winNeeded(info.gameFormat) : 3;
  const completedGames = myGame + oppGame;

  const saveMatchIfNeeded = useCallback(() => {
    if (!info || didAutoSave) return;
    addRecord({
      matchName: info.matchName,
      opponent: opponentLabel(info),
      score: `${myGame}-${oppGame}`,
      myBackName: info.myBackName || "正クロス",
      myBackClub: info.myBackClub,
      myFrontName: info.myFrontName || "逆クロス",
      myFrontClub: info.myFrontClub,
      oppBackName: info.oppBackName || "相手正クロス",
      oppBackClub: info.oppBackClub,
      oppFrontName: info.oppFrontName || "相手逆クロス",
      oppFrontClub: info.oppFrontClub,
      tossResult: info.tossResult,
      logs: matchLogs,
    });
    setDidAutoSave(true);
  }, [info, didAutoSave, myGame, oppGame, matchLogs, addRecord]);

  useEffect(() => {
    if (isGameSet) saveMatchIfNeeded();
  }, [isGameSet, saveMatchIfNeeded]);

  const applyPointLogic = (
    sheetSide: SideName,
    sheetMode: SheetMode,
    state: { myGame: number; oppGame: number; myPoint: number; oppPoint: number },
  ) => {
    const isMeWinner =
      (sheetSide === "自ペア" && sheetMode === "得点") ||
      (sheetSide === "相手" && sheetMode === "ミス");

    let newMy = state.myPoint;
    let newOpp = state.oppPoint;
    let newMyGame = state.myGame;
    let newOppGame = state.oppGame;

    if (isMeWinner) newMy += 1;
    else newOpp += 1;

    const threshold = pointThreshold(newMyGame, newOppGame, needed);
    let gameJustEnded = false;

    if (newMy >= threshold && newMy - newOpp >= 2) {
      newMyGame += 1;
      newMy = 0;
      newOpp = 0;
      gameJustEnded = true;
    } else if (newOpp >= threshold && newOpp - newMy >= 2) {
      newOppGame += 1;
      newMy = 0;
      newOpp = 0;
      gameJustEnded = true;
    }

    const gameSet = newMyGame === needed || newOppGame === needed;
    const benchBreak =
      !gameSet && gameJustEnded && (newMyGame + newOppGame) % 2 === 1;

    return {
      myGame: newMyGame,
      oppGame: newOppGame,
      myPoint: newMy,
      oppPoint: newOpp,
      isGameSet: gameSet,
      isBenchBreak: benchBreak,
    };
  };

  const handleConfirm = (
    player: string,
    handType: ShotLog["handType"],
    shot: string,
  ) => {
    if (!info || !activeSheet) return;
    const { side, mode } = activeSheet;
    const win = mode === "得点";
    const newLog: ShotLog = {
      player,
      handType,
      shotType: shot,
      isWin: win,
      sideName: side,
      windDirection: currentWind,
      isFirstServe: serveIsFirst,
      position: positionForPlayer(info, side, player),
      trajectory: [...drawingPoints],
    };

    setMatchLogs((prev) => [...prev, newLog]);
    const next = applyPointLogic(side, mode, {
      myGame,
      oppGame,
      myPoint,
      oppPoint,
    });
    setMyGame(next.myGame);
    setOppGame(next.oppGame);
    setMyPoint(next.myPoint);
    setOppPoint(next.oppPoint);
    setIsGameSet(next.isGameSet);
    setIsBenchBreak(next.isBenchBreak);

    setDrawingPoints([]);
    setCorrectingLast(null);
    setServeIsFirst(true);
    setActiveSheet(null);
  };

  const startEditLast = () => {
    const last = matchLogs[matchLogs.length - 1];
    if (!last) return;
    setCorrectingLast(last);
    setServeIsFirst(last.isFirstServe);
    setDrawingPoints(last.trajectory);
    const logs = matchLogs.slice(0, -1);
    setMatchLogs(logs);
    if (info) {
      const s = replayScoreFromLogs(logs, info.gameFormat);
      setMyGame(s.myGame);
      setOppGame(s.oppGame);
      setMyPoint(s.myPoint);
      setOppPoint(s.oppPoint);
      setIsGameSet(s.isGameSet);
      setIsBenchBreak(false);
    }
    setActiveSheet({
      side: last.sideName,
      mode: last.isWin ? "得点" : "ミス",
    });
  };

  if (!info) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center text-app-text-muted">
        読み込み中…
      </div>
    );
  }

  const sheetLabels = activeSheet ? playerLabels(info, activeSheet.side) : null;

  const partialMatchRecord = (): MatchRecord => ({
    id: "live",
    date: new Date().toISOString(),
    opponent: opponentLabel(info),
    score: `${myGame}-${oppGame}`,
    matchName: info.matchName,
    myBackName: info.myBackName || "正クロス",
    myBackClub: info.myBackClub,
    myFrontName: info.myFrontName || "逆クロス",
    myFrontClub: info.myFrontClub,
    oppBackName: info.oppBackName || "相手正クロス",
    oppBackClub: info.oppBackClub,
    oppFrontName: info.oppFrontName || "相手逆クロス",
    oppFrontClub: info.oppFrontClub,
    tossResult: info.tossResult,
    logs: matchLogs,
    tags: [],
    memo: "",
    nextActions: [],
  });

  return (
    <div className="relative min-h-[100dvh] bg-black">
      <div className={isGameSet || isBenchBreak ? "pointer-events-none blur-sm" : ""}>
      <ScoreBoard
        myGame={myGame}
        oppGame={oppGame}
        myPoint={myPoint}
        oppPoint={oppPoint}
      />

      <div className="space-y-3 px-4 py-3">
        <p className="text-center text-xs text-app-text-muted">
          ① このポイントのサーブ球を選択
        </p>
        <div className="flex gap-2">
          <ServeButton active={serveIsFirst} label="1st" onClick={() => setServeIsFirst(true)} />
          <ServeButton active={!serveIsFirst} label="2nd" onClick={() => setServeIsFirst(false)} />
        </div>
        <p className="text-center text-[10px] text-app-text-muted">
          ② 続いて得点 / 失点を選択
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 px-4">
        <ActionButton
          title="相手得点"
          className="bg-red-700"
          onClick={() => setActiveSheet({ side: "相手", mode: "得点" })}
        />
        <ActionButton
          title="相手ミス"
          className="bg-blue-800"
          onClick={() => setActiveSheet({ side: "相手", mode: "ミス" })}
        />
      </div>

      <TennisCourtCanvas
        committedPoints={drawingPoints}
        onStrokeEnd={setDrawingPoints}
        windDir={currentWind}
        onWindChange={setCurrentWind}
      />

      <div className="grid grid-cols-2 gap-3 px-4 pb-4">
        <ActionButton
          title="自得点"
          className="bg-blue-600"
          onClick={() => setActiveSheet({ side: "自ペア", mode: "得点" })}
        />
        <ActionButton
          title="自ミス"
          className="bg-red-600"
          onClick={() => setActiveSheet({ side: "自ペア", mode: "ミス" })}
        />
      </div>

      <div className="flex justify-center gap-4 pb-6">
        <Button variant="ghost" className="py-1 text-xs" onClick={() => setDrawingPoints([])}>
          軌道をクリア
        </Button>
        {matchLogs.length > 0 ? (
          <Button variant="ghost" className="py-1 text-xs text-orange-400" onClick={startEditLast}>
            直前のポイントを修正
          </Button>
        ) : null}
      </div>
      </div>

      {isBenchBreak && !isGameSet ? (
        <Overlay>
          <p className="text-2xl font-black text-yellow-400">チェンジサイド</p>
          <p className="text-lg">第{completedGames}ゲーム終了</p>
          <p className="text-4xl font-bold">
            {myGame} - {oppGame}
          </p>
          <p className="max-w-xs text-center text-xs text-app-text-muted">
            奇数ゲーム終了のため、ベンチで振り返りができます
          </p>
          <Button variant="yellow" onClick={() => setShowBenchAdvice(true)}>
            ベンチアドバイス
          </Button>
          <Button variant="secondary" onClick={() => setIsBenchBreak(false)}>
            スキップして続ける
          </Button>
        </Overlay>
      ) : null}

      <BenchAdviceModal
        open={showBenchAdvice}
        record={partialMatchRecord()}
        completedGames={completedGames}
        liveScore={`${myGame}-${oppGame}`}
        onContinue={() => {
          setShowBenchAdvice(false);
          setIsBenchBreak(false);
        }}
      />

      {isGameSet ? (
        <Overlay>
          <p className="text-5xl font-black text-yellow-400">GAME SET</p>
          <p className="text-3xl font-bold">
            {myGame} - {oppGame}
          </p>
          <Button
            onClick={() => {
              sessionStorage.removeItem(MATCH_INFO_SESSION_KEY);
              router.push("/score");
            }}
          >
            メニューに戻る
          </Button>
        </Overlay>
      ) : null}

      {activeSheet && sheetLabels ? (
        <DetailInputModal
          open
          side={activeSheet.side}
          mode={activeSheet.mode}
          isFirstServe={serveIsFirst}
          p1={sheetLabels.p1}
          p2={sheetLabels.p2}
          initialPlayer={correctingLast?.player ?? ""}
          initialHand={correctingLast?.handType ?? ""}
          initialShot={correctingLast?.shotType ?? ""}
          onClose={() => {
            setActiveSheet(null);
            setCorrectingLast(null);
          }}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}

function ScoreBoard({
  myGame,
  oppGame,
  myPoint,
  oppPoint,
}: {
  myGame: number;
  oppGame: number;
  myPoint: number;
  oppPoint: number;
}) {
  return (
    <div className="flex bg-white/10 py-3">
      <div className="flex flex-1 flex-col items-center">
        <span className="text-[10px] text-blue-400">自ペア</span>
        <span className="text-4xl font-black">{myGame}</span>
        <span className="text-xl text-yellow-400">{myPoint}</span>
      </div>
      <div className="flex flex-col items-center justify-center gap-2 text-[10px] text-app-text-muted">
        <span className="rounded bg-white/20 px-1">GAME</span>
        <span className="rounded bg-white/20 px-1">POINT</span>
      </div>
      <div className="flex flex-1 flex-col items-center">
        <span className="text-[10px] text-red-400">相手ペア</span>
        <span className="text-4xl font-black">{oppGame}</span>
        <span className="text-xl text-yellow-400">{oppPoint}</span>
      </div>
    </div>
  );
}

function ServeButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-lg py-3 text-sm font-bold ${
        active ? "bg-yellow-400 text-black" : "bg-white/10 text-white"
      }`}
    >
      {label}
    </button>
  );
}

function ActionButton({
  title,
  className,
  onClick,
}: {
  title: string;
  className: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl py-4 text-sm font-bold text-white ${className}`}
    >
      {title}
    </button>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-black/85 px-6">
      {children}
    </div>
  );
}
