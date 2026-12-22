import type { GrammarLesson } from '../domain/types';
import { build, choice, ex } from './grammarHelpers';

/** N4 grammar. */
export const GRAMMAR_C: readonly GrammarLesson[] = [
  {
    id: 'g13-te-form',
    unit: 'te',
    title: 'The te-form',
    titleJp: 'て形',
    summary: 'The verb form that links actions and sits inside requests, permission and more.',
    points: [
      'Group 1 verbs: う, つ, る become って. む, ぶ, ぬ become んで. く becomes いて and ぐ becomes いで. す becomes して. 行く is the exception: 行って.',
      'Group 2 verbs (ending in a vowel plus る): drop る and add て. 食べる becomes 食べて.',
      'Irregular: する becomes して and 来る becomes 来て.',
      'Verb て ください is the standard polite request. Verb て, Verb links two actions in order.',
    ],
    patterns: ['V て ください', 'V て、V'],
    examples: [
      ex('待ってください', 'まってください', 'matte kudasai', 'Please wait.'),
      ex(
        '朝ご飯を食べて、学校へ行きます',
        'あさごはんをたべてがっこうへいきます',
        'asagohan o tabete, gakkō e ikimasu',
        'I eat breakfast and go to school.',
      ),
      ex(
        'これを読んでください',
        'これをよんでください',
        'kore o yonde kudasai',
        'Please read this.',
      ),
      ex(
        'ここで書いてください',
        'ここでかいてください',
        'koko de kaite kudasai',
        'Please write here.',
      ),
    ],
    exercises: [
      choice(
        'Te-form of 飲む (to drink)',
        ['飲んで', '飲って', '飲いて', '飲して'],
        'Verbs ending in む change to んで.',
      ),
      choice(
        'Te-form of 食べる (to eat)',
        ['食べて', '食べって', '食べんで', '食べいて'],
        'Group 2 verbs drop る and add て.',
      ),
      choice(
        'Te-form of 書く (to write)',
        ['書いて', '書って', '書んで', '書して'],
        'Verbs ending in く change to いて.',
      ),
      choice(
        'Te-form of する (to do)',
        ['して', 'すて', 'しって', 'すって'],
        'する is irregular: して.',
      ),
      build('Please wait.', ['まって', 'ください'], 'Te-form, then ください.'),
    ],
  },
  {
    id: 'g14-permission',
    unit: 'te',
    title: 'May I? You must not',
    titleJp: 'てもいい・てはいけない',
    summary: 'Ask for permission, give it, and say what is not allowed.',
    points: [
      'V て もいいですか asks "may I?". The answer はい、いいですよ gives permission.',
      'V て もいいです says "you may".',
      'V て はいけません says "you must not". It is firm, so you mostly read and hear it on signs and rules.',
      'は in てはいけません is the topic particle, read "wa".',
    ],
    patterns: ['V て もいいですか', 'V て はいけません', 'V て もいいです'],
    examples: [
      ex(
        'ここで写真を撮ってもいいですか',
        'ここでしゃしんをとってもいいですか',
        'koko de shashin o totte mo ii desu ka',
        'May I take photos here?',
      ),
      ex(
        'ここで食べてはいけません',
        'ここでたべてはいけません',
        'koko de tabete wa ikemasen',
        'You must not eat here.',
      ),
      ex(
        'はい、使ってもいいです',
        'はいつかってもいいです',
        'hai, tsukatte mo ii desu',
        'Yes, you may use it.',
      ),
    ],
    exercises: [
      choice(
        'May I sit here? ここに座って( )いいですか',
        ['も', 'は', 'を', 'が'],
        'もいいですか is the fixed pattern for permission.',
      ),
      choice(
        'You must not smoke here: ここで吸って( )いけません',
        ['は', 'も', 'が', 'に'],
        'てはいけません forbids.',
      ),
      choice(
        'Which pattern means "must not"?',
        ['てはいけません', 'てもいいです', 'てください', 'たいです'],
        'てはいけません is the prohibition.',
      ),
      build(
        'May I open the window?',
        ['まどを', 'あけても', 'いいですか'],
        'Object, te-form plus も, then いいですか.',
      ),
    ],
  },
  {
    id: 'g15-potential',
    unit: 'can',
    title: 'Saying what you can do',
    titleJp: '可能形',
    summary: 'The potential form turns a verb into "can do".',
    points: [
      'Group 1: change the final u-sound to e and add る. 話す becomes 話せる and 書く becomes 書ける.',
      'Group 2: drop る and add られる. 食べる becomes 食べられる.',
      'Irregular: する becomes できる and 来る becomes 来られる.',
      'The object of a potential verb usually takes が instead of を: 日本語が話せます.',
    ],
    patterns: ['N が V (potential)', 'V (dict) ことができます'],
    examples: [
      ex(
        '日本語が話せます',
        'にほんごがはなせます',
        'nihongo ga hanasemasu',
        'I can speak Japanese.',
      ),
      ex('魚が食べられます', 'さかながたべられます', 'sakana ga taberaremasu', 'I can eat fish.'),
      ex('漢字が書けますか', 'かんじがかけますか', 'kanji ga kakemasu ka', 'Can you write kanji?'),
      ex(
        '明日は来られません',
        'あしたはこられません',
        'ashita wa koraremasen',
        'I cannot come tomorrow.',
      ),
    ],
    exercises: [
      choice(
        'Potential of 話す (to speak)',
        ['話せる', '話される', '話すれる', '話せられる'],
        'Group 1: the final す becomes せ, then る.',
      ),
      choice(
        'Potential of 食べる (to eat)',
        ['食べられる', '食べせる', '食べける', '食べある'],
        'Group 2: drop る and add られる.',
      ),
      choice(
        'Potential of する',
        ['できる', 'しれる', 'せる', 'される'],
        'する uses a different verb: できる.',
      ),
      choice(
        'I can read kanji: 漢字( )読めます',
        ['が', 'に', 'で', 'と'],
        'The object of a potential verb normally takes が.',
      ),
      build(
        'I can swim.',
        ['およぐ', 'ことが', 'できます'],
        'Dictionary form plus ことができます.',
      ),
    ],
  },
  {
    id: 'g16-tai',
    unit: 'can',
    title: 'Wanting to do and wanting things',
    titleJp: 'たい・欲しい',
    summary: 'Say what you want to do, and what you want to have.',
    points: [
      'Verb stem plus たい means "want to". 行きます becomes 行きたい.',
      'たい behaves like an い-adjective: たくない, たかった, たくなかった.',
      'For wanting a thing, use N が 欲しい: 新しい車が欲しいです.',
      'たい talks about your own wishes. Do not use it to state what another person wants.',
    ],
    patterns: ['V stem たい', 'V stem たくない', 'N が 欲しい'],
    examples: [
      ex(
        '水が飲みたいです',
        'みずがのみたいです',
        'mizu ga nomitai desu',
        'I want to drink water.',
      ),
      ex(
        '今日は何も食べたくないです',
        'きょうはなにもたべたくないです',
        'kyō wa nani mo tabetaku nai desu',
        'I do not want to eat anything today.',
      ),
      ex(
        '新しい車が欲しいです',
        'あたらしいくるまがほしいです',
        'atarashii kuruma ga hoshii desu',
        'I want a new car.',
      ),
    ],
    exercises: [
      choice('I want to go: 行き( )です', ['たい', 'ます', 'たく', 'ました'], 'Stem plus たい.'),
      choice(
        'I do not want to eat: 食べ( )ないです',
        ['たく', 'たい', 'ます', 'られ'],
        'たい changes like an い-adjective, so the negative is たくない.',
      ),
      choice(
        'I want a bag: かばん( )欲しいです',
        ['が', 'に', 'で', 'と'],
        'The thing you want takes が.',
      ),
      build(
        'I want to drink water.',
        ['みずが', 'のみ', 'たいです'],
        'Object, verb stem, たいです.',
      ),
    ],
  },
  {
    id: 'g17-intention-experience',
    unit: 'plans',
    title: 'Intentions and experiences',
    titleJp: 'つもり・たことがある',
    summary: 'Say what you plan to do and what you have done before.',
    points: [
      'Dictionary form plus つもりです states an intention: 行くつもりです.',
      'For "I do not intend to", put the ない-form before つもり: 飲まないつもりです.',
      'Past plain form plus ことがあります says you have done it at least once.',
      'Use ことがあります for experiences, not for things that happen every day.',
    ],
    patterns: ['V (dict) つもりです', 'V た ことが あります'],
    examples: [
      ex(
        '来年日本へ行くつもりです',
        'らいねんにほんへいくつもりです',
        'rainen nihon e iku tsumori desu',
        'I intend to go to Japan next year.',
      ),
      ex(
        'お酒は飲まないつもりです',
        'おさけはのまないつもりです',
        'osake wa nomanai tsumori desu',
        'I do not intend to drink alcohol.',
      ),
      ex(
        '富士山に登ったことがあります',
        'ふじさんにのぼったことがあります',
        'fujisan ni nobotta koto ga arimasu',
        'I have climbed Mt. Fuji.',
      ),
      ex(
        '寿司を食べたことがありません',
        'すしをたべたことがありません',
        'sushi o tabeta koto ga arimasen',
        'I have never eaten sushi.',
      ),
    ],
    exercises: [
      choice(
        'I intend to go: 行く( )です',
        ['つもり', 'ことが', 'ために', 'ように'],
        'つもり expresses an intention.',
      ),
      choice(
        'I have seen it: 見た( )あります',
        ['ことが', 'つもりが', 'ものが', 'ようが'],
        'Past form plus ことがあります is experience.',
      ),
      choice(
        'Which sentence states an experience?',
        ['食べたことがある', '食べるつもり', '食べてください', '食べたい'],
        'た ことが ある looks back on something done.',
      ),
      build(
        'I have never been to Japan.',
        ['にほんに', 'いった', 'ことが', 'ありません'],
        'Past form, ことが, then ありません.',
      ),
    ],
  },
  {
    id: 'g18-reasons',
    unit: 'plans',
    title: 'Giving reasons',
    titleJp: 'から・ので',
    summary: 'State why, either directly or softly.',
    points: [
      'から follows a clause and gives the reason: 時間がないから、急ぎます.',
      'ので is softer and more explanatory. Nouns and な-adjectives take なので.',
      'The reason comes first, then the result. 行けません comes after the reason clause.',
      'Prefer ので when explaining or apologising to someone you are not close to.',
    ],
    patterns: ['Reason から、Result', 'Reason ので、Result'],
    examples: [
      ex(
        '時間がないから、急ぎます',
        'じかんがないからいそぎます',
        'jikan ga nai kara isogimasu',
        'I have no time, so I will hurry.',
      ),
      ex(
        '病気なので、休みます',
        'びょうきなのでやすみます',
        'byōki na node yasumimasu',
        'I am ill, so I will rest.',
      ),
      ex(
        '忙しいから、行けません',
        'いそがしいからいけません',
        'isogashii kara ikemasen',
        'I am busy, so I cannot go.',
      ),
    ],
    exercises: [
      choice(
        'Noun reason: 雨( )ので、行きません',
        ['な', 'の', 'だ', 'に'],
        'Nouns and な-adjectives take な before ので.',
      ),
      choice(
        'Which is the softer way to give a reason?',
        ['ので', 'から', 'けど', 'しか'],
        'ので explains gently, while から states a reason more directly.',
      ),
      choice(
        'Where does the reason go?',
        ['Before the result', 'After the result with を', 'In the middle with に', 'Nowhere'],
        'Japanese puts the reason clause first.',
      ),
      build(
        'I am busy, so I cannot go.',
        ['いそがしいから', 'いけません'],
        'Reason clause, から, then the result.',
      ),
    ],
  },
  {
    id: 'g19-to-omou',
    unit: 'opinion',
    title: 'Giving an opinion',
    titleJp: 'と思います',
    summary: 'Soften what you say with "I think".',
    points: [
      'Plain form plus と思います: 雨が降ると思います.',
      'Nouns and な-adjectives take だ before と: 便利だと思います.',
      'For a negative opinion, put ない inside: 来ないと思います means "I think he will not come".',
      'Add たぶん (probably) or きっと (surely) to tune how sure you sound.',
    ],
    patterns: ['Plain form と思います', 'N / な-adj だと思います'],
    examples: [
      ex(
        '明日は雨が降ると思います',
        'あしたはあめがふるとおもいます',
        'ashita wa ame ga furu to omoimasu',
        'I think it will rain tomorrow.',
      ),
      ex(
        'この店は便利だと思います',
        'このみせはべんりだとおもいます',
        'kono mise wa benri da to omoimasu',
        'I think this shop is convenient.',
      ),
      ex(
        '彼は来ないと思います',
        'かれはこないとおもいます',
        'kare wa konai to omoimasu',
        'I think he will not come.',
      ),
    ],
    exercises: [
      choice(
        'I think it is easy: 簡単( )と思います',
        ['だ', 'な', 'の', 'に'],
        'な-adjectives take だ before と.',
      ),
      choice(
        'I think it will rain: 雨が降る( )思います',
        ['と', 'を', 'が', 'に'],
        'と marks what is thought.',
      ),
      choice(
        'Which word means "probably"?',
        ['たぶん', 'ぜんぜん', 'もう', 'まだ'],
        'たぶん hedges: probably.',
      ),
      build(
        'I think it is fine.',
        ['だいじょうぶだと', 'おもいます'],
        'な-adjective, だと, 思います.',
      ),
    ],
  },
  {
    id: 'g20-conditionals',
    unit: 'opinion',
    title: 'If and when',
    titleJp: 'たら・と',
    summary: 'Say what happens if something happens.',
    points: [
      'Past plain form plus ら: 雨が降ったら、行きません. It covers "if" and "when".',
      'い-adjectives: 安かったら. な-adjectives and nouns: 暇だったら.',
      'Dictionary form plus と gives a natural result: 春になると、暖かくなります.',
      'After たら you can make requests, but と does not allow them. 着いたら、電話してください is fine.',
      'Add もし in front of たら to stress "if by chance".',
    ],
    patterns: ['V たら、…', 'V (dict) と、…', 'もし V たら、…'],
    examples: [
      ex(
        '雨が降ったら、行きません',
        'あめがふったらいきません',
        'ame ga futtara ikimasen',
        'If it rains, I will not go.',
      ),
      ex(
        '安かったら、買います',
        'やすかったらかいます',
        'yasukattara kaimasu',
        'If it is cheap, I will buy it.',
      ),
      ex(
        '春になると、暖かくなります',
        'はるになるとあたたかくなります',
        'haru ni naru to atatakaku narimasu',
        'When spring comes, it gets warm.',
      ),
      ex(
        '駅に着いたら、電話してください',
        'えきについたらでんわしてください',
        'eki ni tsuitara denwa shite kudasai',
        'When you arrive at the station, please call.',
      ),
    ],
    exercises: [
      choice(
        'If it is cheap: 安( )たら',
        ['かっ', 'く', 'い', 'かった'],
        'い-adjectives drop い and add かったら.',
      ),
      choice(
        'Which word means "if by chance"?',
        ['もし', 'たぶん', 'もう', 'まだ'],
        'もし strengthens a condition.',
      ),
      build(
        'If it rains, I will not go.',
        ['あめが', 'ふったら', 'いきません'],
        'Condition with たら, then the result.',
      ),
      build(
        'When spring comes it gets warm.',
        ['はるに', 'なると', 'あたたかく', 'なります'],
        'と gives a natural result.',
      ),
    ],
  },
];
