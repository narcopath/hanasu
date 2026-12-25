import { describe, expect, it } from 'vitest';
import {
  dueIds,
  emptyProgress,
  mergeProgress,
  recordLesson,
  reviewItem,
  updateSettings,
} from '../domain/progress';
import {
  STORAGE_KEY,
  exportProgress,
  importProgress,
  loadProgress,
  parseProgress,
  saveProgress,
} from './storage';

function memoryStore(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

const NOW = 1_700_000_000_000;

describe('progress reducers', () => {
  it('records reviews without mutating the input', () => {
    const before = emptyProgress();
    const after = reviewItem(before, 'k1', 2, NOW);
    expect(before.srs).toEqual({});
    expect(after.srs.k1?.reps).toBe(1);
  });

  it('keeps the best lesson score', () => {
    let d = recordLesson(emptyProgress(), 'g1', 3, 4, NOW);
    d = recordLesson(d, 'g1', 1, 4, NOW + 1);
    expect(d.lessons.g1?.correct).toBe(3);
    d = recordLesson(d, 'g1', 4, 4, NOW + 2);
    expect(d.lessons.g1?.correct).toBe(4);
  });

  it('lists due items oldest first', () => {
    let d = reviewItem(emptyProgress(), 'a', 0, NOW);
    d = reviewItem(d, 'b', 0, NOW - 60_000);
    expect(dueIds(d, NOW + 3_600_000)).toEqual(['b', 'a']);
    expect(dueIds(d, NOW)).toEqual([]);
  });

  it('merges by newest review', () => {
    const a = reviewItem(emptyProgress(), 'x', 2, NOW);
    const b = reviewItem(emptyProgress(), 'x', 3, NOW + 5);
    expect(mergeProgress(a, b).srs.x?.updatedAt).toBe(NOW + 5);
    expect(mergeProgress(b, a).srs.x?.updatedAt).toBe(NOW + 5);
  });

  it('patches settings', () => {
    expect(updateSettings(emptyProgress(), { drillMode: 'hear' }).settings.drillMode).toBe('hear');
  });
});

describe('storage', () => {
  it('round-trips through a store', () => {
    const store = memoryStore();
    const data = reviewItem(emptyProgress(), 'k1', 2, NOW);
    expect(saveProgress(store, data)).toBe(true);
    expect(loadProgress(store)).toEqual(data);
  });

  it('falls back to empty progress for missing or corrupt data', () => {
    expect(loadProgress(memoryStore())).toEqual(emptyProgress());
    expect(loadProgress(memoryStore({ [STORAGE_KEY]: '{oops' }))).toEqual(emptyProgress());
    expect(loadProgress(memoryStore({ [STORAGE_KEY]: '{"version":9}' }))).toEqual(emptyProgress());
  });

  it('reports a refused write instead of throwing', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => undefined,
    };
    expect(saveProgress(full, emptyProgress())).toBe(false);
  });

  it('drops invalid entries and clamps settings', () => {
    const parsed = parseProgress({
      version: 1,
      srs: {
        good: {
          intervalDays: 1,
          ease: 2.5,
          reps: 1,
          lapses: 0,
          due: 5,
          updatedAt: 4,
        },
        bad: { ease: 'x' },
      },
      lessons: {
        ok: { correct: 2, total: 3, at: 1 },
        zero: { correct: 1, total: 0, at: 1 },
      },
      settings: {
        speechRate: 9,
        newPerSession: 0,
        drillMode: 'nope',
        showRomaji: false,
      },
    });
    expect(Object.keys(parsed?.srs ?? {})).toEqual(['good']);
    expect(Object.keys(parsed?.lessons ?? {})).toEqual(['ok']);
    expect(parsed?.settings).toEqual({
      speechRate: 1.5,
      newPerSession: 1,
      drillMode: 'say',
      showRomaji: false,
      theme: 'system',
      dailyGoal: 20,
    });
  });

  it('exports and imports a backup, and rejects bad files', () => {
    const data = reviewItem(emptyProgress(), 'k1', 3, NOW);
    const result = importProgress(exportProgress(data));
    expect(result).toEqual({ ok: true, data });
    expect(importProgress('not json').ok).toBe(false);
    expect(importProgress('{"hello":1}').ok).toBe(false);
  });
});

describe('schema migration', () => {
  it('loads a version 1 backup as version 3 with empty activity', () => {
    const v1 = {
      version: 1,
      srs: {
        a: {
          intervalDays: 3,
          ease: 2.5,
          reps: 2,
          lapses: 0,
          due: 5,
          updatedAt: 4,
        },
      },
      lessons: { g01: { correct: 4, total: 4, at: 1 } },
      settings: {
        speechRate: 0.8,
        drillMode: 'hear',
        newPerSession: 8,
        showRomaji: false,
      },
    };
    const result = importProgress(JSON.stringify(v1));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.version).toBe(3);
    expect(result.data.srs.a?.reps).toBe(2);
    expect(result.data.lessons.g01?.correct).toBe(4);
    expect(result.data.activity).toEqual({});
    expect(result.data.dialogues).toEqual({});
    expect(result.data.settings).toMatchObject({
      speechRate: 0.8,
      drillMode: 'hear',
      theme: 'system',
      dailyGoal: 20,
    });
  });

  it('validates activity and dialogue entries and rejects unknown versions', () => {
    const parsed = parseProgress({
      version: 2,
      activity: {
        '2026-12-18': { reviews: 3, fresh: 1, lessons: 0, practice: 0, xp: 9 },
        'not-a-date': { reviews: 1, fresh: 0, lessons: 0, practice: 0, xp: 1 },
        '2026-12-17': { reviews: -4, fresh: 0, lessons: 0, practice: 0, xp: 1 },
      },
      dialogues: {
        ok: { runs: 2, bestClear: 3, total: 4, at: 5 },
        bad: { runs: 'x' },
      },
      settings: { theme: 'dark', dailyGoal: 9000 },
    });
    expect(Object.keys(parsed?.activity ?? {})).toEqual(['2026-12-18']);
    expect(Object.keys(parsed?.dialogues ?? {})).toEqual(['ok']);
    expect(parsed?.settings).toMatchObject({ theme: 'dark', dailyGoal: 200 });
    expect(parseProgress({ version: 4 })).toBeNull();
  });
});

describe('exam history storage', () => {
  it('keeps valid sittings, drops broken ones and loads older backups', () => {
    const good = {
      at: 5,
      correct: 3,
      total: 4,
      passed: true,
      sections: [{ section: 'vocab', correct: 3, total: 4 }],
    };
    const parsed = parseProgress({
      version: 3,
      exams: {
        'exam-n5': [good, { ...good, at: 9 }, { ...good, correct: 9 }, { nope: 1 }],
        junk: 'x',
        empty: [{ nope: 1 }],
      },
    });
    expect(Object.keys(parsed?.exams ?? {})).toEqual(['exam-n5']);
    expect(parsed?.exams['exam-n5']?.map((r) => r.at)).toEqual([9, 5]);
    expect(parseProgress({ version: 2 })?.exams).toEqual({});
  });
});
