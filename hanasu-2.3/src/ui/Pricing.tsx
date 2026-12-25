import { useState } from 'react';
import { useAccess } from '../app/license';
import { LICENSE_MESSAGES } from '../domain/license';
import { Link, Page } from './components';

export function Locked({ what }: { what: string }) {
  return (
    <div className="card locked">
      <h2>{what} is part of Pro</h2>
      <p className="muted">One payment unlocks every unit, passage and practice exam.</p>
      <Link to={{ name: 'pricing' }} className="btn primary">
        See Pro
      </Link>
    </div>
  );
}

export function PricingPage() {
  const access = useAccess();
  const [key, setKey] = useState('');
  const [message, setMessage] = useState('');
  const { config } = access;

  const activate = async () => {
    const result = await access.activate(key);
    setMessage(result.ok ? '' : LICENSE_MESSAGES[result.reason]);
  };

  return (
    <Page title="Hanasu Pro" back={{ name: 'home' }}>
      {access.edition === 'open' ? (
        <p>This copy is fully unlocked. There is nothing to buy.</p>
      ) : access.isPro ? (
        <section className="card">
          <p className="ok-line" role="status">
            Pro is active on this device
            {access.payload?.name ? ` (${access.payload.name})` : ''}.
          </p>
          <button type="button" className="btn" onClick={access.remove}>
            Remove license from this device
          </button>
        </section>
      ) : (
        <>
          <section className="card">
            <p className="big">{config.priceLabel}</p>
            <p className="muted">{config.priceNote}</p>
            <ul className="ticks">
              <li>Every unit at N5 and N4</li>
              <li>All reading passages</li>
              <li>Timed practice exams</li>
            </ul>
            {config.checkoutUrl && (
              <a className="btn primary" href={config.checkoutUrl}>
                Get Pro
              </a>
            )}
          </section>
          <section className="card form">
            <label>
              <span className="label">License key</span>
              <input type="text" value={key} onChange={(e) => setKey(e.target.value)} />
            </label>
            <button type="button" className="btn" onClick={() => void activate()}>
              Activate
            </button>
            <p role="status">{message}</p>
          </section>
        </>
      )}
    </Page>
  );
}
