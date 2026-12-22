import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// Some suites opt into the node environment, where there is no window to reset.
const hasWindow = typeof window !== 'undefined';

beforeEach(() => {
  if (!hasWindow) return;
  window.localStorage.clear();
  window.location.hash = '';
  window.scrollTo = () => undefined;
});

afterEach(() => {
  if (hasWindow) cleanup();
});
