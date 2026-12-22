import { describe, expect, it } from 'vitest';
import { conjugateAdjective, conjugateVerb, guessGroup } from './conjugate';

const form = (word: string, id: string, group?: Parameters<typeof conjugateVerb>[1]) =>
  conjugateVerb(word, group).find((f) => f.id === id)?.jp;

describe('guessGroup', () => {
  it('spots irregular, ichidan and godan verbs', () => {
    expect(guessGroup('する')).toBe('irregular');
    expect(guessGroup('勉強する')).toBe('irregular');
    expect(guessGroup('来る')).toBe('irregular');
    expect(guessGroup('くる')).toBe('irregular');
    expect(guessGroup('食べる')).toBe('ichidan');
    expect(guessGroup('みる')).toBe('ichidan');
    expect(guessGroup('飲む')).toBe('godan');
    expect(guessGroup('帰る')).toBe('godan');
    expect(guessGroup('かえる')).toBe('godan');
  });
});

describe('godan verbs', () => {
  it('forms the て and た endings for every godan ending', () => {
    expect(form('買う', 'te')).toBe('買って');
    expect(form('待つ', 'te')).toBe('待って');
    expect(form('帰る', 'te')).toBe('帰って');
    expect(form('飲む', 'te')).toBe('飲んで');
    expect(form('遊ぶ', 'te')).toBe('遊んで');
    expect(form('死ぬ', 'te')).toBe('死んで');
    expect(form('書く', 'te')).toBe('書いて');
    expect(form('泳ぐ', 'te')).toBe('泳いで');
    expect(form('話す', 'te')).toBe('話して');
    expect(form('飲む', 'ta')).toBe('飲んだ');
    expect(form('泳ぐ', 'ta')).toBe('泳いだ');
  });

  it('treats 行く as the exception', () => {
    expect(form('行く', 'te')).toBe('行って');
    expect(form('いく', 'ta')).toBe('いった');
  });

  it('builds the other forms from the right vowel row', () => {
    expect(form('買う', 'nai')).toBe('買わない');
    expect(form('書く', 'masu')).toBe('書きます');
    expect(form('待つ', 'nai')).toBe('待たない');
    expect(form('話す', 'potential')).toBe('話せる');
    expect(form('飲む', 'volitional')).toBe('飲もう');
    expect(form('飲む', 'tai')).toBe('飲みたい');
    expect(form('飲む', 'ba')).toBe('飲めば');
    expect(form('飲む', 'tara')).toBe('飲んだら');
    expect(form('読む', 'nakatta')).toBe('読まなかった');
    expect(form('読む', 'masen')).toBe('読みません');
  });

  it('gives ある its irregular negative', () => {
    expect(form('ある', 'nai')).toBe('ない');
    expect(form('ある', 'nakatta')).toBe('なかった');
  });
});

describe('ichidan and irregular verbs', () => {
  it('drops る for ichidan verbs', () => {
    expect(form('食べる', 'te')).toBe('食べて');
    expect(form('食べる', 'nai')).toBe('食べない');
    expect(form('食べる', 'potential')).toBe('食べられる');
    expect(form('食べる', 'volitional')).toBe('食べよう');
    expect(form('食べる', 'ba')).toBe('食べれば');
    expect(form('見る', 'masu')).toBe('見ます');
  });

  it('handles する and its compounds', () => {
    expect(form('する', 'masu')).toBe('します');
    expect(form('する', 'potential')).toBe('できる');
    expect(form('勉強する', 'te')).toBe('勉強して');
    expect(form('勉強する', 'nakatta')).toBe('勉強しなかった');
    expect(form('勉強する', 'ba')).toBe('勉強すれば');
  });

  it('handles 来る in kanji and in kana', () => {
    expect(form('来る', 'masu')).toBe('来ます');
    expect(form('来る', 'nai')).toBe('来ない');
    expect(form('来る', 'potential')).toBe('来られる');
    expect(form('くる', 'masu')).toBe('きます');
    expect(form('くる', 'nai')).toBe('こない');
    expect(form('くる', 'volitional')).toBe('こよう');
    expect(form('くる', 'ba')).toBe('くれば');
    expect(form('持って来る', 'te')).toBe('持って来て');
  });

  it('lets the caller override the guessed group', () => {
    expect(form('帰る', 'nai', 'godan')).toBe('帰らない');
    expect(form('切る', 'nai', 'ichidan')).toBe('切ない');
  });

  it('returns nothing for words that are not verbs', () => {
    expect(conjugateVerb('猫')).toEqual([]);
    expect(conjugateVerb('')).toEqual([]);
    expect(conjugateVerb('たかい')).toEqual([]);
    expect(conjugateVerb('食べる', 'irregular')).toEqual([]);
  });

  it('always returns the same thirteen forms in order', () => {
    const ids = conjugateVerb('書く').map((f) => f.id);
    expect(ids).toHaveLength(13);
    expect(ids[0]).toBe('dictionary');
    expect(new Set(ids).size).toBe(13);
  });
});

describe('adjectives', () => {
  const adj = (w: string, t: 'i' | 'na', id: string) =>
    conjugateAdjective(w, t).find((f) => f.id === id)?.jp;

  it('conjugates i-adjectives', () => {
    expect(adj('高い', 'i', 'negative')).toBe('高くない');
    expect(adj('高い', 'i', 'past')).toBe('高かった');
    expect(adj('高い', 'i', 'pastNegative')).toBe('高くなかった');
    expect(adj('高い', 'i', 'te')).toBe('高くて');
    expect(adj('おいしい', 'i', 'adverb')).toBe('おいしく');
  });

  it('treats いい as よい', () => {
    expect(adj('いい', 'i', 'negative')).toBe('よくない');
    expect(adj('いい', 'i', 'past')).toBe('よかった');
    expect(adj('かっこいい', 'i', 'past')).toBe('かっこよかった');
  });

  it('conjugates na-adjectives', () => {
    expect(adj('きれい', 'na', 'attributive')).toBe('きれいな');
    expect(adj('きれい', 'na', 'negative')).toBe('きれいじゃない');
    expect(adj('静か', 'na', 'past')).toBe('静かだった');
    expect(adj('静か', 'na', 'adverb')).toBe('静かに');
  });

  it('rejects an i-adjective that does not end in い', () => {
    expect(conjugateAdjective('きれ', 'i')).toEqual([]);
    expect(conjugateAdjective('', 'na')).toEqual([]);
  });
});
