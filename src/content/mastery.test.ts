import { describe, expect, it } from 'vitest';
import { BANK, READINGS, unitById } from './index';
import { PARTICLE_ITEMS } from './particles';
import { plainLine, spokenLine } from './readings';
import { EXAM_SPECS, buildExam } from '../domain/exam';
import { availability, questionsOfKind } from '../domain/quiz';
import { seeded } from '../test/rng';

const KANJI = /[\u4e00-\u9fff]/;
const KANA_ONLY = /^[\u3040-\u309f\u30a0-\u30ffー]+$/;

describe('readings', () => {
  it('give every kanji chunk a kana reading', () => {
    for (const r of READINGS) {
      for (const line of r.lines) {
        for (const s of line) {
          if (KANJI.test(s.t)) expect(s.r, `${r.id}: ${s.t}`).toBeTruthy();
          if (s.r) expect(s.r, `${r.id}: ${s.t}`).toMatch(KANA_ONLY);
        }
      }
    }
  });

  it('have a translation per line and well-formed questions', () => {
    const ids = new Set<string>();
    for (const r of READINGS) {
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(r.en).toHaveLength(r.lines.length);
      expect(r.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of r.questions) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.explanation.length).toBeGreaterThan(5);
      }
    }
  });

  it('speak from readings and display from text', () => {
    const line = READINGS[1]?.lines[0] ?? [];
    expect(plainLine(line)).toBe('私は毎朝六時に起きます。');
    expect(spokenLine(line)).toBe('わたしはまいあさろくじにおきます。');
  });

  it('cover both available levels', () => {
    expect(new Set(READINGS.map((r) => r.level))).toEqual(new Set(['N5', 'N4']));
  });
});

describe('particle items', () => {
  it('are well formed', () => {
    for (const p of PARTICLE_ITEMS) {
      expect(unitById(p.unit), p.id).toBeDefined();
      expect(p.sentence.split('＿＿＿')).toHaveLength(2);
      expect(p.wrong).toHaveLength(3);
      expect(new Set([p.answer, ...p.wrong]).size).toBe(4);
      expect(p.kana.length).toBeGreaterThan(2);
    }
  });
});

describe('question banks', () => {
  it('builds valid questions of every kind', () => {
    for (const level of ['N5', 'N4'] as const) {
      const counts = availability(BANK, { level });
      for (const [kind, n] of Object.entries(counts)) {
        expect(n, `${level} ${kind}`).toBeGreaterThan(3);
      }
      for (const kind of Object.keys(counts) as (keyof typeof counts)[]) {
        for (const q of questionsOfKind(kind, BANK, { level }, seeded(3))) {
          expect(q.choices, q.id).toHaveLength(4);
          expect(new Set(q.choices).size, q.id).toBe(4);
          expect(q.choices[q.answer], q.id).toBeTruthy();
          expect(q.explanation.length, q.id).toBeGreaterThan(3);
          if (q.kind === 'cloze' || q.kind === 'particle') expect(q.sentence).toContain('＿＿＿');
        }
      }
    }
  });

  it('never repeats a question id inside one kind', () => {
    for (const kind of ['vocab', 'kanji', 'cloze', 'particle', 'grammar', 'listening'] as const) {
      const ids = questionsOfKind(kind, BANK, {}, seeded(5)).map((q) => q.id);
      expect(new Set(ids).size, kind).toBe(ids.length);
    }
  });

  it('keeps the correct answer out of the clue text for particles', () => {
    for (const q of questionsOfKind('particle', BANK, {}, seeded(2))) {
      expect(q.clues?.join(' ')).not.toContain(`is ${q.choices[q.answer] ?? '?'}`);
    }
  });
});

describe('practice exams', () => {
  it.each(EXAM_SPECS)('$title fills every section', (spec) => {
    const paper = buildExam(spec, BANK, seeded(11));
    for (const s of spec.sections) {
      const got = paper.filter((q) => q.section === s.section).length;
      expect(got, `${spec.id} ${s.section}`).toBe(s.count);
    }
    expect(new Set(paper.map((q) => q.id)).size).toBe(paper.length);
    const order = paper.map((q) => q.section);
    expect([...order]).toEqual(
      [...order].sort(
        (a, b) =>
          spec.sections.findIndex((s) => s.section === a) -
          spec.sections.findIndex((s) => s.section === b),
      ),
    );
  });
});
