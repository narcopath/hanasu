/** Shared domain types. Everything here is plain data so it serialises cleanly. */

export type Register = 'casual' | 'neutral' | 'polite';

export interface Example {
  jp: string;
  kana: string;
  romaji: string;
  en: string;
}

export interface Kana {
  id: string;
  char: string;
  romaji: string;
  script: 'hiragana' | 'katakana';
  group: 'basic' | 'dakuten' | 'yoon';
}

export interface Kanji {
  id: string;
  char: string;
  meaning: string;
  onyomi: string[];
  kunyomi: string[];
  example: Example;
  unit: string;
}

export interface Vocab {
  id: string;
  jp: string;
  kana: string;
  romaji: string;
  en: string;
  unit: string;
}

export interface Phrase {
  id: string;
  jp: string;
  kana: string;
  romaji: string;
  en: string;
  register: Register;
  note: string;
  unit: string;
}

export interface ExerciseChoice {
  type: 'choice';
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface ExerciseBuild {
  type: 'build';
  prompt: string;
  /** Tiles in the correct order; the UI shuffles them. */
  tiles: string[];
  explanation: string;
}

export type Exercise = ExerciseChoice | ExerciseBuild;

export interface GrammarLesson {
  id: string;
  unit: string;
  title: string;
  titleJp: string;
  summary: string;
  points: string[];
  patterns: string[];
  examples: Example[];
  exercises: Exercise[];
}

export type Level = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface Unit {
  id: string;
  level: Level;
  title: string;
  titleJp: string;
  blurb: string;
}

export type ItemKind = 'kana' | 'kanji' | 'vocab' | 'phrase';

/** A thing that can be put into the review queue. */
export interface StudyItem {
  id: string;
  kind: ItemKind;
  /** The curriculum unit the item belongs to; kana belong to none. */
  unit: string | null;
  /** What the learner reads or hears in Japanese. */
  front: string;
  reading: string;
  romaji: string;
  meaning: string;
  /** Text to speak aloud; kana is the safest input for speech engines. */
  speak: string;
}

export type Grade = 0 | 1 | 2 | 3;

export interface SrsState {
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  /** Epoch ms when the item is next due. */
  due: number;
  /** Epoch ms of the last review. */
  updatedAt: number;
}

export interface LessonResult {
  correct: number;
  total: number;
  at: number;
}

export type Theme = 'system' | 'light' | 'dark';

export interface Settings {
  speechRate: number;
  drillMode: 'say' | 'hear';
  newPerSession: number;
  showRomaji: boolean;
  theme: Theme;
  /** Reviews per day the learner aims for. */
  dailyGoal: number;
}

/** What a learner did on one calendar day (local time). */
export interface DayActivity {
  reviews: number;
  fresh: number;
  lessons: number;
  /** Games and dialogues. */
  practice: number;
  xp: number;
}

export interface DialogueResult {
  runs: number;
  /** Best count of learner lines that scored "clear". */
  bestClear: number;
  total: number;
  at: number;
}

export type SectionId = 'vocab' | 'grammar' | 'reading' | 'listening';

export interface SectionScore {
  section: SectionId;
  correct: number;
  total: number;
}

/** One sitting of a practice exam. */
export interface ExamResult {
  at: number;
  correct: number;
  total: number;
  sections: SectionScore[];
  passed: boolean;
}

/** A question answered wrongly, kept until it has been answered right twice in a row. */
export interface Mistake {
  question: Question;
  misses: number;
  /** Correct answers since the last miss. */
  fixed: number;
  updatedAt: number;
}

export interface ProgressData {
  version: 3;
  srs: Record<string, SrsState>;
  lessons: Record<string, LessonResult>;
  dialogues: Record<string, DialogueResult>;
  /** Practice exam sittings by exam id, newest first, at most EXAM_HISTORY each. */
  exams: Record<string, ExamResult[]>;
  /** The mistake notebook, by question id. */
  mistakes: Record<string, Mistake>;
  /** Keyed by local date, YYYY-MM-DD. */
  activity: Record<string, DayActivity>;
  settings: Settings;
}

export interface DialogueLine {
  /** `them` is spoken aloud by the app; `you` is spoken by the learner. */
  speaker: 'them' | 'you';
  jp: string;
  kana: string;
  romaji: string;
  en: string;
}

export interface Dialogue {
  id: string;
  unit: string;
  title: string;
  titleJp: string;
  /** One sentence setting the scene. */
  scene: string;
  lines: DialogueLine[];
}

/** One tappable chunk of a reading passage. */
export interface Segment {
  /** The text as written. */
  t: string;
  /** Kana reading; required whenever `t` contains kanji. Also what the voice speaks. */
  r?: string;
  /** English gloss shown when the learner taps the chunk. */
  g?: string;
}

export interface ReadingQuestion {
  prompt: string;
  /** The first option is the answer in the source; the exam builder shuffles. */
  options: string[];
  explanation: string;
}

export interface Reading {
  id: string;
  level: Level;
  title: string;
  titleEn: string;
  /** What kind of text it is, e.g. "Self-introduction". */
  genre: string;
  lines: Segment[][];
  /** English translation, one entry per line. */
  en: string[];
  questions: ReadingQuestion[];
}

export type QuizKind =
  'vocab' | 'kanji' | 'cloze' | 'particle' | 'grammar' | 'listening' | 'reading';

export interface Question {
  id: string;
  section: SectionId;
  kind: QuizKind;
  prompt: string;
  /** For cloze questions, the sentence with the blank shown as ＿＿＿. */
  sentence?: string;
  /** Text the browser voice reads aloud (listening questions, and cloze after answering). */
  speak?: string;
  /** Reading passage the question belongs to. */
  passage?: string;
  choices: string[];
  answer: number;
  explanation: string;
  /** Optional progressive clues for cloze questions, from gentlest to strongest. */
  clues?: string[];
}
