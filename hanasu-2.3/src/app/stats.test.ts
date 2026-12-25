import { describe, expect, it } from 'vitest';
import { emptyProgress, recordLesson, reviewItem } from '../domain/progress';
import { GRAMMAR, ITEMS } from '../content';
import { lessonPassed, nextLesson, orderedLessons, overview, unitStats } from './stats';

const NOW = 1_700_000_000_000;

describe('stats', () => {
  it('starts with nothing learned', () => {
    const o = overview(emptyProgress(), NOW);
    expect(o).toMatchObject({
      total: ITEMS.length,
      started: 0,
      due: 0,
      solid: 0,
      lessonsPassed: 0,
    });
  });

  it('counts started and due items', () => {
    const first = ITEMS.find((i) => i.unit === 'greetings');
    expect(first).toBeDefined();
    const d = reviewItem(emptyProgress(), first?.id ?? '', 0, NOW);
    expect(unitStats('greetings', d).started).toBe(1);
    expect(overview(d, NOW + 3_600_000).due).toBe(1);
  });

  it('walks the lessons in teaching order and needs a pass mark', () => {
    const ordered = orderedLessons();
    expect(ordered).toHaveLength(GRAMMAR.length);
    expect(nextLesson(emptyProgress())?.id).toBe(ordered[0]?.id);
    let d = recordLesson(emptyProgress(), ordered[0]?.id ?? '', 2, 4, NOW);
    expect(lessonPassed(ordered[0]?.id ?? '', d)).toBe(false);
    expect(nextLesson(d)?.id).toBe(ordered[0]?.id);
    d = recordLesson(d, ordered[0]?.id ?? '', 3, 4, NOW);
    expect(nextLesson(d)?.id).toBe(ordered[1]?.id);
  });
});

describe('levelStats', () => {
  it('counts what each level contains against its target size', async () => {
    const { levelStats } = await import('./stats');
    const { emptyProgress } = await import('../domain/progress');
    const n5 = levelStats('N5', emptyProgress());
    const n4 = levelStats('N4', emptyProgress());
    expect(n5.units).toBe(8);
    expect(n4.units).toBe(4);
    expect(n4.lessons).toBe(8);
    expect(n4.kanji).toBeGreaterThan(30);
    expect(n4.kanjiTarget).toBeGreaterThan(n5.kanjiTarget);
    expect(levelStats('N1', emptyProgress())).toMatchObject({
      units: 0,
      items: 0,
      started: 0,
    });
  });
});
