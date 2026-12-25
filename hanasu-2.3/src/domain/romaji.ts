import { BASIC, DAKUTEN, EXTENDED, YOON, toHiragana } from './kanaTable';

const MAP = new Map<string, string>(
  [...BASIC, ...DAKUTEN, ...YOON, ...EXTENDED].map(([kana, romaji]) => [kana, romaji]),
);
const VOWELS = 'aiueo';

/**
 * Hepburn romanisation of a kana string. Katakana is folded to hiragana first. The long-vowel
 * mark ー repeats the previous vowel, and っ doubles the next consonant (tch before ch).
 * Characters that are not kana (spaces, punctuation) pass through unchanged.
 */
export function toRomaji(input: string): string {
  const kana = toHiragana(input);
  let out = '';
  let doubleNext = false;
  let i = 0;

  while (i < kana.length) {
    const ch = kana[i] as string;

    if (ch === 'っ') {
      doubleNext = true;
      i += 1;
      continue;
    }
    if (ch === 'ー') {
      const last = out[out.length - 1];
      if (last && VOWELS.includes(last)) out += last;
      i += 1;
      continue;
    }

    const pair = kana.slice(i, i + 2);
    let chunk = MAP.get(pair);
    let width = 2;
    if (chunk === undefined) {
      chunk = MAP.get(ch);
      width = 1;
    }
    if (chunk === undefined) {
      out += ch;
      doubleNext = false;
      i += 1;
      continue;
    }

    if (doubleNext) {
      chunk = chunk.startsWith('ch') ? `t${chunk}` : `${chunk[0] as string}${chunk}`;
      doubleNext = false;
    }
    out += chunk;
    i += width;
  }
  return out;
}

const MACRONS: Record<string, string> = {
  ā: 'a',
  ī: 'i',
  ū: 'u',
  ē: 'e',
  ō: 'o',
};

/**
 * Reduce romaji to a form where legitimate spelling variants compare equal. Spaces, hyphens,
 * apostrophes and punctuation are dropped, macrons become plain vowels, long vowels collapse, and
 * the particles は, を and へ (read wa, o and e) are not told apart from ha, wo and he. The same
 * function runs on both sides of a comparison, so it only has to be consistent, not linguistically
 * perfect.
 */
export function canonRomaji(romaji: string): string {
  return romaji
    .toLowerCase()
    .replace(/[\s'’\-、。,.!?！？]/g, '')
    .replace(/[āīūēō]/g, (m) => MACRONS[m] ?? m)
    .replace(/ou/g, 'o')
    .replace(/oo/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/ii/g, 'i')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'e')
    .replace(/ei/g, 'e')
    .replace(/he/g, 'e')
    .replace(/wo/g, 'o')
    .replace(/ha/g, 'wa');
}

/** True when the written romaji is a fair rendering of the kana reading. */
export function romajiMatchesKana(kana: string, romaji: string): boolean {
  return canonRomaji(toRomaji(kana)) === canonRomaji(romaji);
}
