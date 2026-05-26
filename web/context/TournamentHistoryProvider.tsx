"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { TournamentPhotoItem, TournamentRecord } from "@/lib/types/tournament";
import {
  addTournamentRecord,
  deleteTournamentRecord,
  getTournamentRecords,
} from "@/lib/storage/tournamentHistory";

type TournamentHistoryContextValue = {
  records: TournamentRecord[];
  isReady: boolean;
  addRecord: (input: {
    date: Date;
    tournamentName: string;
    result: string;
    number: string;
    pairName: string;
    photos: TournamentPhotoItem[];
    coverPhotoID: string | null;
    tags: string[];
    note: string;
  }) => TournamentRecord;
  deleteRecord: (id: string) => void;
  refresh: () => void;
};

const TournamentHistoryContext =
  createContext<TournamentHistoryContextValue | null>(null);

export function TournamentHistoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [records, setRecords] = useState<TournamentRecord[]>([]);
  const [isReady, setIsReady] = useState(false);

  const refresh = useCallback(() => {
    setRecords(getTournamentRecords());
  }, []);

  useEffect(() => {
    refresh();
    setIsReady(true);
  }, [refresh]);

  const addRecord = useCallback(
    (input: Parameters<typeof addTournamentRecord>[0]) => {
      const record = addTournamentRecord(input);
      setRecords(getTournamentRecords());
      return record;
    },
    [],
  );

  const deleteRecord = useCallback((id: string) => {
    deleteTournamentRecord(id);
    setRecords(getTournamentRecords());
  }, []);

  const value = useMemo(
    () => ({ records, isReady, addRecord, deleteRecord, refresh }),
    [records, isReady, addRecord, deleteRecord, refresh],
  );

  return (
    <TournamentHistoryContext.Provider value={value}>
      {children}
    </TournamentHistoryContext.Provider>
  );
}

export function useTournamentHistory() {
  const ctx = useContext(TournamentHistoryContext);
  if (!ctx) {
    throw new Error(
      "useTournamentHistory must be used within TournamentHistoryProvider",
    );
  }
  return ctx;
}
