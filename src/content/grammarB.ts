import type { GrammarLesson } from '../domain/types';
import { build, choice, ex } from './grammarHelpers';

export const GRAMMAR_B: readonly GrammarLesson[] = [
  {
    id: 'g07-place-particles',
    unit: 'travel',
    title: 'Where, when and how',
    titleJp: 'に・で・へ・から・まで',
    summary:
      'Five particles that tell you the time, the destination, the place of an action and the means.',
    points: [
      'に marks a point in time (七時に) and a destination or the place something exists.',
      'へ marks the direction you head in. It is written へ but read "e".',
      'で marks the place where an action happens, and the means: 電車で is "by train".',
      'から and まで mean "from" and "until, up to".',
    ],
    patterns: ['Time に Vます', 'Place へ いきます', 'Place で Vます', 'Means で いきます'],
    examples: [
      ex('七時に起きます', 'しちじにおきます', 'shichiji ni okimasu', 'I get up at seven.'),
      ex('学校へ行きます', 'がっこうへいきます', 'gakkō e ikimasu', 'I go to school.'),
      ex('電車で行きます', 'でんしゃでいきます', 'densha de ikimasu', 'I go by train.'),
      ex(
        '九時から五時まで勉強します',
        'くじからごじまでべんきょうします',
        'kuji kara goji made benkyō shimasu',
        'I study from nine to five.',
      ),
    ],
    exercises: [
      choice(
        'I go by train: 電車( )行きます',
        ['で', 'に', 'を', 'は'],
        'で marks the means of transport.',
      ),
      choice(
        'I get up at six: 六時( )起きます',
        ['に', 'で', 'を', 'も'],
        'に marks a point in time.',
      ),
      choice(
        'I eat lunch at school: 学校( )昼ご飯を食べます',
        ['で', 'に', 'を', 'が'],
        'で marks where an action happens.',
      ),
      build('I go to the station.', ['えきへ', 'いきます'], 'Destination へ, then the verb.'),
    ],
  },
  {
    id: 'g08-demonstratives',
    unit: 'shopping',
    title: 'This, that and which',
    titleJp: 'これ・それ・あれ',
    summary:
      'Point at things and places. The set splits by distance from the speaker and the listener.',
    points: [
      'これ is near me, それ is near you, あれ is far from both of us, どれ asks "which".',
      'この、その、あの、どの need a noun right after them: この本.',
      'れ words stand alone. の words describe a noun.',
      'For places use ここ、そこ、あそこ、どこ.',
    ],
    patterns: ['これ/それ/あれ は N です', 'この/その/あの N は …', 'ここ/そこ/あそこ'],
    examples: [
      ex('これは何ですか', 'これはなんですか', 'kore wa nan desu ka', 'What is this?'),
      ex(
        'それは私の本です',
        'それはわたしのほんです',
        'sore wa watashi no hon desu',
        'That is my book.',
      ),
      ex(
        'あの人は先生です',
        'あのひとはせんせいです',
        'ano hito wa sensei desu',
        'That person is a teacher.',
      ),
      ex(
        'トイレはあそこです',
        'トイレはあそこです',
        'toire wa asoko desu',
        'The restroom is over there.',
      ),
    ],
    exercises: [
      choice('this book: ( )本', ['この', 'これ', 'ここ', 'こう'], 'Before a noun you need この.'),
      choice(
        'Which word means "that over there"?',
        ['あれ', 'それ', 'これ', 'どれ'],
        'あ words are far from both speakers.',
      ),
      build('What is that?', ['それは', 'なんですか'], 'Topic, question.'),
      build('That person is a student.', ['あのひとは', 'がくせいです'], 'あの describes ひと.'),
    ],
  },
  {
    id: 'g09-adjectives',
    unit: 'shopping',
    title: 'Describing things',
    titleJp: 'い形容詞・な形容詞',
    summary: 'Japanese has two kinds of adjective, and each one has its own endings.',
    points: [
      'い-adjectives end in い: おおきい、たかい、やすい. They go straight before a noun.',
      'Polite present: たかいです. Negative: たかくないです (drop い, add くない).',
      'な-adjectives such as きれい and すき take な before a noun: きれいな家.',
      'Negative of a な-adjective: きれいじゃありません.',
    ],
    patterns: [
      'い-adj + N',
      'い-adj です / くないです',
      'な-adj + な + N',
      'な-adj です / じゃ ありません',
    ],
    examples: [
      ex(
        'この本は高いです',
        'このほんはたかいです',
        'kono hon wa takai desu',
        'This book is expensive.',
      ),
      ex('高くないです', 'たかくないです', 'takaku nai desu', "It isn't expensive."),
      ex(
        '小さい犬がいます',
        'ちいさいいぬがいます',
        'chiisai inu ga imasu',
        'There is a small dog.',
      ),
      ex('きれいな家です', 'きれいないえです', 'kirei na ie desu', "It's a pretty house."),
    ],
    exercises: [
      choice(
        'This is cheap: この本は( )です',
        ['やすい', 'やすいな', 'やすく', 'やすいだ'],
        'い-adjectives stay as they are before です.',
      ),
      choice(
        "It isn't expensive.",
        ['たかくないです', 'たかいないです', 'たかじゃないです', 'たかいくないです'],
        'Drop the final い and add くないです.',
      ),
      choice(
        'a pretty flower: きれい( )花',
        ['な', 'い', 'の', 'に'],
        'な-adjectives take な before a noun.',
      ),
      build('That shop is big.', ['あのみせは', 'おおきいです'], 'い-adjective plus です.'),
    ],
  },
  {
    id: 'g10-past',
    unit: 'daily',
    title: 'What happened',
    titleJp: '過去形',
    summary: 'The past tense of polite verbs, です and い-adjectives.',
    points: [
      'Verbs: ます becomes ました, and ません becomes ませんでした.',
      'です becomes でした.',
      'い-adjectives: たかいです becomes たかかったです, and negative past is たかくなかったです.',
      'Time words like 昨日 (yesterday) usually come at the start of the sentence.',
    ],
    patterns: ['V ました / V ませんでした', 'N でした', 'い-adj かったです'],
    examples: [
      ex(
        '昨日学校へ行きました',
        'きのうがっこうへいきました',
        'kinō gakkō e ikimashita',
        'I went to school yesterday.',
      ),
      ex('昨日は雨でした', 'きのうはあめでした', 'kinō wa ame deshita', 'It was rainy yesterday.'),
      ex(
        'ご飯はおいしかったです',
        'ごはんはおいしかったです',
        'gohan wa oishikatta desu',
        'The meal was delicious.',
      ),
      ex(
        '肉を食べませんでした',
        'にくをたべませんでした',
        'niku o tabemasen deshita',
        "I didn't eat meat.",
      ),
    ],
    exercises: [
      choice(
        'I ate.',
        ['たべました', 'たべます', 'たべません', 'たべませんでした'],
        'ました is the polite past.',
      ),
      choice(
        'I did not go.',
        ['いきませんでした', 'いきませんました', 'いきました', 'いきません'],
        'ませんでした is the polite negative past.',
      ),
      choice(
        'It was cheap.',
        ['やすかったです', 'やすいでした', 'やすくでした', 'やすでした'],
        'い becomes かった.',
      ),
      build(
        'I drank water yesterday.',
        ['きのう', 'みずを', 'のみました'],
        'Time, object, past verb.',
      ),
    ],
  },
  {
    id: 'g11-want-like',
    unit: 'daily',
    title: 'Wanting and liking',
    titleJp: 'たい・好き',
    summary: 'Say what you want to do and what you like.',
    points: [
      'Take the ます form, drop ます and add たいです: のみます becomes のみたいです, "I want to drink".',
      'たい works like an い-adjective, so the negative is たくないです.',
      'すき is a な-adjective. The thing you like takes が: ねこが好きです.',
      'The thing you want to do may take が or を: 水が飲みたいです.',
    ],
    patterns: ['V stem + たいです', 'N が すきです', 'N は すきじゃ ありません'],
    examples: [
      ex(
        '日本へ行きたいです',
        'にほんへいきたいです',
        'nihon e ikitai desu',
        'I want to go to Japan.',
      ),
      ex(
        '水が飲みたいです',
        'みずがのみたいです',
        'mizu ga nomitai desu',
        'I want to drink water.',
      ),
      ex('猫が好きです', 'ねこがすきです', 'neko ga suki desu', 'I like cats.'),
      ex(
        '肉は好きじゃありません',
        'にくはすきじゃありません',
        'niku wa suki ja arimasen',
        "I don't like meat.",
      ),
    ],
    exercises: [
      choice(
        'I want to eat.',
        ['たべたいです', 'たべますたい', 'たべるたいです', 'たべいたいです'],
        'Stem た べ plus たいです.',
      ),
      choice(
        'I like dogs: 犬( )好きです',
        ['が', 'を', 'に', 'で'],
        'The thing you like takes が.',
      ),
      choice(
        "I don't want to go.",
        ['いきたくないです', 'いきたいじゃありません', 'いかたくないです', 'いきくないです'],
        'たい behaves like an い-adjective: たくない.',
      ),
      build('I want to drink tea.', ['おちゃが', 'のみたいです'], 'Object が, stem + たいです.'),
    ],
  },
  {
    id: 'g12-te-form',
    unit: 'help',
    title: 'The te-form',
    titleJp: 'て形',
    summary: 'One form that unlocks requests, ongoing actions and chains of events.',
    points: [
      'V てください means "Please do V". It is the polite request.',
      'V ています means "is doing V" or describes a continuing state.',
      'るverbs drop る and add て: たべる becomes たべて. する becomes して, くる becomes きて.',
      'うverbs change by ending: く becomes いて, む and ぶ become んで, う、つ、る become って, す becomes して. The exception is いく, which becomes いって.',
    ],
    patterns: ['V て ください', 'V て います', 'V て、V て、V'],
    examples: [
      ex(
        'ゆっくり話してください',
        'ゆっくりはなしてください',
        'yukkuri hanashite kudasai',
        'Please speak slowly.',
      ),
      ex(
        'もう一度言ってください',
        'もういちどいってください',
        'mō ichido itte kudasai',
        'Please say it once more.',
      ),
      ex(
        '日本語を勉強しています',
        'にほんごをべんきょうしています',
        'nihongo o benkyō shite imasu',
        'I am studying Japanese.',
      ),
      ex(
        '朝起きてご飯を食べて学校へ行きます',
        'あさおきてごはんをたべてがっこうへいきます',
        'asa okite gohan o tabete gakkō e ikimasu',
        'In the morning I get up, eat and go to school.',
      ),
    ],
    exercises: [
      choice('te-form of のむ', ['のんで', 'のみて', 'のって', 'のむて'], 'む becomes んで.'),
      choice(
        'te-form of たべる',
        ['たべて', 'たべって', 'たべんで', 'たべいて'],
        'るverbs drop る and add て.',
      ),
      choice(
        'Please write.',
        ['かいてください', 'かきてください', 'かってください', 'かんでください'],
        'く becomes いて.',
      ),
      build(
        'Please speak slowly.',
        ['ゆっくり', 'はなして', 'ください'],
        'Adverb, te-form, ください.',
      ),
    ],
  },
];
