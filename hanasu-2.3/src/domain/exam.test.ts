import { describe, expect, it } from 'vitest';
import { PASS_OVERALL, scoreExam, verdict } from './exam';
import { interleave, shuffleChoices } from './quiz';
import { emptyProgress, mergeProgress, recordExam, recordQuiz } from './progress';
import { dayKey } from './activity';
import type { Question } from './types';
import { seeded } from '../test/rng';

const q = (section: Question['section'], answer = 0): Question => ({
  id: `${section}${Math.random()}`,
  section,
  kind: 'vocab',
  prompt: 'p',
  choices: ['a', 'b', 'c', 'd'],
  answer,
  explanation: 'e',
});

describe('scoreExam', () => {
  const paper = [q('vocab'), q('vocab'), q('grammar'), q('grammar'), q('listening')];

  it('passes when overall and every section clear the bar', () => {
    const s = scoreExam(paper, [0, 0, 0, 0, 0]);
    expect(s).toMatchObject({
      correct: 5,
      total: 5,
      passed: true,
      unanswered: 0,
    });
    expect(verdict(s)).toMatch(/^Pass/);
  });

  it('fails on a weak section even with a good total', () => {
    const s = scoreExam(paper, [0, 0, 0, 0, 1]);
    expect(s.correct / s.total).toBeGreaterThanOrEqual(PASS_OVERALL);
    expect(s.passed).toBe(false);
    expect(verdict(s)).toContain('Listening');
  });

  it('fails on a low total and counts blanks', () => {
    const s = scoreExam(paper, [0, null, 0, 1, null]);
    expect(s).toMatchObject({ correct: 2, unanswered: 2, passed: false });
    expect(verdict(s)).toContain('Listening');
    const flat = scoreExam(
      [q('vocab'), q('vocab'), q('vocab'), q('vocab'), q('vocab')],
      [0, 0, 1, 1, 1],
    );
    expect(flat.passed).toBe(false);
    expect(verdict(flat)).toMatch(/60%/);
  });

  it('handles an empty paper', () => {
    expect(scoreExam([], []).passed).toBe(false);
    expect(verdict(scoreExam([], []))).toBe('');
  });
});

describe('quiz helpers', () => {
  it('shuffleChoices tracks the answer', () => {
    const { choices, answer } = shuffleChoices(['right', 'x', 'y', 'z'], seeded(4));
    expect(choices[answer]).toBe('right');
  });

  it('interleave alternates and stops at the count or when dry', () => {
    expect(
      interleave(
        [
          [1, 2, 3],
          [10, 20],
        ],
        4,
      ),
    ).toEqual([1, 10, 2, 20]);
    expect(interleave([[1], [2]], 9)).toEqual([1, 2]);
  });
});

describe('recording', () => {
  const now = new Date(2026, 11, 21, 10).getTime();
  const result = {
    correct: 20,
    total: 40,
    passed: false,
    sections: [{ section: 'vocab' as const, correct: 20, total: 40 }],
  };

  it('keeps the newest ten sittings and awards xp without practice', () => {
    let data = emptyProgress();
    for (let i = 0; i < 12; i++) data = recordExam(data, 'exam-n5', result, now + i);
    expect(data.exams['exam-n5']).toHaveLength(10);
    expect(data.exams['exam-n5']?.[0]?.at).toBe(now + 11);
    const day = data.activity[dayKey(now)];
    expect(day?.practice).toBe(0);
    expect(day?.xp).toBe(12 * (1 + 20 * 2));
  });

  it('records a quiz as xp only', () => {
    const data = recordQuiz(emptyProgress(), 7, now);
    expect(data.activity[dayKey(now)]).toMatchObject({ xp: 15, practice: 0 });
  });

  it('merges sittings from two devices without duplicates', () => {
    const a = recordExam(emptyProgress(), 'e', result, 100);
    const b = recordExam(recordExam(emptyProgress(), 'e', result, 100), 'e', result, 200);
    const merged = mergeProgress(a, b);
    expect(merged.exams['e']?.map((r) => r.at)).toEqual([200, 100]);
  });
});
