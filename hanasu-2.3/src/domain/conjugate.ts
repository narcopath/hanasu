/**
 * A conjugation engine for the forms taught at N5 and N4. Pure string rules over the dictionary
 * form, written in kana or with kanji; only the last kana of a verb or adjective ever changes.
 */

export type VerbGroup = 'godan' | 'ichidan' | 'irregular';
export type AdjectiveType = 'i' | 'na';

export interface FormRow {
  id: string;
  label: string;
  jp: string;
  /** One line on when the form is used. */
  use: string;
}

/** Godan endings with their a, i, u, e, o row kana. */
const GODAN: Readonly<Record<string, readonly [string, string, string, string, string]>> = {
  う: ['わ', 'い', 'う', 'え', 'お'],
  く: ['か', 'き', 'く', 'け', 'こ'],
  ぐ: ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
  す: ['さ', 'し', 'す', 'せ', 'そ'],
  つ: ['た', 'ち', 'つ', 'て', 'と'],
  ぬ: ['な', 'に', 'ぬ', 'ね', 'の'],
  ぶ: ['ば', 'び', 'ぶ', 'べ', 'ぼ'],
  む: ['ま', 'み', 'む', 'め', 'も'],
  る: ['ら', 'り', 'る', 'れ', 'ろ'],
};

const TE: Readonly<Record<string, string>> = {
  う: 'って',
  つ: 'って',
  る: 'って',
  む: 'んで',
  ぶ: 'んで',
  ぬ: 'んで',
  く: 'いて',
  ぐ: 'いで',
  す: 'して',
};

/** Verbs that end in る but conjugate like godan verbs. A short list, not a complete one. */
const RU_BUT_GODAN = new Set([
  '帰る',
  'かえる',
  '入る',
  'はいる',
  '走る',
  'はしる',
  '切る',
  'きる',
  '知る',
  'しる',
  '要る',
  'いる',
  '減る',
  'へる',
  '蹴る',
  'ける',
  '握る',
  'にぎる',
  '参る',
  'まいる',
  '散る',
  'ちる',
  '喋る',
  'しゃべる',
]);

/** Single-kanji ichidan verbs, which the kana-row rule below cannot see. */
const ICHIDAN_KANJI = ['見る', '着る', '寝る', '出る', '居る', '似る', '煮る', '得る', '経る'];

const I_ROW = /[いきぎしじちぢにひびぴみり]る$/;
const E_ROW = /[えけげせぜてでねへべぺめれ]る$/;
const KANJI = /[\u4e00-\u9fff]/;

export function isKuru(word: string): boolean {
  return word === 'くる' || word.endsWith('来る') || word === '来る';
}

export function isSuru(word: string): boolean {
  return word.endsWith('する');
}

/**
 * Best guess at a verb's group from its dictionary form. A guess because kana alone cannot tell
 * 帰る (godan) from 食べる (ichidan); the UI lets the learner override it.
 */
export function guessGroup(word: string): VerbGroup {
  if (isKuru(word) || isSuru(word)) return 'irregular';
  if (RU_BUT_GODAN.has(word)) return 'godan';
  if (ICHIDAN_KANJI.some((v) => word.endsWith(v))) return 'ichidan';
  if (word.endsWith('る') && (I_ROW.test(word) || E_ROW.test(word))) return 'ichidan';
  return 'godan';
}

export function isVerbShape(word: string): boolean {
  return /[うくぐすつぬぶむる]$/.test(word) && word.length >= 2;
}

function godanForms(word: string): FormRow[] {
  const end = word.slice(-1);
  const stem = word.slice(0, -1);
  const row = GODAN[end];
  if (!row) return [];
  const [a, i, , e, o] = row;
  const goes = word.endsWith('行く') || word.endsWith('いく');
  const te = goes ? 'って' : (TE[end] ?? '');
  const ta = te.replace('て', 'た').replace('で', 'だ');
  const isAru = word === 'ある' || word === '有る';
  const nai = isAru ? 'ない' : `${stem}${a}ない`;
  const naiStem = isAru ? '' : `${stem}${a}`;
  return finish({
    dictionary: word,
    masu: `${stem}${i}ます`,
    mashita: `${stem}${i}ました`,
    masen: `${stem}${i}ません`,
    te: `${stem}${te}`,
    nai,
    nakatta: isAru ? 'なかった' : `${naiStem}なかった`,
    ta: `${stem}${ta}`,
    potential: `${stem}${e}る`,
    volitional: `${stem}${o}う`,
    tai: `${stem}${i}たい`,
    ba: `${stem}${e}ば`,
    tara: `${stem}${ta}ら`,
  });
}

function ichidanForms(word: string): FormRow[] {
  const stem = word.slice(0, -1);
  return finish({
    dictionary: word,
    masu: `${stem}ます`,
    mashita: `${stem}ました`,
    masen: `${stem}ません`,
    te: `${stem}て`,
    nai: `${stem}ない`,
    nakatta: `${stem}なかった`,
    ta: `${stem}た`,
    potential: `${stem}られる`,
    volitional: `${stem}よう`,
    tai: `${stem}たい`,
    ba: `${stem}れば`,
    tara: `${stem}たら`,
  });
}

function suruForms(word: string): FormRow[] {
  const p = word.slice(0, -2);
  return finish({
    dictionary: word,
    masu: `${p}します`,
    mashita: `${p}しました`,
    masen: `${p}しません`,
    te: `${p}して`,
    nai: `${p}しない`,
    nakatta: `${p}しなかった`,
    ta: `${p}した`,
    potential: `${p}できる`,
    volitional: `${p}しよう`,
    tai: `${p}したい`,
    ba: `${p}すれば`,
    tara: `${p}したら`,
  });
}

function kuruForms(word: string): FormRow[] {
  // The kanji stays put and only the reading changes, so kanji spelling and kana spelling differ.
  const kanji = KANJI.test(word);
  const p = word.slice(0, -2);
  const k = (kana: string, withKanji: string) => `${p}${kanji ? withKanji : kana}`;
  return finish({
    dictionary: word,
    masu: k('きます', '来ます'),
    mashita: k('きました', '来ました'),
    masen: k('きません', '来ません'),
    te: k('きて', '来て'),
    nai: k('こない', '来ない'),
    nakatta: k('こなかった', '来なかった'),
    ta: k('きた', '来た'),
    potential: k('こられる', '来られる'),
    volitional: k('こよう', '来よう'),
    tai: k('きたい', '来たい'),
    ba: k('くれば', '来れば'),
    tara: k('きたら', '来たら'),
  });
}

type Key =
  | 'dictionary'
  | 'masu'
  | 'mashita'
  | 'masen'
  | 'te'
  | 'nai'
  | 'nakatta'
  | 'ta'
  | 'potential'
  | 'volitional'
  | 'tai'
  | 'ba'
  | 'tara';

const VERB_META: readonly { id: Key; label: string; use: string }[] = [
  {
    id: 'dictionary',
    label: 'Dictionary',
    use: 'Plain present. Used with friends and inside longer sentences.',
  },
  { id: 'masu', label: 'Polite', use: 'Polite present or future: 食べます.' },
  { id: 'mashita', label: 'Polite past', use: 'Polite past: 食べました.' },
  {
    id: 'masen',
    label: 'Polite negative',
    use: 'Polite “do not”: 食べません.',
  },
  {
    id: 'te',
    label: 'て-form',
    use: 'Requests, linking actions, ている and てもいい.',
  },
  {
    id: 'nai',
    label: 'Negative',
    use: 'Plain “do not”; also ないでください and なければ.',
  },
  { id: 'nakatta', label: 'Past negative', use: 'Plain “did not”.' },
  { id: 'ta', label: 'Past', use: 'Plain past; also たことがある and たら.' },
  { id: 'potential', label: 'Potential', use: '“Can do”: 食べられる.' },
  {
    id: 'volitional',
    label: 'Volitional',
    use: '“Let’s” and “I will”; also と思う for plans.',
  },
  { id: 'tai', label: 'Want to', use: '“I want to do”: 食べたい.' },
  { id: 'ba', label: 'Conditional ば', use: '“If” in general: 食べれば.' },
  {
    id: 'tara',
    label: 'Conditional たら',
    use: '“If” or “when”, the everyday one: 食べたら.',
  },
];

function finish(forms: Record<Key, string>): FormRow[] {
  return VERB_META.map((m) => ({
    id: m.id,
    label: m.label,
    jp: forms[m.id],
    use: m.use,
  }));
}

/** Returns every form for a verb, or an empty list when the word does not look like a verb. */
export function conjugateVerb(word: string, group: VerbGroup = guessGroup(word)): FormRow[] {
  const w = word.trim();
  if (!isVerbShape(w)) return [];
  if (group === 'irregular') {
    if (isKuru(w)) return kuruForms(w);
    if (isSuru(w)) return suruForms(w);
    return [];
  }
  if (group === 'ichidan') return w.endsWith('る') ? ichidanForms(w) : [];
  return godanForms(w);
}

export function conjugateAdjective(word: string, type: AdjectiveType): FormRow[] {
  const w = word.trim();
  if (w.length < 2) return [];
  if (type === 'i') {
    if (!w.endsWith('い')) return [];
    // いい is the only i-adjective whose stem changes: いい becomes よ.
    const stem = w.endsWith('いい') ? `${w.slice(0, -2)}よ` : w.slice(0, -1);
    return [
      {
        id: 'dictionary',
        label: 'Dictionary',
        jp: w,
        use: 'Plain present: 高い.',
      },
      {
        id: 'polite',
        label: 'Polite',
        jp: `${w}です`,
        use: 'Polite present: 高いです.',
      },
      {
        id: 'negative',
        label: 'Negative',
        jp: `${stem}くない`,
        use: 'Drop い, add くない.',
      },
      {
        id: 'past',
        label: 'Past',
        jp: `${stem}かった`,
        use: 'Drop い, add かった.',
      },
      {
        id: 'pastNegative',
        label: 'Past negative',
        jp: `${stem}くなかった`,
        use: 'Drop い, add くなかった.',
      },
      {
        id: 'te',
        label: 'て-form',
        use: 'Links descriptions: 高くて大きい.',
        jp: `${stem}くて`,
      },
      {
        id: 'adverb',
        label: 'Adverb',
        use: 'Describes a verb: 高く売る.',
        jp: `${stem}く`,
      },
    ];
  }
  return [
    {
      id: 'dictionary',
      label: 'Dictionary',
      jp: w,
      use: 'The stem on its own.',
    },
    { id: 'polite', label: 'Polite', jp: `${w}です`, use: 'Add です.' },
    {
      id: 'attributive',
      label: 'Before a noun',
      jp: `${w}な`,
      use: 'Add な: きれいな花.',
    },
    {
      id: 'negative',
      label: 'Negative',
      jp: `${w}じゃない`,
      use: 'Add じゃない (ではない, formally).',
    },
    {
      id: 'past',
      label: 'Past',
      jp: `${w}だった`,
      use: 'Add だった (でした, politely).',
    },
    {
      id: 'pastNegative',
      label: 'Past negative',
      jp: `${w}じゃなかった`,
      use: 'Add じゃなかった.',
    },
    {
      id: 'te',
      label: 'て-form',
      jp: `${w}で`,
      use: 'Links descriptions: 静かできれい.',
    },
    {
      id: 'adverb',
      label: 'Adverb',
      jp: `${w}に`,
      use: 'Add に: きれいに書く.',
    },
  ];
}
