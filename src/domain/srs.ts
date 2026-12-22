import type { Grade, SrsState } from './types';

export const DAY_MS = 86_400_000;
const MIN_EASE = 1.3;
const START_EASE = 2.5;
const RELEARN_MS = 10 * 60_000;

export const GRADE_LABELS: Record<Grade, string> = {
  0: 'Again',
  1: 'Hard',
  2: 'Good',
  3: 'Easy',
};

/**
 * A small SM-2 variant. Pure: given the previous state, a grade and the current time it
 * returns the next state. A lapse (grade 0) resets the streak and schedules a 10 minute relearn.
 */
export function schedule(prev: SrsState | undefined, grade: Grade, now: number): SrsState {
  const ease = prev?.ease ?? START_EASE;
  const reps = prev?.reps ?? 0;
  const interval = prev?.intervalDays ?? 0;
  const lapses = prev?.lapses ?? 0;

  if (grade === 0) {
    return {
      intervalDays: 0,
      ease: Math.max(MIN_EASE, ease - 0.2),
      reps: 0,
      lapses: lapses + 1,
      due: now + RELEARN_MS,
      updatedAt: now,
    };
  }

  let nextEase = ease;
  let days: number;

  if (grade === 1) {
    nextEase = Math.max(MIN_EASE, ease - 0.15);
    days = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
  } else if (grade === 2) {
    days = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, Math.round(interval * ease));
  } else {
    nextEase = ease + 0.15;
    days = reps === 0 ? 4 : Math.max(2, Math.round(interval * ease * 1.3));
  }

  return {
    intervalDays: days,
    ease: nextEase,
    reps: reps + 1,
    lapses,
    due: now + days * DAY_MS,
    updatedAt: now,
  };
}

export function isDue(state: SrsState | undefined, now: number): boolean {
  return state !== undefined && state.due <= now;
}

/** 0 new, 1 learning, 2 familiar, 3 solid. */
export function strength(state: SrsState | undefined): 0 | 1 | 2 | 3 {
  if (!state) return 0;
  if (state.intervalDays >= 14) return 3;
  if (state.intervalDays >= 3) return 2;
  return 1;
}

/** Human label for the interval a grade would produce, shown on the rating buttons. */
export function previewLabel(prev: SrsState | undefined, grade: Grade, now: number): string {
  const next = schedule(prev, grade, now);
  if (next.intervalDays === 0) return '10 min';
  if (next.intervalDays < 30)
    return next.intervalDays === 1 ? '1 day' : `${next.intervalDays} days`;
  return `${Math.round(next.intervalDays / 30)} mo`;
}

/** Friendly "in 3 hours" style text for the next due time. */
export function dueIn(due: number, now: number): string {
  const diff = due - now;
  if (diff <= 60_000) return 'now';
  if (diff < 3_600_000) return `in ${Math.round(diff / 60_000)} min`;
  if (diff < 36 * 3_600_000) return `in ${Math.round(diff / 3_600_000)} hours`;
  return `in ${Math.round(diff / DAY_MS)} days`;
}
