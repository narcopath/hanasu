import type { Unit } from '../domain/types';

const N5_UNITS: readonly Omit<Unit, 'level'>[] = [
  {
    id: 'greetings',
    title: 'Greetings',
    titleJp: 'あいさつ',
    blurb: 'Say hello, thank people and apologise, with the right rhythm.',
  },
  {
    id: 'intro',
    title: 'Introductions',
    titleJp: 'じこしょうかい',
    blurb: 'Introduce yourself and ask people how they are.',
  },
  {
    id: 'numbers',
    title: 'Numbers and time',
    titleJp: 'かず・じかん',
    blurb: 'Count, tell the time, name the days and talk about money.',
  },
  {
    id: 'food',
    title: 'Eating out',
    titleJp: 'たべもの',
    blurb: 'Order, ask for recommendations and pay the bill.',
  },
  {
    id: 'travel',
    title: 'Getting around',
    titleJp: 'いどう',
    blurb: 'Find stations, ask directions and ride trains.',
  },
  {
    id: 'shopping',
    title: 'Shopping',
    titleJp: 'かいもの',
    blurb: 'Ask prices, compare things and pay.',
  },
  {
    id: 'daily',
    title: 'Daily life',
    titleJp: 'にちじょう',
    blurb: 'Talk about routines, family, likes and the weather.',
  },
  {
    id: 'help',
    title: 'Help and clarity',
    titleJp: 'たすけて',
    blurb: 'Ask people to repeat, slow down or help you.',
  },
];

const N4_UNITS: readonly Omit<Unit, 'level'>[] = [
  {
    id: 'te',
    title: 'Asking and permitting',
    titleJp: 'てけい',
    blurb: 'Use the te-form to make requests, ask permission and link actions.',
  },
  {
    id: 'can',
    title: 'Can and want',
    titleJp: 'できる・たい',
    blurb: 'Say what you can do, what you want to do and what you are good at.',
  },
  {
    id: 'plans',
    title: 'Plans and reasons',
    titleJp: 'よてい・りゆう',
    blurb: 'Make plans, state intentions, give reasons and talk about experiences.',
  },
  {
    id: 'opinion',
    title: 'Opinions and conditions',
    titleJp: 'いけん・じょうけん',
    blurb: 'Give a soft opinion, hedge, and say what happens if.',
  },
];

/** The order here is the order the curriculum is taught: N5 first, then N4. */
export const UNITS: readonly Unit[] = [
  ...N5_UNITS.map((u): Unit => ({ ...u, level: 'N5' })),
  ...N4_UNITS.map((u): Unit => ({ ...u, level: 'N4' })),
];
