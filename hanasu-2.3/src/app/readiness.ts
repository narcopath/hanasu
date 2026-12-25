import { DIALOGUES, GRAMMAR, ITEMS, UNITS } from '../content';
import { strength } from '../domain/srs';
import type { Level, ProgressData } from '../domain/types';
import { lessonPassed } from './stats';

export interface Readiness {
  /** Each is a share from 0 to 1 of what this course holds for the level. */
  recall: number;
  grammar: number;
  speaking: number;
  exam: boolean;
  /** 0 to 100. */
  score: number;
}

const share = (n: number, of: number): number => (of === 0 ? 0 : n / of);

/**
 * Progress through this course's material for a JLPT level, based on what is retained rather than
 * on XP. It is not a prediction of a JLPT result.
 */
export function readiness(level: Level, data: ProgressData): Readiness {
  const units = new Set(UNITS.filter((u) => u.level === level).map((u) => u.id));
  const items = ITEMS.filter((i) => i.unit !== null && units.has(i.unit));
  const lessons = GRAMMAR.filter((g) => units.has(g.unit));
  const plays = DIALOGUES.filter((d) => units.has(d.unit));
  const recall = share(items.filter((i) => strength(data.srs[i.id]) >= 2).length, items.length);
  const grammar = share(lessons.filter((g) => lessonPassed(g.id, data)).length, lessons.length);
  const speaking = share(
    plays.filter((d) => {
      const r = data.dialogues[d.id];
      return r !== undefined && r.bestClear >= r.total;
    }).length,
    plays.length,
  );
  const exam = (data.exams[`exam-${level.toLowerCase()}`] ?? []).some((e) => e.passed);
  const score = Math.floor(recall * 40 + grammar * 25 + speaking * 25 + (exam ? 10 : 0));
  return { recall, grammar, speaking, exam, score };
}
