import { describe, expect, it } from 'vitest';
import { writeRound } from './write';
import type { SrsState } from './types';

const NOW = 1_000_000;
const state = (due: number): SrsState => ({
  intervalDays: 1,
  ease: 2.5,
  reps: 1,
  lapses: 0,
  due,
  updatedAt: 0,
});
const pool = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));
const seeded = () => {
  let s = 11;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

describe('writeRound', () => {
  it('puts due items first, then new ones, then items that are not due', () => {
    const srs = {
      a: state(NOW + 99999),
      b: state(NOW - 1),
      c: state(NOW - 5),
      d: state(NOW + 5),
    };
    const ids = writeRound(pool, srs, NOW, 6, seeded()).map((i) => i.id);
    expect(ids.slice(0, 2).sort()).toEqual(['b', 'c']);
    expect(ids.slice(2, 4).sort()).toEqual(['e', 'f']);
    expect(ids.slice(4).sort()).toEqual(['a', 'd']);
  });

  it('respects the count and never repeats an item', () => {
    const ids = writeRound(pool, {}, NOW, 4, seeded()).map((i) => i.id);
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });

  it('returns an empty round for an empty pool', () => {
    expect(writeRound([], {}, NOW)).toEqual([]);
  });
});
