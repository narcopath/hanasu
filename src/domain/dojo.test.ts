import { describe, expect, it } from 'vitest';
import { HIRAGANA, KATAKANA } from '../content';
import { buildRound, dojoPool, dojoVerdict } from './dojo';

const seeded = (seed = 7) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

const ALL = [...HIRAGANA, ...KATAKANA];

describe('dojoPool', () => {
  it('builds up from basic to everything and filters by script', () => {
    const basic = dojoPool(ALL, 'hiragana', 'basic');
    const dakuten = dojoPool(ALL, 'hiragana', 'dakuten');
    const all = dojoPool(ALL, 'hiragana', 'all');
    expect(basic.length).toBeGreaterThan(40);
    expect(dakuten.length).toBeGreaterThan(basic.length);
    expect(all.length).toBeGreaterThan(dakuten.length);
    expect(basic.every((k) => k.script === 'hiragana' && k.group === 'basic')).toBe(true);
    expect(dojoPool(ALL, 'both', 'basic').length).toBe(basic.length * 2);
  });
});

describe('buildRound', () => {
  it('asks distinct sounds with four unique options that include the answer', () => {
    const round = buildRound(dojoPool(ALL, 'both', 'all'), 10, seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.answer)).size).toBe(10);
    for (const q of round) {
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.answer);
    }
  });

  it('keeps the answer matched to the kana shown', () => {
    const round = buildRound(dojoPool(ALL, 'hiragana', 'basic'), 12, seeded(3));
    for (const q of round) {
      const kana = HIRAGANA.find((k) => k.char === q.char);
      expect(kana?.romaji).toBe(q.answer);
    }
  });

  it('is deterministic for a seed and varies between seeds', () => {
    const pool = dojoPool(ALL, 'hiragana', 'basic');
    expect(buildRound(pool, 10, seeded(1))).toEqual(buildRound(pool, 10, seeded(1)));
    expect(buildRound(pool, 10, seeded(1))).not.toEqual(buildRound(pool, 10, seeded(2)));
  });

  it('returns fewer questions when the pool is small instead of repeating', () => {
    const tiny = dojoPool(ALL, 'hiragana', 'basic').slice(0, 5);
    expect(buildRound(tiny, 10, seeded())).toHaveLength(5);
  });
});

describe('dojoVerdict', () => {
  it('gives plain feedback by score', () => {
    expect(dojoVerdict(10, 10)).toMatch(/perfect/i);
    expect(dojoVerdict(8, 10)).toMatch(/strong/i);
    expect(dojoVerdict(5, 10)).toMatch(/getting there/i);
    expect(dojoVerdict(1, 10)).toMatch(/relaxed/i);
    expect(dojoVerdict(0, 0)).toBe('');
  });
});
