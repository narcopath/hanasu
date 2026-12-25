import { useState } from 'react';
import { useProgress } from '../app/store';
import { LEVELS, READINGS, readingById } from '../content';
import { plainLine, spokenLine } from '../content/readings';
import { readingQuestions } from '../domain/quiz';
import type { Question, Reading, Segment } from '../domain/types';
import { canSpeak, speak } from '../services/speech';
import { useBank, useReadingOpen } from './bank';
import { Link, Page } from './components';
import { Locked } from './Pricing';
import { QuizRun } from './Question';

export function ReadHub() {
  const open = useReadingOpen();
  return (
    <Page title="Read" kicker="Graded passages">
      {LEVELS.filter((l) => l.status === 'available').map((l) => (
        <section key={l.level}>
          <h2>{l.level}</h2>
          <div className="list">
            {READINGS.filter((r) => r.level === l.level).map((r) => (
              <Link key={r.id} to={{ name: 'passage', id: r.id }} className="list-row">
                <span>
                  <b className="jp">{r.title}</b>
                  <br />
                  <span className="muted small">{r.titleEn}</span>
                </span>
                <span className="tag">{open(r.id) ? r.genre : 'Pro'}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </Page>
  );
}

function Passage({ reading }: { reading: Reading }) {
  const { data, finishQuiz } = useProgress();
  const bank = useBank();
  const [furigana, setFurigana] = useState(true);
  const [translation, setTranslation] = useState(false);
  const [gloss, setGloss] = useState<Segment | null>(null);
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [score, setScore] = useState('');
  const rate = data.settings.speechRate;

  return (
    <>
      <div className="row reader-tools">
        <button
          type="button"
          className="chip"
          aria-pressed={furigana}
          onClick={() => setFurigana(!furigana)}
        >
          Furigana
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={translation}
          onClick={() => setTranslation(!translation)}
        >
          Translation
        </button>
        {canSpeak && (
          <button
            type="button"
            className="chip"
            onClick={() => speak(reading.lines.map(spokenLine).join(' '), rate)}
          >
            Play all
          </button>
        )}
      </div>
      <div className="card panel reader">
        {reading.lines.map((line, i) => (
          <div key={i}>
            <p className="reader-line jp" lang="ja">
              {line.map((seg, j) => (
                <button key={j} type="button" className="seg" onClick={() => setGloss(seg)}>
                  {furigana && seg.r && seg.r !== seg.t && /[\u4e00-\u9fff]/.test(seg.t) ? (
                    <ruby>
                      {seg.t}
                      <rt>{seg.r}</rt>
                    </ruby>
                  ) : (
                    seg.t
                  )}
                </button>
              ))}
              {canSpeak && (
                <button
                  type="button"
                  className="btn ghost small"
                  aria-label={`Play line: ${plainLine(line)}`}
                  onClick={() => speak(spokenLine(line), rate)}
                >
                  Play
                </button>
              )}
            </p>
            {translation && <p className="muted small">{reading.en[i]}</p>}
          </div>
        ))}
      </div>
      <p className="gloss" aria-live="polite">
        {gloss
          ? `${gloss.t}${gloss.r ? ` (${gloss.r})` : ''} — ${gloss.g ?? 'no note'}`
          : 'Tap a word for its meaning.'}
      </p>
      {quiz ? (
        <section>
          <h2>Check your understanding</h2>
          {score ? (
            <p role="status">{score}</p>
          ) : (
            <QuizRun
              questions={quiz}
              onFinish={(results) => {
                const n = results.filter(Boolean).length;
                finishQuiz(n);
                setScore(`${n} of ${results.length} correct.`);
              }}
            />
          )}
        </section>
      ) : (
        <button
          type="button"
          className="btn primary"
          onClick={() =>
            setQuiz(readingQuestions({ ...bank, readings: [reading] }, {}, Math.random))
          }
        >
          Check understanding
        </button>
      )}
    </>
  );
}

export function PassagePage({ id }: { id: string }) {
  const open = useReadingOpen();
  const reading = readingById(id);
  if (!reading) {
    return (
      <Page title="Not found" back={{ name: 'read' }}>
        <p>That passage does not exist.</p>
      </Page>
    );
  }
  return (
    <Page
      title={reading.title}
      kicker={`${reading.level} · ${reading.titleEn}`}
      back={{ name: 'read' }}
    >
      {open(id) ? <Passage key={id} reading={reading} /> : <Locked what="This passage" />}
    </Page>
  );
}
