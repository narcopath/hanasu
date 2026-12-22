import { totalXp, streak } from './activity';
import type { DayActivity } from './types';

export interface HistoryRow {
  key: string;
  day: DayActivity;
}

const worked = (d: DayActivity): boolean => d.reviews + d.lessons + d.practice + d.xp > 0;

/** Days that had study, newest first, for the log table. */
export function history(activity: Readonly<Record<string, DayActivity>>, limit = 14): HistoryRow[] {
  return Object.keys(activity)
    .sort()
    .reverse()
    .flatMap((key) => {
      const day = activity[key];
      return day && worked(day) ? [{ key, day }] : [];
    })
    .slice(0, limit);
}

export interface Bests {
  bestDayXp: number;
  bestDayKey: string | null;
  longestStreak: number;
  totalReviews: number;
  totalLessons: number;
  totalPractice: number;
  activeDays: number;
  totalXp: number;
}

export function bests(activity: Readonly<Record<string, DayActivity>>, now: number): Bests {
  let bestDayXp = 0;
  let bestDayKey: string | null = null;
  let totalReviews = 0;
  let totalLessons = 0;
  let totalPractice = 0;
  let activeDays = 0;
  for (const [key, day] of Object.entries(activity)) {
    totalReviews += day.reviews;
    totalLessons += day.lessons;
    totalPractice += day.practice;
    if (worked(day)) activeDays++;
    if (day.xp > bestDayXp) {
      bestDayXp = day.xp;
      bestDayKey = key;
    }
  }
  return {
    bestDayXp,
    bestDayKey,
    longestStreak: streak(activity, now).longest,
    totalReviews,
    totalLessons,
    totalPractice,
    activeDays,
    totalXp: totalXp(activity),
  };
}

/** "Sat 19 Dec" style label for a YYYY-MM-DD key, in the learner's locale. */
export function dayLabel(key: string, locale?: string): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 12).toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
