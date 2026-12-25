import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { DIALOGUES, HIRAGANA } from './content';
import { dayKey, shiftDay } from './domain/activity';
import { STORAGE_KEY } from './services/storage';

const go = (hash: string) => {
  window.location.hash = hash;
};

interface Stored {
  srs?: Record<string, unknown>;
  dialogues?: Record<string, { runs: number; bestClear: number; total: number }>;
  activity?: Record<string, { practice: number; xp: number; reviews: number }>;
  settings?: { theme?: string };
}
const stored = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Stored;
const today = () => stored().activity?.[dayKey(Date.now())];

afterEach(() => {
  delete document.documentElement.dataset['theme'];
});

function seed(extra: Record<string, unknown> = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 3,
      srs: {},
      lessons: {},
      dialogues: {},
      activity: {},
      settings: {
        speechRate: 1,
        drillMode: 'say',
        newPerSession: 5,
        showRomaji: true,
        theme: 'system',
        dailyGoal: 20,
      },
      ...extra,
    }),
  );
}

describe('Today session', () => {
  it('lays the day out as four sets and points at the next one', () => {
    render(<App />);
    expect(screen.getByText('Warm-up')).toBeInTheDocument();
    expect(screen.getByText('New material')).toBeInTheDocument();
    expect(screen.getByText('Main set')).toBeInTheDocument();
    expect(screen.getByText('Speaking set')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /start new material/i })).toHaveAttribute(
      'href',
      '#/review',
    );
  });

  it('puts due reviews first', () => {
    const id = 'phrase:こんにちは';
    seed({
      srs: {
        [id]: {
          intervalDays: 1,
          ease: 2.5,
          reps: 1,
          lapses: 0,
          due: Date.now() - 1000,
          updatedAt: Date.now() - 86_400_000,
        },
      },
    });
    render(<App />);
    expect(screen.getByText('1 item due')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /start warm-up/i })).toBeInTheDocument();
  });
});

describe('role-plays', () => {
  it('lists every role-play', () => {
    go('#/speak');
    render(<App />);
    for (const d of DIALOGUES) expect(screen.getByText(d.title)).toBeInTheDocument();
  });

  it('runs a role-play, rates each spoken line and logs the session', async () => {
    const user = userEvent.setup();
    const dialogue = DIALOGUES[0];
    if (!dialogue) throw new Error('no dialogues');
    go(`#/dialogue/${dialogue.id}`);
    render(<App />);
    const youLines = dialogue.lines.filter((l) => l.speaker === 'you').length;

    for (const line of dialogue.lines) {
      if (line.speaker === 'them') {
        await user.click(screen.getByRole('button', { name: 'Reply' }));
      } else {
        await user.click(screen.getByRole('button', { name: 'I said it clearly' }));
      }
    }

    expect(
      screen.getByRole('heading', {
        name: `${youLines} of ${youLines} lines clear`,
      }),
    ).toBeInTheDocument();
    expect(stored().dialogues?.[dialogue.id]).toMatchObject({
      runs: 1,
      bestClear: youLines,
    });
    expect(today()?.practice).toBe(1);
  });

  it('keeps a missed line out of the clear count', async () => {
    const user = userEvent.setup();
    const dialogue = DIALOGUES[0];
    if (!dialogue) throw new Error('no dialogues');
    go(`#/dialogue/${dialogue.id}`);
    render(<App />);
    let missedOne = false;
    for (const line of dialogue.lines) {
      if (line.speaker === 'them') {
        await user.click(screen.getByRole('button', { name: 'Reply' }));
      } else if (!missedOne) {
        missedOne = true;
        await user.click(screen.getByRole('button', { name: 'Not yet' }));
      } else {
        await user.click(screen.getByRole('button', { name: 'I said it clearly' }));
      }
    }
    const youLines = dialogue.lines.filter((l) => l.speaker === 'you').length;
    expect(stored().dialogues?.[dialogue.id]?.bestClear).toBe(youLines - 1);
  });

  it('does not log an unfinished role-play', async () => {
    const user = userEvent.setup();
    go(`#/dialogue/${DIALOGUES[0]?.id}`);
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Reply' }));
    expect(stored().dialogues ?? {}).toEqual({});
  });
});

describe('kana dojo', () => {
  async function startRelaxed(user: ReturnType<typeof userEvent.setup>) {
    go('#/dojo');
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Relaxed' }));
    await user.click(screen.getByRole('button', { name: 'Start a round' }));
  }

  const answerFor = (char: string) => HIRAGANA.find((k) => k.char === char)?.romaji ?? '';

  it('scores a perfect round and logs it', async () => {
    const user = userEvent.setup();
    await startRelaxed(user);
    for (let i = 0; i < 10; i++) {
      const char = document.querySelector('.dojo-kana')?.textContent ?? '';
      await user.click(screen.getByRole('button', { name: answerFor(char) }));
    }
    expect(screen.getByRole('heading', { name: '10 of 10' })).toBeInTheDocument();
    expect(screen.getByText('Perfect round.')).toBeInTheDocument();
    expect(today()).toMatchObject({ practice: 1, xp: 20 });
  });

  it('shows the right answer after a miss and lists it at the end', async () => {
    const user = userEvent.setup();
    await startRelaxed(user);
    const first = document.querySelector('.dojo-kana')?.textContent ?? '';
    const right = answerFor(first);
    const buttons = screen.getAllByRole('button').filter((b) => b.classList.contains('btn'));
    const wrong = buttons.find(
      (b) =>
        b.textContent && b.textContent.replace(/^\d/, '') !== right && /^\d/.test(b.textContent),
    );
    if (!wrong) throw new Error('no wrong choice');
    await user.click(wrong);
    expect(screen.getByRole('status')).toHaveTextContent(`is ${right}.`);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('2 of 10')).toBeInTheDocument();
  });

  it('answers with the number keys', async () => {
    const user = userEvent.setup();
    await startRelaxed(user);
    const char = document.querySelector('.dojo-kana')?.textContent ?? '';
    const choices = screen
      .getAllByRole('button')
      .filter((b) => /^\d/.test(b.textContent ?? ''))
      .map((b) => (b.textContent ?? '').replace(/^\d/, ''));
    const n = choices.indexOf(answerFor(char)) + 1;
    await user.keyboard(String(n));
    expect(screen.getByText('2 of 10')).toBeInTheDocument();
  });
});

describe('log', () => {
  it('shows the streak, history and bests from stored activity', () => {
    const now = Date.now();
    const day = (n: number, p: Record<string, number>) => [
      shiftDay(now, n),
      { reviews: 0, fresh: 0, lessons: 0, practice: 0, xp: 0, ...p },
    ];
    seed({
      activity: Object.fromEntries([
        day(0, { reviews: 12, xp: 40 }),
        day(1, { reviews: 8, lessons: 1, xp: 95 }),
        day(2, { practice: 2, xp: 10 }),
      ]),
    });
    go('#/log');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Log' })).toBeInTheDocument();
    const totals = screen.getByRole('region', { name: 'Totals' });
    expect(within(totals).getByText('3')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(screen.getByText('95 XP')).toBeInTheDocument();
  });

  it('is calm when nothing has been logged', () => {
    go('#/log');
    render(<App />);
    expect(screen.getByText(/nothing logged yet/i)).toBeInTheDocument();
  });
});

describe('theme and shortcuts', () => {
  it('applies and clears the chosen theme', async () => {
    const user = userEvent.setup();
    go('#/settings');
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(stored().settings?.theme).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'System' }));
    expect(document.documentElement.dataset['theme']).toBeUndefined();
  });

  it('reveals with Space and rates with a number key', async () => {
    const user = userEvent.setup();
    const id = 'phrase:こんにちは';
    seed({
      srs: {
        [id]: {
          intervalDays: 1,
          ease: 2.5,
          reps: 1,
          lapses: 0,
          due: Date.now() - 1000,
          updatedAt: Date.now() - 86_400_000,
        },
      },
    });
    go('#/review');
    render(<App />);
    await user.click(screen.getByRole('button', { name: /review 1 due/i }));
    await user.keyboard(' ');
    expect(screen.getByText('こんにちは', { selector: '.big' })).toBeInTheDocument();
    await user.keyboard('3');
    expect(screen.getByText('Session complete')).toBeInTheDocument();
  });
});

describe('program and levels', () => {
  it('lays the program out from N5 to N1 and is honest about planned levels', () => {
    go('#/units');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Program' })).toBeInTheDocument();
    for (const level of ['N5', 'N4']) {
      const section = screen.getByRole('region', {
        name: new RegExp(`^${level} `),
      });
      expect(within(section).getAllByRole('link').length).toBeGreaterThan(0);
    }
    for (const level of ['N3', 'N2', 'N1']) {
      const section = screen.getByRole('region', {
        name: new RegExp(`^${level} `),
      });
      expect(within(section).getByText('Planned')).toBeInTheDocument();
      expect(within(section).queryByRole('link')).not.toBeInTheDocument();
    }
  });

  it('opens an N4 unit with its grammar lessons', () => {
    go('#/unit/te');
    render(<App />);
    expect(screen.getByText('The te-form')).toBeInTheDocument();
    expect(screen.getByText('May I? You must not')).toBeInTheDocument();
  });
});

describe('handwriting practice', () => {
  it('runs a round: write, reveal, rate, and the rating enters the schedule', async () => {
    const user = userEvent.setup();
    go('#/write');
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Start a round' }));
    expect(screen.getByText('1 of 10')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /writing pad/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show the answer' }));
    await user.click(screen.getByRole('button', { name: /^good/i }));
    expect(screen.getByText('2 of 10')).toBeInTheDocument();
    expect(Object.keys(stored().srs ?? {})).toHaveLength(1);
  });

  it('offers kanji by level', async () => {
    const user = userEvent.setup();
    go('#/write');
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'N4 kanji' }));
    expect(screen.getByText(/characters in this set/i)).toHaveTextContent(/^4\d characters/);
  });
});

describe('mastery screens', () => {
  it('conjugates a verb on the grammar page', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/grammar';
    seed();
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Grammar' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Conjugator' }));
    expect(
      within(screen.getByRole('table')).getByText('食べて', { exact: false }),
    ).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Word'));
    await user.type(screen.getByLabelText('Word'), '書く');
    expect(
      within(screen.getByRole('table')).getByText('書いて', { exact: false }),
    ).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Word'));
    await user.type(screen.getByLabelText('Word'), '猫');
    expect(screen.getByText(/does not look like a verb/)).toBeInTheDocument();
  });

  it('filters grammar rules by search text', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/grammar';
    seed();
    render(<App />);
    const before = screen.getByRole('status').textContent ?? '';
    await user.type(screen.getByLabelText('Search'), 'permission');
    expect(screen.getByRole('status').textContent).not.toBe(before);
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0);
  });

  it('reads a passage with furigana, gloss and a comprehension check', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/passage/read-intro';
    seed();
    render(<App />);
    expect(document.querySelectorAll('ruby').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Furigana' }));
    expect(document.querySelectorAll('ruby').length).toBe(0);
    await user.click(screen.getByRole('button', { name: 'アメリカ' }));
    expect(screen.getByText(/— America/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Translation' }));
    expect(screen.getByText('I am a student.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Check understanding' }));
    expect(screen.getByText('Check your understanding')).toBeInTheDocument();
  });

  it('runs a quiz to the end and records xp', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/test';
    seed();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Start quiz' }));
    for (let i = 0; i < 10; i++) {
      const choices = screen.getAllByRole('button').filter((b) => b.querySelector('.keycap'));
      await user.click(choices[0] as HTMLElement);
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Finish' : 'Next' }));
    }
    expect(screen.getByRole('status', { name: 'Quiz result' })).toBeInTheDocument();
    expect(today()?.xp).toBeGreaterThanOrEqual(1);
    expect(today()?.practice).toBe(0);
  });

  it('sits a practice exam and stores the result', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/exam/exam-n5';
    seed();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Start the exam' }));
    expect(screen.getByRole('timer')).toBeInTheDocument();
    const choices = screen.getAllByRole('button').filter((b) => b.querySelector('.keycap'));
    await user.click(choices[0] as HTMLElement);
    expect(screen.getByText('1 of 40 answered')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Finish exam' }));
    await user.click(screen.getByRole('button', { name: 'Finish and score' }));
    expect(screen.getByRole('status', { name: 'Exam result' })).toBeInTheDocument();
    const exams = (stored() as unknown as { exams: Record<string, unknown[]> }).exams;
    expect(exams['exam-n5']).toHaveLength(1);
    expect(today()?.practice ?? 0).toBe(0);
  });

  it('shows the new tabs in the main navigation', () => {
    window.location.hash = '#/';
    seed();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(expect.arrayContaining(['Today', 'Learn', 'Speak', 'Read', 'Test', 'Review']));
    expect(screen.getByRole('link', { name: 'Log' })).toBeInTheDocument();
  });
});
