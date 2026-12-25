import { describe, expect, it } from 'vitest';
import { masteryCounts } from './mastery';
import { DAY_MS } from './srs';
import type { SrsState } from './types';

const state = (intervalDays: number, due: number): SrsState => ({
  intervalDays,
  due,
  ease: 2.5,
  reps: 1,
  lapses: 0,
  updatedAt: 0,
});

describe('masteryCounts', () => {
  it('sorts items by strength and counts what is due', () => {
    const now = 10 * DAY_MS;
    const srs = {
      a: state(1, now - 1),
      b: state(3, now + 1),
      c: state(14, now),
    };
    expect(masteryCounts(['a', 'b', 'c', 'd'], srs, now)).toEqual({
      total: 4,
      due: 2,
      by: [1, 1, 1, 1],
    });
  });

  it('handles an empty set', () => {
    expect(masteryCounts([], {}, 0)).toEqual({
      total: 0,
      due: 0,
      by: [0, 0, 0, 0],
    });
  });
});
