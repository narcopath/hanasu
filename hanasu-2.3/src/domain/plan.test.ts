import { describe, expect, it } from 'vitest';
import { todayPlan } from './plan';
import type { PlanInput } from './plan';

const base: PlanInput = {
  today: undefined,
  due: 0,
  newPerSession: 5,
  newAvailable: 100,
  lessonAvailable: true,
};

describe('todayPlan', () => {
  it('starts a fresh day with the warm-up skipped when nothing is due', () => {
    const plan = todayPlan(base);
    expect(plan.steps.map((s) => s.state)).toEqual(['skipped', 'todo', 'todo', 'todo']);
    expect(plan.counted).toBe(3);
    expect(plan.next?.kind).toBe('new');
    expect(plan.complete).toBe(false);
  });

  it('puts due items first and counts the reviews already done today', () => {
    const plan = todayPlan({
      ...base,
      due: 4,
      today: { reviews: 6, fresh: 2, lessons: 0, practice: 0, xp: 30 },
    });
    const warm = plan.steps[0];
    // 6 reviews today, 2 of them were new items, so 4 old reviews done and 4 to go.
    expect(warm).toMatchObject({ done: 4, target: 8, state: 'todo' });
    expect(plan.next?.kind).toBe('review');
  });

  it('finishes when every counted step is done', () => {
    const plan = todayPlan({
      ...base,
      today: { reviews: 5, fresh: 5, lessons: 1, practice: 2, xp: 90 },
    });
    expect(plan.steps.map((s) => s.state)).toEqual(['skipped', 'done', 'done', 'done']);
    expect(plan.complete).toBe(true);
    expect(plan.next).toBeNull();
  });

  it('caps the new-material target by what is left to learn', () => {
    const plan = todayPlan({ ...base, newAvailable: 2 });
    expect(plan.steps[1]).toMatchObject({ target: 2, state: 'todo' });
    expect(todayPlan({ ...base, newAvailable: 0 }).steps[1]?.state).toBe('skipped');
  });

  it('skips the lesson once all are passed, but keeps it done if one was finished today', () => {
    expect(todayPlan({ ...base, lessonAvailable: false }).steps[2]?.state).toBe('skipped');
    const again = todayPlan({
      ...base,
      lessonAvailable: false,
      today: { reviews: 0, fresh: 0, lessons: 1, practice: 0, xp: 0 },
    });
    expect(again.steps[2]).toMatchObject({ state: 'done', done: 1, target: 1 });
  });

  it('is never complete when there is nothing to count', () => {
    const plan = todayPlan({
      ...base,
      newAvailable: 0,
      lessonAvailable: false,
    });
    expect(plan.counted).toBe(1);
    expect(plan.complete).toBe(false);
  });
});
