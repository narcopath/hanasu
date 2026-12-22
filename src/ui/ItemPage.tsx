import { useState } from 'react';
import { useProgress } from '../app/store';
import { ITEM_BY_ID, KANJI, PHRASES, unitById } from '../content';
import { dueIn } from '../domain/srs';
import type { Grade } from '../domain/types';
import { useAccess } from '../app/license';
import { MoraStrip, Page, Rating, SayPanel, Speak } from './components';
import { Locked } from './Pricing';

export function ItemPage({ id }: { id: string }) {
  const { data, review } = useProgress();
  const [saved, setSaved] = useState('');
  const item = ITEM_BY_ID.get(id);
  const access = useAccess();

  if (!item) {
    return (
      <Page title="Not found" back={{ name: 'home' }}>
        <p>That item does not exist.</p>
      </Page>
    );
  }

  if (!access.unitOpen(item.unit)) {
    return (
      <Page
        title="Pro content"
        back={item.kind === 'kana' ? { name: 'home' } : { name: 'library', kind: item.kind }}
      >
        <Locked what="This item" />
      </Page>
    );
  }

  const phrase = PHRASES.find((p) => p.id === id);
  const kanji = KANJI.find((k) => k.id === id);
  const unit = item.unit ? unitById(item.unit) : undefined;
  const back =
    item.kind === 'kana'
      ? ({ name: 'kana', script: id.startsWith('k:') ? 'katakana' : 'hiragana' } as const)
      : ({ name: 'library', kind: item.kind } as const);
  const canSay = item.kind === 'phrase' || item.kind === 'vocab';

  const onRate = (grade: Grade) => {
    review(id, grade);
    // Read the new state through the same pure function the store used.
    setSaved(
      grade === 0
        ? 'Saved. It will come back in 10 minutes.'
        : 'Saved. It is in your review queue.',
    );
  };
  const state = data.srs[id];

  return (
    <Page
      title={item.meaning}
      kicker={unit ? `${unit.title} · ${unit.titleJp}` : 'Kana'}
      back={back}
    >
      <article className="card detail">
        {phrase && (
          <p>
            <span className="pill">{phrase.register}</span>
          </p>
        )}
        <p className="big jp" lang="ja">
          {item.front}
        </p>
        {item.reading !== item.front && (
          <p className="reading jp" lang="ja">
            {item.reading}
          </p>
        )}
        {data.settings.showRomaji && <p className="romaji">{item.romaji}</p>}
        <p className="meaning">{item.meaning}</p>

        {phrase && <p className="muted">{phrase.note}</p>}

        {kanji && (
          <dl className="readings">
            <div>
              <dt>On’yomi</dt>
              <dd className="jp">{kanji.onyomi.join('、') || '—'}</dd>
            </div>
            <div>
              <dt>Kun’yomi</dt>
              <dd className="jp">{kanji.kunyomi.join('、') || '—'}</dd>
            </div>
            <div>
              <dt>In a word</dt>
              <dd className="jp">
                {kanji.example.jp} ({kanji.example.kana}) · {kanji.example.en}
              </dd>
            </div>
          </dl>
        )}

        {item.kind !== 'kanji' && item.kind !== 'kana' && <MoraStrip kana={item.reading} />}

        <Speak text={item.speak} />
        {canSay && <SayPanel target={{ jp: item.front, kana: item.reading }} />}

        <hr />
        <Rating id={id} onRate={onRate} />
        <p className="muted small" aria-live="polite">
          {saved ||
            (state
              ? `Next review ${dueIn(state.due, Date.now())}.`
              : 'Not in your reviews yet. Rate it to add it.')}
        </p>
      </article>
    </Page>
  );
}
