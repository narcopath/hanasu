import { GRAMMAR, ITEMS, KANJI, UNITS, VOCAB, levelInfo, unitOrder } from '../content';
import { PASS_MARK } from '../domain/progress';
import { isDue, strength } from '../domain/srs';
import type { GrammarLesson, Level, ProgressData } from '../domain/types';

export { PASS_MARK };

export interface UnitStats {
  total: number;
  started: number;
}

export function unitStats(unitId: string, data: ProgressData): UnitStats {
  const items = ITEMS.filter((i) => i.unit === unitId);
  return {
    total: items.length,
    started: items.filter((i) => data.srs[i.id]).length,
  };
}

export interface LevelStats {
  units: number;
  items: number;
  started: number;
  lessons: number;
  lessonsPassed: number;
  /** What the course contains, against the commonly cited size of the level. */
  kanji: number;
  words: number;
  kanjiTarget: number;
  wordsTarget: number;
}

export function levelStats(level: Level, data: ProgressData): LevelStats {
  const ids = new Set(UNITS.filter((u) => u.level === level).map((u) => u.id));
  const items = ITEMS.filter((i) => i.unit !== null && ids.has(i.unit));
  const lessons = GRAMMAR.filter((g) => ids.has(g.unit));
  const target = levelInfo(level).target;
  return {
    units: ids.size,
    items: items.length,
    started: items.filter((i) => data.srs[i.id]).length,
    lessons: lessons.length,
    lessonsPassed: lessons.filter((g) => lessonPassed(g.id, data)).length,
    kanji: KANJI.filter((k) => ids.has(k.unit)).length,
    words: VOCAB.filter((v) => ids.has(v.unit)).length,
    kanjiTarget: target.kanji,
    wordsTarget: target.words,
  };
}

export interface Overview {
  total: number;
  started: number;
  due: number;
  solid: number;
  lessonsPassed: number;
}

export function overview(data: ProgressData, now: number): Overview {
  const states = ITEMS.flatMap((i) => (data.srs[i.id] ? [data.srs[i.id]] : []));
  return {
    total: ITEMS.length,
    started: states.length,
    due: states.filter((s) => isDue(s, now)).length,
    solid: states.filter((s) => strength(s) === 3).length,
    lessonsPassed: GRAMMAR.filter((g) => lessonPassed(g.id, data)).length,
  };
}

export function lessonPassed(id: string, data: ProgressData): boolean {
  const r = data.lessons[id];
  return r !== undefined && r.correct / r.total >= PASS_MARK;
}

/** Lessons in teaching order: by unit, then authored order inside the unit. */
export function orderedLessons(): GrammarLesson[] {
  return GRAMMAR.map((g, i) => ({ g, i }))
    .sort((a, b) => unitOrder(a.g.unit) - unitOrder(b.g.unit) || a.i - b.i)
    .map(({ g }) => g);
}

export function nextLesson(
  data: ProgressData,
  canOpen: (unitId: string) => boolean = () => true,
): GrammarLesson | null {
  return orderedLessons().find((g) => canOpen(g.unit) && !lessonPassed(g.id, data)) ?? null;
}

export const unitTitle = (id: string): string => UNITS.find((u) => u.id === id)?.title ?? id;
