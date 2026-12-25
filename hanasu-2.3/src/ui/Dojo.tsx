import { useCallback, useEffect, useState } from 'react';
import { useProgress } from '../app/store';
import { HIRAGANA, KATAKANA } from '../content';
import { DOJO_ROUND, DOJO_SECONDS, buildRound, dojoPool, dojoVerdict } from '../domain/dojo';
import type { DojoLevel, DojoQuestion, DojoScript } from '../domain/dojo';
import { Page, ProgressBar } from './components';

const ALL_KANA = [...HIRAGANA, ...KATAKANA];

const SCRIPTS: { id: DojoScript; label: string }[] = [
  { id: 'hiragana', label: 'Hiragana' },
  { id: 'katakana', label: 'Katakana' },
  { id: 'both', label: 'Both' },
];
const LEVELS: { id: DojoLevel; label: string }[] = [
  { id: 'basic', label: 'Basic' },
  { id: 'dakuten', label: '+ Dakuten' },
  { id: 'all', label: 'Everything' },
];

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div>
      <p className="label">{legend}</p>
      <div className="modes" role="group" aria-label={legend}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface Answered {
  picked: string | null;
}

function Playing({
  round,
  timed,
  onDone,
}: {
  round: DojoQuestion[];
  timed: boolean;
  onDone: (correct: number, missed: DojoQuestion[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [missed, setMissed] = useState<DojoQuestion[]>([]);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const question = round[index];

  const next = useCallback(
    (nextCorrect: number, nextMissed: DojoQuestion[]) => {
      if (index + 1 >= round.length) {
        onDone(nextCorrect, nextMissed);
        return;
      }
      setIndex(index + 1);
      setAnswered(null);
    },
    [index, onDone, round.length],
  );

  const choose = useCallback(
    (picked: string | null) => {
      if (!question || answered) return;
      if (picked === question.answer) {
        setCorrect(correct + 1);
        next(correct + 1, missed);
      } else {
        setMissed([...missed, question]);
        setAnswered({ picked });
      }
    },
    [answered, correct, missed, next, question],
  );

  useEffect(() => {
    if (!timed || answered) return;
    const timer = window.setTimeout(() => choose(null), DOJO_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [timed, answered, choose, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !question) return;
      if (answered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next(correct, missed);
        }
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= question.choices.length) choose(question.choices[n - 1] ?? null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, choose, correct, missed, next, question]);

  if (!question) return null;
  return (
    <Page title="Kana Dojo" kicker={`${index + 1} of ${round.length}`} back={{ name: 'speak' }}>
      <ProgressBar value={index} max={round.length} label="Round progress" />
      <article className="card quiz dojo-card">
        <p className="label">What sound is this?</p>
        <p className="dojo-kana jp" lang="ja">
          {question.char}
        </p>
        {timed && (
          <div className="timebar" aria-hidden="true">
            <div
              key={index}
              className={answered ? 'paused' : undefined}
              style={{ animationDuration: `${DOJO_SECONDS}s` }}
            />
          </div>
        )}
        <div className="dojo-choices">
          {question.choices.map((c, i) => {
            const state = !answered
              ? undefined
              : c === question.answer
                ? 'right'
                : c === answered.picked
                  ? 'wrong'
                  : 'dim';
            return (
              <button
                key={c}
                type="button"
                className={state ? `btn ${state}` : 'btn'}
                disabled={answered !== null}
                onClick={() => choose(c)}
              >
                <span className="keycap" aria-hidden="true">
                  {i + 1}
                </span>
                {c}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="feedback bad" role="status">
            <p>
              {answered.picked === null ? 'Time is up.' : 'Not quite.'}{' '}
              <span className="jp" lang="ja">
                {question.char}
              </span>{' '}
              is <b>{question.answer}</b>.
            </p>
            <button type="button" className="btn primary" onClick={() => next(correct, missed)}>
              Next
            </button>
          </div>
        )}
      </article>
      <p className="hint">Keys 1 to 4 answer. Enter moves on after a miss.</p>
    </Page>
  );
}

export function KanaDojo() {
  const { finishGame } = useProgress();
  const [script, setScript] = useState<DojoScript>('hiragana');
  const [level, setLevel] = useState<DojoLevel>('basic');
  const [timed, setTimed] = useState(true);
  const [round, setRound] = useState<DojoQuestion[] | null>(null);
  const [result, setResult] = useState<{
    correct: number;
    missed: DojoQuestion[];
  } | null>(null);

  const start = () => {
    setResult(null);
    setRound(buildRound(dojoPool(ALL_KANA, script, level), DOJO_ROUND));
  };

  const done = useCallback(
    (correct: number, missed: DojoQuestion[]) => {
      finishGame(correct, DOJO_ROUND);
      setResult({ correct, missed });
      setRound(null);
    },
    [finishGame],
  );

  if (round)
    return (
      <Playing key={round.map((q) => q.char).join('')} round={round} timed={timed} onDone={done} />
    );

  return (
    <Page title="Kana Dojo" kicker="Drill" back={{ name: 'speak' }}>
      {result && (
        <div className="card center" role="status">
          <p className="label">Round complete</p>
          <h2>
            {result.correct} of {DOJO_ROUND}
          </h2>
          <p className="muted">{dojoVerdict(result.correct, DOJO_ROUND)}</p>
          {result.missed.length > 0 && (
            <ul className="chips" aria-label="Missed kana">
              {result.missed.map((q) => (
                <li key={q.char} className="chip">
                  <span className="jp" lang="ja">
                    {q.char}
                  </span>
                  <span className="muted small">{q.answer}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <section className="card form">
        <Choice legend="Script" options={SCRIPTS} value={script} onChange={setScript} />
        <Choice legend="Kana" options={LEVELS} value={level} onChange={setLevel} />
        <Choice
          legend="Pace"
          options={[
            { id: 'timed', label: `Timed ${DOJO_SECONDS}s` },
            { id: 'relaxed', label: 'Relaxed' },
          ]}
          value={timed ? 'timed' : 'relaxed'}
          onChange={(v) => setTimed(v === 'timed')}
        />
        <button type="button" className="btn primary" onClick={start}>
          {result ? 'Another round' : 'Start a round'}
        </button>
        <p className="hint">
          Each round is {DOJO_ROUND} different sounds. Speed builds the reflex that reading a menu
          or a sign needs.
        </p>
      </section>
    </Page>
  );
}
