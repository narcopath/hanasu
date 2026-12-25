import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { HIRAGANA, ITEM_BY_ID, KANJI, KATAKANA, unitById } from '../content';
import { writeRound } from '../domain/write';
import type { Grade, StudyItem } from '../domain/types';
import { Page, Rating } from './components';

const SETS = ['Hiragana', 'Katakana', 'N5 kanji', 'N4 kanji'] as const;
type SetName = (typeof SETS)[number];

function Pad({ answer }: { answer: string | null }) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const drawing = useRef(false);

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 300;
    const y = ((e.clientY - box.top) / box.height) * 300;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };

  return (
    <>
      <svg
        className="pad"
        viewBox="0 0 300 300"
        role="img"
        aria-label="Writing pad"
        onPointerDown={(e) => {
          drawing.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = point(e);
          setStrokes((s) => [...s, `M ${p} L ${p}`]);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const p = point(e);
          setStrokes((s) => [...s.slice(0, -1), `${s[s.length - 1]} L ${p}`]);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      >
        <g className="guide">
          <rect x="1" y="1" width="298" height="298" />
          <path d="M150 0V300M0 150H300" />
        </g>
        {answer && (
          <text
            className="pad-answer"
            x="150"
            y="160"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="220"
          >
            {answer}
          </text>
        )}
        <g className="ink">
          {strokes.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </svg>
      <button type="button" className="btn small" onClick={() => setStrokes([])}>
        Clear
      </button>
    </>
  );
}

export function WritePage() {
  const { data, review } = useProgress();
  const access = useAccess();
  const [set, setSet] = useState<SetName>('Hiragana');
  const [round, setRound] = useState<StudyItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);

  const ids =
    set === 'Hiragana' || set === 'Katakana'
      ? (set === 'Hiragana' ? HIRAGANA : KATAKANA)
          .filter((k) => k.group !== 'yoon')
          .map((k) => k.id)
      : KANJI.filter(
          (k) => unitById(k.unit)?.level === set.slice(0, 2) && access.unitOpen(k.unit),
        ).map((k) => k.id);
  const pool = ids.flatMap((i) => ITEM_BY_ID.get(i) ?? []);
  const item = round?.[index];

  const rate = (grade: Grade) => {
    if (!item) return;
    review(item.id, grade);
    setIndex(index + 1);
    setShown(false);
  };

  return (
    <Page title="Writing" kicker="Write from memory" back={{ name: 'units' }}>
      {round && item ? (
        <article className="card writer">
          <p className="label">
            {index + 1} of {round.length}
          </p>
          <p className="meaning">{item.kind === 'kana' ? item.romaji : item.meaning}</p>
          <p className="muted small">
            {item.kind === 'kana' ? (
              `${set} for this sound`
            ) : (
              <span className="jp">{item.reading}</span>
            )}
          </p>
          <Pad key={item.id} answer={shown ? item.front : null} />
          {shown ? (
            <Rating id={item.id} onRate={rate} />
          ) : (
            <button type="button" className="btn primary" onClick={() => setShown(true)}>
              Show the answer
            </button>
          )}
        </article>
      ) : (
        <section className="card">
          <div className="modes" role="group" aria-label="Character set">
            {SETS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={set === s}
                onClick={() => {
                  setSet(s);
                  setRound(null);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="muted">{pool.length} characters in this set</p>
          <button
            type="button"
            className="btn primary"
            disabled={pool.length === 0}
            onClick={() => {
              setRound(writeRound(pool, data.srs, Date.now()));
              setIndex(0);
              setShown(false);
            }}
          >
            Start a round
          </button>
        </section>
      )}
    </Page>
  );
}
