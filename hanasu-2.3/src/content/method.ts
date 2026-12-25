export interface Principle {
  title: string;
  advice: string;
  inApp: string;
  source: 'podcast' | 'research' | 'design';
}

export const PRINCIPLES: readonly Principle[] = [
  {
    title: 'Test yourself early',
    advice: 'Recall new material the same day or the next, instead of rereading it.',
    inApp: 'Review hides the answer until you have tried. Quizzes and exams reuse the material.',
    source: 'podcast',
  },
  {
    title: 'Use errors',
    advice: 'A wrong answer shows the gap, provided you then check the right one and retry.',
    inApp:
      'Every miss is explained at once, returns in the session and enters the mistake notebook.',
    source: 'podcast',
  },
  {
    title: 'Get corrective feedback',
    advice: 'Classroom studies find that correction helps second-language learning.',
    inApp: 'The sentence builder says which particle or word was wrong and why.',
    source: 'research',
  },
  {
    title: 'Produce, do not only recognise',
    advice: 'Say the sentence before you see it, then compare.',
    inApp: 'Say-it cards, role-plays from English only, and sentence building.',
    source: 'design',
  },
  {
    title: 'Protect sleep',
    advice: 'Learning is consolidated during sleep, so sleep well after a study day.',
    inApp: 'Short daily sessions are preferred to one long cram.',
    source: 'podcast',
  },
  {
    title: 'Focus, then rest',
    advice: 'Put the phone away, study in set blocks, and consider 10 to 20 minutes of quiet rest.',
    inApp: 'The daily session is four short sets with a clear end.',
    source: 'podcast',
  },
];
