import { particleQuestion, pickWrong, sentencesFrom, wordClozes } from './cloze';
import type { ParticleItem } from './cloze';
import { shuffle } from './queue';
import type {
  GrammarLesson,
  Kanji,
  Level,
  Phrase,
  Question,
  QuizKind,
  Reading,
  SectionId,
  Unit,
  Vocab,
} from './types';

/** Everything the question builders draw from, passed in so this module stays pure. */
export interface Bank {
  units: readonly Unit[];
  vocab: readonly Vocab[];
  kanji: readonly Kanji[];
  phrases: readonly Phrase[];
  grammar: readonly GrammarLesson[];
  readings: readonly Reading[];
  particles: readonly ParticleItem[];
}

export interface Scope {
  level?: Level;
  unit?: string;
}

type Random = () => number;

export const QUIZ_KINDS: readonly {
  id: QuizKind;
  label: string;
  hint: string;
}[] = [
  {
    id: 'vocab',
    label: 'Words',
    hint: 'Meaning, reading and the right word for a meaning',
  },
  { id: 'kanji', label: 'Kanji', hint: 'What a kanji means' },
  {
    id: 'cloze',
    label: 'Fill the word',
    hint: 'Complete a sentence, with clues if you need them',
  },
  {
    id: 'particle',
    label: 'Particles',
    hint: 'は, が, を, に, で and the rest',
  },
  {
    id: 'grammar',
    label: 'Grammar',
    hint: 'Questions from the grammar lessons',
  },
  {
    id: 'listening',
    label: 'Listening',
    hint: 'Hear a phrase and pick its meaning',
  },
  { id: 'reading', label: 'Reading', hint: 'Questions about short passages' },
];

const SECTION_OF: Record<QuizKind, SectionId> = {
  vocab: 'vocab',
  kanji: 'vocab',
  cloze: 'vocab',
  particle: 'grammar',
  grammar: 'grammar',
  listening: 'listening',
  reading: 'reading',
};

const unitIds = (bank: Bank, scope: Scope): Set<string> =>
  new Set(
    bank.units
      .filter(
        (u) => (!scope.unit || u.id === scope.unit) && (!scope.level || u.level === scope.level),
      )
      .map((u) => u.id),
  );

/** Puts the first option in a random place and reports where it went. */
export function shuffleChoices(
  options: readonly string[],
  random: Random,
): { choices: string[]; answer: number } {
  const correct = options[0] ?? '';
  const choices = shuffle(options, random);
  return { choices, answer: choices.indexOf(correct) };
}

function make(
  id: string,
  kind: QuizKind,
  prompt: string,
  right: string,
  wrong: string[],
  explanation: string,
  random: Random,
  extra: Partial<Question> = {},
): Question | null {
  if (wrong.length < 3) return null;
  const { choices, answer } = shuffleChoices([right, ...wrong], random);
  return {
    id,
    section: SECTION_OF[kind],
    kind,
    prompt,
    choices,
    answer,
    explanation,
    ...extra,
  };
}

function vocabQuestions(bank: Bank, scope: Scope, random: Random): Question[] {
  const units = unitIds(bank, scope);
  const pool = bank.vocab.filter((v) => units.has(v.unit));
  const all = bank.vocab;
  return shuffle(pool, random)
    .map((v, i): Question | null => {
      const same = pool.filter((o) => o.unit === v.unit && o.id !== v.id);
      const kind = i % 3;
      if (kind === 1 && v.jp !== v.kana) {
        return make(
          `vocab:${v.id}:reading`,
          'vocab',
          `How do you read 「${v.jp}」?`,
          v.kana,
          pickWrong(
            same.map((o) => o.kana),
            all.map((o) => o.kana),
            v.kana,
            3,
            random,
          ),
          `${v.jp} is read ${v.kana} (${v.romaji}) and means “${v.en}”.`,
          random,
          { speak: v.kana },
        );
      }
      if (kind === 2) {
        return make(
          `vocab:${v.id}:word`,
          'vocab',
          `Which word means “${v.en}”?`,
          v.jp,
          pickWrong(
            same.map((o) => o.jp),
            all.map((o) => o.jp),
            v.jp,
            3,
            random,
          ),
          `${v.jp} (${v.kana}) means “${v.en}”.`,
          random,
        );
      }
      return make(
        `vocab:${v.id}:meaning`,
        'vocab',
        `What does 「${v.jp}」 mean?`,
        v.en,
        pickWrong(
          same.map((o) => o.en),
          all.map((o) => o.en),
          v.en,
          3,
          random,
        ),
        `${v.jp} (${v.kana}) means “${v.en}”.`,
        random,
        { speak: v.kana },
      );
    })
    .filter((q): q is Question => q !== null);
}

function kanjiQuestions(bank: Bank, scope: Scope, random: Random): Question[] {
  const units = unitIds(bank, scope);
  const pool = bank.kanji.filter((k) => units.has(k.unit));
  return shuffle(pool, random)
    .map((k) => {
      const same = pool.filter((o) => o.unit === k.unit);
      return make(
        `kanji:${k.id}`,
        'kanji',
        `What does the kanji ${k.char} mean?`,
        k.meaning,
        pickWrong(
          same.map((o) => o.meaning),
          bank.kanji.map((o) => o.meaning),
          k.meaning,
          3,
          random,
        ),
        `${k.char} means “${k.meaning}”, as in ${k.example.jp} (${k.example.kana}), “${k.example.en}”.`,
        random,
      );
    })
    .filter((q): q is Question => q !== null);
}

function grammarQuestions(bank: Bank, scope: Scope, random: Random): Question[] {
  const units = unitIds(bank, scope);
  const out: Question[] = [];
  for (const lesson of bank.grammar.filter((l) => units.has(l.unit))) {
    lesson.exercises.forEach((e, i) => {
      if (e.type !== 'choice') return;
      const { choices, answer } = shuffleChoices(e.options, random);
      out.push({
        id: `grammar:${lesson.id}:${i}`,
        section: 'grammar',
        kind: 'grammar',
        prompt: e.prompt,
        choices,
        answer,
        explanation: e.explanation,
      });
    });
  }
  return shuffle(out, random);
}

function listeningQuestions(bank: Bank, scope: Scope, random: Random): Question[] {
  const units = unitIds(bank, scope);
  const pool = bank.phrases.filter((p) => units.has(p.unit));
  return shuffle(pool, random)
    .map((p) => {
      const same = pool.filter((o) => o.unit === p.unit && o.id !== p.id);
      return make(
        `listening:${p.id}`,
        'listening',
        'Listen to the phrase. What does it mean?',
        p.en,
        pickWrong(
          same.map((o) => o.en),
          bank.phrases.map((o) => o.en),
          p.en,
          3,
          random,
        ),
        `${p.jp} (${p.kana}) means “${p.en}”.`,
        random,
        { speak: p.kana },
      );
    })
    .filter((q): q is Question => q !== null);
}

/** Reading questions come in passage order so a passage's questions stay together. */
export function readingQuestions(bank: Bank, scope: Scope, random: Random): Question[] {
  const passages = bank.readings.filter((r) => !scope.level || r.level === scope.level);
  return shuffle(passages, random).flatMap((r) =>
    r.questions.map((q, i): Question => {
      const { choices, answer } = shuffleChoices(q.options, random);
      return {
        id: `reading:${r.id}:${i}`,
        section: 'reading',
        kind: 'reading',
        prompt: q.prompt,
        passage: r.id,
        choices,
        answer,
        explanation: q.explanation,
      };
    }),
  );
}

function clozeSource(bank: Bank, scope: Scope) {
  const units = unitIds(bank, scope);
  const sentences = sentencesFrom(
    bank.phrases.filter((p) => units.has(p.unit)),
    bank.grammar
      .filter((l) => units.has(l.unit))
      .flatMap((l) => l.examples.map((e, i) => ({ id: `${l.id}:${i}`, unit: l.unit, ...e }))),
  );
  return { sentences, vocab: bank.vocab };
}

const GENERATORS: Record<QuizKind, (bank: Bank, scope: Scope, random: Random) => Question[]> = {
  vocab: vocabQuestions,
  kanji: kanjiQuestions,
  grammar: grammarQuestions,
  listening: listeningQuestions,
  reading: readingQuestions,
  cloze: (bank, scope, random) => {
    const { sentences, vocab } = clozeSource(bank, scope);
    return wordClozes(sentences, vocab, random);
  },
  particle: (bank, scope, random) => {
    const units = unitIds(bank, scope);
    return shuffle(
      bank.particles.filter((p) => units.has(p.unit)),
      random,
    ).map((p) => particleQuestion(p, random));
  },
};

export function questionsOfKind(
  kind: QuizKind,
  bank: Bank,
  scope: Scope,
  random: Random = Math.random,
): Question[] {
  return GENERATORS[kind](bank, scope, random);
}

/** Takes from each list in turn so a mixed quiz is mixed, then keeps the first `count`. */
export function interleave<T>(lists: readonly (readonly T[])[], count: number): T[] {
  const out: T[] = [];
  for (let i = 0; out.length < count; i++) {
    let any = false;
    for (const list of lists) {
      const item = list[i];
      if (item !== undefined) {
        any = true;
        if (out.length < count) out.push(item);
      }
    }
    if (!any) break;
  }
  return out;
}

export interface QuizSpec {
  kinds: readonly QuizKind[];
  scope: Scope;
  count: number;
}

/** A custom quiz. Reading questions stay in passage order, so they are placed last. */
export function buildQuiz(spec: QuizSpec, bank: Bank, random: Random = Math.random): Question[] {
  const kinds = spec.kinds.filter((k) => k !== 'reading');
  const lists = kinds.map((k) => questionsOfKind(k, bank, spec.scope, random));
  const picked = interleave(lists, spec.count);
  if (spec.kinds.includes('reading') && picked.length < spec.count) {
    picked.push(
      ...questionsOfKind('reading', bank, spec.scope, random).slice(0, spec.count - picked.length),
    );
  }
  return picked;
}

/** How many questions each kind can supply for a scope; drives the quiz builder's counts. */
export function availability(bank: Bank, scope: Scope): Record<QuizKind, number> {
  const out = {} as Record<QuizKind, number>;
  for (const { id } of QUIZ_KINDS) out[id] = questionsOfKind(id, bank, scope, () => 0.5).length;
  return out;
}
