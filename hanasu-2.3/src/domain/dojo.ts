import { shuffle } from './queue';
import type { Kana } from './types';

export type DojoScript = 'hiragana' | 'katakana' | 'both';
export type DojoLevel = 'basic' | 'dakuten' | 'all';

export interface DojoQuestion {
  /** The kana to read. */
  char: string;
  /** The right romaji. */
  answer: string;
  /** Four romaji options including the answer, in display order. */
  choices: string[];
}

export const DOJO_ROUND = 10;
export const DOJO_SECONDS = 6;

/** The kana a round draws from. Levels build up: basic, then with dakuten, then everything. */
export function dojoPool(
  kana: readonly Kana[],
  script: DojoScript,
  level: DojoLevel,
): readonly Kana[] {
  const groups = level === 'basic' ? ['basic'] : level === 'dakuten' ? ['basic', 'dakuten'] : null;
  return kana.filter(
    (k) =>
      (script === 'both' || k.script === script) && (groups === null || groups.includes(k.group)),
  );
}

/**
 * Builds a round of distinct kana, each with three wrong romaji that differ from the answer and
 * from each other. Pass a seeded random source in tests.
 */
export function buildRound(
  pool: readonly Kana[],
  count: number = DOJO_ROUND,
  random: () => number = Math.random,
): DojoQuestion[] {
  const romajiPool = [...new Set(pool.map((k) => k.romaji))];
  const picked = shuffle(pool, random);
  const seen = new Set<string>();
  const unique = picked.filter((k) => {
    // Two scripts share romaji, so a round never asks the same sound twice in a row of answers.
    if (seen.has(k.romaji)) return false;
    seen.add(k.romaji);
    return true;
  });
  return unique.slice(0, count).map((k) => {
    const wrong = shuffle(
      romajiPool.filter((r) => r !== k.romaji),
      random,
    ).slice(0, 3);
    return {
      char: k.char,
      answer: k.romaji,
      choices: shuffle([k.romaji, ...wrong], random),
    };
  });
}

export function dojoVerdict(correct: number, total: number): string {
  if (total === 0) return '';
  const ratio = correct / total;
  if (ratio === 1) return 'Perfect round.';
  if (ratio >= 0.8) return 'Strong. A couple to revisit.';
  if (ratio >= 0.5) return 'Getting there. Run it again.';
  return 'Slow down and use Relaxed mode.';
}
