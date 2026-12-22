import type { Level } from '../domain/types';

export type LevelStatus = 'available' | 'planned';

export interface LevelInfo {
  level: Level;
  title: string;
  status: LevelStatus;
  summary: string;
  /**
   * Commonly cited study estimates, used only to show how much of a level is covered. The JLPT
   * publishes no official kanji or vocabulary lists, so these are approximations.
   */
  target: { kanji: number; words: number };
}

export const LEVELS: readonly LevelInfo[] = [
  {
    level: 'N5',
    title: 'Foundations',
    status: 'available',
    summary: 'Greet, introduce yourself, count, order food and get around.',
    target: { kanji: 100, words: 800 },
  },
  {
    level: 'N4',
    title: 'Everyday conversation',
    status: 'available',
    summary: 'Requests, permission, ability, plans, reasons and opinions.',
    target: { kanji: 300, words: 1500 },
  },
  {
    level: 'N3',
    title: 'Intermediate',
    status: 'planned',
    summary: 'Passive and causative forms, longer text and workplace Japanese.',
    target: { kanji: 650, words: 3750 },
  },
  {
    level: 'N2',
    title: 'Upper intermediate',
    status: 'planned',
    summary: 'News, essays and nuanced expression.',
    target: { kanji: 1000, words: 6000 },
  },
  {
    level: 'N1',
    title: 'Advanced',
    status: 'planned',
    summary: 'Abstract and specialised text, formal and literary registers.',
    target: { kanji: 2000, words: 10000 },
  },
];

export const levelInfo = (level: Level): LevelInfo =>
  LEVELS.find((l) => l.level === level) ?? (LEVELS[0] as LevelInfo);
