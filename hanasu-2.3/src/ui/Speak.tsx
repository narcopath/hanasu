import { useState } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { DIALOGUES, unitById } from '../content';
import type { Dialogue } from '../domain/types';
import { canSpeak, speak } from '../services/speech';
import { Link, Page, SayPanel } from './components';
import { Locked } from './Pricing';

export function SpeakHub() {
  const { data } = useProgress();
  const access = useAccess();
  return (
    <Page title="Speak" kicker="Output practice">
      <div className="decks">
        <Link to={{ name: 'build' }} className="deck">
          <span className="deck-glyph jp" aria-hidden="true">
            文
          </span>
          <span className="deck-name">
            <b>Sentence builder</b>
            <span className="muted small">Make your own sentences</span>
          </span>
        </Link>
        <Link to={{ name: 'dojo' }} className="deck">
          <span className="deck-glyph jp" aria-hidden="true">
            あ
          </span>
          <span className="deck-name">
            <b>Kana Dojo</b>
            <span className="muted small">Read kana fast</span>
          </span>
        </Link>
      </div>
      <section>
        <h2>Conversations</h2>
        <p className="muted small">
          Scripted role-plays. Try them once reading the line, then again from English only.
        </p>
        <div className="list">
          {DIALOGUES.map((d) => {
            const r = data.dialogues[d.id];
            return (
              <Link key={d.id} to={{ name: 'dialogue', id: d.id }} className="list-row">
                <span>
                  <b>{d.title}</b>
                  <br />
                  <span className="muted small">{unitById(d.unit)?.level}</span>
                </span>
                <span className="tag">
                  {!access.unitOpen(d.unit) ? 'Pro' : r ? `Best ${r.bestClear}/${r.total}` : 'New'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </Page>
  );
}

function Play({ dialogue }: { dialogue: Dialogue }) {
  const { data, finishDialogue } = useProgress();
  const [index, setIndex] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [recall, setRecall] = useState(false);
  const [peek, setPeek] = useState(false);
  const line = dialogue.lines[index];
  const rate = data.settings.speechRate;
  const total = dialogue.lines.filter((l) => l.speaker === 'you').length;
  const clear = marks.filter(Boolean).length;

  const advance = (next: boolean[]) => {
    setMarks(next);
    setPeek(false);
    if (index + 1 >= dialogue.lines.length) {
      finishDialogue(dialogue.id, next.filter(Boolean).length, total);
    }
    setIndex(index + 1);
  };

  if (!line) {
    return (
      <section className="card center">
        <h2>
          {clear} of {total} lines clear
        </h2>
        <p className="muted">
          {clear === total
            ? 'Next, run it again from English only.'
            : 'Listen to the lines you missed, then run it again.'}
        </p>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setIndex(0);
            setMarks([]);
          }}
        >
          Run it again
        </button>
      </section>
    );
  }

  const you = line.speaker === 'you';
  const hidden = you && recall && !peek;

  return (
    <>
      <label className="toggle">
        <input type="checkbox" checked={recall} onChange={(e) => setRecall(e.target.checked)} />
        From English only
      </label>
      <ol className="transcript">
        {dialogue.lines.slice(0, index).map((l, i) => (
          <li key={i} className={l.speaker === 'you' ? 'line you' : 'line'}>
            <span className="who">{l.speaker}</span>
            <span className="jp">{l.jp}</span>
          </li>
        ))}
      </ol>
      <article className="card detail">
        <p className="label">{you ? 'Your turn' : 'They say'}</p>
        {!hidden && (
          <>
            <p className="q-sentence jp" lang="ja">
              {line.jp}
            </p>
            <p className="jp muted">{line.kana}</p>
            {data.settings.showRomaji && <p className="romaji">{line.romaji}</p>}
          </>
        )}
        <p className="meaning">{line.en}</p>
        <div className="row">
          {hidden ? (
            <button type="button" className="btn" onClick={() => setPeek(true)}>
              Show the line
            </button>
          ) : (
            canSpeak && (
              <button type="button" className="btn" onClick={() => speak(line.kana, rate)}>
                Listen
              </button>
            )
          )}
        </div>
        {you ? (
          <>
            <SayPanel key={index} target={{ jp: line.jp, kana: line.kana }} />
            <div className="row">
              <button type="button" className="btn" onClick={() => advance([...marks, false])}>
                Not yet
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={() => advance([...marks, true])}
              >
                I said it clearly
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn primary" onClick={() => advance(marks)}>
            Reply
          </button>
        )}
      </article>
    </>
  );
}

export function DialoguePage({ id }: { id: string }) {
  const access = useAccess();
  const dialogue = DIALOGUES.find((d) => d.id === id);
  if (!dialogue) {
    return (
      <Page title="Not found" back={{ name: 'speak' }}>
        <p>That role-play does not exist.</p>
      </Page>
    );
  }
  return (
    <Page title={dialogue.title} kicker={dialogue.titleJp} back={{ name: 'speak' }}>
      <p className="lead">{dialogue.scene}</p>
      {access.unitOpen(dialogue.unit) ? (
        <Play key={id} dialogue={dialogue} />
      ) : (
        <Locked what="This role-play" />
      )}
    </Page>
  );
}
