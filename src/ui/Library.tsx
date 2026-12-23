import { useMemo, useState } from "react";
import { useAccess } from "../app/license";
import { useProgress } from "../app/store";
import { ITEMS, KIND_LABEL, UNITS, unitById } from "../content";
import { MASTERY_LABELS, masteryCounts } from "../domain/mastery";
import type { Mastery } from "../domain/mastery";
import { strength } from "../domain/srs";
import type { ItemKind, Level, StudyItem } from "../domain/types";
import { Link, Page } from "./components";
import { MasteryBar } from "./Mastery";

const MASTERY: readonly Mastery[] = [0, 1, 2, 3];

const levelOf = (item: StudyItem): Level | undefined =>
  item.unit ? unitById(item.unit)?.level : undefined;

export function Library({ kind }: { kind: ItemKind }) {
  const { data } = useProgress();
  const access = useAccess();
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [mastery, setMastery] = useState<Mastery | "all">("all");
  const [hideMeaning, setHideMeaning] = useState(false);
  const [hideReading, setHideReading] = useState(false);

  const all = useMemo(() => ITEMS.filter((i) => i.kind === kind), [kind]);
  const levels = useMemo(
    () => [
      ...new Set(all.map(levelOf).filter((l): l is Level => l !== undefined)),
    ],
    [all],
  );

  // Everything except the mastery filter, so its counts describe the current scope.
  const q = query.trim().toLowerCase();
  const scoped = all
    .filter((i) => level === "all" || levelOf(i) === level)
    .filter((i) => unit === "all" || i.unit === unit)
    .filter(
      (i) =>
        q === "" ||
        [i.front, i.reading, i.romaji, i.meaning].some((field) =>
          field.toLowerCase().includes(q),
        ),
    );
  const counts = masteryCounts(
    scoped.map((i) => i.id),
    data.srs,
    Date.now(),
  );
  const shown = scoped.filter(
    (i) => mastery === "all" || strength(data.srs[i.id]) === mastery,
  );
  const groups = UNITS.map((u) => ({
    u,
    items: shown.filter((i) => i.unit === u.id),
  })).filter((g) => g.items.length > 0);

  return (
    <Page title={KIND_LABEL[kind]} kicker="Library" back={{ name: "home" }}>
      {levels.length > 1 && (
        <div className="modes" role="group" aria-label="JLPT level">
          {(["all", ...levels] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => {
                setLevel(l);
                setUnit("all");
              }}
            >
              {l === "all" ? "All levels" : l}
            </button>
          ))}
        </div>
      )}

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
            {UNITS.filter((u) => level === "all" || u.level === level).map(
              (u) => (
                <option key={u.id} value={u.id}>
                  {u.title}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      <MasteryBar counts={counts} label={`${KIND_LABEL[kind]} mastery`} />
      <div className="chips" role="group" aria-label="Filter by mastery">
        <button
          type="button"
          className={mastery === "all" ? "chip on" : "chip"}
          aria-pressed={mastery === "all"}
          onClick={() => setMastery("all")}
        >
          All <span className="mono">{counts.total}</span>
        </button>
        {MASTERY.map((m) => (
          <button
            key={m}
            type="button"
            className={mastery === m ? "chip on" : "chip"}
            aria-pressed={mastery === m}
            onClick={() => setMastery(m)}
          >
            <i className={`dot m${m}`} aria-hidden="true" />
            {MASTERY_LABELS[m]} <span className="mono">{counts.by[m]}</span>
          </button>
        ))}
      </div>

      <div className="row toggles">
        <label>
          <input
            type="checkbox"
            checked={hideMeaning}
            onChange={(e) => setHideMeaning(e.target.checked)}
          />
          Hide meanings
        </label>
        <label>
          <input
            type="checkbox"
            checked={hideReading}
            onChange={(e) => setHideReading(e.target.checked)}
          />
          Hide readings
        </label>
        <span className="muted small push" aria-live="polite">
          {shown.length} shown
        </span>
      </div>

      {shown.length === 0 && (
        <p className="muted">Nothing matches. Try a different filter.</p>
      )}
      {groups.map(({ u, items }) => (
        <section key={u.id}>
          <div className="section-head">
            <h2>{u.title}</h2>
            <span className="muted small">
              {u.level} · <span className="jp">{u.titleJp}</span>
            </span>
          </div>
          <div className={`tiles ${kind}`}>
            {items.map((i) => {
              const m = strength(data.srs[i.id]);
              return (
                <Link
                  key={i.id}
                  to={{ name: "item", id: i.id }}
                  className={`cell-tile m${m}`}
                >
                  <span className="glyph jp">{i.front}</span>
                  {!hideReading && i.reading !== i.front && (
                    <span className="sub jp">{i.reading}</span>
                  )}
                  {!hideMeaning && <span className="tile-en">{i.meaning}</span>}
                  {access.unitOpen(i.unit) ? (
                    <span className="sr-only">{MASTERY_LABELS[m]}</span>
                  ) : (
                    <span className="tag">Pro</span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </Page>
  );
}
