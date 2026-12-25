import { useEffect, useState } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { openMistakes } from '../domain/mistakes';
import { EXAM_SPECS, SECTION_LABEL, buildExam, examSpec, scoreExam, verdict } from '../domain/exam';
import type { ExamScore, ExamSpec } from '../domain/exam';
import { QUIZ_KINDS, availability, buildQuiz } from '../domain/quiz';
import type { Level, Question, QuizKind } from '../domain/types';
import { useBank } from './bank';
import { Link, Page, ProgressBar } from './components';
import { Locked } from './Pricing';
import { Choices, QuestionBody, QuizRun } from './Question';

const SIZES = [10, 20, 30];

export function TestHub() {
  const { data, finishQuiz } = useProgress();
  const bank = useBank();
  const [level, setLevel] = useState<Level>('N5');
  const [kinds, setKinds] = useState<QuizKind[]>(['vocab', 'cloze', 'particle', 'grammar']);
  const [size, setSize] = useState(10);
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [wrong, setWrong] = useState<Question[] | null>(null);
  const [total, setTotal] = useState(0);
  const available = availability(bank, { level });
  const possible = kinds.reduce((n, k) => n + available[k], 0);
  const mistakes = openMistakes(data.mistakes);

  const start = (questions: Question[]) => {
    setQuiz(questions);
    setWrong(null);
  };

  if (quiz && !wrong) {
    return (
      <Page title="Quiz">
        <QuizRun
          questions={quiz}
          onFinish={(results) => {
            finishQuiz(results.filter(Boolean).length);
            setTotal(quiz.length);
            setWrong(quiz.filter((_, i) => !results[i]));
          }}
        />
      </Page>
    );
  }

  return (
    <Page title="Test" kicker="Retrieve, get corrected, retry">
      {wrong && (
        <section className="card center" role="status" aria-label="Quiz result">
          <h2>
            {total - wrong.length} of {total} correct
          </h2>
          {wrong.length > 0 && (
            <button type="button" className="btn primary" onClick={() => start(wrong)}>
              Retry the {wrong.length} you missed
            </button>
          )}
        </section>
      )}

      {mistakes.length > 0 && (
        <section className="card">
          <h2>Mistake notebook</h2>
          <p className="muted">
            {mistakes.length} to fix. Each leaves after two right answers in a row.
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => start(mistakes.slice(0, 10).map((m) => m.question))}
          >
            Practise mistakes
          </button>
        </section>
      )}

      <section className="card panel">
        <h2>Build a quiz</h2>
        <div className="modes" role="group" aria-label="Level">
          {(['N5', 'N4'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
        <div className="chips">
          {QUIZ_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={kinds.includes(k.id) ? 'chip on' : 'chip'}
              aria-pressed={kinds.includes(k.id)}
              title={k.hint}
              onClick={() =>
                setKinds(kinds.includes(k.id) ? kinds.filter((x) => x !== k.id) : [...kinds, k.id])
              }
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="modes" role="group" aria-label="Length">
          {SIZES.map((n) => (
            <button key={n} type="button" aria-pressed={size === n} onClick={() => setSize(n)}>
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn primary wide"
          disabled={possible === 0}
          onClick={() => start(buildQuiz({ kinds, scope: { level }, count: size }, bank))}
        >
          Start quiz
        </button>
      </section>

      <section>
        <h2>Practice exams</h2>
        <div className="list">
          {EXAM_SPECS.map((spec) => {
            const best = data.exams[spec.id]?.[0];
            return (
              <Link key={spec.id} to={{ name: 'exam', id: spec.id }} className="list-row">
                <span>{spec.title}</span>
                <span className={best?.passed ? 'tag good' : 'tag'}>
                  {best ? `Last ${best.correct}/${best.total}` : `${spec.minutes} min`}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </Page>
  );
}

function Sitting({ spec, questions }: { spec: ExamSpec; questions: Question[] }) {
  const { finishExam, logAnswers } = useProgress();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [index, setIndex] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [score, setScore] = useState<ExamScore | null>(null);
  const [deadline] = useState(() => Date.now() + spec.minutes * 60_000);
  const [left, setLeft] = useState(spec.minutes * 60);
  const question = questions[index];

  const finish = () => {
    const result = scoreExam(questions, answers);
    setScore(result);
    const { correct, total, sections, passed } = result;
    finishExam(spec.id, { correct, total, sections, passed });
    logAnswers(
      questions.map((q, i) => ({
        question: q,
        correct: answers[i] === q.answer,
      })),
    );
  };

  useEffect(() => {
    if (score) return;
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deadline, score]);

  useEffect(() => {
    if (left === 0 && !score) finish();
    // finish reads the latest answers when the clock reaches zero.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  if (score) {
    return (
      <>
        <section className="card panel" role="status" aria-label="Exam result">
          <h2>
            {score.correct} of {score.total}
          </h2>
          <p>{verdict(score)}</p>
          <ul className="section-bars">
            {score.sections.map((s) => (
              <li key={s.section}>
                <span>{SECTION_LABEL[s.section]}</span>
                <ProgressBar value={s.correct} max={s.total} label={SECTION_LABEL[s.section]} />
                <span className="mono">
                  {s.correct}/{s.total}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Corrections</h2>
          {questions.map((q, i) =>
            answers[i] === q.answer ? null : (
              <article key={q.id} className="card panel">
                <QuestionBody question={q} />
                <Choices question={q} picked={answers[i] ?? null} reveal onPick={() => undefined} />
                <p>{q.explanation}</p>
              </article>
            ),
          )}
        </section>
      </>
    );
  }

  if (!question) return null;
  const answered = answers.filter((a) => a !== null).length;
  return (
    <>
      <div className="exam-bar">
        <span role="timer" className="mono">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </span>
        <span className="small">
          {answered} of {questions.length} answered
        </span>
      </div>
      <article className="card panel">
        <p className="label">
          {index + 1}. {SECTION_LABEL[question.section]}
        </p>
        <QuestionBody question={question} />
        <Choices
          question={question}
          picked={answers[index] ?? null}
          reveal={false}
          onPick={(c) => setAnswers(answers.map((a, i) => (i === index ? c : a)))}
        />
        <div className="row">
          <button
            type="button"
            className="btn"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn"
            disabled={index + 1 === questions.length}
            onClick={() => setIndex(index + 1)}
          >
            Next
          </button>
        </div>
      </article>
      <div className="q-nav">
        {questions.map((q, i) => (
          <button
            key={q.id}
            type="button"
            className={answers[i] === null ? 'chip' : 'chip on'}
            aria-current={i === index ? 'step' : undefined}
            onClick={() => setIndex(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {confirm ? (
        <div className="card">
          <p>{questions.length - answered} unanswered. Score it now?</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => setConfirm(false)}>
              Keep going
            </button>
            <button type="button" className="btn primary" onClick={finish}>
              Finish and score
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn primary wide" onClick={() => setConfirm(true)}>
          Finish exam
        </button>
      )}
    </>
  );
}

export function ExamPage({ id }: { id: string }) {
  const access = useAccess();
  const bank = useBank();
  const spec = examSpec(id);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  if (!spec) {
    return (
      <Page title="Exam not found" back={{ name: 'test' }}>
        <p>That exam does not exist.</p>
      </Page>
    );
  }
  const open = access.edition === 'open' || access.isPro;
  return (
    <Page title={spec.title} back={{ name: 'test' }}>
      {!open ? (
        <Locked what="Practice exams" />
      ) : questions ? (
        <Sitting spec={spec} questions={questions} />
      ) : (
        <section className="card">
          <p>
            {spec.minutes} minutes across vocabulary, grammar, reading and listening. No feedback
            until the end.
          </p>
          <p className="muted small">
            This is practice built from this course, not an official JLPT paper or score.
          </p>
          <button
            type="button"
            className="btn primary"
            onClick={() => setQuestions(buildExam(spec, bank))}
          >
            Start the exam
          </button>
        </section>
      )}
    </Page>
  );
}
