import { PRINCIPLES } from '../content/method';
import { Page } from './components';

const EPISODE = 'https://hubermanlab.com/episode/optimal-protocols-for-studying-learning';
const FEEDBACK = 'https://doi.org/10.1017/S0272263109990520';

const LABEL = {
  podcast: 'Huberman Lab',
  research: 'Language research',
  design: 'App design',
};

export function GuidePage() {
  return (
    <Page title="How to study" back={{ name: 'units' }}>
      <p className="lead">
        These habits shape the app. They are general learning advice, and no app or routine can
        promise fluency. Add real conversation with people as early as you can.
      </p>
      {PRINCIPLES.map((p) => (
        <section key={p.title} className="card">
          <span className="pill">{LABEL[p.source]}</span>
          <h2>{p.title}</h2>
          <p>{p.advice}</p>
          <p className="muted small">In the app: {p.inApp}</p>
        </section>
      ))}
      <p className="small">
        Sources: <a href={EPISODE}>Huberman Lab, study and learning protocols</a>.{' '}
        <a href={FEEDBACK}>Lyster and Saito, oral feedback meta-analysis (2010)</a>.
      </p>
    </Page>
  );
}
