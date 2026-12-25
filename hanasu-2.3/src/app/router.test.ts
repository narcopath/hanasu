import { describe, expect, it } from 'vitest';
import { href, parseHash } from './router';
import type { Route } from './router';

describe('router', () => {
  it('parses every route', () => {
    expect(parseHash('')).toEqual({ name: 'home' });
    expect(parseHash('#/')).toEqual({ name: 'home' });
    expect(parseHash('#/units')).toEqual({ name: 'units' });
    expect(parseHash('#/unit/food')).toEqual({ name: 'unit', id: 'food' });
    expect(parseHash('#/kana/katakana')).toEqual({
      name: 'kana',
      script: 'katakana',
    });
    expect(parseHash('#/kana')).toEqual({ name: 'kana', script: 'hiragana' });
    expect(parseHash('#/library/kanji')).toEqual({
      name: 'library',
      kind: 'kanji',
    });
    expect(parseHash('#/library/nope')).toEqual({ name: 'notfound' });
    expect(parseHash('#/review')).toEqual({ name: 'review' });
    expect(parseHash('#/settings')).toEqual({ name: 'settings' });
    expect(parseHash('#/pricing')).toEqual({ name: 'pricing' });
    expect(parseHash('#/speak')).toEqual({ name: 'speak' });
    expect(parseHash('#/write')).toEqual({ name: 'write' });
    expect(parseHash('#/dialogue/dlg-food')).toEqual({
      name: 'dialogue',
      id: 'dlg-food',
    });
    expect(parseHash('#/dialogue')).toEqual({ name: 'notfound' });
    expect(parseHash('#/dojo')).toEqual({ name: 'dojo' });
    expect(parseHash('#/log')).toEqual({ name: 'log' });
    expect(parseHash('#/grammar')).toEqual({ name: 'grammar' });
    expect(parseHash('#/read')).toEqual({ name: 'read' });
    expect(parseHash('#/passage/read-day')).toEqual({
      name: 'passage',
      id: 'read-day',
    });
    expect(parseHash('#/passage')).toEqual({ name: 'notfound' });
    expect(parseHash('#/test')).toEqual({ name: 'test' });
    expect(parseHash('#/exam/exam-n4')).toEqual({
      name: 'exam',
      id: 'exam-n4',
    });
    expect(parseHash('#/exam')).toEqual({ name: 'notfound' });
    expect(parseHash('#/wat')).toEqual({ name: 'notfound' });
    expect(parseHash('#/lesson')).toEqual({ name: 'notfound' });
  });

  it('round-trips routes, including Japanese ids', () => {
    const routes: Route[] = [
      { name: 'home' },
      { name: 'grammar' },
      { name: 'read' },
      { name: 'passage', id: 'read-day' },
      { name: 'test' },
      { name: 'exam', id: 'exam-n5' },
      { name: 'pricing' },
      { name: 'unit', id: 'travel' },
      { name: 'item', id: 'phrase:こんにちは' },
      { name: 'item', id: 'kanji:日' },
      { name: 'lesson', id: 'g01-desu' },
      { name: 'library', kind: 'vocab' },
      { name: 'kana', script: 'katakana' },
      { name: 'speak' },
      { name: 'write' },
      { name: 'dialogue', id: 'dlg-intro' },
      { name: 'dojo' },
      { name: 'log' },
    ];
    for (const route of routes) expect(parseHash(href(route))).toEqual(route);
  });
});
