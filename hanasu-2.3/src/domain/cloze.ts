import { shuffle } from './queue';
import type { Phrase, Question, Vocab } from './types';

/** A sentence that can be blanked: a phrase or a grammar example. */
export interface Sentence {
  id: string;
  jp: string;
  kana: string;
  en: string;
  unit: string;
}

const BLANK = '＿＿＿';
const KANJI_OR_KATAKANA = /[\u4e00-\u9fff\u30a0-\u30ff]/;

interface Seed {
  id: string;
  kind: 'cloze';
  sentence: Sentence;
  start: number;
  answer: string;
  meaning: string;
  reading: string;
  unit: string;
}

function occurrences(text: string, needle: string): number[] {
  const found: number[] = [];
  for (let i = text.indexOf(needle); i !== -1; i = text.indexOf(needle, i + 1)) found.push(i);
  return found;
}

export function sentencesFrom(
  phrases: readonly Phrase[],
  examples: readonly {
    id: string;
    unit: string;
    jp: string;
    kana: string;
    en: string;
  }[],
): Sentence[] {
  const seen = new Set<string>();
  const out: Sentence[] = [];
  for (const s of [
    ...phrases.map((p) => ({
      id: p.id,
      unit: p.unit,
      jp: p.jp,
      kana: p.kana,
      en: p.en,
    })),
    ...examples,
  ]) {
    if (seen.has(s.jp)) continue;
    seen.add(s.jp);
    out.push(s);
  }
  return out;
}

/**
 * Every blank this sentence supports. A vocabulary word qualifies when it appears exactly once
 * and is not part of a longer vocabulary word in the same sentence. A particle qualifies when it
 * appears exactly once after a kanji or katakana word, which keeps it from matching inside kana
 * words such as です or ともだち.
 */
function seedsFor(sentence: Sentence, vocab: readonly Vocab[]): Seed[] {
  const seeds: Seed[] = [];
  const present = vocab.filter((v) => sentence.jp.includes(v.jp));
  for (const v of present) {
    const hasKanji = KANJI_OR_KATAKANA.test(v.jp);
    // Short all-kana words (はい) turn up inside other words (はいりません), so they are skipped.
    if (!hasKanji && v.jp.length < 3) continue;
    const at = occurrences(sentence.jp, v.jp);
    if (at.length !== 1) continue;
    const start = at[0] as number;
    if (!hasKanji && /[\u3040-\u309f]/.test(sentence.jp[start - 1] ?? '')) continue;
    const inside = present.some(
      (o) =>
        o.jp.length > v.jp.length &&
        o.jp.includes(v.jp) &&
        occurrences(sentence.jp, o.jp).some((s) => {
          const offset = o.jp.indexOf(v.jp);
          return s + offset === start;
        }),
    );
    if (inside) continue;
    seeds.push({
      id: `cloze:${sentence.id}:${v.id}`,
      kind: 'cloze',
      sentence,
      start,
      answer: v.jp,
      meaning: v.en,
      reading: v.kana,
      unit: sentence.unit,
    });
  }
  return seeds;
}

/** Distinct wrong strings, taking from `preferred` first. Never includes the answer. */
export function pickWrong(
  preferred: readonly string[],
  rest: readonly string[],
  answer: string,
  count: number,
  random: () => number,
  exclude: (candidate: string) => boolean = () => false,
): string[] {
  const out: string[] = [];
  for (const group of [shuffle(preferred, random), shuffle(rest, random)]) {
    for (const c of group) {
      if (out.length >= count) return out;
      if (c !== answer && !out.includes(c) && !exclude(c)) out.push(c);
    }
  }
  return out;
}

function toQuestion(seed: Seed, vocab: readonly Vocab[], random: () => number): Question | null {
  const { sentence, answer } = seed;
  const before = sentence.jp.slice(0, seed.start);
  const after = sentence.jp.slice(seed.start + answer.length);
  const wrong = pickWrong(
    vocab.filter((v) => v.unit === sentence.unit).map((v) => v.jp),
    vocab.map((v) => v.jp),
    answer,
    3,
    random,
    (c) => sentence.jp.includes(c),
  );
  if (wrong.length < 3) return null;
  const choices = shuffle([answer, ...wrong], random);
  const firstKana = seed.kind === 'cloze' ? (seed.reading[0] ?? '') : '';
  return {
    id: seed.id,
    section: 'vocab',
    kind: seed.kind,
    prompt:
      seed.kind === 'cloze'
        ? `Which word completes the sentence? “${sentence.en}”`
        : `Which particle completes the sentence? “${sentence.en}”`,
    sentence: `${before}${BLANK}${after}`,
    speak: sentence.kana,
    choices,
    answer: choices.indexOf(answer),
    explanation:
      seed.kind === 'cloze'
        ? `${sentence.jp} (${sentence.kana}). ${answer} (${seed.reading}) means “${seed.meaning}”.`
        : `${sentence.jp} (${sentence.kana}). The particle is ${answer}.`,
    clues:
      seed.kind === 'cloze'
        ? [`It means “${seed.meaning}”.`, `It starts with ${firstKana}.`]
        : [`The sentence means “${sentence.en}”.`],
  };
}

/** All word-in-context questions the sentences allow, in a random order. */
export function wordClozes(
  sentences: readonly Sentence[],
  vocab: readonly Vocab[],
  random: () => number = Math.random,
): Question[] {
  return shuffle(
    sentences.flatMap((s) => seedsFor(s, vocab).filter((x) => x.kind === 'cloze')),
    random,
  )
    .map((s) => toQuestion(s, vocab, random))
    .filter((q): q is Question => q !== null);
}

/** A hand-checked particle question; see content/particles.ts. */
export interface ParticleItem {
  id: string;
  unit: string;
  /** Sentence with ＿＿＿ where the particle goes. */
  sentence: string;
  kana: string;
  en: string;
  answer: string;
  wrong: readonly string[];
}

export function particleQuestion(item: ParticleItem, random: () => number = Math.random): Question {
  const choices = shuffle([item.answer, ...item.wrong], random);
  return {
    id: item.id,
    section: 'grammar',
    kind: 'particle',
    prompt: `Which particle completes the sentence? “${item.en}”`,
    sentence: item.sentence,
    speak: item.kana,
    choices,
    answer: choices.indexOf(item.answer),
    explanation: `${item.sentence.replace('＿＿＿', item.answer)} (${item.kana}). The particle is ${item.answer}.`,
    clues: [`The sentence means “${item.en}”.`],
  };
}
