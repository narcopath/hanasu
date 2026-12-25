import { describe, expect, it } from 'vitest';
import { FRAMES } from '../content/frames';
import { parseProgress } from '../services/storage';
import { compose, diagnose, matchesTyped } from './builder';
import { FIXES_NEEDED, logAnswers, openMistakes } from './mistakes';
import { emptyProgress, mergeProgress } from './progress';
import { questsFor, questXp } from './quests';
import { romajiMatchesKana } from './romaji';
import type { Question } from './types';

const question: Question = {
  id: 'q1',
  section: 'grammar',
  kind: 'particle',
  prompt: 'Pick one',
  choices: ['は', 'を'],
  answer: 1,
  explanation: 'を marks the object.',
};

describe('mistake notebook', () => {
  it('keeps a miss until it is answered right twice in a row', () => {
    let data = logAnswers(emptyProgress(), [{ question, correct: false }], 1);
    for (let i = 0; i < FIXES_NEEDED; i++) {
      expect(openMistakes(data.mistakes)).toHaveLength(1);
      data = logAnswers(data, [{ question, correct: true }], 2 + i);
    }
    expect(openMistakes(data.mistakes)).toHaveLength(0);
  });

  it('survives a save and load, and merging an old backup does not revive a fixed one', () => {
    const old = logAnswers(emptyProgress(), [{ question, correct: false }], 1);
    expect(parseProgress(JSON.parse(JSON.stringify(old)))?.mistakes.q1?.misses).toBe(1);
    let fixed = logAnswers(old, [{ question, correct: true }], 2);
    fixed = logAnswers(fixed, [{ question, correct: true }], 3);
    expect(openMistakes(mergeProgress(fixed, old).mistakes)).toHaveLength(0);
  });
});

describe('quests', () => {
  it('gives three different quests, always including speaking', () => {
    for (let d = 1; d <= 28; d++) {
      const quests = questsFor(`2027-02-${String(d).padStart(2, '0')}`);
      expect(new Set(quests.map((q) => q.id)).size).toBe(3);
      expect(quests[0]?.id).toBe('speak');
    }
  });

  it('pays a bonus only for finished quests', () => {
    const none = { reviews: 0, fresh: 0, lessons: 0, practice: 0, xp: 0 };
    expect(questXp({ '2027-01-01': none })).toBe(0);
    expect(questXp({ '2027-01-01': { ...none, practice: 1 } })).toBe(15);
  });
});

describe('sentence builder', () => {
  it('has romaji that agrees with the kana for every word and part', () => {
    for (const frame of FRAMES) {
      const chunks = [...frame.slots.flatMap((s) => s.words), ...frame.parts];
      for (const chunk of chunks) {
        if (!chunk || ['は', 'を'].includes(chunk.kana) || chunk.kana.includes('を')) continue;
        expect(romajiMatchesKana(chunk.kana, chunk.romaji), chunk.kana).toBe(true);
      }
    }
  });

  it('accepts a right answer and explains a wrong particle', () => {
    const frame = FRAMES.find((f) => f.id === 'f-suki');
    if (!frame) throw new Error('missing frame');
    const target = compose(frame, [0]);
    expect(diagnose(frame, target, ['すし', 'が', '好き', 'です']).correct).toBe(true);
    const wrong = diagnose(frame, target, ['すし', 'を', '好き', 'です']);
    expect(wrong.correct).toBe(false);
    expect(wrong.notes.join(' ')).toContain('を does not fit here');
    expect(matchesTyped(target, 'sushi ga suki desu')).toBe(true);
    expect(matchesTyped(target, 'すしがすきです。')).toBe(true);
  });
});
