import type { Example, ExerciseBuild, ExerciseChoice } from '../domain/types';

export const ex = (jp: string, kana: string, romaji: string, en: string): Example => ({
  jp,
  kana,
  romaji,
  en,
});

/** The first option is always the answer in the source; the UI shuffles at display time. */
export const choice = (prompt: string, options: string[], explanation: string): ExerciseChoice => ({
  type: 'choice',
  prompt,
  options,
  answer: 0,
  explanation,
});

export const build = (prompt: string, tiles: string[], explanation: string): ExerciseBuild => ({
  type: 'build',
  prompt,
  tiles,
  explanation,
});
