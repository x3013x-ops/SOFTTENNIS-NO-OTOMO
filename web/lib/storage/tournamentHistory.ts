import type { TournamentPhotoItem, TournamentRecord } from "@/lib/types/tournament";
import { STORAGE_KEYS } from "@/lib/storage/keys";

function loadRaw(): TournamentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tournamentHistory);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TournamentRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRaw(records: TournamentRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.tournamentHistory, JSON.stringify(records));
}

export function getTournamentRecords(): TournamentRecord[] {
  return loadRaw();
}

export function addTournamentRecord(input: {
  date: Date;
  tournamentName: string;
  result: string;
  number: string;
  pairName: string;
  photos: TournamentPhotoItem[];
  coverPhotoID: string | null;
  tags: string[];
  note: string;
}): TournamentRecord {
  const record: TournamentRecord = {
    id: crypto.randomUUID(),
    date: input.date.toISOString(),
    tournamentName: input.tournamentName,
    result: input.result,
    number: input.number,
    pairName: input.pairName,
    photos: input.photos,
    coverPhotoID: input.coverPhotoID,
    tags: input.tags,
    note: input.note,
  };
  const records = loadRaw();
  records.unshift(record);
  saveRaw(records);
  return record;
}

export function deleteTournamentRecord(id: string): void {
  saveRaw(loadRaw().filter((r) => r.id !== id));
}
