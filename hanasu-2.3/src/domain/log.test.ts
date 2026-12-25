import { describe, expect, it } from 'vitest';
import { bests, dayLabel, history } from './log';
import type { DayActivity } from './types';

const day = (p: Partial<DayActivity> = {}): DayActivity => ({
  reviews: 0,
  fresh: 0,
  lessons: 0,
  practice: 0,
  xp: 0,
  ...p,
});

const NOW = new Date(2026, 11, 19, 12).getTime();

describe('history', () => {
  it('lists active days newest first and skips empty ones', () => {
    const rows = history({
      '2026-12-17': day({ reviews: 3, xp: 10 }),
      '2026-12-19': day({ lessons: 1, xp: 40 }),
      '2026-12-18': day(),
    });
    expect(rows.map((r) => r.key)).toEqual(['2026-12-19', '2026-12-17']);
  });

  it('honours the limit', () => {
    const activity = Object.fromEntries(
      Array.from({ length: 20 }, (_, i) => [
        `2026-11-${String(i + 1).padStart(2, '0')}`,
        day({ reviews: 1 }),
      ]),
    );
    expect(history(activity, 5)).toHaveLength(5);
  });
});

describe('bests', () => {
  it('totals the log and finds the best day', () => {
    const b = bests(
      {
        '2026-12-17': day({ reviews: 10, xp: 50 }),
        '2026-12-18': day({ reviews: 4, lessons: 1, practice: 2, xp: 120 }),
        '2026-12-19': day({ reviews: 6, xp: 30 }),
      },
      NOW,
    );
    expect(b).toMatchObject({
      bestDayXp: 120,
      bestDayKey: '2026-12-18',
      totalReviews: 20,
      totalLessons: 1,
      totalPractice: 2,
      activeDays: 3,
      totalXp: 200,
      longestStreak: 3,
    });
  });

  it('copes with an empty log', () => {
    expect(bests({}, NOW)).toMatchObject({
      bestDayXp: 0,
      bestDayKey: null,
      activeDays: 0,
    });
  });
});

describe('dayLabel', () => {
  it('formats a key without shifting the day across time zones', () => {
    expect(dayLabel('2026-12-19', 'en-GB')).toBe('Sat 19 Dec');
  });
});
