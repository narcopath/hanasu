import { useMemo, useState } from 'react';
import { nextLesson, PASS_MARK } from '../app/stats';
import { useProgress } from '../app/store';
import { GRAMMAR } from '../content';
import { shuffle } from '../domain/queue';
import type { Exercise, Example } from '../domain/types';
import { canSpeak, speak } from '../services/speech';
import { useAccess } from '../app/license';
import { Link, Page } from './components';
import { Locked } from './Pricing';

function ExampleRow({
  example,
  rate,
  showRomaji,
}: {
  example: Example;
  rate: number;
  showRomaji: boolean;
}) {
  return (
    <li className="example">
      <div>
        <p className="jp ex-jp" lang="ja">
          {example.jp}
        </p>
        <p className="jp muted small" lang="ja">
          {example.kana}
        </p>
        {showRomaji && <p className="romaji small">{example.romaji}</p>}
        <p>{example.en}</p>
      </div>
      {canSpeak && (
        <button
          type="button"
          className="btn small"
          onClick={() => speak(example.kana, rate)}
          aria-label={`Listen: ${example.en}`}
        >
          Listen
        </button>
      )}
    </li>
  );
}

function shuffledTiles(tiles: string[]): string[] {
  for (let i = 0; i < 6; i++) {
    const s = shuffle(tiles);
    if (s.join('|') !== tiles.join('|')) return s;
  }
  return shuffle(tiles);
}

function ExerciseView({
  exercise,
  onDone,
}: {
  exercise: Exercise;
  onDone: (correct: boolean) => void;
}) {
  const options = useMemo(
    () => (exercise.type === 'choice' ? shuffle(exercise.options) : []),
    [exercise],
  );
  const tiles = useMemo(
    () => (exercise.type === 'build' ? shuffledTiles(exercise.tiles) : []),
    [exercise],
  );
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);

  const finish = (ok: boolean) => setResult(ok);

  return (
    <div className="card quiz">
      <p className="label">
        {exercise.type === 'choice' ? 'Choose the answer' : 'Put the words in order'}
      </p>
      <p className="prompt jp" lang="ja">
        {exercise.prompt}
      </p>

      {exercise.type === 'choice' ? (
        <div className="options">
          {options.map((o) => {
            const isAnswer = o === exercise.options[exercise.answer];
            const cls = result === null ? 'btn' : isAnswer ? 'btn right' : 'btn dim';
            return (
              <button
                key={o}
                type="button"
                className={cls}
                disabled={result !== null}
                onClick={() => finish(isAnswer)}
              >
                <span className="jp" lang="ja">
                  {o}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="answer-line jp" lang="ja" aria-label="Your sentence">
            {picked.length === 0 ? (
              <span className="muted">Tap the words below</span>
            ) : (
              picked.map((i) => tiles[i]).join(' ')
            )}
          </div>
          <div className="options">
            {tiles.map((t, i) => (
              <button
                key={`${t}-${i}`}
                type="button"
                className="btn jp"
                disabled={result !== null || picked.includes(i)}
                onClick={() => setPicked((p) => [...p, i])}
              >
                {t}
              </button>
            ))}
          </div>
          {result === null && (
            <div className="row">
              <button
                type="button"
                className="btn"
                onClick={() => setPicked([])}
                disabled={picked.length === 0}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn primary"
                disabled={picked.length !== tiles.length}
                onClick={() =>
                  finish(picked.map((i) => tiles[i]).join('') === exercise.tiles.join(''))
                }
              >
                Check
              </button>
            </div>
          )}
          {result === false && (
            <p className="hint jp" lang="ja">
              Answer: {exercise.tiles.join(' ')}
            </p>
          )}
        </>
      )}

      {result !== null && (
        <div className={result ? 'feedback good' : 'feedback bad'} role="status">
          <b>{result ? 'Correct.' : 'Not quite.'}</b> {exercise.explanation}
          <div className="row">
            <button type="button" className="btn primary" onClick={() => onDone(result)}>
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const { data, finishLesson } = useProgress();
  const lesson = GRAMMAR.find((g) => g.id === id);
  const access = useAccess();
  const [step, setStep] = useState<'learn' | 'quiz' | 'done'>('learn');
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [round, setRound] = useState(0);

  if (!lesson) {
    return (
      <Page title="Lesson not found" back={{ name: 'units' }}>
        <p>That lesson does not exist.</p>
      </Page>
    );
  }

  if (!access.unitOpen(lesson.unit)) {
    return (
      <Page title={lesson.title} kicker={lesson.titleJp} back={{ name: 'unit', id: lesson.unit }}>
        <Locked what="This lesson" />
      </Page>
    );
  }

  const total = lesson.exercises.length;
  const best = data.lessons[lesson.id];
  const follow = nextLesson(data, access.unitOpen);

  const answer = (ok: boolean) => {
    const nextCorrect = correct + (ok ? 1 : 0);
    if (index + 1 < total) {
      setCorrect(nextCorrect);
      setIndex(index + 1);
    } else {
      setCorrect(nextCorrect);
      finishLesson(lesson.id, nextCorrect, total);
      setStep('done');
    }
  };

  const restart = () => {
    setIndex(0);
    setCorrect(0);
    setRound((r) => r + 1);
    setStep('quiz');
  };

  return (
    <Page title={lesson.title} kicker={lesson.titleJp} back={{ name: 'unit', id: lesson.unit }}>
      {step === 'learn' && (
        <>
          <p className="lead">{lesson.summary}</p>
          <section>
            <h2>How it works</h2>
            <ul className="bullets">
              {lesson.points.map((p) => (
                <li key={p} className="jp-inline">
                  {p}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Patterns</h2>
            <div className="patterns">
              {lesson.patterns.map((p) => (
                <code key={p} className="jp" lang="ja">
                  {p}
                </code>
              ))}
            </div>
          </section>
          <section>
            <h2>Examples</h2>
            <ul className="examples">
              {lesson.examples.map((e) => (
                <ExampleRow
                  key={e.jp}
                  example={e}
                  rate={data.settings.speechRate}
                  showRomaji={data.settings.showRomaji}
                />
              ))}
            </ul>
          </section>
          <div className="row">
            <button type="button" className="btn primary" onClick={restart}>
              Start the {total} questions
            </button>
            {best && (
              <span className="muted small">
                Best so far: {best.correct} of {best.total}
              </span>
            )}
          </div>
        </>
      )}

      {step === 'quiz' && (
        <>
          <p className="muted small" aria-live="polite">
            Question {index + 1} of {total}
          </p>
          <ExerciseView
            key={`${round}-${index}`}
            exercise={lesson.exercises[index] as Exercise}
            onDone={answer}
          />
        </>
      )}

      {step === 'done' && (
        <div className="card center">
          <p className="label">Result</p>
          <h2>
            {correct} of {total} correct
          </h2>
          <p className="muted">
            {correct / total >= PASS_MARK
              ? 'Passed. Nicely done.'
              : `Aim for ${Math.ceil(PASS_MARK * total)} of ${total} to pass. Read the examples once more and try again.`}
          </p>
          <div className="row center">
            <button type="button" className="btn" onClick={() => setStep('learn')}>
              Review the lesson
            </button>
            <button type="button" className="btn" onClick={restart}>
              Try again
            </button>
            {follow && follow.id !== lesson.id && (
              <Link to={{ name: 'lesson', id: follow.id }} className="btn primary">
                Next lesson
              </Link>
            )}
          </div>
        </div>
      )}
    </Page>
  );
}
