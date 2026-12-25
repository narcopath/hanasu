import { describe, expect, it } from 'vitest';
import { dayKey, heatmap, levelFor, recentDays, shiftDay, streak, totalXp } from './activity';
import {
  DEFAULT_SETTINGS,
  emptyProgress,
  mergeProgress,
  recordDialogue,
  recordGame,
  recordLesson,
  reviewItem,
} from './progress';
import type { DayActivity } from './types';

/** Noon local time, so DST shifts never move a date. */
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();
const NOW = at(2026, 12, 18);
const day = (reviews: number): DayActivity => ({
  reviews,
  fresh: 0,
  lessons: 0,
  practice: 0,
  xp: 0,
});

describe('days and levels', () => {
  it('formats local dates and steps back by days across month ends', () => {
    expect(dayKey(NOW)).toBe('2026-12-18');
    expect(shiftDay(NOW, 0)).toBe('2026-12-18');
    expect(shiftDay(NOW, 18)).toBe('2026-11-30');
    expect(shiftDay(at(2026, 3, 1), 1)).toBe('2026-02-28');
  });

  it('turns XP into levels with the documented thresholds', () => {
    expect(levelFor(0)).toEqual({ level: 1, into: 0, span: 100 });
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100)).toEqual({ level: 2, into: 0, span: 200 });
    expect(levelFor(299).level).toBe(2);
    expect(levelFor(300).level).toBe(3);
    expect(levelFor(600).level).toBe(4);
    expect(levelFor(-5).level).toBe(1);
  });
});

describe('streak', () => {
  it('counts consecutive active days ending today', () => {
    const a = {
      [shiftDay(NOW, 0)]: day(3),
      [shiftDay(NOW, 1)]: day(1),
      [shiftDay(NOW, 2)]: day(9),
    };
    expect(streak(a, NOW)).toEqual({
      current: 3,
      longest: 3,
      activeToday: true,
    });
  });

  it('keeps the streak alive through today until the day is over', () => {
    const a = { [shiftDay(NOW, 1)]: day(2), [shiftDay(NOW, 2)]: day(2) };
    expect(streak(a, NOW)).toEqual({
      current: 2,
      longest: 2,
      activeToday: false,
    });
  });

  it('resets after a missed day but remembers the longest run', () => {
    const a = {
      [shiftDay(NOW, 2)]: day(2),
      [shiftDay(NOW, 5)]: day(2),
      [shiftDay(NOW, 6)]: day(2),
      [shiftDay(NOW, 7)]: day(2),
    };
    expect(streak(a, NOW)).toEqual({
      current: 0,
      longest: 3,
      activeToday: false,
    });
  });

  it('ignores days with no activity', () => {
    expect(streak({ [shiftDay(NOW, 0)]: day(0) }, NOW).current).toBe(0);
    expect(streak({}, NOW)).toEqual({
      current: 0,
      longest: 0,
      activeToday: false,
    });
  });
});

describe('heatmap and recent days', () => {
  it('builds whole weeks ending in the current week and marks the future', () => {
    const map = heatmap({ [dayKey(NOW)]: day(12) }, NOW, 4);
    expect(map).toHaveLength(4);
    expect(map.every((w) => w.length === 7)).toBe(true);
    const flat = map.flat();
    expect(flat.find((c) => c.key === dayKey(NOW))).toMatchObject({
      count: 12,
      level: 2,
      future: false,
    });
    // 18 Dec 2026 is a Friday, so Saturday is still ahead.
    expect(map[3]?.[6]).toMatchObject({ future: true });
    expect(new Set(flat.map((c) => c.key)).size).toBe(28);
  });

  it('lists the last days oldest first', () => {
    const r = recentDays({ [shiftDay(NOW, 1)]: day(4) }, NOW, 3);
    expect(r.map((d) => d.reviews)).toEqual([0, 4, 0]);
    expect(r[2]?.key).toBe('2026-12-18');
  });
});

describe('progress v2 reducers', () => {
  it('records a review into today, with a bonus for a first look', () => {
    const d1 = reviewItem(emptyProgress(), 'a', 2, NOW);
    expect(d1.activity['2026-12-18']).toEqual({
      reviews: 1,
      fresh: 1,
      lessons: 0,
      practice: 0,
      xp: 10,
    });
    const d2 = reviewItem(d1, 'a', 3, NOW);
    expect(d2.activity['2026-12-18']).toEqual({
      reviews: 2,
      fresh: 1,
      lessons: 0,
      practice: 0,
      xp: 17,
    });
    expect(totalXp(d2.activity)).toBe(17);
  });

  it('awards lesson XP once, on the first pass', () => {
    let d = recordLesson(emptyProgress(), 'g1', 2, 4, NOW);
    expect(totalXp(d.activity)).toBe(0);
    d = recordLesson(d, 'g1', 3, 4, NOW);
    expect(totalXp(d.activity)).toBe(20 + 15);
    d = recordLesson(d, 'g1', 4, 4, NOW);
    expect(totalXp(d.activity)).toBe(35);
    expect(d.activity['2026-12-18']?.lessons).toBe(3);
  });

  it('records games and dialogues as practice', () => {
    let d = recordGame(emptyProgress(), 8, 10, NOW);
    expect(d.activity['2026-12-18']).toMatchObject({ practice: 1, xp: 16 });
    d = recordDialogue(d, 'dlg1', 2, 3, NOW);
    expect(d.dialogues.dlg1).toEqual({
      runs: 1,
      bestClear: 2,
      total: 3,
      at: NOW,
    });
    d = recordDialogue(d, 'dlg1', 1, 3, NOW + 1);
    expect(d.dialogues.dlg1).toMatchObject({ runs: 2, bestClear: 2 });
    expect(streak(d.activity, NOW).current).toBe(1);
  });

  it('forgets activity older than about a year', () => {
    const old = shiftDay(NOW, 500);
    const d = reviewItem({ ...emptyProgress(), activity: { [old]: day(5) } }, 'a', 2, NOW);
    expect(d.activity[old]).toBeUndefined();
    expect(d.activity['2026-12-18']).toBeDefined();
  });

  it('merges activity day by day, taking the larger counts', () => {
    const a = { ...emptyProgress(), activity: { '2026-12-17': day(4) } };
    const b = {
      ...emptyProgress(),
      activity: { '2026-12-17': day(9), '2026-12-16': day(1) },
    };
    const m = mergeProgress(a, b);
    expect(m.activity['2026-12-17']?.reviews).toBe(9);
    expect(m.activity['2026-12-16']?.reviews).toBe(1);
  });

  it('starts with sensible default settings', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      theme: 'system',
      dailyGoal: 20,
      newPerSession: 5,
    });
  });
});
