import type { Mistake, ProgressData, Question } from './types';

/** Right answers in a row needed to retire a mistake. One lucky guess is not enough. */
export const FIXES_NEEDED = 2;

export interface Answer {
  question: Question;
  correct: boolean;
}

export function logAnswers(
  data: ProgressData,
  answers: readonly Answer[],
  now: number,
): ProgressData {
  const mistakes: Record<string, Mistake> = { ...data.mistakes };
  for (const { question, correct } of answers) {
    const prev = mistakes[question.id];
    if (!correct) {
      mistakes[question.id] = {
        question,
        misses: (prev?.misses ?? 0) + 1,
        fixed: 0,
        updatedAt: now,
      };
    } else if (prev) {
      // Retired entries stay at fixed >= FIXES_NEEDED so that merging a backup cannot revive them.
      mistakes[question.id] = {
        ...prev,
        fixed: prev.fixed + 1,
        updatedAt: now,
      };
    }
  }
  return { ...data, mistakes };
}

/** Mistakes still to be fixed, most often missed first. */
export function openMistakes(mistakes: Record<string, Mistake>): Mistake[] {
  return Object.values(mistakes)
    .filter((m) => m.fixed < FIXES_NEEDED)
    .sort((a, b) => b.misses - a.misses || a.updatedAt - b.updatedAt);
}
