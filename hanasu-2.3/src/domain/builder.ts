import type { Chunk, Frame, Word } from '../content/frames';
import { normalizeJa } from './match';
import { canonRomaji } from './romaji';

export interface Sentence {
  chunks: Chunk[];
  jp: string;
  kana: string;
  romaji: string;
  en: string;
}

export function compose(frame: Frame, picks: readonly number[]): Sentence {
  const words = frame.slots.map((s, i) => (s.words[picks[i] ?? 0] ?? s.words[0]) as Word);
  let slot = 0;
  const chunks = frame.parts.map((p) => p ?? (words[slot++] as Word));
  const english = frame.en.replace(/\{(\d)\}/g, (_, i: string) => words[Number(i)]?.en ?? '');
  return {
    chunks,
    jp: chunks.map((x) => x.jp).join(''),
    kana: chunks.map((x) => x.kana).join(''),
    romaji: chunks.map((x) => x.romaji).join(' '),
    en: english.charAt(0).toUpperCase() + english.slice(1),
  };
}

const PARTICLES: Record<string, string> = {
  は: 'は marks the topic',
  が: 'が marks the subject, or the thing liked',
  を: 'を marks the object of an action',
  に: 'に marks a destination or a point in time',
  で: 'で marks where an action happens',
  も: 'も means "also" or "even"',
};

/** Extra tiles that invite the usual mistakes: other particles and another word per slot. */
export function distractors(frame: Frame, target: Sentence): string[] {
  const used = new Set(target.chunks.map((x) => x.jp));
  const particles = Object.keys(PARTICLES)
    .filter((p) => !used.has(p))
    .slice(0, 2);
  const words = frame.slots.flatMap((s) => {
    const other = s.words.find((x) => !used.has(x.jp));
    return other ? [other.jp] : [];
  });
  return [...particles, ...words];
}

export interface Diagnosis {
  correct: boolean;
  notes: string[];
}

/** Explains what is wrong with an attempt, not only that it is wrong. */
export function diagnose(frame: Frame, target: Sentence, attempt: readonly string[]): Diagnosis {
  const want = target.chunks.map((x) => x.jp);
  if (attempt.join('') === want.join('')) return { correct: true, notes: [] };

  const missing = [...want];
  const extra: string[] = [];
  for (const tile of attempt) {
    const at = missing.indexOf(tile);
    if (at === -1) extra.push(tile);
    else missing.splice(at, 1);
  }

  const notes: string[] = [];
  if (missing.length === 0 && extra.length === 0) {
    notes.push('You have the right pieces in the wrong order.');
  }
  for (const tile of extra) {
    const particle = PARTICLES[tile];
    const word = frame.slots.flatMap((s) => s.words).find((x) => x.jp === tile);
    if (particle) notes.push(`${tile} does not fit here: ${particle}.`);
    else if (word) notes.push(`${tile} means "${word.en}", which is not what was asked.`);
    else notes.push(`${tile} is not needed.`);
  }
  if (missing.length > 0) notes.push(`Missing: ${missing.join('、')}.`);
  notes.push(frame.rule);
  return { correct: false, notes };
}

/** A typed answer may be written Japanese, kana or romaji. */
export function matchesTyped(target: Sentence, typed: string): boolean {
  const ja = normalizeJa(typed);
  if (ja === '') return false;
  if (ja === normalizeJa(target.jp) || ja === normalizeJa(target.kana)) return true;
  return canonRomaji(typed) === canonRomaji(target.romaji);
}
