import { useProgress } from '../app/store';
import { HIRAGANA, KATAKANA } from '../content';
import { MASTERY_LABELS } from '../domain/mastery';
import { strength } from '../domain/srs';
import type { Kana } from '../domain/types';
import { Link, Page } from './components';

/** Gojuon rows are not all five wide: ya, wa and n keep their vowel columns. */
const COLUMN: Record<string, number> = {
  ya: 1,
  yu: 3,
  yo: 5,
  wa: 1,
  を: 5,
  ヲ: 5,
  n: 1,
};

const GROUPS: { id: Kana['group']; title: string; hint: string }[] = [
  { id: 'basic', title: 'Basic sounds', hint: '46 characters. Start here.' },
  {
    id: 'dakuten',
    title: 'Voiced sounds',
    hint: 'Add two small marks (゛ or ゜) to change the consonant.',
  },
  {
    id: 'yoon',
    title: 'Combined sounds',
    hint: 'A small や, ゆ or よ joins the kana before it into one beat.',
  },
];

export function KanaPage({ script }: { script: 'hiragana' | 'katakana' }) {
  const { data } = useProgress();
  const list = script === 'hiragana' ? HIRAGANA : KATAKANA;
  return (
    <Page
      title={script === 'hiragana' ? 'Hiragana' : 'Katakana'}
      kicker="Writing systems"
      back={{ name: 'home' }}
    >
      <div className="chips">
        <Link
          to={{ name: 'kana', script: 'hiragana' }}
          className={script === 'hiragana' ? 'chip on' : 'chip'}
        >
          Hiragana ひらがな
        </Link>
        <Link
          to={{ name: 'kana', script: 'katakana' }}
          className={script === 'katakana' ? 'chip on' : 'chip'}
        >
          Katakana カタカナ
        </Link>
      </div>
      <p className="lead">
        {script === 'hiragana'
          ? 'Hiragana spells native Japanese words and grammar endings.'
          : 'Katakana spells foreign loanwords, names and emphasis.'}{' '}
        Open a character to hear it and add it to your reviews.
      </p>
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2>{g.title}</h2>
          <p className="muted">{g.hint}</p>
          <div className={g.id === 'yoon' ? 'kana-chart three' : 'kana-chart'}>
            {list
              .filter((k) => k.group === g.id)
              .map((k) => {
                const m = strength(data.srs[k.id]);
                const column = COLUMN[k.char] ?? COLUMN[k.romaji];
                return (
                  <Link
                    key={k.id}
                    to={{ name: 'item', id: k.id }}
                    className={`cell-tile m${m}`}
                    column={column}
                  >
                    <span className="glyph jp">{k.char}</span>
                    <span className="tile-en">{k.romaji}</span>
                    <span className="sr-only">{MASTERY_LABELS[m]}</span>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}
    </Page>
  );
}
