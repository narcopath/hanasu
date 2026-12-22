import { useProgress } from '../app/store';
import { HIRAGANA, KATAKANA } from '../content';
import { strength } from '../domain/srs';
import type { Kana } from '../domain/types';
import { Link, Page, Strength } from './components';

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
          <div className="grid kana">
            {list
              .filter((k) => k.group === g.id)
              .map((k) => (
                <Link key={k.id} to={{ name: 'item', id: k.id }} className="tile kana-tile">
                  <span className="t-main jp">{k.char}</span>
                  <span className="t-en">{k.romaji}</span>
                  <Strength level={strength(data.srs[k.id])} />
                </Link>
              ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
