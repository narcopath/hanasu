import { DEFAULT_SETTINGS, EXAM_HISTORY, emptyProgress } from '../domain/progress';
import type {
  DayActivity,
  DialogueResult,
  Mistake,
  Question,
  ExamResult,
  LessonResult,
  ProgressData,
  SectionId,
  SectionScore,
  Settings,
  SrsState,
  Theme,
} from '../domain/types';

/** The key is unchanged across schema versions; the document carries its own `version`. */
export const STORAGE_KEY = 'hanasu.progress.v1';
const THEMES: readonly Theme[] = ['system', 'light', 'dark'];
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function parseSrs(v: unknown): SrsState | null {
  if (!isRecord(v)) return null;
  const { intervalDays, ease, reps, lapses, due, updatedAt } = v;
  if (![intervalDays, ease, reps, lapses, due, updatedAt].every(isNum)) return null;
  return {
    intervalDays: intervalDays as number,
    ease: ease as number,
    reps: reps as number,
    lapses: lapses as number,
    due: due as number,
    updatedAt: updatedAt as number,
  };
}

function parseLesson(v: unknown): LessonResult | null {
  if (!isRecord(v)) return null;
  const { correct, total, at } = v;
  if (!isNum(correct) || !isNum(total) || !isNum(at) || total <= 0 || correct < 0) return null;
  return { correct, total, at };
}

const count = (v: unknown): number | null => (isNum(v) && v >= 0 ? Math.floor(v) : null);

function parseDay(v: unknown): DayActivity | null {
  if (!isRecord(v)) return null;
  const fields = [v.reviews, v.fresh, v.lessons, v.practice, v.xp].map(count);
  if (fields.some((f) => f === null)) return null;
  const [reviews, fresh, lessons, practice, xp] = fields as number[];
  return {
    reviews: reviews as number,
    fresh: fresh as number,
    lessons: lessons as number,
    practice: practice as number,
    xp: xp as number,
  };
}

function parseDialogue(v: unknown): DialogueResult | null {
  if (!isRecord(v)) return null;
  const runs = count(v.runs);
  const bestClear = count(v.bestClear);
  const total = count(v.total);
  if (runs === null || bestClear === null || total === null || !isNum(v.at)) return null;
  return { runs, bestClear, total, at: v.at };
}

const SECTIONS: readonly SectionId[] = ['vocab', 'grammar', 'reading', 'listening'];

function parseExam(v: unknown): ExamResult | null {
  if (!isRecord(v)) return null;
  const correct = count(v.correct);
  const total = count(v.total);
  if (correct === null || total === null || total === 0 || correct > total) return null;
  if (!isNum(v.at) || typeof v.passed !== 'boolean' || !Array.isArray(v.sections)) return null;
  const sections: SectionScore[] = [];
  for (const s of v.sections) {
    if (!isRecord(s)) return null;
    const c = count(s.correct);
    const t = count(s.total);
    if (!SECTIONS.includes(s.section as SectionId) || c === null || t === null || c > t)
      return null;
    sections.push({ section: s.section as SectionId, correct: c, total: t });
  }
  return { at: v.at, correct, total, sections, passed: v.passed };
}

function parseMistake(v: unknown): Mistake | null {
  if (!isRecord(v) || !isRecord(v.question)) return null;
  const q = v.question;
  const misses = count(v.misses);
  const fixed = count(v.fixed);
  if (misses === null || fixed === null || !isNum(v.updatedAt)) return null;
  const strings = [q.id, q.prompt, q.explanation, q.kind];
  if (!strings.every((s) => typeof s === 'string')) return null;
  if (!SECTIONS.includes(q.section as SectionId)) return null;
  const { choices, answer } = q;
  if (!Array.isArray(choices) || !choices.every((c) => typeof c === 'string')) return null;
  if (!isNum(answer) || choices[answer] === undefined) return null;
  return {
    question: q as unknown as Question,
    misses,
    fixed,
    updatedAt: v.updatedAt,
  };
}

function parseSettings(v: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (!isRecord(v)) return out;
  if (isNum(v.speechRate)) out.speechRate = Math.min(1.5, Math.max(0.5, v.speechRate));
  if (v.drillMode === 'say' || v.drillMode === 'hear') out.drillMode = v.drillMode;
  if (isNum(v.newPerSession))
    out.newPerSession = Math.min(20, Math.max(1, Math.round(v.newPerSession)));
  if (typeof v.showRomaji === 'boolean') out.showRomaji = v.showRomaji;
  if (THEMES.includes(v.theme as Theme)) out.theme = v.theme as Theme;
  if (isNum(v.dailyGoal)) out.dailyGoal = Math.min(200, Math.max(5, Math.round(v.dailyGoal)));
  return out;
}

/**
 * Validate untrusted data (from storage or an imported file) into ProgressData.
 * Entries that fail validation are dropped rather than trusted; a wrong shape returns null.
 */
export function parseProgress(raw: unknown): ProgressData | null {
  // Older backups lack newer fields (activity, dialogues, exams); they load as version 3 with those empty.
  if (!isRecord(raw) || (raw.version !== 1 && raw.version !== 2 && raw.version !== 3)) return null;
  const data = emptyProgress();
  if (isRecord(raw.srs)) {
    for (const [id, value] of Object.entries(raw.srs)) {
      const state = parseSrs(value);
      if (state) data.srs[id] = state;
    }
  }
  if (isRecord(raw.lessons)) {
    for (const [id, value] of Object.entries(raw.lessons)) {
      const result = parseLesson(value);
      if (result) data.lessons[id] = result;
    }
  }
  if (isRecord(raw.dialogues)) {
    for (const [id, value] of Object.entries(raw.dialogues)) {
      const result = parseDialogue(value);
      if (result) data.dialogues[id] = result;
    }
  }
  if (isRecord(raw.exams)) {
    for (const [id, value] of Object.entries(raw.exams)) {
      if (!Array.isArray(value)) continue;
      const results = value
        .map(parseExam)
        .filter((r): r is ExamResult => r !== null)
        .sort((a, b) => b.at - a.at)
        .slice(0, EXAM_HISTORY);
      if (results.length > 0) data.exams[id] = results;
    }
  }
  if (isRecord(raw.mistakes)) {
    for (const [id, value] of Object.entries(raw.mistakes)) {
      const mistake = parseMistake(value);
      if (mistake) data.mistakes[id] = mistake;
    }
  }
  if (isRecord(raw.activity)) {
    for (const [key, value] of Object.entries(raw.activity)) {
      const day = DAY_KEY.test(key) ? parseDay(value) : null;
      if (day) data.activity[key] = day;
    }
  }
  data.settings = parseSettings(raw.settings);
  return data;
}

export function loadProgress(store: KeyValueStore): ProgressData {
  try {
    const text = store.getItem(STORAGE_KEY);
    if (!text) return emptyProgress();
    return parseProgress(JSON.parse(text)) ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

/** Returns false when the browser refuses the write (private mode, quota). */
export function saveProgress(store: KeyValueStore, data: ProgressData): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function exportProgress(data: ProgressData): string {
  return JSON.stringify(data, null, 2);
}

export type ImportResult = { ok: true; data: ProgressData } | { ok: false; error: string };

export function importProgress(text: string): ImportResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
  const data = parseProgress(json);
  if (!data) return { ok: false, error: 'That file is not a Hanasu backup.' };
  return { ok: true, data };
}
