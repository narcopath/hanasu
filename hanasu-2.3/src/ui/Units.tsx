import { useAccess } from '../app/license';
import { readiness } from '../app/readiness';
import { lessonPassed, levelStats } from '../app/stats';
import { useProgress } from '../app/store';
import { DIALOGUES, GRAMMAR, ITEMS, KIND_LABEL, LEVELS, UNITS, unitById } from '../content';
import { MASTERY_LABELS, masteryCounts } from '../domain/mastery';
import { strength } from '../domain/srs';
import type { ItemKind } from '../domain/types';
import { Link, Page } from './components';
import { MasteryBar } from './Mastery';
import { Locked } from './Pricing';

const unitItemIds = (unitId: string) => ITEMS.filter((i) => i.unit === unitId).map((i) => i.id);

export function UnitList() {
  const { data } = useProgress();
  const access = useAccess();
  const now = Date.now();
  return (
    <Page title="Program" kicker="Decks by JLPT level">
      <div className="chips">
        {(['phrase', 'vocab', 'kanji'] as const).map((kind) => (
          <Link key={kind} to={{ name: 'library', kind }} className="chip">
            {KIND_LABEL[kind]}
          </Link>
        ))}
        <Link to={{ name: 'kana', script: 'hiragana' }} className="chip">
          Kana
        </Link>
        <Link to={{ name: 'grammar' }} className="chip">
          Grammar reference
        </Link>
        <Link to={{ name: 'write' }} className="chip">
          Writing
        </Link>
        <Link to={{ name: 'guide' }} className="chip">
          How to study
        </Link>
      </div>

      {LEVELS.map((level) => {
        const planned = level.status === 'planned';
        const stats = levelStats(level.level, data);
        return (
          <section key={level.level} aria-label={`${level.level} ${level.title}`}>
            <div className="level-head">
              <span className="level-badge mono">{level.level}</span>
              <div>
                <h2>{level.title}</h2>
                <p className="muted small">{level.summary}</p>
              </div>
              {planned ? (
                <span className="tag">Planned</span>
              ) : (
                <span className="level-count mono">{readiness(level.level, data).score}%</span>
              )}
            </div>
            {!planned && (
              <>
                <p className="muted small coverage">
                  This course holds {stats.words} of about {stats.wordsTarget} words and{' '}
                  {stats.kanji} of about {stats.kanjiTarget} kanji for {level.level}.
                </p>
                <ol className="path">
                  {UNITS.filter((u) => u.level === level.level).map((u) => {
                    const c = masteryCounts(unitItemIds(u.id), data.srs, now);
                    return (
                      <li key={u.id}>
                        <Link to={{ name: 'unit', id: u.id }} className="deck-row">
                          <span>
                            <b>{u.title}</b> <span className="jp muted">{u.titleJp}</span>
                          </span>
                          <span className="counts mono small">
                            {access.unitOpen(u.id) ? (
                              <>
                                <span title="New">{c.by[0]} new</span>
                                <span title="Learning">{c.by[1]} learning</span>
                                <span title="Due">{c.due} due</span>
                              </>
                            ) : (
                              'Pro'
                            )}
                          </span>
                          <MasteryBar counts={c} label={u.title} />
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </section>
        );
      })}
    </Page>
  );
}

export function UnitPage({ id }: { id: string }) {
  const { data } = useProgress();
  const access = useAccess();
  const unit = unitById(id);
  if (!unit) {
    return (
      <Page title="Unit not found" back={{ name: 'units' }}>
        <p>That unit does not exist.</p>
      </Page>
    );
  }
  if (!access.unitOpen(id)) {
    return (
      <Page title={unit.title} kicker={unit.titleJp} back={{ name: 'units' }}>
        <Locked what="This unit" />
      </Page>
    );
  }
  const items = ITEMS.filter((i) => i.unit === id);
  const lessons = GRAMMAR.filter((g) => g.unit === id);
  const plays = DIALOGUES.filter((d) => d.unit === id);
  return (
    <Page title={unit.title} kicker={`${unit.level} · ${unit.titleJp}`} back={{ name: 'units' }}>
      <p className="lead">{unit.blurb}</p>
      <section>
        <h2>Grammar</h2>
        <div className="list">
          {lessons.map((g) => (
            <Link key={g.id} to={{ name: 'lesson', id: g.id }} className="list-row">
              <span>{g.title}</span>
              <span className={lessonPassed(g.id, data) ? 'tag good' : 'tag'}>
                {lessonPassed(g.id, data) ? 'Passed' : 'Open'}
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2>Use it aloud</h2>
        <div className="row">
          {plays.map((d) => (
            <Link key={d.id} to={{ name: 'dialogue', id: d.id }} className="btn primary">
              Role-play: {d.title}
            </Link>
          ))}
          <Link to={{ name: 'build' }} className="btn">
            Build sentences
          </Link>
        </div>
      </section>
      {(['phrase', 'vocab', 'kanji'] as readonly ItemKind[]).map((kind) => {
        const list = items.filter((i) => i.kind === kind);
        if (list.length === 0) return null;
        return (
          <section key={kind}>
            <h2>{KIND_LABEL[kind]}</h2>
            <div className={`tiles ${kind}`}>
              {list.map((i) => {
                const m = strength(data.srs[i.id]);
                return (
                  <Link key={i.id} to={{ name: 'item', id: i.id }} className={`cell-tile m${m}`}>
                    <span className="glyph jp">{i.front}</span>
                    <span className="tile-en">{i.meaning}</span>
                    <span className="sr-only">{MASTERY_LABELS[m]}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </Page>
  );
}
