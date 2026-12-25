import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { generateKeyPair, signLicense } from '../tools/license-core.mjs';
import { App } from './App';
import { LicenseProvider } from './app/license';
import { ProgressProvider } from './app/store';
import { PRODUCT } from './config/product';
import type { ProductConfig } from './config/product';

let config: ProductConfig;
let goodKey: string;

beforeAll(async () => {
  const pair = await generateKeyPair();
  config = {
    ...PRODUCT,
    licensePublicKey: pair.publicJwk,
    checkoutUrl: 'https://example.com/buy',
  };
  goodKey = await signLicense(
    { id: 'HN-test', issued: Date.now() - 1000, expires: null, name: 'Tester' },
    pair.privateJwk,
  );
});

function renderGated() {
  return render(
    <LicenseProvider config={config}>
      <ProgressProvider>
        <AppShell />
      </ProgressProvider>
    </LicenseProvider>,
  );
}

// App wraps its own providers, so tests that need a custom config render the pieces directly.
import { useRoute } from './app/router';
import { PricingPage } from './ui/Pricing';
import { UnitPage } from './ui/Units';
import { LessonPage } from './ui/Lesson';
import { DialoguePage } from './ui/Speak';
import { PassagePage } from './ui/Read';
import { ExamPage, TestHub } from './ui/Test';

function AppShell() {
  const route = useRoute();
  if (route.name === 'unit') return <UnitPage id={route.id} />;
  if (route.name === 'lesson') return <LessonPage id={route.id} />;
  if (route.name === 'dialogue') return <DialoguePage id={route.id} />;
  if (route.name === 'passage') return <PassagePage id={route.id} />;
  if (route.name === 'exam') return <ExamPage id={route.id} />;
  if (route.name === 'test') return <TestHub />;
  return <PricingPage />;
}

describe('free tier and Pro', () => {
  it('runs fully unlocked when no key is configured', () => {
    window.location.hash = '#/unit/travel';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Grammar' })).toBeInTheDocument();
    expect(screen.queryByText(/is part of Pro/i)).not.toBeInTheDocument();
  });

  it('locks Pro units and lessons for a free learner', () => {
    window.location.hash = '#/unit/travel';
    renderGated();
    expect(screen.getByText('This unit is part of Pro')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Grammar' })).not.toBeInTheDocument();
  });

  it('keeps free units open', () => {
    window.location.hash = '#/unit/greetings';
    renderGated();
    expect(screen.queryByText(/is part of Pro/i)).not.toBeInTheDocument();
  });

  it('locks role-plays by unit', () => {
    window.location.hash = '#/dialogue/dlg-food';
    const locked = renderGated();
    expect(screen.getByText('This role-play is part of Pro')).toBeInTheDocument();
    locked.unmount();
    window.location.hash = '#/dialogue/dlg-greetings';
    renderGated();
    expect(screen.queryByText(/is part of Pro/i)).not.toBeInTheDocument();
    expect(screen.getByText('They say')).toBeInTheDocument();
  });

  it('locks a Pro lesson but opens a free one', () => {
    window.location.hash = '#/lesson/g06-existence';
    const locked = renderGated();
    expect(screen.getByText('This lesson is part of Pro')).toBeInTheDocument();
    locked.unmount();
    window.location.hash = '#/lesson/g01-desu';
    renderGated();
    expect(screen.queryByText(/is part of Pro/i)).not.toBeInTheDocument();
  });

  it('shows the pricing page with a checkout link', () => {
    window.location.hash = '#/pricing';
    renderGated();
    expect(screen.getByRole('heading', { name: 'Hanasu Pro' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get Pro' })).toHaveAttribute(
      'href',
      'https://example.com/buy',
    );
  });

  it('rejects a bad key and unlocks content with a valid one', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/pricing';
    renderGated();
    await user.type(screen.getByRole('textbox', { name: /license key/i }), 'HANASU1.nope');
    await user.click(screen.getByRole('button', { name: 'Activate' }));
    expect(await screen.findByText(/does not look like a Hanasu license key/i)).toBeInTheDocument();

    await user.clear(screen.getByRole('textbox', { name: /license key/i }));
    await user.click(screen.getByRole('textbox', { name: /license key/i }));
    await user.paste(goodKey);
    await user.click(screen.getByRole('button', { name: 'Activate' }));
    expect(await screen.findByText(/Pro is active on this device \(Tester\)/)).toBeInTheDocument();
    expect(window.localStorage.getItem('hanasu.license.v1')).toBe(goodKey);
  });

  it('restores a saved license on load', async () => {
    window.localStorage.setItem('hanasu.license.v1', goodKey);
    window.location.hash = '#/unit/travel';
    renderGated();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Grammar' })).toBeInTheDocument(),
    );
  });

  it('keeps exams and most passages behind Pro, and quizzes to free units', async () => {
    window.localStorage.clear();
    window.location.hash = '#/exam/exam-n5';
    const first = renderGated();
    expect(await screen.findByText('Practice exams is part of Pro')).toBeInTheDocument();
    first.unmount();

    window.location.hash = '#/passage/read-trip';
    const second = renderGated();
    expect(await screen.findByText('This passage is part of Pro')).toBeInTheDocument();
    second.unmount();

    window.location.hash = '#/passage/read-intro';
    const third = renderGated();
    expect(await screen.findByRole('button', { name: 'Check understanding' })).toBeInTheDocument();
    third.unmount();

    window.location.hash = '#/test';
    renderGated();
    // Free learners only have the three free units, so N4 has nothing to quiz on.
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'N4' }));
    expect(screen.getByRole('button', { name: 'Start quiz' })).toBeDisabled();
  });
});
