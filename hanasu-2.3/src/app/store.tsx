import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  emptyProgress,
  recordDialogue,
  recordExam,
  recordGame,
  recordLesson,
  recordQuiz,
  reviewItem,
  updateSettings,
} from '../domain/progress';
import { logAnswers } from '../domain/mistakes';
import type { Answer } from '../domain/mistakes';
import type { ExamResult, Grade, ProgressData, Settings } from '../domain/types';
import { loadProgress, saveProgress } from '../services/storage';

interface ProgressContext {
  data: ProgressData;
  /** False when the browser refused to save; the learner is warned in the UI. */
  persisted: boolean;
  review(id: string, grade: Grade): void;
  finishLesson(id: string, correct: number, total: number): void;
  finishGame(correct: number, total: number): void;
  finishDialogue(id: string, clear: number, total: number): void;
  finishQuiz(correct: number): void;
  finishExam(id: string, result: Omit<ExamResult, 'at'>): void;
  setSettings(patch: Partial<Settings>): void;
  logAnswers(answers: readonly Answer[]): void;
  replaceAll(data: ProgressData): void;
  reset(): void;
}

const Ctx = createContext<ProgressContext | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(() => loadProgress(window.localStorage));
  const [persisted, setPersisted] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPersisted(saveProgress(window.localStorage, data));
  }, [data]);

  const review = useCallback(
    (id: string, grade: Grade) => setData((d) => reviewItem(d, id, grade, Date.now())),
    [],
  );
  const finishLesson = useCallback(
    (id: string, correct: number, total: number) =>
      setData((d) => recordLesson(d, id, correct, total, Date.now())),
    [],
  );
  const finishGame = useCallback(
    (correct: number, total: number) => setData((d) => recordGame(d, correct, total, Date.now())),
    [],
  );
  const finishDialogue = useCallback(
    (id: string, clear: number, total: number) =>
      setData((d) => recordDialogue(d, id, clear, total, Date.now())),
    [],
  );
  const finishQuiz = useCallback(
    (correct: number) => setData((d) => recordQuiz(d, correct, Date.now())),
    [],
  );
  const finishExam = useCallback(
    (id: string, result: Omit<ExamResult, 'at'>) =>
      setData((d) => recordExam(d, id, result, Date.now())),
    [],
  );
  const setSettings = useCallback(
    (patch: Partial<Settings>) => setData((d) => updateSettings(d, patch)),
    [],
  );
  const logMissed = useCallback(
    (answers: readonly Answer[]) => setData((d) => logAnswers(d, answers, Date.now())),
    [],
  );
  const replaceAll = useCallback((next: ProgressData) => setData(next), []);
  const reset = useCallback(() => setData(emptyProgress()), []);

  const value = useMemo(
    () => ({
      data,
      persisted,
      review,
      finishLesson,
      finishGame,
      finishDialogue,
      finishQuiz,
      finishExam,
      setSettings,
      logAnswers: logMissed,
      replaceAll,
      reset,
    }),
    [
      data,
      persisted,
      review,
      finishLesson,
      finishGame,
      finishDialogue,
      finishQuiz,
      finishExam,
      setSettings,
      logMissed,
      replaceAll,
      reset,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
