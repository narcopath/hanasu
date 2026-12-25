import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useAccess } from '../app/license';
import { useProgress } from '../app/store';
import { mergeProgress } from '../domain/progress';
import type { Theme } from '../domain/types';
import { exportProgress, importProgress } from '../services/storage';
import { Link, Page } from './components';

const THEMES: { id: Theme; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export function SettingsPage() {
  const { data, persisted, setSettings, replaceAll, reset } = useProgress();
  const access = useAccess();
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  const s = data.settings;

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportProgress(data)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hanasu-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = importProgress(await file.text());
    if (result.ok) {
      replaceAll(mergeProgress(data, result.data));
      setMessage('Backup merged.');
    } else {
      setMessage(result.error);
    }
    e.target.value = '';
  };

  return (
    <Page title="Settings">
      {!persisted && <p className="notice">This browser is not saving progress.</p>}
      <section className="card form">
        <div className="modes" role="group" aria-label="Theme">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={s.theme === t.id}
              onClick={() => setSettings({ theme: t.id })}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label>
          <span className="label">Speech speed {s.speechRate.toFixed(1)}</span>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.1"
            value={s.speechRate}
            onChange={(e) => setSettings({ speechRate: Number(e.target.value) })}
          />
        </label>
        <label>
          <span className="label">New items per session: {s.newPerSession}</span>
          <input
            type="range"
            min="1"
            max="20"
            value={s.newPerSession}
            onChange={(e) => setSettings({ newPerSession: Number(e.target.value) })}
          />
        </label>
        <label>
          <span className="label">Daily goal: {s.dailyGoal} XP</span>
          <input
            type="range"
            min="5"
            max="200"
            step="5"
            value={s.dailyGoal}
            onChange={(e) => setSettings({ dailyGoal: Number(e.target.value) })}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.showRomaji}
            onChange={(e) => setSettings({ showRomaji: e.target.checked })}
          />
          Show romaji
        </label>
      </section>
      <section className="card form">
        <h2>Your progress</h2>
        <button type="button" className="btn" onClick={download}>
          Download backup
        </button>
        <label>
          <span className="label">Restore from backup</span>
          <input type="file" accept="application/json" onChange={(e) => void restore(e)} />
        </label>
        {confirm ? (
          <div>
            <p>Erase everything on this device?</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => setConfirm(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  reset();
                  setConfirm(false);
                  setMessage('Progress erased.');
                }}
              >
                Yes, erase
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn danger" onClick={() => setConfirm(true)}>
            Reset all progress
          </button>
        )}
        <p role="status">{message}</p>
      </section>
      <div className="chips">
        <Link to={{ name: 'guide' }} className="chip">
          How to study
        </Link>
        {access.edition === 'gated' && (
          <Link to={{ name: 'pricing' }} className="chip">
            Hanasu Pro
          </Link>
        )}
      </div>
    </Page>
  );
}
