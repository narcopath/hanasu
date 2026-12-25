import { useProgress } from '../app/store';
import { heatmap, levelFor, streak } from '../domain/activity';
import { lifetimeXp, questXp } from '../domain/quests';
import { Page } from './components';

export function LogPage() {
  const { data } = useProgress();
  const now = Date.now();
  const days = Object.entries(data.activity).sort(([a], [b]) => b.localeCompare(a));
  const run = streak(data.activity, now);
  const xp = lifetimeXp(data.activity);
  const mostReviews = Math.max(0, ...days.map(([, d]) => d.reviews));

  if (days.length === 0) {
    return (
      <Page title="Log">
        <p className="muted">Nothing logged yet. Your first session will appear here.</p>
      </Page>
    );
  }

  return (
    <Page title="Log" kicker={`Level ${levelFor(xp).level}`}>
      <section aria-label="Totals" className="bests">
        <div>
          <span>Active days</span>
          <b className="mono">{days.length}</b>
        </div>
        <div>
          <span>Total XP</span>
          <b className="mono">{xp}</b>
        </div>
        <div>
          <span>Quest bonus</span>
          <b className="mono">{questXp(data.activity)}</b>
        </div>
        <div>
          <span>Longest streak</span>
          <b className="mono">{run.longest} days</b>
        </div>
        <div>
          <span>Most reviews in a day</span>
          <b className="mono">{mostReviews}</b>
        </div>
      </section>
      <section>
        <h2>Consistency</h2>
        <div className="heat-wrap">
          <div className="heat" role="img" aria-label={`Current streak ${run.current} days`}>
            {heatmap(data.activity, now)
              .flat()
              .map((c) => (
                <i
                  key={c.key}
                  className={c.future ? 'cell future' : `cell l${c.level}`}
                  title={c.key}
                />
              ))}
          </div>
        </div>
      </section>
      <div className="table-wrap">
        <table className="history">
          <thead>
            <tr>
              <th>Day</th>
              <th>Reviews</th>
              <th>Lessons</th>
              <th>Speaking</th>
              <th>Earned</th>
            </tr>
          </thead>
          <tbody>
            {days.slice(0, 30).map(([key, d]) => (
              <tr key={key}>
                <th scope="row">{key}</th>
                <td>{d.reviews}</td>
                <td>{d.lessons}</td>
                <td>{d.practice}</td>
                <td>{d.xp} XP</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
