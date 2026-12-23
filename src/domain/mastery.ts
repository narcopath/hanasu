import { isDue, strength } from "./srs";
import type { SrsState } from "./types";

export type Mastery = 0 | 1 | 2 | 3;

export const MASTERY_LABELS: Record<Mastery, string> = {
  0: "New",
  1: "Learning",
  2: "Familiar",
  3: "Solid",
};

export interface MasteryCounts {
  total: number;
  due: number;
  /** Items at each strength, indexed 0 (new) to 3 (solid). */
  by: [number, number, number, number];
}

export function masteryCounts(
  ids: readonly string[],
  srs: Record<string, SrsState>,
  now: number,
): MasteryCounts {
  const counts: MasteryCounts = { total: ids.length, due: 0, by: [0, 0, 0, 0] };
  for (const id of ids) {
    const state = srs[id];
    counts.by[strength(state)] += 1;
    if (isDue(state, now)) counts.due += 1;
  }
  return counts;
}
