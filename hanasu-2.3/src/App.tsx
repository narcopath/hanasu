import { useEffect } from 'react';
import { useRoute } from './app/router';
import type { Route } from './app/router';
import { overview } from './app/stats';
import { LicenseProvider, useAccess } from './app/license';
import { ProgressProvider, useProgress } from './app/store';
import { Link } from './ui/components';
import { BuildPage } from './ui/Build';
import { GuidePage } from './ui/Guide';
import { KanaDojo } from './ui/Dojo';
import { GrammarPage } from './ui/Grammar';
import { LogPage } from './ui/Log';
import { PassagePage, ReadHub } from './ui/Read';
import { ExamPage, TestHub } from './ui/Test';
import { WritePage } from './ui/Write';
import { DialoguePage, SpeakHub } from './ui/Speak';
import { Home } from './ui/Home';
import { ItemPage } from './ui/ItemPage';
import { KanaPage } from './ui/Kana';
import { LessonPage } from './ui/Lesson';
import { Library } from './ui/Library';
import { ReviewPage } from './ui/Review';
import { PricingPage } from './ui/Pricing';
import { SettingsPage } from './ui/Settings';
import { UnitList, UnitPage } from './ui/Units';

function ThemeSync() {
  const { data } = useProgress();
  const theme = data.settings.theme;
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset['theme'];
    else root.dataset['theme'] = theme;
  }, [theme]);
  return null;
}

const LEARN: Route['name'][] = [
  'units',
  'unit',
  'lesson',
  'library',
  'item',
  'kana',
  'write',
  'grammar',
  'guide',
];
const READ: Route['name'][] = ['read', 'passage'];
const TEST: Route['name'][] = ['test', 'exam'];
const SPEAK: Route['name'][] = ['speak', 'dialogue', 'dojo', 'build'];

function Nav({ route }: { route: Route }) {
  const { data } = useProgress();
  const access = useAccess();
  const due = overview(data, Date.now()).due;
  const cur = (on: boolean) => (on ? 'page' : undefined);
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to={{ name: 'home' }} className="brand">
          <span className="mark jp" aria-hidden="true">
            話
          </span>
          <span className="brand-name">Hanasu</span>
        </Link>
        <nav aria-label="Main">
          <a href="#/" aria-current={cur(route.name === 'home')}>
            <Icon d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
            <span>Today</span>
          </a>
          <a href="#/units" aria-current={cur(LEARN.includes(route.name))}>
            <Icon d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" />
            <span>Learn</span>
          </a>
          <a href="#/speak" aria-current={cur(SPEAK.includes(route.name))}>
            <Icon d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4" />
            <span>Speak</span>
          </a>
          <a href="#/read" aria-current={cur(READ.includes(route.name))}>
            <Icon d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6M8 11h6" />
            <span>Read</span>
          </a>
          <a href="#/test" aria-current={cur(TEST.includes(route.name))}>
            <Icon d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
            <span>Test</span>
          </a>
          <a href="#/review" aria-current={cur(route.name === 'review')}>
            <Icon d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" />
            <span>Review</span>
            {due > 0 && (
              <span className="badge" aria-label={`${due} due`}>
                {due}
              </span>
            )}
          </a>
        </nav>
        <div className="nav-end">
          {access.edition === 'gated' && !access.isPro && (
            <a href="#/pricing" aria-current={cur(route.name === 'pricing')} className="nav-pro">
              Go Pro
            </a>
          )}
          <a
            href="#/log"
            className="icon-link"
            aria-label="Log"
            aria-current={cur(route.name === 'log')}
          >
            <Icon d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
          </a>
          <a
            href="#/settings"
            className="icon-link"
            aria-label="Settings"
            aria-current={cur(route.name === 'settings')}
          >
            <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13a7.7 7.7 0 0 0 0-2l2-1.5-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L15 3.5h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.7 7.7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4 1 2-3.4z" />
          </a>
        </div>
      </div>
    </header>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'units':
      return <UnitList />;
    case 'unit':
      return <UnitPage id={route.id} />;
    case 'kana':
      return <KanaPage script={route.script} />;
    case 'library':
      return <Library kind={route.kind} />;
    case 'item':
      return <ItemPage id={route.id} />;
    case 'lesson':
      return <LessonPage id={route.id} />;
    case 'review':
      return <ReviewPage />;
    case 'speak':
      return <SpeakHub />;
    case 'write':
      return <WritePage />;
    case 'dialogue':
      return <DialoguePage id={route.id} />;
    case 'dojo':
      return <KanaDojo />;
    case 'log':
      return <LogPage />;
    case 'grammar':
      return <GrammarPage />;
    case 'read':
      return <ReadHub />;
    case 'passage':
      return <PassagePage id={route.id} />;
    case 'test':
      return <TestHub />;
    case 'exam':
      return <ExamPage id={route.id} />;
    case 'settings':
      return <SettingsPage />;
    case 'pricing':
      return <PricingPage />;
    case 'build':
      return <BuildPage />;
    case 'guide':
      return <GuidePage />;
    case 'notfound':
      return (
        <main className="page">
          <h1>Page not found</h1>
          <Link to={{ name: 'home' }} className="btn primary">
            Go home
          </Link>
        </main>
      );
  }
}

function Shell() {
  const route = useRoute();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav route={route} />
      <div id="main">
        <Screen route={route} />
      </div>
    </>
  );
}

export function App() {
  return (
    <LicenseProvider>
      <ProgressProvider>
        <ThemeSync />
        <Shell />
      </ProgressProvider>
    </LicenseProvider>
  );
}
