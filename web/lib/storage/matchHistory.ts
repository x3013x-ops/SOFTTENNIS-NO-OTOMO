import type { ChecklistItem, MatchRecord, ShotLog } from "@/lib/types";
import { STORAGE_KEYS } from "@/lib/storage/keys";

function loadRaw(): MatchRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.matchHistory);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MatchRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRaw(records: MatchRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.matchHistory, JSON.stringify(records));
}

export function getMatchRecords(): MatchRecord[] {
  return loadRaw();
}

export function setMatchRecords(records: MatchRecord[]): void {
  saveRaw(records);
}

export function addMatchRecord(input: {
  matchName: string;
  opponent: string;
  score: string;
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
  tags?: string[];
  memo?: string;
  nextActions?: ChecklistItem[];
}): MatchRecord {
  const record: MatchRecord = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    opponent: input.opponent,
    score: input.score,
    matchName: input.matchName,
    myBackName: input.myBackName,
    myBackClub: input.myBackClub,
    myFrontName: input.myFrontName,
    myFrontClub: input.myFrontClub,
    oppBackName: input.oppBackName,
    oppBackClub: input.oppBackClub,
    oppFrontName: input.oppFrontName,
    oppFrontClub: input.oppFrontClub,
    tossResult: input.tossResult,
    logs: input.logs,
    tags: input.tags ?? [],
    memo: input.memo ?? "",
    nextActions: input.nextActions ?? [],
  };
  const records = loadRaw();
  records.unshift(record);
  saveRaw(records);
  return record;
}

export function deleteMatchRecord(id: string): void {
  saveRaw(loadRaw().filter((r) => r.id !== id));
}

export function updateMatchSupplement(
  id: string,
  tags: string[],
  memo: string,
  nextActions: ChecklistItem[],
): void {
  const records = loadRaw();
  const index = records.findIndex((r) => r.id === id);
  if (index < 0) return;
  records[index] = { ...records[index], tags, memo, nextActions };
  saveRaw(records);
}

export function exportMatchHistoryJson(): string {
  return JSON.stringify(loadRaw(), null, 2);
}
