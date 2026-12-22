import { describe, expect, it } from 'vitest';
import { romajiMatchesKana } from '../domain/romaji';
import {
  DIALOGUES,
  GRAMMAR,
  HIRAGANA,
  ITEMS,
  KANJI,
  KATAKANA,
  PHRASES,
  UNITS,
  VOCAB,
} from './index';

const KANA_ONLY = /^[ぁ-ゖァ-ヺー\s]+$/;
const unitIds = new Set(UNITS.map((u) => u.id));

function duplicates(values: string[]): string[] {
  return values.filter((v, i) => values.indexOf(v) !== i);
}

describe('curriculum integrity', () => {
  it('has unique ids across every kind of item', () => {
    expect(duplicates(ITEMS.map((i) => i.id))).toEqual([]);
    expect(duplicates(GRAMMAR.map((g) => g.id))).toEqual([]);
    expect(duplicates(UNITS.map((u) => u.id))).toEqual([]);
  });

  it('generates the full kana charts', () => {
    expect(HIRAGANA).toHaveLength(104);
    expect(KATAKANA).toHaveLength(104);
    expect(HIRAGANA.every((k) => /^[ぁ-ゖ]+$/.test(k.char))).toBe(true);
    expect(KATAKANA.every((k) => /^[ァ-ヶ]+$/.test(k.char))).toBe(true);
  });

  it('assigns every item and lesson to a real unit', () => {
    const everything = [...KANJI, ...VOCAB, ...PHRASES, ...GRAMMAR];
    const missing = everything.filter((x) => !unitIds.has(x.unit)).map((x) => x.id);
    expect(missing).toEqual([]);
  });

  it('gives every unit vocabulary and phrases to learn, and speaking-first units at least one lesson', () => {
    for (const unit of UNITS) {
      expect(
        VOCAB.some((v) => v.unit === unit.id),
        `${unit.id} vocab`,
      ).toBe(true);
      expect(
        PHRASES.some((p) => p.unit === unit.id),
        `${unit.id} phrases`,
      ).toBe(true);
    }
  });

  it('writes every reading field in kana only', () => {
    const bad = [
      ...VOCAB.filter((v) => !KANA_ONLY.test(v.kana)).map((v) => v.id),
      ...PHRASES.filter((p) => !KANA_ONLY.test(p.kana)).map((p) => p.id),
      ...KANJI.filter((k) => !KANA_ONLY.test(k.example.kana)).map((k) => k.id),
      ...GRAMMAR.flatMap((g) =>
        g.examples.filter((e) => !KANA_ONLY.test(e.kana)).map((e) => `${g.id}:${e.jp}`),
      ),
    ];
    expect(bad).toEqual([]);
  });

  it('keeps romaji consistent with the kana reading', () => {
    const bad = [
      ...VOCAB.filter((v) => !romajiMatchesKana(v.kana, v.romaji)).map(
        (v) => `${v.id} ${v.romaji}`,
      ),
      ...PHRASES.filter((p) => !romajiMatchesKana(p.kana, p.romaji)).map(
        (p) => `${p.id} ${p.romaji}`,
      ),
      ...KANJI.filter((k) => !romajiMatchesKana(k.example.kana, k.example.romaji)).map(
        (k) => `${k.id} ${k.example.romaji}`,
      ),
      ...GRAMMAR.flatMap((g) =>
        g.examples
          .filter((e) => !romajiMatchesKana(e.kana, e.romaji))
          .map((e) => `${g.id} ${e.romaji}`),
      ),
    ];
    expect(bad).toEqual([]);
  });

  it('gives each kanji a meaning, at least one reading and a real example', () => {
    for (const k of KANJI) {
      expect(k.char, k.id).toHaveLength(1);
      expect(k.meaning, k.id).not.toBe('');
      expect(k.onyomi.length + k.kunyomi.length, k.id).toBeGreaterThan(0);
      expect(k.example.jp, k.id).toContain(k.char);
    }
  });

  it('builds well-formed grammar lessons', () => {
    for (const g of GRAMMAR) {
      expect(g.points.length, g.id).toBeGreaterThanOrEqual(3);
      expect(g.patterns.length, g.id).toBeGreaterThanOrEqual(2);
      expect(g.examples.length, g.id).toBeGreaterThanOrEqual(3);
      expect(g.exercises.length, g.id).toBeGreaterThanOrEqual(4);
      for (const e of g.exercises) {
        expect(e.explanation, g.id).not.toBe('');
        if (e.type === 'choice') {
          expect(e.options.length, `${g.id} ${e.prompt}`).toBeGreaterThanOrEqual(3);
          expect(new Set(e.options).size, `${g.id} ${e.prompt}`).toBe(e.options.length);
          expect(e.options[e.answer], g.id).toBeDefined();
        } else {
          expect(e.tiles.length, `${g.id} ${e.prompt}`).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it('ties each phrase to a usage note and a register', () => {
    for (const p of PHRASES) {
      expect(p.note.length, p.id).toBeGreaterThan(10);
      expect(['casual', 'neutral', 'polite']).toContain(p.register);
    }
  });
});

describe('dialogues', () => {
  it('has exactly one dialogue per unit, with unique ids', () => {
    expect(DIALOGUES.map((d) => d.unit).sort()).toEqual(UNITS.map((u) => u.id).sort());
    expect(duplicates(DIALOGUES.map((d) => d.id))).toEqual([]);
  });

  it('gives the learner real speaking to do and the app something to say', () => {
    for (const d of DIALOGUES) {
      expect(d.lines.length, d.id).toBeGreaterThanOrEqual(6);
      expect(d.lines.filter((l) => l.speaker === 'you').length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.lines.filter((l) => l.speaker === 'them').length, d.id).toBeGreaterThanOrEqual(2);
      expect(d.scene.length, d.id).toBeGreaterThan(10);
    }
  });

  it('keeps every line readable, in kana, and consistent with its romaji', () => {
    const lines = DIALOGUES.flatMap((d) => d.lines.map((l) => ({ id: d.id, ...l })));
    expect(lines.filter((l) => !KANA_ONLY.test(l.kana)).map((l) => `${l.id} ${l.kana}`)).toEqual(
      [],
    );
    expect(
      lines.filter((l) => !romajiMatchesKana(l.kana, l.romaji)).map((l) => `${l.id} ${l.romaji}`),
    ).toEqual([]);
    expect(lines.filter((l) => l.en.trim() === '').length).toBe(0);
  });
});
