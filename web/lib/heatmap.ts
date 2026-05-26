import type { StrokePoint } from "@/lib/types";

export type HeatZone24 =
  | "I1" | "I2" | "I3" | "I4" | "I5" | "I6" | "I7" | "I8"
  | "I9" | "I10" | "I11" | "I12" | "I13" | "I14" | "I15" | "I16"
  | "SL1" | "SL2" | "SR1" | "SR2"
  | "B1" | "B2" | "B3" | "B4" | "CL" | "CR";

export const HEAT_ZONE_ORDER: HeatZone24[] = [
  "I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8",
  "I9", "I10", "I11", "I12", "I13", "I14", "I15", "I16",
  "SL1", "SL2", "SR1", "SR2", "B1", "B2", "B3", "B4", "CL", "CR",
];

export function classifyHeatZone24(p: StrokePoint): HeatZone24 | null {
  const { x, y } = p;

  if (x >= 0 && x <= 1 && y >= 0 && y <= 0.5) {
    const col = Math.min(3, Math.max(0, Math.floor(x * 4)));
    const row = Math.min(3, Math.max(0, Math.floor((y / 0.5) * 4)));
    const idx = row * 4 + col + 1;
    const labels: HeatZone24[] = [
      "I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8",
      "I9", "I10", "I11", "I12", "I13", "I14", "I15", "I16",
    ];
    return labels[Math.min(idx - 1, 15)] ?? "I16";
  }

  if (y >= 0 && y <= 0.5) {
    if (x < 0) return y < 0.25 ? "SL1" : "SL2";
    if (x > 1) return y < 0.25 ? "SR1" : "SR2";
  }

  if (y < 0 && x >= 0 && x <= 1) {
    const col = Math.min(3, Math.max(0, Math.floor(x * 4)));
    return (["B1", "B2", "B3", "B4"] as HeatZone24[])[col];
  }

  if (y < 0 && x < 0) return "CL";
  if (y < 0 && x > 1) return "CR";
  return null;
}

export function heatmapCountsFromLogs(
  logs: { trajectory: StrokePoint[] }[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const log of logs) {
    const end = log.trajectory[log.trajectory.length - 1];
    if (!end) continue;
    const zone = classifyHeatZone24(end);
    if (!zone) continue;
    counts[zone] = (counts[zone] ?? 0) + 1;
  }
  return counts;
}
