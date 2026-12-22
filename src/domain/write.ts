import { shuffle } from './queue';
import { isDue } from './srs';
import type { SrsState } from './types';

export const WRITE_ROUND = 10;

/**
 * Picks what to write next: items that are due come first, then ones not started, then the rest.
 * Each group is shuffled so a round does not repeat the same order.
 */
export function writeRound<T extends { id: string }>(
  pool: readonly T[],
  srs: Readonly<Record<string, SrsState>>,
  now: number,
  count: number = WRITE_ROUND,
  random: () => number = Math.random,
): T[] {
  const due: T[] = [];
  const fresh: T[] = [];
  const rest: T[] = [];
  for (const item of pool) {
    const state = srs[item.id];
    if (!state) fresh.push(item);
    else if (isDue(state, now)) due.push(item);
    else rest.push(item);
  }
  return [...shuffle(due, random), ...shuffle(fresh, random), ...shuffle(rest, random)].slice(
    0,
    count,
  );
}
