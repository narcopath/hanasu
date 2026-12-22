import { BASIC, DAKUTEN, YOON, toKatakana } from '../domain/kanaTable';
import type { Kana } from '../domain/types';

function build(script: Kana['script']): Kana[] {
  const groups = [
    ['basic', BASIC],
    ['dakuten', DAKUTEN],
    ['yoon', YOON],
  ] as const;
  const prefix = script === 'hiragana' ? 'h' : 'k';
  return groups.flatMap(([group, rows]) =>
    rows.map(([hira, romaji]): Kana => {
      const char = script === 'hiragana' ? hira : toKatakana(hira);
      return { id: `${prefix}:${char}`, char, romaji, script, group };
    }),
  );
}

export const HIRAGANA: readonly Kana[] = build('hiragana');
export const KATAKANA: readonly Kana[] = build('katakana');
