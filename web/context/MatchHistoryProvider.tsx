"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ChecklistItem, MatchRecord, ShotLog } from "@/lib/types";
import {
  addMatchRecord,
  deleteMatchRecord,
  getMatchRecords,
  updateMatchSupplement,
} from "@/lib/storage/matchHistory";

type MatchHistoryContextValue = {
  records: MatchRecord[];
  isReady: boolean;
  addRecord: (input: Omit<Parameters<typeof addMatchRecord>[0], never>) => MatchRecord;
  deleteRecord: (id: string) => void;
  updateSupplement: (
    id: string,
    tags: string[],
    memo: string,
    nextActions: ChecklistItem[],
  ) => void;
  refresh: () => void;
};

const MatchHistoryContext = createContext<MatchHistoryContextValue | null>(null);

export function MatchHistoryProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<MatchRecord[]>([]);
  const [isReady, setIsReady] = useState(false);

  const refresh = useCallback(() => {
    setRecords(getMatchRecords());
  }, []);

  useEffect(() => {
    refresh();
    setIsReady(true);
  }, [refresh]);

  const addRecord = useCallback(
    (input: {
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
    }) => {
      const record = addMatchRecord(input);
      setRecords(getMatchRecords());
      return record;
    },
    [],
  );

  const deleteRecord = useCallback((id: string) => {
    deleteMatchRecord(id);
    setRecords(getMatchRecords());
  }, []);

  const updateSupplement = useCallback(
    (id: string, tags: string[], memo: string, nextActions: ChecklistItem[]) => {
      updateMatchSupplement(id, tags, memo, nextActions);
      setRecords(getMatchRecords());
    },
    [],
  );

  const value = useMemo(
    () => ({
      records,
      isReady,
      addRecord,
      deleteRecord,
      updateSupplement,
      refresh,
    }),
    [records, isReady, addRecord, deleteRecord, updateSupplement, refresh],
  );

  return (
    <MatchHistoryContext.Provider value={value}>
      {children}
    </MatchHistoryContext.Provider>
  );
}

export function useMatchHistory() {
  const ctx = useContext(MatchHistoryContext);
  if (!ctx) {
    throw new Error("useMatchHistory must be used within MatchHistoryProvider");
  }
  return ctx;
}
