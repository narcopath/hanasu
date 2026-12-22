import { useAccess } from '../app/license';
import { nextLesson, overview, unitStats } from '../app/stats';
import type { Route } from '../app/router';
import { useProgress } from '../app/store';
import { ITEMS, LEVELS, UNITS } from '../content';
import { dayKey, levelFor, streak, totalXp } from '../domain/activity';
import { todayPlan } from '../domain/plan';
import type { PlanStep, StepKind } from '../domain/plan';
import { Link, Page, ProgressBar } from './components';

const VERB: Record<StepKind, string> = {
  review: 'Review',
  new: 'Learn',
  lesson: 'Open lesson',
  speak: 'Speak',
};

function stateWord(step: PlanStep): string {
  return step.state === 'done' ? 'Done' : step.state === 'skipped' ? 'Nothing to do' : 'To do';
}

export function Home() {
  const { data } = useProgress();
  const access = useAccess();
  const now = Date.now();
  const o = overview(data, now);
  const lesson = nextLesson(data, access.unitOpen);
  const today = data.activity[dayKey(now)];
  const newAvailable = ITEMS.filter((i) => access.unitOpen(i.unit) && !data.srs[i.id]).length;
  const plan = todayPlan({
    today,
    due: o.due,
    newPerSession: data.settings.newPerSession,
    newAvailable,
    lessonAvailable: lesson !== null,
  });
  const run = streak(data.activity, now);
  const level = levelFor(totalXp(data.activity));
  const goal = data.settings.dailyGoal;
  const todayXp = today?.xp ?? 0;
  const brandNew = Object.keys(data.srs).length === 0 && Object.keys(data.activity).length === 0;

  const routeFor = (kind: StepKind): Route => {
    switch (kind) {
      case 'review':
      case 'new':
        return { name: 'review' };
      case 'lesson':
        return lesson ? { name: 'lesson', id: lesson.id } : { name: 'units' };
      case 'speak':
        return { name: 'speak' };
    }
  };

  const date = new Date(now).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <Page title="Today" kicker={date}>
      {brandNew && (
        <section className="card welcome">
          <p className="label">話す · Hanasu</p>
          <h2>Learn to speak Japanese</h2>
          <p className="muted">
            Short daily sessions, set out like a training log. You learn a few phrases, say them
            aloud, and the app brings each one back just before you would forget it.
          </p>
          <div className="row">
            <Link to={{ name: 'review' }} className="btn primary">
              Start your first session
            </Link>
            <Link to={{ name: 'kana', script: 'hiragana' }} className="btn">
              Begin with kana
            </Link>
          </div>
        </section>
      )}

      <section className="figures" aria-label="Today at a glance">
        <div className="figure">
          <span className="label">Streak</span>
          <b className="mono">{run.current}</b>
          <span className="muted small">{run.current === 1 ? 'day' : 'days'}</span>
        </div>
        <div className="figure">
          <span className="label">Level</span>
          <b className="mono">{level.level}</b>
          <span className="muted small mono">
            {level.into}/{level.span} XP
          </span>
        </div>
        <div className="figure">
          <span className="label">Today</span>
          <b className="mono">{todayXp}</b>
          <ProgressBar value={Math.min(todayXp, goal)} max={goal} label="Daily goal" />
          <span className="muted small mono">goal {goal} XP</span>
        </div>
      </section>

      <section aria-label="Today's session">
        <div className="section-head">
          <h2>Session</h2>
          <span className="muted small mono">
            {plan.completed} of {plan.counted} sets
          </span>
        </div>
        <ol className="sets">
          {plan.steps.map((step) => (
            <li key={step.kind} className={`set ${step.state}`}>
              <span className="check" aria-hidden="true">
                {step.state === 'done' ? '✓' : ''}
              </span>
              <span className="set-main">
                <b>{step.title}</b>
                <span className="muted small">
                  {step.state === 'skipped'
                    ? stateWord(step)
                    : step.kind === 'review' && step.state === 'todo'
                      ? `${o.due} ${o.due === 1 ? 'item' : 'items'} due`
                      : step.task}
                </span>
              </span>
              <span className="mono small count">
                {step.state === 'skipped' ? '–' : `${step.done}/${step.target}`}
              </span>
              {step.state !== 'skipped' && (
                <Link
                  to={routeFor(step.kind)}
                  className={step.state === 'todo' ? 'btn small' : 'btn small ghost'}
                >
                  {step.state === 'done' ? 'Again' : VERB[step.kind]}
                  <span className="sr-only">: {step.title}</span>
                </Link>
              )}
              {step.state !== 'skipped' && <span className="sr-only">{stateWord(step)}</span>}
            </li>
          ))}
        </ol>
        {plan.next ? (
          <Link to={routeFor(plan.next.kind)} className="btn primary wide">
            Start {plan.next.title.toLowerCase()}
          </Link>
        ) : (
          <p className="done-note" role="status">
            {plan.complete ? 'Session complete. See you tomorrow.' : 'Nothing to do right now.'}
          </p>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Path</h2>
          <Link to={{ name: 'units' }}>Full program</Link>
        </div>
        <ol className="path">
          {LEVELS.filter((l) => l.status === 'available').flatMap((lv) => [
            <li key={lv.level} className="path-level">
              <span className="mono">{lv.level}</span> {lv.title}
            </li>,
            ...UNITS.filter((u) => u.level === lv.level).map((u) => {
              const s = unitStats(u.id, data);
              return (
                <li key={u.id}>
                  <Link to={{ name: 'unit', id: u.id }} className="path-row">
                    <span className="path-title">
                      <b>{u.title}</b> <span className="jp muted">{u.titleJp}</span>
                    </span>
                    <ProgressBar value={s.started} max={s.total} label={`${u.title} progress`} />
                    <span className="muted small mono">
                      {access.unitOpen(u.id) ? `${s.started}/${s.total}` : 'Pro'}
                    </span>
                  </Link>
                </li>
              );
            }),
          ])}
        </ol>
        <p className="muted small mono">
          {o.started} of {o.total} items started · {o.solid} solid · {o.lessonsPassed}{' '}
          {o.lessonsPassed === 1 ? 'lesson' : 'lessons'} passed
        </p>
      </section>

      <section>
        <h2>Libraries</h2>
        <div className="chips">
          <Link to={{ name: 'library', kind: 'phrase' }} className="chip">
            Phrases
          </Link>
          <Link to={{ name: 'library', kind: 'vocab' }} className="chip">
            Vocabulary
          </Link>
          <Link to={{ name: 'library', kind: 'kanji' }} className="chip">
            Kanji
          </Link>
          <Link to={{ name: 'kana', script: 'hiragana' }} className="chip">
            Hiragana
          </Link>
          <Link to={{ name: 'kana', script: 'katakana' }} className="chip">
            Katakana
          </Link>
          <Link to={{ name: 'write' }} className="chip">
            Write
          </Link>
        </div>
      </section>
    </Page>
  );
}
