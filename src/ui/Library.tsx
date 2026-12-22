import { useMemo, useState } from 'react';
import { useProgress } from '../app/store';
import { ITEMS, KIND_LABEL, UNITS } from '../content';
import { strength } from '../domain/srs';
import type { ItemKind } from '../domain/types';
import { useAccess } from '../app/license';
import { Link, Page, Strength } from './components';

export function Library({ kind }: { kind: ItemKind }) {
  const { data } = useProgress();
  const access = useAccess();
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState('all');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ITEMS.filter((i) => i.kind === kind)
      .filter((i) => unit === 'all' || i.unit === unit)
      .filter(
        (i) =>
          q === '' ||
          [i.front, i.reading, i.romaji, i.meaning].some((field) =>
            field.toLowerCase().includes(q),
          ),
      );
  }, [kind, query, unit]);

  return (
    <Page title={KIND_LABEL[kind]} kicker="Library" back={{ name: 'home' }}>
      <div className="filters">
        <label>
          <span className="label">Search</span>
          <input
            type="search"
            value={query}
            placeholder="English, kana or romaji"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          <span className="label">Unit</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="all">All units</option>
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted small" aria-live="polite">
        {shown.length} shown
      </p>
      {shown.length === 0 ? (
        <p className="muted">Nothing matches. Try a shorter search.</p>
      ) : (
        <div className="grid">
          {shown.map((i) => (
            <Link key={i.id} to={{ name: 'item', id: i.id }} className="tile">
              <span className="t-main jp">{i.front}</span>
              {i.reading !== i.front && <span className="t-sub jp">{i.reading}</span>}
              <span className="t-en">{i.meaning}</span>
              {access.unitOpen(i.unit) ? (
                <Strength level={strength(data.srs[i.id])} />
              ) : (
                <span className="tag">Pro</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
