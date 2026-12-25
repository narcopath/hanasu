import { EMPTY_DAY, totalXp } from './activity';
import type { DayActivity } from './types';

export interface Quest {
  id: string;
  title: string;
  field: keyof DayActivity;
  target: number;
  reward: number;
}

const SPEAK: Quest = {
  id: 'speak',
  title: 'Finish one speaking or sentence round',
  field: 'practice',
  target: 1,
  reward: 15,
};

const POOL: readonly Quest[] = [
  {
    id: 'review',
    title: 'Recall 10 items',
    field: 'reviews',
    target: 10,
    reward: 15,
  },
  {
    id: 'new',
    title: 'Learn 3 new items',
    field: 'fresh',
    target: 3,
    reward: 10,
  },
  {
    id: 'lesson',
    title: 'Finish a grammar lesson',
    field: 'lessons',
    target: 1,
    reward: 20,
  },
  { id: 'xp', title: 'Earn 40 XP', field: 'xp', target: 40, reward: 10 },
];

/** Three quests a day: speaking every time, plus two that rotate with the date. */
export function questsFor(day: string): Quest[] {
  const seed = [...day].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const first = seed % POOL.length;
  const second = (first + 1 + (seed % (POOL.length - 1))) % POOL.length;
  return [SPEAK, POOL[first] as Quest, POOL[second] as Quest];
}

export const questDone = (quest: Quest, day: DayActivity | undefined): boolean =>
  (day ?? EMPTY_DAY)[quest.field] >= quest.target;

/** Derived from the activity history, so bonuses need no storage and cannot be claimed twice. */
export function questXp(activity: Readonly<Record<string, DayActivity>>): number {
  return Object.entries(activity).reduce(
    (sum, [key, day]) =>
      sum + questsFor(key).reduce((s, q) => s + (questDone(q, day) ? q.reward : 0), 0),
    0,
  );
}

export const lifetimeXp = (activity: Readonly<Record<string, DayActivity>>): number =>
  totalXp(activity) + questXp(activity);
