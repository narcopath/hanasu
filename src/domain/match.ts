const PUNCT = /[\s、。，．,.!?！？~〜・「」『』…ー]/g;

/** Fold katakana to hiragana, drop punctuation and the long-vowel mark, lowercase. */
export function normalizeJa(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(PUNCT, '')
    .toLowerCase();
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur: number[] = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min((prev[j] ?? 0) + 1, (cur[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
    }
    prev = cur;
  }
  return prev[n] ?? 0;
}

/** Similarity in [0, 1] after normalisation. Two empty strings count as no match. */
export function similarity(a: string, b: string): number {
  const x = normalizeJa(a);
  const y = normalizeJa(b);
  const longest = Math.max(x.length, y.length);
  if (longest === 0) return 0;
  return 1 - levenshtein(x, y) / longest;
}

export interface Target {
  jp: string;
  kana: string;
}

/** Best similarity of what was heard against the written form or the kana reading. */
export function matchScore(heard: string, target: Target): number {
  return Math.max(similarity(heard, target.jp), similarity(heard, target.kana));
}

export type Verdict = 'clear' | 'close' | 'miss';

export function verdictFor(score: number): Verdict {
  if (score >= 0.85) return 'clear';
  if (score >= 0.6) return 'close';
  return 'miss';
}
