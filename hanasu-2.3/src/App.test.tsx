import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { GRAMMAR, ITEMS } from './content';
import { STORAGE_KEY } from './services/storage';

function go(hash: string) {
  window.location.hash = hash;
}

function stored() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as {
    srs?: Record<string, { due: number }>;
    lessons?: Record<string, { correct: number; total: number }>;
    settings?: { showRomaji?: boolean };
  };
}

describe('app', () => {
  it('opens on Today with an honest empty state', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /learn to speak japanese/i })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`0 of ${ITEMS.length} items started`))).toBeInTheDocument();
    expect(screen.getByText('Nothing to do')).toBeInTheDocument();
  });

  it('shows a not-found page for unknown routes', () => {
    go('#/nope');
    render(<App />);
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('rating a phrase adds it to progress and persists it', async () => {
    const user = userEvent.setup();
    go(`#/item/${encodeURIComponent('phrase:こんにちは')}`);
    render(<App />);
    await user.click(screen.getByRole('button', { name: /^Good/ }));
    expect(screen.getByText(/in your review queue/i)).toBeInTheDocument();
    expect(stored().srs?.['phrase:こんにちは']).toBeDefined();
  });

  it('runs a whole grammar lesson and records the score', async () => {
    const user = userEvent.setup();
    const lesson = GRAMMAR[0];
    if (!lesson) throw new Error('no lessons');
    go(`#/lesson/${lesson.id}`);
    render(<App />);
    await user.click(screen.getByRole('button', { name: /start the \d+ questions/i }));

    for (const ex of lesson.exercises) {
      if (ex.type === 'choice') {
        await user.click(screen.getByRole('button', { name: ex.options[ex.answer] as string }));
      } else {
        for (const tile of ex.tiles) {
          const quiz = document.querySelector('.quiz') as HTMLElement;
          const buttons = within(quiz).getAllByRole('button', { name: tile });
          const free = buttons.find((b) => !(b as HTMLButtonElement).disabled);
          await user.click(free as HTMLElement);
        }
        await user.click(screen.getByRole('button', { name: 'Check' }));
      }
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }

    expect(
      screen.getByRole('heading', {
        name: `${lesson.exercises.length} of ${lesson.exercises.length} correct`,
      }),
    ).toBeInTheDocument();
    expect(stored().lessons?.[lesson.id]).toEqual(
      expect.objectContaining({ correct: lesson.exercises.length }),
    );
  });

  it('runs a review session for a due item', async () => {
    const user = userEvent.setup();
    const id = 'phrase:こんにちは';
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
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
        lessons: {},
        settings: {
          speechRate: 1,
          drillMode: 'say',
          newPerSession: 5,
          showRomaji: true,
        },
      }),
    );
    go('#/review');
    render(<App />);
    await user.click(screen.getByRole('button', { name: /review 1 due/i }));
    expect(screen.getByText('Hello / Good afternoon')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /show answer/i }));
    expect(screen.getByText('こんにちは', { selector: '.big' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Good/ }));
    expect(screen.getByText('Session complete')).toBeInTheDocument();
    expect((stored().srs?.[id]?.due ?? 0) > Date.now()).toBe(true);
  });

  it('learns new items in curriculum order', async () => {
    const user = userEvent.setup();
    go('#/review');
    render(<App />);
    await user.click(screen.getByRole('button', { name: /phrases/i }));
    // A brand new item opens already revealed so it can be learned, not guessed.
    expect(screen.getByText(/new\. read it/i)).toBeInTheDocument();
    expect(screen.getByText('おはようございます', { selector: '.big' })).toBeInTheDocument();
  });

  it('saves settings and can erase progress after confirmation', async () => {
    const user = userEvent.setup();
    go('#/settings');
    render(<App />);
    await user.click(screen.getByRole('checkbox', { name: /show romaji/i }));
    expect(stored().settings?.showRomaji).toBe(false);

    await user.click(screen.getByRole('button', { name: /reset all progress/i }));
    expect(screen.getByText(/erase everything on this device/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /yes, erase/i }));
    expect(screen.getByText('Progress erased.')).toBeInTheDocument();
    expect(stored().settings?.showRomaji).toBe(true);
  });

  it('rejects a file that is not a backup', async () => {
    go('#/settings');
    const { container } = render(<App />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['{"hello":1}'], 'nope.json', {
      type: 'application/json',
    });
    Object.defineProperty(file, 'text', {
      value: () => Promise.resolve('{"hello":1}'),
    });
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });
    expect(await screen.findByText('That file is not a Hanasu backup.')).toBeInTheDocument();
  });

  it('filters the library by search text', async () => {
    const user = userEvent.setup();
    go('#/library/phrase');
    render(<App />);
    const all = screen.getByText(/\d+ shown/).textContent;
    await user.type(screen.getByRole('searchbox'), 'station');
    expect(screen.getByText(/\d+ shown/).textContent).not.toBe(all);
    expect(screen.getByText('Where is the station?')).toBeInTheDocument();
  });
});
