import {
  EMPTY_DAY,
  XP_DIALOGUE_ATTEMPT,
  XP_DIALOGUE_CLEAR,
  XP_FOR_GRADE,
  XP_LESSON_PASS,
  XP_NEW_ITEM,
  XP_PER_CORRECT,
  XP_PER_GAME_ANSWER,
  XP_QUIZ_ATTEMPT,
  dayKey,
  shiftDay,
} from './activity';
import { isDue, schedule } from './srs';
import type { DayActivity, ExamResult, Grade, ProgressData, Settings } from './types';

export const PASS_MARK = 0.75;
const KEEP_DAYS = 400;
export const EXAM_HISTORY = 10;

export const DEFAULT_SETTINGS: Settings = {
  speechRate: 1,
  drillMode: 'say',
  newPerSession: 5,
  showRomaji: true,
  theme: 'system',
  dailyGoal: 20,
};

export function emptyProgress(): ProgressData {
  return {
    version: 3,
    srs: {},
    lessons: {},
    dialogues: {},
    exams: {},
    mistakes: {},
    activity: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

/** Add to today's activity and forget days older than about a year, so storage stays small. */
function touchDay(
  data: ProgressData,
  now: number,
  add: Partial<DayActivity>,
): ProgressData['activity'] {
  const key = dayKey(now);
  const cutoff = shiftDay(now, KEEP_DAYS);
  const day: DayActivity = { ...(data.activity[key] ?? EMPTY_DAY) };
  for (const field of Object.keys(add) as (keyof DayActivity)[]) {
    day[field] += add[field] ?? 0;
  }
  const kept = Object.fromEntries(Object.entries(data.activity).filter(([k]) => k >= cutoff));
  return { ...kept, [key]: day };
}

export function reviewItem(
  data: ProgressData,
  id: string,
  grade: Grade,
  now: number,
): ProgressData {
  const isNew = data.srs[id] === undefined;
  return {
    ...data,
    srs: { ...data.srs, [id]: schedule(data.srs[id], grade, now) },
    activity: touchDay(data, now, {
      reviews: 1,
      fresh: isNew ? 1 : 0,
      xp: XP_FOR_GRADE[grade] + (isNew ? XP_NEW_ITEM : 0),
    }),
  };
}

const passed = (correct: number, total: number): boolean =>
  total > 0 && correct / total >= PASS_MARK;

/** Keeps the best score. XP is only awarded the first time a lesson is passed. */
export function recordLesson(
  data: ProgressData,
  lessonId: string,
  correct: number,
  total: number,
  now: number,
): ProgressData {
  const prev = data.lessons[lessonId];
  const better = !prev || correct / total >= prev.correct / prev.total;
  const firstPass = passed(correct, total) && !(prev && passed(prev.correct, prev.total));
  return {
    ...data,
    lessons: {
      ...data.lessons,
      [lessonId]: better ? { correct, total, at: now } : prev,
    },
    activity: touchDay(data, now, {
      lessons: 1,
      xp: firstPass ? XP_LESSON_PASS + XP_PER_CORRECT * correct : 0,
    }),
  };
}

export function recordGame(
  data: ProgressData,
  correct: number,
  _total: number,
  now: number,
): ProgressData {
  return {
    ...data,
    activity: touchDay(data, now, {
      practice: 1,
      xp: correct * XP_PER_GAME_ANSWER,
    }),
  };
}

export function recordDialogue(
  data: ProgressData,
  dialogueId: string,
  clear: number,
  total: number,
  now: number,
): ProgressData {
  const prev = data.dialogues[dialogueId];
  const xp = (total - clear) * XP_DIALOGUE_ATTEMPT + clear * XP_DIALOGUE_CLEAR;
  return {
    ...data,
    dialogues: {
      ...data.dialogues,
      [dialogueId]: {
        runs: (prev?.runs ?? 0) + 1,
        bestClear: Math.max(prev?.bestClear ?? 0, clear),
        total,
        at: now,
      },
    },
    activity: touchDay(data, now, { practice: 1, xp }),
  };
}

/** A finished quiz or reading check: a point of XP for showing up plus the usual per answer. */
export function recordQuiz(data: ProgressData, correct: number, now: number): ProgressData {
  return {
    ...data,
    activity: touchDay(data, now, {
      xp: XP_QUIZ_ATTEMPT + correct * XP_PER_GAME_ANSWER,
    }),
  };
}

/** Stores the sitting (newest first, capped) and awards XP. It does not count as speaking practice. */
export function recordExam(
  data: ProgressData,
  examId: string,
  result: Omit<ExamResult, 'at'>,
  now: number,
): ProgressData {
  const history = [{ ...result, at: now }, ...(data.exams[examId] ?? [])].slice(0, EXAM_HISTORY);
  return {
    ...data,
    exams: { ...data.exams, [examId]: history },
    activity: touchDay(data, now, {
      xp: XP_QUIZ_ATTEMPT + result.correct * XP_PER_GAME_ANSWER,
    }),
  };
}

export function updateSettings(data: ProgressData, patch: Partial<Settings>): ProgressData {
  return { ...data, settings: { ...data.settings, ...patch } };
}

export function dueIds(data: ProgressData, now: number): string[] {
  return Object.entries(data.srs)
    .filter(([, state]) => isDue(state, now))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}

/** Merge two records from different devices, keeping the best or newest of everything. */
export function mergeProgress(a: ProgressData, b: ProgressData): ProgressData {
  const srs = { ...a.srs };
  for (const [id, state] of Object.entries(b.srs)) {
    const mine = srs[id];
    if (!mine || state.updatedAt > mine.updatedAt) srs[id] = state;
  }
  const lessons = { ...a.lessons };
  for (const [id, result] of Object.entries(b.lessons)) {
    const mine = lessons[id];
    if (!mine || result.correct / result.total > mine.correct / mine.total) lessons[id] = result;
  }
  const dialogues = { ...a.dialogues };
  for (const [id, result] of Object.entries(b.dialogues)) {
    const mine = dialogues[id];
    if (!mine || result.bestClear > mine.bestClear) dialogues[id] = result;
  }
  const activity = { ...a.activity };
  for (const [key, theirs] of Object.entries(b.activity)) {
    const mine = activity[key];
    activity[key] = mine
      ? {
          reviews: Math.max(mine.reviews, theirs.reviews),
          fresh: Math.max(mine.fresh, theirs.fresh),
          lessons: Math.max(mine.lessons, theirs.lessons),
          practice: Math.max(mine.practice, theirs.practice),
          xp: Math.max(mine.xp, theirs.xp),
        }
      : theirs;
  }
  const exams: ProgressData['exams'] = { ...a.exams };
  for (const [id, theirs] of Object.entries(b.exams)) {
    const merged = new Map<number, ExamResult>();
    for (const r of [...(exams[id] ?? []), ...theirs]) merged.set(r.at, r);
    exams[id] = [...merged.values()].sort((x, y) => y.at - x.at).slice(0, EXAM_HISTORY);
  }
  const mistakes = { ...a.mistakes };
  for (const [id, theirs] of Object.entries(b.mistakes)) {
    const mine = mistakes[id];
    if (!mine || theirs.updatedAt > mine.updatedAt) mistakes[id] = theirs;
  }
  return { ...a, srs, lessons, dialogues, exams, mistakes, activity };
}
