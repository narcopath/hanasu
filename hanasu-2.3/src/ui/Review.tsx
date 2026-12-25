import { useCallback, useEffect, useState } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { ITEMS, ITEM_BY_ID, KIND_LABEL } from '../content';
import { splitMoras } from '../domain/mora';
import { pickDue, pickNew } from '../domain/queue';
import type { Grade, ItemKind, StudyItem } from '../domain/types';
import { canSpeak, speak } from '../services/speech';
import { Link, Page, Rating, SayPanel } from './components';

const NEW_KINDS: readonly ItemKind[] = ['phrase', 'vocab', 'kanji', 'kana'];

interface Card {
  item: StudyItem;
  fresh: boolean;
}

function Session({ cards, onExit }: { cards: Card[]; onExit: () => void }) {
  const { data, review, setSettings } = useProgress();
  const [queue, setQueue] = useState(cards);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [hint, setHint] = useState(false);
  const [missed, setMissed] = useState<StudyItem[]>([]);
  const card = queue[index];
  const mode = data.settings.drillMode;
  const rate = data.settings.speechRate;
  const revealed = shown || (card?.fresh ?? false);

  const onRate = useCallback(
    (grade: Grade) => {
      if (!card) return;
      review(card.item.id, grade);
      if (grade === 0) {
        // Error correction: a missed card returns at the end of the same session.
        setQueue((q) => [...q, { item: card.item, fresh: false }]);
        setMissed((m) => (m.includes(card.item) ? m : [...m, card.item]));
      }
      setIndex((i) => i + 1);
      setShown(false);
      setHint(false);
    },
    [card, review],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === ' ' && !revealed) {
        e.preventDefault();
        setShown(true);
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        onRate((Number(e.key) - 1) as Grade);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, revealed, onRate]);

  if (!card) {
    return (
      <section className="card center">
        <h2>Session complete</h2>
        {missed.length > 0 && (
          <p className="muted">
            Worth another look tomorrow:{' '}
            <span className="jp">{missed.map((i) => i.front).join('、')}</span>
          </p>
        )}
        <p className="muted small">
          Sleep is when today&apos;s material settles. Test yourself on it again tomorrow.
        </p>
        <div className="row">
          <button type="button" className="btn" onClick={onExit}>
            Back to review
          </button>
          <Link to={{ name: 'build' }} className="btn primary">
            Use it in a sentence
          </Link>
        </div>
      </section>
    );
  }

  const { item } = card;
  const speakable = item.kind === 'phrase' || item.kind === 'vocab';
  // Kana and kanji are recognition cards; words and phrases are produced from meaning or sound.
  const fromScript = item.kind === 'kana' || item.kind === 'kanji';

  return (
    <>
      <div className="modes" role="group" aria-label="Prompt style">
        <button
          type="button"
          aria-pressed={mode === 'say'}
          onClick={() => setSettings({ drillMode: 'say' })}
        >
          Say it
        </button>
        <button
          type="button"
          aria-pressed={mode === 'hear'}
          onClick={() => setSettings({ drillMode: 'hear' })}
        >
          Hear it
        </button>
      </div>
      <p className="muted small mono">
        {index + 1} / {queue.length}
      </p>
      <article className="card detail">
        {card.fresh && <p className="hint">New. Read it, listen, say it twice, then rate.</p>}
        {!revealed && (
          <>
            {fromScript ? (
              <p className="big jp">{item.front}</p>
            ) : mode === 'say' ? (
              <>
                <p className="label">Say this in Japanese</p>
                <p className="meaning">{item.meaning}</p>
              </>
            ) : (
              <>
                <p className="label">What does it mean?</p>
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => speak(item.speak, rate)}
                >
                  Play
                </button>
              </>
            )}
            {speakable && mode === 'say' && (
              <SayPanel key={item.id} target={{ jp: item.front, kana: item.reading }} />
            )}
            {speakable &&
              (hint ? (
                <p className="clue jp">Starts with {splitMoras(item.reading)[0]}</p>
              ) : (
                <button type="button" className="btn ghost small" onClick={() => setHint(true)}>
                  Hint
                </button>
              ))}
            <button type="button" className="btn primary wide" onClick={() => setShown(true)}>
              Show answer
            </button>
          </>
        )}
        {revealed && (
          <>
            <p className="big jp" lang="ja">
              {item.front}
            </p>
            {item.reading !== item.front && <p className="reading jp">{item.reading}</p>}
            {data.settings.showRomaji && <p className="romaji">{item.romaji}</p>}
            <p className="meaning">{item.meaning}</p>
            {canSpeak && (
              <div className="row">
                <button type="button" className="btn" onClick={() => speak(item.speak, rate)}>
                  Listen
                </button>
                <button type="button" className="btn" onClick={() => speak(item.speak, rate * 0.6)}>
                  Slow
                </button>
              </div>
            )}
            {speakable && (
              <SayPanel key={`${item.id}-after`} target={{ jp: item.front, kana: item.reading }} />
            )}
            <Rating id={item.id} onRate={onRate} />
          </>
        )}
      </article>
    </>
  );
}

export function ReviewPage() {
  const { data } = useProgress();
  const access = useAccess();
  const [cards, setCards] = useState<Card[] | null>(null);
  const due = pickDue(ITEM_BY_ID, data.srs, Date.now()).filter((i) => access.unitOpen(i.unit));
  const open = ITEMS.filter((i) => access.unitOpen(i.unit));

  return (
    <Page title="Review" kicker="Recall before you look">
      {cards ? (
        <Session cards={cards} onExit={() => setCards(null)} />
      ) : (
        <>
          <section className="card">
            <h2>Due now</h2>
            {due.length > 0 ? (
              <button
                type="button"
                className="btn primary wide"
                onClick={() => setCards(due.map((item) => ({ item, fresh: false })))}
              >
                Review {due.length} due
              </button>
            ) : (
              <p className="muted">Nothing is due. Learn something new below.</p>
            )}
          </section>
          <section>
            <h2>Learn new</h2>
            <div className="decks">
              {NEW_KINDS.map((kind) => {
                const next = pickNew(open, data.srs, kind, data.settings.newPerSession);
                return (
                  <button
                    key={kind}
                    type="button"
                    className="deck"
                    disabled={next.length === 0}
                    onClick={() => setCards(next.map((item) => ({ item, fresh: true })))}
                  >
                    <span className="deck-name">
                      <b>{KIND_LABEL[kind]}</b>
                      <span className="muted small">{next.length} new</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </Page>
  );
}
