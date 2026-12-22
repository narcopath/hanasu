import { useMemo, useState } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { GRAMMAR, unitById } from '../content';
import { conjugateAdjective, conjugateVerb, guessGroup, isVerbShape } from '../domain/conjugate';
import type { AdjectiveType, FormRow, VerbGroup } from '../domain/conjugate';
import type { GrammarLesson, Level } from '../domain/types';
import { canSpeak, speak } from '../services/speech';
import { Link, Page } from './components';

type Tab = 'rules' | 'conjugator';
type WordType = 'verb' | AdjectiveType;

const levelOf = (l: GrammarLesson): Level => unitById(l.unit)?.level ?? 'N5';

function matches(l: GrammarLesson, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [l.title, l.titleJp, l.summary, ...l.patterns, ...l.points].some((t) =>
    t.toLowerCase().includes(q),
  );
}

function RulesTab() {
  const access = useAccess();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<'all' | Level>('all');
  const shown = useMemo(
    () => GRAMMAR.filter((l) => (level === 'all' || levelOf(l) === level) && matches(l, query)),
    [level, query],
  );
  return (
    <>
      <div className="filters">
        <label>
          <span className="label">Search</span>
          <input
            type="search"
            value={query}
            placeholder="Pattern, particle or English"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div>
          <p className="label">Level</p>
          <div className="modes" role="group" aria-label="Level">
            {(['all', 'N5', 'N4'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}>
                {l === 'all' ? 'All' : l}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="muted small" role="status">
        {shown.length} of {GRAMMAR.length} grammar points
      </p>
      <ul className="grammar-list">
        {shown.map((l) => {
          const open = access.unitOpen(l.unit);
          return (
            <li key={l.id} className="card">
              <details>
                <summary>
                  <span className="tag">{levelOf(l)}</span> <b>{l.title}</b>{' '}
                  <span className="jp muted" lang="ja">
                    {l.titleJp}
                  </span>
                </summary>
                <div className="stack">
                  <p>{l.summary}</p>
                  <div className="chips" aria-label="Patterns">
                    {l.patterns.map((p) => (
                      <span key={p} className="chip jp" lang="ja">
                        {p}
                      </span>
                    ))}
                  </div>
                  <ul className="points">
                    {l.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <ul className="log-list">
                    {l.examples.slice(0, 3).map((e) => (
                      <li key={e.jp}>
                        <p className="jp" lang="ja">
                          {e.jp}
                        </p>
                        <p className="muted small">{e.en}</p>
                      </li>
                    ))}
                  </ul>
                  {open ? (
                    <Link to={{ name: 'lesson', id: l.id }} className="btn small">
                      Open lesson and exercises
                    </Link>
                  ) : (
                    <span className="tag">Lesson and exercises are part of Pro</span>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && <p className="muted">Nothing matches. Try a shorter search.</p>}
    </>
  );
}

const SAMPLES: { word: string; type: WordType }[] = [
  { word: '食べる', type: 'verb' },
  { word: '飲む', type: 'verb' },
  { word: '行く', type: 'verb' },
  { word: 'する', type: 'verb' },
  { word: '来る', type: 'verb' },
  { word: '高い', type: 'i' },
  { word: 'きれい', type: 'na' },
];

function ConjugatorTab() {
  const { data } = useProgress();
  const [word, setWord] = useState('食べる');
  const [type, setType] = useState<WordType>('verb');
  const [group, setGroup] = useState<VerbGroup | 'auto'>('auto');
  const trimmed = word.trim();

  const rows: FormRow[] = useMemo(() => {
    if (type === 'verb')
      return conjugateVerb(trimmed, group === 'auto' ? guessGroup(trimmed) : group);
    return conjugateAdjective(trimmed, type);
  }, [trimmed, type, group]);
  const treated =
    type === 'verb' && isVerbShape(trimmed)
      ? group === 'auto'
        ? guessGroup(trimmed)
        : group
      : null;

  return (
    <>
      <p className="muted">
        Type a word in its dictionary form, in kanji or kana. It works from rules, so check
        irregular words against a dictionary.
      </p>
      <div className="filters">
        <label>
          <span className="label">Word</span>
          <input
            type="text"
            lang="ja"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            autoComplete="off"
          />
        </label>
        <label>
          <span className="label">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value as WordType)}>
            <option value="verb">Verb</option>
            <option value="i">い-adjective</option>
            <option value="na">な-adjective</option>
          </select>
        </label>
        {type === 'verb' && (
          <label>
            <span className="label">Verb group</span>
            <select value={group} onChange={(e) => setGroup(e.target.value as VerbGroup | 'auto')}>
              <option value="auto">Guess it</option>
              <option value="godan">Group 1 (godan, u-verb)</option>
              <option value="ichidan">Group 2 (ichidan, ru-verb)</option>
              <option value="irregular">Irregular (する, 来る)</option>
            </select>
          </label>
        )}
      </div>
      <div className="chips" aria-label="Examples">
        {SAMPLES.map((s) => (
          <button
            key={s.word}
            type="button"
            className="chip jp"
            lang="ja"
            onClick={() => {
              setWord(s.word);
              setType(s.type);
              setGroup('auto');
            }}
          >
            {s.word}
          </button>
        ))}
      </div>
      {treated && (
        <p className="muted small" role="status">
          Treated as{' '}
          {treated === 'godan'
            ? 'a group 1 (godan) verb'
            : treated === 'ichidan'
              ? 'a group 2 (ichidan) verb'
              : 'an irregular verb'}
          .
          {group === 'auto' &&
            ' Change the group if that is wrong, as 帰る and 切る look like group 2 but are group 1.'}
        </p>
      )}
      {rows.length === 0 ? (
        <p className="muted" role="status">
          {trimmed === ''
            ? 'Enter a word.'
            : type === 'verb'
              ? 'That does not look like a verb in dictionary form. Verbs end in う, く, ぐ, す, つ, ぬ, ぶ, む or る.'
              : type === 'i'
                ? 'An い-adjective ends in い.'
                : 'Enter the adjective stem, such as きれい.'}
        </p>
      ) : (
        <table className="forms">
          <caption className="sr-only">Forms of {trimmed}</caption>
          <thead>
            <tr>
              <th scope="col">Form</th>
              <th scope="col">Result</th>
              <th scope="col">Used for</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.label}</th>
                <td className="jp" lang="ja">
                  {r.jp}{' '}
                  {canSpeak && (
                    <button
                      type="button"
                      className="btn small"
                      aria-label={`Listen to ${r.jp}`}
                      onClick={() => speak(r.jp, data.settings.speechRate)}
                    >
                      ▶
                    </button>
                  )}
                </td>
                <td className="muted small">{r.use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function GrammarPage() {
  const [tab, setTab] = useState<Tab>('rules');
  return (
    <Page title="Grammar" kicker="Reference" back={{ name: 'units' }}>
      <div className="modes" role="group" aria-label="Section">
        <button type="button" aria-pressed={tab === 'rules'} onClick={() => setTab('rules')}>
          Rules
        </button>
        <button
          type="button"
          aria-pressed={tab === 'conjugator'}
          onClick={() => setTab('conjugator')}
        >
          Conjugator
        </button>
      </div>
      {tab === 'rules' ? <RulesTab /> : <ConjugatorTab />}
    </Page>
  );
}
