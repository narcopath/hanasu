import type { GrammarLesson } from '../domain/types';
import { build, choice, ex } from './grammarHelpers';

export const GRAMMAR_A: readonly GrammarLesson[] = [
  {
    id: 'g01-desu',
    unit: 'intro',
    title: 'Saying what something is',
    titleJp: 'AはBです',
    summary: 'The most basic Japanese sentence. It names a topic and says what it is.',
    points: [
      'です is the polite "is, am, are". It goes at the very end of the sentence.',
      'は marks the topic, the thing you are talking about. Here it is read "wa", not "ha".',
      'Add か at the end to make a question. The word order does not change.',
      'To say "is not", use じゃありません.',
    ],
    patterns: ['A は B です', 'A は B ですか', 'A は B じゃ ありません'],
    examples: [
      ex('私は学生です', 'わたしはがくせいです', 'watashi wa gakusei desu', 'I am a student.'),
      ex(
        '田中さんは先生ですか',
        'たなかさんはせんせいですか',
        'tanaka san wa sensei desu ka',
        'Is Mr. Tanaka a teacher?',
      ),
      ex(
        '私は先生じゃありません',
        'わたしはせんせいじゃありません',
        'watashi wa sensei ja arimasen',
        'I am not a teacher.',
      ),
      ex('これは本です', 'これはほんです', 'kore wa hon desu', 'This is a book.'),
    ],
    exercises: [
      choice(
        'Which particle marks the topic? 私( )学生です',
        ['は', 'を', 'に', 'で'],
        'は marks the topic and is read "wa".',
      ),
      choice(
        'Complete the question: 田中さんは先生です( )',
        ['か', 'が', 'を', 'に'],
        'か at the end turns a statement into a question.',
      ),
      build(
        'I am not a teacher.',
        ['わたしは', 'せんせい', 'じゃ', 'ありません'],
        'Topic, noun, then じゃ ありません to negate.',
      ),
      build('Is this a book?', ['これは', 'ほん', 'ですか'], 'Statement order plus か.'),
    ],
  },
  {
    id: 'g02-mo-no',
    unit: 'intro',
    title: 'Also, and belonging',
    titleJp: 'も と の',
    summary: 'Two small particles that do a lot: も for "also" and の for "of" or "\'s".',
    points: [
      'も replaces は when the same thing is also true of something else.',
      'の links two nouns. A の B means "B of A" or "A\'s B".',
      'In a chain, the noun you are describing comes last: 日本語の先生 is "a Japanese-language teacher".',
    ],
    patterns: ['A も B です', 'A の B'],
    examples: [
      ex('私も学生です', 'わたしもがくせいです', 'watashi mo gakusei desu', 'I am a student too.'),
      ex(
        'これは私の本です',
        'これはわたしのほんです',
        'kore wa watashi no hon desu',
        'This is my book.',
      ),
      ex(
        '田中さんは日本語の先生です',
        'たなかさんはにほんごのせんせいです',
        'tanaka san wa nihongo no sensei desu',
        'Mr. Tanaka is a Japanese teacher.',
      ),
      ex(
        'マイクさんも友達です',
        'マイクさんもともだちです',
        'maiku san mo tomodachi desu',
        'Mike is a friend too.',
      ),
    ],
    exercises: [
      choice(
        'I am a student too: 私( )学生です',
        ['も', 'の', 'を', 'で'],
        'も means "also" and takes the place of は.',
      ),
      choice(
        'my book: 私( )本',
        ['の', 'も', 'を', 'は'],
        'の joins the owner to the thing owned.',
      ),
      build(
        "This is my friend's book.",
        ['これは', 'ともだちの', 'ほん', 'です'],
        'Owner の thing.',
      ),
      choice(
        'Which means "Mike is a teacher too"?',
        [
          'マイクさんも せんせいです',
          'マイクさんを せんせいです',
          'マイクさんの せんせいです',
          'マイクさんに せんせいです',
        ],
        'も is the particle for "also".',
      ),
    ],
  },
  {
    id: 'g03-numbers',
    unit: 'numbers',
    title: 'Numbers, time and money',
    titleJp: '数・時間・円',
    summary:
      'Count to ten, tell the time and say prices, including the sound changes that trip learners up.',
    points: [
      '1 to 10: いち、に、さん、し/よん、ご、ろく、しち/なな、はち、きゅう/く、じゅう.',
      'Hours add じ, but 4, 7 and 9 are irregular: よじ、しちじ、くじ.',
      'Minutes add ふん or ぷん: ごふん、ろっぷん、じゅっぷん. 半 (はん) means "half past".',
      'Prices add 円 (えん). 300 is さんびゃくえん, 600 is ろっぴゃくえん, 800 is はっぴゃくえん.',
    ],
    patterns: ['いま N じ です', 'N ふん/ぷん', 'N えん です'],
    examples: [
      ex('今三時です', 'いまさんじです', 'ima sanji desu', "It is three o'clock."),
      ex('今四時半です', 'いまよじはんです', 'ima yoji han desu', 'It is half past four.'),
      ex(
        'これは五百円です',
        'これはごひゃくえんです',
        'kore wa gohyaku en desu',
        'This is 500 yen.',
      ),
      ex('今何時ですか', 'いまなんじですか', 'ima nanji desu ka', 'What time is it now?'),
    ],
    exercises: [
      choice(
        "How do you say 7 o'clock?",
        ['しちじ', 'ななじ', 'しちふん', 'ななふん'],
        "7 o'clock is しちじ. The reading なな is not used for the hour.",
      ),
      choice(
        "How do you say 4 o'clock?",
        ['よじ', 'しじ', 'よんじ', 'よつじ'],
        "4 o'clock is よじ.",
      ),
      choice(
        'How do you say 300 yen?',
        ['さんびゃくえん', 'さんひゃくえん', 'さんびゃくじ', 'みっつえん'],
        '300 voices the h to b: さんびゃく.',
      ),
      build('What time is it now?', ['いま', 'なんじ', 'ですか'], 'なんじ asks the hour.'),
    ],
  },
  {
    id: 'g04-masu',
    unit: 'food',
    title: 'Polite verbs and the object',
    titleJp: 'ます形と を',
    summary: 'Verbs end the sentence and the object comes before them, marked by を.',
    points: [
      'The polite form ends in ます. It covers the present and the near future.',
      'The polite negative is ません.',
      'を marks the thing the verb acts on. It is read "o".',
      'The verb always comes last. Word order is topic, object, verb.',
    ],
    patterns: ['N を Vます', 'N を Vません', 'N を Vますか'],
    examples: [
      ex(
        '私は水を飲みます',
        'わたしはみずをのみます',
        'watashi wa mizu o nomimasu',
        'I drink water.',
      ),
      ex(
        '毎日日本語を勉強します',
        'まいにちにほんごをべんきょうします',
        'mainichi nihongo o benkyō shimasu',
        'I study Japanese every day.',
      ),
      ex('肉を食べません', 'にくをたべません', 'niku o tabemasen', "I don't eat meat."),
      ex('テレビを見ますか', 'テレビをみますか', 'terebi o mimasu ka', 'Do you watch TV?'),
    ],
    exercises: [
      choice(
        'I eat fish: 魚( )食べます',
        ['を', 'は', 'に', 'も'],
        'を marks the object of the verb.',
      ),
      choice(
        'Polite negative of のみます',
        ['のみません', 'のみませんでした', 'のまない', 'のみますん'],
        'Swap ます for ません.',
      ),
      build('I read a book every day.', ['まいにち', 'ほんを', 'よみます'], 'Time, object, verb.'),
      build('Do you drink coffee?', ['コーヒーを', 'のみますか'], 'Object, verb, か.'),
    ],
  },
  {
    id: 'g05-requests',
    unit: 'food',
    title: 'Asking, inviting and suggesting',
    titleJp: 'ください・ませんか・ましょう',
    summary: 'Three patterns that cover ordering food, inviting a friend and making plans.',
    points: [
      'N をください means "Please give me N". Use it when you point at something or order.',
      'Verb ませんか is a gentle invitation: "Would you like to…?"',
      'Verb ましょう means "Let\'s…". Hold the long ō in ましょう for two beats.',
      'お願いします is a polite "please" when asking for a service or an item.',
    ],
    patterns: ['N を ください', 'V ませんか', 'V ましょう'],
    examples: [
      ex('水をください', 'みずをください', 'mizu o kudasai', 'Water, please.'),
      ex(
        'コーヒーを飲みませんか',
        'コーヒーをのみませんか',
        'kōhī o nomimasen ka',
        'Would you like to have coffee?',
      ),
      ex(
        '一緒に食べましょう',
        'いっしょにたべましょう',
        'issho ni tabemashō',
        "Let's eat together.",
      ),
      ex(
        'メニューをお願いします',
        'メニューをおねがいします',
        'menyū o onegai shimasu',
        'The menu, please.',
      ),
    ],
    exercises: [
      choice(
        'Which invites someone to drink?',
        ['のみませんか', 'のみます', 'のみません', 'のみました'],
        'ませんか is the polite invitation.',
      ),
      choice(
        'Which means "Let\'s go"?',
        ['いきましょう', 'いきません', 'いきました', 'いきますか'],
        'ましょう means "let\'s".',
      ),
      build('Tea, please.', ['おちゃを', 'ください'], 'N を ください.'),
      build(
        "Let's go to the station together.",
        ['いっしょに', 'えきへ', 'いきましょう'],
        "Together, destination, let's go.",
      ),
    ],
  },
  {
    id: 'g06-existence',
    unit: 'travel',
    title: 'There is and there are',
    titleJp: 'あります・います',
    summary: 'Two verbs for existence: one for things, one for people and animals.',
    points: [
      'あります is for things and plants. います is for people and animals.',
      'Place に Thing が あります says what exists where.',
      'Thing は Place に あります says where a known thing is. Use どこ to ask.',
      'The negatives are ありません and いません.',
    ],
    patterns: ['Place に N が あります', 'Place に N が います', 'N は どこに ありますか'],
    examples: [
      ex(
        '駅の前に店があります',
        'えきのまえにみせがあります',
        'eki no mae ni mise ga arimasu',
        'There is a shop in front of the station.',
      ),
      ex('家に犬がいます', 'いえにいぬがいます', 'ie ni inu ga imasu', 'There is a dog at home.'),
      ex(
        'トイレはどこにありますか',
        'トイレはどこにありますか',
        'toire wa doko ni arimasu ka',
        'Where is the restroom?',
      ),
      ex(
        '先生は学校にいます',
        'せんせいはがっこうにいます',
        'sensei wa gakkō ni imasu',
        'The teacher is at school.',
      ),
    ],
    exercises: [
      choice(
        'There is a cat: ねこが( )',
        ['います', 'あります', 'です', 'ます'],
        'Animals use います.',
      ),
      choice(
        'There is a book: ほんが( )',
        ['あります', 'います', 'ありません', 'いません'],
        'Things use あります.',
      ),
      build(
        'Where is the station?',
        ['えきは', 'どこに', 'ありますか'],
        'Thing は どこに ありますか.',
      ),
      build(
        'There is a dog at home.',
        ['いえに', 'いぬが', 'います'],
        'Place に animal が います.',
      ),
    ],
  },
];
