import type { Bank } from '../domain/quiz';
import type { GrammarLesson, ItemKind, StudyItem, Unit } from '../domain/types';
import { DIALOGUES } from './dialogues';
import { GRAMMAR_A } from './grammarA';
import { GRAMMAR_B } from './grammarB';
import { GRAMMAR_C } from './grammarC';
import { HIRAGANA, KATAKANA } from './kana';
import { KANJI } from './kanji';
import { PARTICLE_ITEMS } from './particles';
import { PHRASES } from './phrases';
import { READINGS } from './readings';
import { UNITS } from './units';
import { VOCAB } from './vocab';

export { DIALOGUES, HIRAGANA, KANJI, KATAKANA, PHRASES, READINGS, UNITS, VOCAB };
export { plainLine, readingById, spokenLine } from './readings';

export const GRAMMAR: readonly GrammarLesson[] = [...GRAMMAR_A, ...GRAMMAR_B, ...GRAMMAR_C];

export { LEVELS, levelInfo } from './levels';

const unitIndex = new Map(UNITS.map((u, i) => [u.id, i]));
export const unitOrder = (id: string): number => unitIndex.get(id) ?? Number.MAX_SAFE_INTEGER;

export function unitById(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id);
}

/** Stable sort so items keep their authored order inside a unit. */
function byUnit<T extends { unit: string }>(list: readonly T[]): T[] {
  return list
    .map((item, i) => ({ item, i }))
    .sort((a, b) => unitOrder(a.item.unit) - unitOrder(b.item.unit) || a.i - b.i)
    .map(({ item }) => item);
}

/** Every reviewable item, flattened into one shape so the review queue is content-agnostic. */
export const ITEMS: readonly StudyItem[] = [
  ...HIRAGANA.map((k): StudyItem => ({
    id: k.id,
    kind: 'kana',
    unit: null,
    front: k.char,
    reading: k.char,
    romaji: k.romaji,
    meaning: `${k.romaji} (hiragana)`,
    speak: k.char,
  })),
  ...KATAKANA.map((k): StudyItem => ({
    id: k.id,
    kind: 'kana',
    unit: null,
    front: k.char,
    reading: k.char,
    romaji: k.romaji,
    meaning: `${k.romaji} (katakana)`,
    speak: k.char,
  })),
  ...byUnit(PHRASES).map((p): StudyItem => ({
    id: p.id,
    kind: 'phrase',
    unit: p.unit,
    front: p.jp,
    reading: p.kana,
    romaji: p.romaji,
    meaning: p.en,
    speak: p.kana,
  })),
  ...byUnit(VOCAB).map((v): StudyItem => ({
    id: v.id,
    kind: 'vocab',
    unit: v.unit,
    front: v.jp,
    reading: v.kana,
    romaji: v.romaji,
    meaning: v.en,
    speak: v.kana,
  })),
  ...byUnit(KANJI).map((k): StudyItem => ({
    id: k.id,
    kind: 'kanji',
    unit: k.unit,
    front: k.char,
    reading: [...k.onyomi, ...k.kunyomi].join('、'),
    romaji: k.example.romaji,
    meaning: k.meaning,
    speak: k.example.kana,
  })),
];

export const ITEM_BY_ID: ReadonlyMap<string, StudyItem> = new Map(ITEMS.map((i) => [i.id, i]));

export const KIND_LABEL: Record<ItemKind, string> = {
  phrase: 'Phrases',
  vocab: 'Vocabulary',
  kanji: 'Kanji',
  kana: 'Kana',
};

/** What the quiz and exam builders draw from. */
export const BANK: Bank = {
  units: UNITS,
  vocab: VOCAB,
  kanji: KANJI,
  phrases: PHRASES,
  grammar: GRAMMAR,
  readings: READINGS,
  particles: PARTICLE_ITEMS,
};
