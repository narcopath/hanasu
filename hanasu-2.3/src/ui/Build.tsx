import { useMemo, useState } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { FRAMES } from '../content/frames';
import type { Frame } from '../content/frames';
import { compose, diagnose, distractors, matchesTyped } from '../domain/builder';
import type { Diagnosis, Sentence } from '../domain/builder';
import { shuffle } from '../domain/queue';
import { canSpeak, speak } from '../services/speech';
import { Page, SayPanel } from './components';

const ROUND = 5;

function Spoken({ sentence }: { sentence: Sentence }) {
  const { data } = useProgress();
  return (
    <>
      <p className="q-sentence jp" lang="ja">
        {sentence.jp}
      </p>
      <p className="jp muted">{sentence.kana}</p>
      {data.settings.showRomaji && <p className="romaji">{sentence.romaji}</p>}
      {canSpeak && (
        <button
          type="button"
          className="btn"
          onClick={() => speak(sentence.kana, data.settings.speechRate)}
        >
          Listen
        </button>
      )}
      <SayPanel key={sentence.jp} target={{ jp: sentence.jp, kana: sentence.kana }} />
    </>
  );
}

function Explore({ frame }: { frame: Frame }) {
  const [picks, setPicks] = useState<number[]>(() => frame.slots.map(() => 0));
  const sentence = compose(frame, picks);
  return (
    <article className="card detail">
      {frame.slots.map((slot, i) => (
        <div key={slot.label}>
          <p className="label">{slot.label}</p>
          <div className="chips">
            {slot.words.map((word, j) => (
              <button
                key={word.jp}
                type="button"
                className={picks[i] === j ? 'chip on' : 'chip'}
                aria-pressed={picks[i] === j}
                onClick={() => setPicks(picks.map((p, k) => (k === i ? j : p)))}
              >
                <span className="jp">{word.jp}</span> {word.en}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="meaning">{sentence.en}</p>
      <Spoken sentence={sentence} />
      <p className="hint">{frame.rule}</p>
    </article>
  );
}

function Challenge({ frame }: { frame: Frame }) {
  const { finishGame } = useProgress();
  const prompts = useMemo(
    () =>
      Array.from({ length: ROUND }, () => {
        const picks = frame.slots.map((s) => Math.floor(Math.random() * s.words.length));
        const target = compose(frame, picks);
        const tiles = shuffle([...target.chunks.map((c) => c.jp), ...distractors(frame, target)]);
        return { target, tiles };
      }),
    [frame],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<Diagnosis | null>(null);
  const [right, setRight] = useState(0);
  const prompt = prompts[index];

  if (!prompt) {
    return (
      <section className="card center">
        <h2>
          {right} of {ROUND} built
        </h2>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setIndex(0);
            setRight(0);
          }}
        >
          Another round
        </button>
      </section>
    );
  }

  const { target, tiles } = prompt;
  const check = () => {
    const attempt = picked.map((i) => tiles[i] ?? '');
    const outcome = typed.trim()
      ? matchesTyped(target, typed)
        ? { correct: true, notes: [] }
        : { correct: false, notes: [frame.rule] }
      : diagnose(frame, target, attempt);
    setResult(outcome);
    if (outcome.correct) setRight(right + 1);
  };
  const next = () => {
    if (index + 1 >= ROUND) finishGame(right, ROUND);
    setIndex(index + 1);
    setPicked([]);
    setTyped('');
    setResult(null);
  };

  return (
    <article className="card detail">
      <p className="label">
        {index + 1} of {ROUND}. Say it first, then build it
      </p>
      <p className="meaning">{target.en}</p>
      <div className="answer-line jp" aria-label="Your sentence">
        {picked.map((i, n) => (
          <button
            key={i}
            type="button"
            className="btn small jp"
            disabled={result !== null}
            onClick={() => setPicked(picked.filter((_, k) => k !== n))}
          >
            {tiles[i]}
          </button>
        ))}
      </div>
      <div className="options">
        {tiles.map((tile, i) => (
          <button
            key={i}
            type="button"
            className="btn jp"
            disabled={result !== null || picked.includes(i)}
            onClick={() => setPicked([...picked, i])}
          >
            {tile}
          </button>
        ))}
      </div>
      <label>
        <span className="label">Or type it (kana or romaji)</span>
        <input
          type="text"
          value={typed}
          disabled={result !== null}
          onChange={(e) => setTyped(e.target.value)}
        />
      </label>
      {result === null ? (
        <button
          type="button"
          className="btn primary"
          disabled={picked.length === 0 && !typed.trim()}
          onClick={check}
        >
          Check
        </button>
      ) : (
        <div className={result.correct ? 'feedback good' : 'feedback bad'} role="status">
          <b>{result.correct ? 'Correct. Now say it aloud.' : 'Not quite.'}</b>
          {result.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
          <Spoken sentence={target} />
          <button type="button" className="btn primary" onClick={next}>
            Next
          </button>
        </div>
      )}
    </article>
  );
}

export function BuildPage() {
  const access = useAccess();
  const frames = FRAMES.filter((f) => access.unitOpen(f.unit));
  const [id, setId] = useState(frames[0]?.id ?? '');
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore');
  const frame = frames.find((f) => f.id === id);
  return (
    <Page title="Sentence builder" kicker="Make your own sentences" back={{ name: 'speak' }}>
      <label>
        <span className="label">Pattern</span>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {frames.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title}
            </option>
          ))}
        </select>
      </label>
      <div className="modes" role="group" aria-label="Mode">
        <button type="button" aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>
          Explore
        </button>
        <button
          type="button"
          aria-pressed={mode === 'challenge'}
          onClick={() => setMode('challenge')}
        >
          Challenge
        </button>
      </div>
      {frame &&
        (mode === 'explore' ? (
          <Explore key={id} frame={frame} />
        ) : (
          <Challenge key={id} frame={frame} />
        ))}
    </Page>
  );
}
