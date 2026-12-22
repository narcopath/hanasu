import { describe, expect, it } from 'vitest';
import { DAY_MS, dueIn, isDue, previewLabel, schedule, strength } from './srs';
import { isSpecialMora, splitMoras } from './mora';
import { levenshtein, matchScore, normalizeJa, similarity, verdictFor } from './match';
import { canonRomaji, romajiMatchesKana, toRomaji } from './romaji';
import { toHiragana, toKatakana } from './kanaTable';

const NOW = 1_700_000_000_000;

describe('srs', () => {
  it('schedules a first Good review for tomorrow, then three days, then by ease', () => {
    const a = schedule(undefined, 2, NOW);
    expect(a.intervalDays).toBe(1);
    expect(a.due).toBe(NOW + DAY_MS);
    const b = schedule(a, 2, NOW);
    expect(b.intervalDays).toBe(3);
    const c = schedule(b, 2, NOW);
    expect(c.intervalDays).toBe(Math.round(3 * 2.5));
  });

  it('Again resets the streak, counts a lapse and relearns in ten minutes', () => {
    const learned = schedule(schedule(undefined, 2, NOW), 2, NOW);
    const lapsed = schedule(learned, 0, NOW);
    expect(lapsed.reps).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.due).toBe(NOW + 600_000);
    expect(lapsed.ease).toBeCloseTo(2.3);
  });

  it('never lets ease fall below 1.3', () => {
    let s = schedule(undefined, 2, NOW);
    for (let i = 0; i < 20; i++) s = schedule(s, 0, NOW);
    expect(s.ease).toBeGreaterThanOrEqual(1.3);
  });

  it('Easy grows the interval faster than Good and raises ease', () => {
    const base = schedule(schedule(undefined, 2, NOW), 2, NOW);
    expect(schedule(base, 3, NOW).intervalDays).toBeGreaterThan(
      schedule(base, 2, NOW).intervalDays,
    );
    expect(schedule(base, 3, NOW).ease).toBeGreaterThan(base.ease);
  });

  it('reports due state, strength and labels', () => {
    const s = schedule(undefined, 2, NOW);
    expect(isDue(undefined, NOW)).toBe(false);
    expect(isDue(s, NOW)).toBe(false);
    expect(isDue(s, NOW + 2 * DAY_MS)).toBe(true);
    expect(strength(undefined)).toBe(0);
    expect(strength(s)).toBe(1);
    expect(strength({ ...s, intervalDays: 5 })).toBe(2);
    expect(strength({ ...s, intervalDays: 30 })).toBe(3);
    expect(previewLabel(undefined, 0, NOW)).toBe('10 min');
    expect(previewLabel(undefined, 2, NOW)).toBe('1 day');
    expect(dueIn(NOW + 30 * 60_000, NOW)).toBe('in 30 min');
    expect(dueIn(NOW + 3 * DAY_MS, NOW)).toBe('in 3 days');
    expect(dueIn(NOW - 5, NOW)).toBe('now');
  });
});

describe('mora', () => {
  it('splits kana into beats and keeps small ya, yu, yo attached', () => {
    expect(splitMoras('おはようございます')).toHaveLength(9);
    expect(splitMoras('しゃしん')).toEqual(['しゃ', 'し', 'ん']);
    expect(splitMoras('ゆっくり')).toEqual(['ゆ', 'っ', 'く', 'り']);
    expect(splitMoras('こんにちは、')).toHaveLength(5);
  });

  it('flags the beats that stand alone', () => {
    expect(isSpecialMora('っ')).toBe(true);
    expect(isSpecialMora('ん')).toBe(true);
    expect(isSpecialMora('ー')).toBe(true);
    expect(isSpecialMora('か')).toBe(false);
    expect(isSpecialMora('しゃ')).toBe(false);
  });
});

describe('match', () => {
  it('normalises script, spacing and punctuation', () => {
    expect(normalizeJa('コンニチハ。')).toBe('こんにちは');
    expect(normalizeJa('おは よう!')).toBe('おはよう');
  });

  it('measures edit distance and similarity', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(similarity('こんにちは', 'こんにちは')).toBe(1);
    expect(similarity('', '')).toBe(0);
  });

  it('scores against either the written form or the reading, and grades the result', () => {
    const target = { jp: '駅はどこですか', kana: 'えきはどこですか' };
    expect(matchScore('えきはどこですか', target)).toBe(1);
    expect(matchScore('駅はどこですか', target)).toBe(1);
    expect(verdictFor(1)).toBe('clear');
    expect(verdictFor(0.7)).toBe('close');
    expect(verdictFor(0.2)).toBe('miss');
    expect(matchScore('ぜんぜんちがう', target)).toBeLessThan(0.6);
  });
});

describe('romaji', () => {
  it('converts kana to Hepburn', () => {
    expect(toRomaji('しゃしん')).toBe('shashin');
    expect(toRomaji('ちょっと')).toBe('chotto');
    expect(toRomaji('まっちゃ')).toBe('matcha');
    expect(toRomaji('がっこう')).toBe('gakkou');
    expect(toRomaji('ラーメン')).toBe('raamen');
    expect(toRomaji('コーヒー')).toBe('koohii');
    expect(toRomaji('ゆっくり')).toBe('yukkuri');
    expect(toRomaji('メニュー')).toBe('menyuu');
  });

  it('treats common spelling variants as the same reading', () => {
    expect(romajiMatchesKana('ありがとうございます', 'arigatō gozaimasu')).toBe(true);
    expect(romajiMatchesKana('わたしは マイクです', 'watashi wa maiku desu')).toBe(true);
    expect(romajiMatchesKana('メニューをおねがいします', 'menyū o onegai shimasu')).toBe(true);
    expect(romajiMatchesKana('こんにちは', 'konbanwa')).toBe(false);
    expect(canonRomaji("kan'i")).toBe('kani');
  });

  it('round-trips between scripts', () => {
    expect(toKatakana('にほんご')).toBe('ニホンゴ');
    expect(toHiragana('ニホンゴ')).toBe('にほんご');
  });
});
