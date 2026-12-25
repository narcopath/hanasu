import { interleave, questionsOfKind } from './quiz';
import type { Bank } from './quiz';
import type { ExamResult, Level, Question, SectionId, SectionScore } from './types';

/** The pass rule is this app's own, stated as practice. The JLPT's scoring is not public. */
export const PASS_OVERALL = 0.6;
export const PASS_SECTION = 0.4;

export const SECTION_LABEL: Record<SectionId, string> = {
  vocab: 'Vocabulary and kanji',
  grammar: 'Grammar',
  reading: 'Reading',
  listening: 'Listening',
};

export interface ExamSpec {
  id: string;
  level: Level;
  title: string;
  minutes: number;
  sections: readonly { section: SectionId; count: number }[];
}

export const EXAM_SPECS: readonly ExamSpec[] = [
  {
    id: 'exam-n5',
    level: 'N5',
    title: 'N5 practice exam',
    minutes: 30,
    sections: [
      { section: 'vocab', count: 14 },
      { section: 'grammar', count: 12 },
      { section: 'reading', count: 6 },
      { section: 'listening', count: 8 },
    ],
  },
  {
    id: 'exam-n4',
    level: 'N4',
    title: 'N4 practice exam',
    minutes: 35,
    sections: [
      { section: 'vocab', count: 14 },
      { section: 'grammar', count: 12 },
      { section: 'reading', count: 6 },
      { section: 'listening', count: 8 },
    ],
  },
];

export const examSpec = (id: string): ExamSpec | undefined => EXAM_SPECS.find((s) => s.id === id);

function sectionQuestions(
  section: SectionId,
  count: number,
  level: Level,
  bank: Bank,
  random: () => number,
): Question[] {
  const scope = { level };
  const of = (k: Parameters<typeof questionsOfKind>[0]) => questionsOfKind(k, bank, scope, random);
  switch (section) {
    case 'vocab':
      return interleave([of('vocab'), of('cloze'), of('kanji')], count);
    case 'grammar':
      return interleave([of('grammar'), of('particle')], count);
    case 'reading':
      return of('reading').slice(0, count);
    case 'listening':
      return of('listening').slice(0, count);
  }
}

/** Builds the whole paper, sections in order. A section may come up short if content is thin. */
export function buildExam(
  spec: ExamSpec,
  bank: Bank,
  random: () => number = Math.random,
): Question[] {
  return spec.sections.flatMap((s) =>
    sectionQuestions(s.section, s.count, spec.level, bank, random),
  );
}

export interface ExamScore extends Omit<ExamResult, 'at'> {
  unanswered: number;
}

/** `answers[i]` is the index of the chosen option for question i, or null if left blank. */
export function scoreExam(
  questions: readonly Question[],
  answers: readonly (number | null)[],
): ExamScore {
  const sections = new Map<SectionId, SectionScore>();
  let correct = 0;
  let unanswered = 0;
  questions.forEach((q, i) => {
    const row = sections.get(q.section) ?? {
      section: q.section,
      correct: 0,
      total: 0,
    };
    row.total += 1;
    const given = answers[i] ?? null;
    if (given === null) unanswered += 1;
    if (given === q.answer) {
      row.correct += 1;
      correct += 1;
    }
    sections.set(q.section, row);
  });
  const rows = [...sections.values()];
  const total = questions.length;
  const passed =
    total > 0 &&
    correct / total >= PASS_OVERALL &&
    rows.every((r) => r.total === 0 || r.correct / r.total >= PASS_SECTION);
  return { correct, total, sections: rows, passed, unanswered };
}

export function verdict(
  score: Pick<ExamScore, 'correct' | 'total' | 'passed' | 'sections'>,
): string {
  if (score.total === 0) return '';
  if (score.passed) return 'Pass. Your overall score and every section cleared the practice bar.';
  const weak = score.sections.filter((s) => s.total > 0 && s.correct / s.total < PASS_SECTION);
  if (weak.length > 0) {
    return `Not yet. ${weak.map((s) => SECTION_LABEL[s.section]).join(' and ')} fell below ${Math.round(PASS_SECTION * 100)}%, so work there first.`;
  }
  return `Not yet. You need ${Math.round(PASS_OVERALL * 100)}% overall; review the questions you missed and sit it again.`;
}
