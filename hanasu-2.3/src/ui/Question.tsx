import { useState } from 'react';
import { useProgress } from '../app/store';
import { readingById } from '../content';
import { plainLine } from '../content/readings';
import type { Question } from '../domain/types';
import { canSpeak, speak } from '../services/speech';

export function QuestionBody({ question }: { question: Question }) {
  const { data } = useProgress();
  const passage = question.passage ? readingById(question.passage) : undefined;
  return (
    <>
      {passage && (
        <details className="passage-ref" open>
          <summary>{passage.titleEn}</summary>
          {passage.lines.map((line, i) => (
            <p key={i} className="jp">
              {plainLine(line)}
            </p>
          ))}
        </details>
      )}
      <p className="q-prompt">{question.prompt}</p>
      {question.sentence && <p className="q-sentence jp">{question.sentence}</p>}
      {question.kind === 'listening' && question.speak && canSpeak && (
        <button
          type="button"
          className="btn"
          onClick={() => speak(question.speak ?? '', data.settings.speechRate)}
        >
          Play audio
        </button>
      )}
      {question.kind === 'listening' && !canSpeak && <p className="jp">{question.speak}</p>}
    </>
  );
}

export function Choices({
  question,
  picked,
  reveal,
  onPick,
}: {
  question: Question;
  picked: number | null;
  reveal: boolean;
  onPick: (i: number) => void;
}) {
  return (
    <div className="q-choices">
      {question.choices.map((choice, i) => {
        const cls = reveal
          ? i === question.answer
            ? 'btn right'
            : i === picked
              ? 'btn wrong'
              : 'btn dim'
          : i === picked
            ? 'btn picked'
            : 'btn';
        return (
          <button key={i} type="button" className={cls} disabled={reveal} onClick={() => onPick(i)}>
            <span className="keycap">{i + 1}</span>
            <span className="jp choice-text">{choice}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Answer, get the correction immediately, move on. Misses go to the mistake notebook. */
export function QuizRun({
  questions,
  onFinish,
}: {
  questions: Question[];
  onFinish: (results: boolean[]) => void;
}) {
  const { logAnswers } = useProgress();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [clue, setClue] = useState(0);
  const question = questions[index];
  if (!question) return null;
  const last = index + 1 === questions.length;
  const clues = question.clues ?? [];

  const pick = (i: number) => {
    const correct = i === question.answer;
    setPicked(i);
    setResults([...results, correct]);
    logAnswers([{ question, correct }]);
  };

  return (
    <article className="card panel">
      <p className="label">
        {index + 1} of {questions.length}
      </p>
      <QuestionBody question={question} />
      {picked === null && clues.length > 0 && (
        <div className="clues">
          {clues.slice(0, clue).map((c) => (
            <p key={c} className="clue">
              {c}
            </p>
          ))}
          {clue < clues.length && (
            <button type="button" className="btn ghost small" onClick={() => setClue(clue + 1)}>
              Clue
            </button>
          )}
        </div>
      )}
      <Choices question={question} picked={picked} reveal={picked !== null} onPick={pick} />
      {picked !== null && (
        <>
          <div className={picked === question.answer ? 'feedback good' : 'feedback bad'}>
            <b>{picked === question.answer ? 'Correct.' : 'Not quite.'}</b>
            <p>{question.explanation}</p>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (last) onFinish(results);
              setIndex(index + 1);
              setPicked(null);
              setClue(0);
            }}
          >
            {last ? 'Finish' : 'Next'}
          </button>
        </>
      )}
    </article>
  );
}
