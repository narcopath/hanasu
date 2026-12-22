import type { DayActivity } from './types';

export type StepKind = 'review' | 'new' | 'lesson' | 'speak';
export type StepState = 'todo' | 'done' | 'skipped';

export interface PlanStep {
  kind: StepKind;
  /** The slot in the session, named like a set in a workout log. */
  title: string;
  task: string;
  done: number;
  target: number;
  state: StepState;
}

export interface PlanInput {
  today: DayActivity | undefined;
  /** Items due for review right now. */
  due: number;
  newPerSession: number;
  /** Items the learner has not started and can open. */
  newAvailable: number;
  lessonAvailable: boolean;
}

export interface Plan {
  steps: PlanStep[];
  /** Steps that count toward today's session (skipped steps do not). */
  counted: number;
  completed: number;
  complete: boolean;
  /** The first step still to do, or null once the session is finished. */
  next: PlanStep | null;
}

/**
 * Today's session as four sets, worked out from what has already been logged today and what is
 * waiting. A step with nothing to do is skipped instead of blocking the session.
 */
export function todayPlan(input: PlanInput): Plan {
  const day = input.today;
  const fresh = day?.fresh ?? 0;
  // New items also count as reviews when first rated, so take them out of the warm-up.
  const reviewed = Math.max(0, (day?.reviews ?? 0) - fresh);
  const lessons = day?.lessons ?? 0;
  const practice = day?.practice ?? 0;

  const reviewTarget = reviewed + input.due;
  const newTarget = Math.min(input.newPerSession, fresh + input.newAvailable);
  const lessonTarget = input.lessonAvailable || lessons > 0 ? 1 : 0;

  const steps: PlanStep[] = [
    {
      kind: 'review',
      title: 'Warm-up',
      task: 'Review what is due',
      done: reviewed,
      target: reviewTarget,
      state: reviewTarget === 0 ? 'skipped' : input.due === 0 ? 'done' : 'todo',
    },
    {
      kind: 'new',
      title: 'New material',
      task: 'Learn new items',
      done: fresh,
      target: newTarget,
      state: newTarget === 0 ? 'skipped' : fresh >= newTarget ? 'done' : 'todo',
    },
    {
      kind: 'lesson',
      title: 'Main set',
      task: 'Finish a grammar lesson',
      done: Math.min(lessons, 1),
      target: lessonTarget,
      state: lessonTarget === 0 ? 'skipped' : lessons >= 1 ? 'done' : 'todo',
    },
    {
      kind: 'speak',
      title: 'Speaking set',
      task: 'Play a role-play or a Kana Dojo round',
      done: Math.min(practice, 1),
      target: 1,
      state: practice >= 1 ? 'done' : 'todo',
    },
  ];

  const counted = steps.filter((s) => s.state !== 'skipped').length;
  const completed = steps.filter((s) => s.state === 'done').length;
  return {
    steps,
    counted,
    completed,
    complete: counted > 0 && completed === counted,
    next: steps.find((s) => s.state === 'todo') ?? null,
  };
}
