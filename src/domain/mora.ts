const SMALL_KANA = new Set('ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ');
const IGNORED = /[\s、。，．・？?！!]/g;
const SPECIAL = new Set('っッんンー');

/** Split kana into mora (the beats Japanese is timed by). Small ゃゅょ join the previous kana. */
export function splitMoras(kana: string): string[] {
  const out: string[] = [];
  for (const ch of kana.replace(IGNORED, '')) {
    if (SMALL_KANA.has(ch) && out.length > 0) {
      out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
  }
  return out;
}

/** Sokuon っ, moraic ん and the long-vowel mark ー each take a full beat of their own. */
export function isSpecialMora(mora: string): boolean {
  return mora.length === 1 && SPECIAL.has(mora);
}
