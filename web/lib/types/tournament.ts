export type TournamentPhotoCategory =
  | "tournamentTable"
  | "certificate"
  | "awardCeremony"
  | "groupPhoto"
  | "other";

export const TOURNAMENT_PHOTO_CATEGORIES: {
  value: TournamentPhotoCategory;
  label: string;
}[] = [
  { value: "tournamentTable", label: "トーナメント表" },
  { value: "certificate", label: "賞状" },
  { value: "awardCeremony", label: "表彰式" },
  { value: "groupPhoto", label: "集合写真" },
  { value: "other", label: "その他" },
];

export interface TournamentPhotoItem {
  id: string;
  dataUrl: string;
  category: TournamentPhotoCategory;
  memo: string;
}

export interface TournamentRecord {
  id: string;
  date: string;
  tournamentName: string;
  result: string;
  number: string;
  pairName: string;
  photos: TournamentPhotoItem[];
  coverPhotoID: string | null;
  tags: string[];
  note: string;
}
