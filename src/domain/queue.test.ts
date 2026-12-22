import { describe, expect, it } from 'vitest';
import { pickDue, pickNew, shuffle } from './queue';
import { schedule } from './srs';
import type { StudyItem } from './types';

const item = (id: string, kind: StudyItem['kind']): StudyItem => ({
  id,
  kind,
  unit: null,
  front: id,
  reading: id,
  romaji: id,
  meaning: id,
  speak: id,
});
const ITEMS = [item('a', 'phrase'), item('b', 'phrase'), item('c', 'vocab'), item('d', 'phrase')];
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const NOW = 1_700_000_000_000;

describe('queue', () => {
  it('picks the next unseen items of one kind in order', () => {
    const srs = { a: schedule(undefined, 2, NOW) };
    expect(pickNew(ITEMS, srs, 'phrase', 5).map((i) => i.id)).toEqual(['b', 'd']);
    expect(pickNew(ITEMS, {}, 'phrase', 1).map((i) => i.id)).toEqual(['a']);
    expect(pickNew(ITEMS, {}, 'kanji', 3)).toEqual([]);
  });

  it('lists due items oldest first and skips ids it does not know', () => {
    const srs = {
      a: schedule(undefined, 0, NOW),
      b: schedule(undefined, 0, NOW - 120_000),
      ghost: schedule(undefined, 0, NOW - 999_999),
      c: schedule(undefined, 2, NOW),
    };
    expect(pickDue(BY_ID, srs, NOW + 3_600_000).map((i) => i.id)).toEqual(['b', 'a']);
  });

  it('shuffles without losing or duplicating anything', () => {
    let n = 0;
    const out = shuffle([1, 2, 3, 4, 5], () => (n += 0.37) % 1);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
