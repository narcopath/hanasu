import type { DayActivity, Grade } from './types';

export const EMPTY_DAY: DayActivity = {
  reviews: 0,
  fresh: 0,
  lessons: 0,
  practice: 0,
  xp: 0,
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD. Keys sort chronologically as plain strings. */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The key for the day `offset` days before the day containing `ts`. */
export function shiftDay(ts: number, offset: number): string {
  const d = new Date(ts);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - offset);
  return dayKey(d.getTime());
}

export const XP_FOR_GRADE: Record<Grade, number> = { 0: 1, 1: 3, 2: 5, 3: 7 };
export const XP_NEW_ITEM = 5;
export const XP_LESSON_PASS = 20;
export const XP_PER_CORRECT = 5;
export const XP_PER_GAME_ANSWER = 2;
export const XP_DIALOGUE_ATTEMPT = 1;
export const XP_DIALOGUE_CLEAR = 3;
export const XP_QUIZ_ATTEMPT = 1;

/** Level L begins at 50 * L * (L - 1) XP: 0, 100, 300, 600, 1000 and so on. */
export function levelFor(xp: number): {
  level: number;
  into: number;
  span: number;
} {
  const total = Math.max(0, xp);
  const level = Math.max(1, Math.floor((1 + Math.sqrt(1 + total / 12.5)) / 2));
  const floor = 50 * level * (level - 1);
  const ceiling = 50 * (level + 1) * level;
  return { level, into: total - floor, span: ceiling - floor };
}

export function totalXp(activity: Readonly<Record<string, DayActivity>>): number {
  return Object.values(activity).reduce((sum, d) => sum + d.xp, 0);
}

const isActive = (d: DayActivity | undefined): boolean =>
  d !== undefined && d.reviews + d.lessons + d.practice + d.xp > 0;

export interface Streak {
  current: number;
  longest: number;
  activeToday: boolean;
}

/**
 * Consecutive active days. A streak stays alive through today even if the learner has not
 * studied yet, so it only resets once a whole day has been missed.
 */
export function streak(activity: Readonly<Record<string, DayActivity>>, now: number): Streak {
  const activeToday = isActive(activity[dayKey(now)]);
  let current = 0;
  for (let offset = activeToday ? 0 : 1; ; offset++) {
    if (!isActive(activity[shiftDay(now, offset)])) break;
    current++;
  }

  const keys = Object.keys(activity)
    .filter((k) => isActive(activity[k]))
    .sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of keys) {
    const [y, m, d] = key.split('-').map(Number) as [number, number, number];
    const stamp = new Date(y, m - 1, d, 12).getTime();
    run = prev !== null && shiftDay(stamp, 1) === prev ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = key;
  }
  return { current, longest: Math.max(longest, current), activeToday };
}

export interface HeatCell {
  key: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  future: boolean;
}

function heatLevel(count: number): HeatCell['level'] {
  if (count === 0) return 0;
  if (count < 5) return 1;
  if (count < 15) return 2;
  if (count < 30) return 3;
  return 4;
}

/** Columns of 7 days (Sunday first), oldest week first, ending with the week containing `now`. */
export function heatmap(
  activity: Readonly<Record<string, DayActivity>>,
  now: number,
  weeks = 15,
): HeatCell[][] {
  const today = new Date(now);
  today.setHours(12, 0, 0, 0);
  const todayKey = dayKey(today.getTime());
  const start = new Date(today);
  start.setDate(start.getDate() - today.getDay() - (weeks - 1) * 7);

  const columns: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: HeatCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cell = new Date(start);
      cell.setDate(start.getDate() + w * 7 + d);
      const key = dayKey(cell.getTime());
      const day = activity[key];
      const count = day ? day.reviews + day.practice + day.lessons : 0;
      column.push({
        key,
        count,
        level: heatLevel(count),
        future: key > todayKey,
      });
    }
    columns.push(column);
  }
  return columns;
}

/** The last `days` days of review counts, oldest first, for the weekly bars. */
export function recentDays(
  activity: Readonly<Record<string, DayActivity>>,
  now: number,
  days = 7,
): { key: string; reviews: number }[] {
  return Array.from({ length: days }, (_, i) => {
    const key = shiftDay(now, days - 1 - i);
    return { key, reviews: activity[key]?.reviews ?? 0 };
  });
}
