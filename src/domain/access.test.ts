import { describe, expect, it } from 'vitest';
import { unitOpen } from './access';
import type { AccessRules } from './access';

const free = ['greetings', 'intro'];
const rules = (over: Partial<AccessRules>): AccessRules => ({
  edition: 'gated',
  isPro: false,
  freeUnitIds: free,
  ...over,
});

describe('unit access', () => {
  it('opens only the free units to a free learner', () => {
    expect(unitOpen('greetings', rules({}))).toBe(true);
    expect(unitOpen('travel', rules({}))).toBe(false);
  });

  it('always opens kana, which belong to no unit', () => {
    expect(unitOpen(null, rules({}))).toBe(true);
  });

  it('opens everything for Pro learners and for open editions', () => {
    expect(unitOpen('travel', rules({ isPro: true }))).toBe(true);
    expect(unitOpen('travel', rules({ edition: 'open' }))).toBe(true);
  });
});
