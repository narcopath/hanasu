/** Sentence frames: a fixed pattern with slots the learner fills with words of their choice. */

export interface Chunk {
  jp: string;
  kana: string;
  romaji: string;
}

export interface Word extends Chunk {
  en: string;
}

export interface Frame {
  id: string;
  unit: string;
  title: string;
  /** Why the pattern is shaped this way; shown when an attempt is wrong. */
  rule: string;
  slots: { label: string; words: Word[] }[];
  /** `null` stands for the next slot, in order. */
  parts: (Chunk | null)[];
  /** English with {0}, {1} standing for the chosen words. */
  en: string;
}

const c = (jp: string, kana: string, romaji: string): Chunk => ({
  jp,
  kana,
  romaji,
});
const w = (jp: string, kana: string, romaji: string, en: string): Word => ({
  jp,
  kana,
  romaji,
  en,
});

export const FRAMES: readonly Frame[] = [
  {
    id: 'f-desu',
    unit: 'intro',
    title: 'Say who you are',
    rule: 'は (read wa) marks the topic. です closes a polite statement and goes last.',
    slots: [
      {
        label: 'You are',
        words: [
          w('学生', 'がくせい', 'gakusei', 'a student'),
          w('先生', 'せんせい', 'sensei', 'a teacher'),
          w('会社員', 'かいしゃいん', 'kaishain', 'an office worker'),
        ],
      },
    ],
    parts: [c('私', 'わたし', 'watashi'), c('は', 'は', 'wa'), null, c('です', 'です', 'desu')],
    en: 'I am {0}.',
  },
  {
    id: 'f-kudasai',
    unit: 'food',
    title: 'Order something',
    rule: 'を marks the thing you want, and ください follows it.',
    slots: [
      {
        label: 'Order',
        words: [
          w('水', 'みず', 'mizu', 'water'),
          w('お茶', 'おちゃ', 'ocha', 'tea'),
          w('コーヒー', 'コーヒー', 'kōhī', 'coffee'),
          w('パン', 'パン', 'pan', 'bread'),
        ],
      },
    ],
    parts: [null, c('を', 'を', 'o'), c('ください', 'ください', 'kudasai')],
    en: '{0}, please.',
  },
  {
    id: 'f-doko',
    unit: 'travel',
    title: 'Ask where something is',
    rule: 'Name the thing, mark it with は, then ask どこですか. The か makes it a question.',
    slots: [
      {
        label: 'Place',
        words: [
          w('駅', 'えき', 'eki', 'the station'),
          w('トイレ', 'トイレ', 'toire', 'the toilet'),
          w('銀行', 'ぎんこう', 'ginkō', 'the bank'),
          w('病院', 'びょういん', 'byōin', 'the hospital'),
        ],
      },
    ],
    parts: [null, c('は', 'は', 'wa'), c('どこ', 'どこ', 'doko'), c('ですか', 'ですか', 'desu ka')],
    en: 'Where is {0}?',
  },
  {
    id: 'f-iku',
    unit: 'daily',
    title: 'Say where you are going',
    rule: 'A time word like 明日 needs no particle. に marks the destination. The verb goes last.',
    slots: [
      {
        label: 'When',
        words: [
          w('今日', 'きょう', 'kyō', 'today'),
          w('明日', 'あした', 'ashita', 'tomorrow'),
          w('毎日', 'まいにち', 'mainichi', 'every day'),
        ],
      },
      {
        label: 'Where',
        words: [
          w('学校', 'がっこう', 'gakkō', 'to school'),
          w('会社', 'かいしゃ', 'kaisha', 'to the office'),
          w('駅', 'えき', 'eki', 'to the station'),
        ],
      },
    ],
    parts: [null, null, c('に', 'に', 'ni'), c('行きます', 'いきます', 'ikimasu')],
    en: 'I go {1} {0}.',
  },
  {
    id: 'f-suki',
    unit: 'daily',
    title: 'Say what you like',
    rule: '好き describes the thing liked, so that thing takes が, not を.',
    slots: [
      {
        label: 'You like',
        words: [
          w('すし', 'すし', 'sushi', 'sushi'),
          w('音楽', 'おんがく', 'ongaku', 'music'),
          w('日本語', 'にほんご', 'nihongo', 'Japanese'),
          w('犬', 'いぬ', 'inu', 'dogs'),
        ],
      },
    ],
    parts: [null, c('が', 'が', 'ga'), c('好き', 'すき', 'suki'), c('です', 'です', 'desu')],
    en: 'I like {0}.',
  },
  {
    id: 'f-temo',
    unit: 'te',
    title: 'Ask permission',
    rule: 'The て-form plus もいいですか asks "may I?".',
    slots: [
      {
        label: 'May I',
        words: [
          w('座って', 'すわって', 'suwatte', 'sit here'),
          w('写真を撮って', 'しゃしんをとって', 'shashin o totte', 'take a photo'),
          w('窓を開けて', 'まどをあけて', 'mado o akete', 'open the window'),
        ],
      },
    ],
    parts: [null, c('も', 'も', 'mo'), c('いい', 'いい', 'ii'), c('ですか', 'ですか', 'desu ka')],
    en: 'May I {0}?',
  },
  {
    id: 'f-tai',
    unit: 'can',
    title: 'Say what you want to do',
    rule: 'Replace ます with たい: 行きます becomes 行きたい. Add です to stay polite.',
    slots: [
      {
        label: 'You want to',
        words: [
          w('日本に行き', 'にほんにいき', 'nihon ni iki', 'go to Japan'),
          w('映画を見', 'えいがをみ', 'eiga o mi', 'watch a film'),
          w('すしを食べ', 'すしをたべ', 'sushi o tabe', 'eat sushi'),
        ],
      },
    ],
    parts: [null, c('たい', 'たい', 'tai'), c('です', 'です', 'desu')],
    en: 'I want to {0}.',
  },
];
