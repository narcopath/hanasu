import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { href } from "../app/router";
import type { Route } from "../app/router";
import { useProgress } from "../app/store";
import { matchScore, verdictFor } from "../domain/match";
import type { Target, Verdict } from "../domain/match";
import { isSpecialMora, splitMoras } from "../domain/mora";
import { GRADE_LABELS, previewLabel } from "../domain/srs";
import type { Grade } from "../domain/types";
import {
  canListen,
  canSpeak,
  listen,
  speak,
  stopSpeaking,
} from "../services/speech";
import type { ListenHandle } from "../services/speech";

export function Link({
  to,
  className,
  column,
  children,
}: {
  to: Route;
  className?: string;
  /** Grid column to start in, for charts with gaps. */
  column?: number | undefined;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href={href(to)}
      style={column ? { gridColumnStart: column } : undefined}
    >
      {children}
    </a>
  );
}

export function Page({
  title,
  kicker,
  back,
  children,
}: {
  title: string;
  kicker?: string;
  back?: Route;
  children: ReactNode;
}) {
  return (
    <main className="page">
      {back && (
        <Link to={back} className="back">
          ← Back
        </Link>
      )}
      <header className="page-head">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1>{title}</h1>
      </header>
      {children}
    </main>
  );
}

export function ProgressBar({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Strength({ level }: { level: 0 | 1 | 2 | 3 }) {
  return (
    <span
      className="strength"
      aria-label={["New", "Learning", "Familiar", "Solid"][level]}
    >
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= level ? "on" : ""} />
      ))}
    </span>
  );
}

export function MoraStrip({ kana }: { kana: string }) {
  const moras = splitMoras(kana);
  return (
    <div>
      <p className="label">Rhythm · {moras.length} beats</p>
      <div className="moras" aria-label={`${moras.length} beats`}>
        {moras.map((m, i) => (
          <span
            key={`${m}-${i}`}
            className={isSpecialMora(m) ? "mora sp" : "mora"}
          >
            {m}
          </span>
        ))}
      </div>
      <p className="hint">
        Japanese is spoken in even beats. Shaded boxes (small っ, ん and the
        long-vowel mark ー) get a full beat of their own.
      </p>
    </div>
  );
}

export function Speak({ text }: { text: string }) {
  const { data } = useProgress();
  if (!canSpeak)
    return (
      <p className="hint">This browser cannot play speech, so audio is off.</p>
    );
  return (
    <div className="row">
      <button
        type="button"
        className="btn primary"
        onClick={() => speak(text, data.settings.speechRate)}
      >
        Listen
      </button>
      <button
        type="button"
        className="btn"
        onClick={() => speak(text, data.settings.speechRate * 0.6)}
      >
        Slow
      </button>
    </div>
  );
}

type SayPhase = "idle" | "listening" | "done" | "denied" | "none" | "error";

export function useSay(target: Target) {
  const [phase, setPhase] = useState<SayPhase>("idle");
  const [heard, setHeard] = useState("");
  const handle = useRef<ListenHandle | null>(null);

  const cancel = useCallback(() => {
    handle.current?.stop();
    handle.current = null;
  }, []);

  useEffect(() => {
    setPhase("idle");
    setHeard("");
    return cancel;
  }, [target.jp, target.kana, cancel]);

  const toggle = useCallback(() => {
    if (phase === "listening") {
      handle.current?.stop();
      return;
    }
    stopSpeaking();
    setHeard("");
    setPhase("listening");
    handle.current = listen(setHeard, (why) => setPhase(why));
  }, [phase]);

  const score = phase === "done" ? matchScore(heard, target) : null;
  const verdict: Verdict | null = score === null ? null : verdictFor(score);
  return { phase, heard, score, verdict, toggle };
}

const VERDICT_TEXT: Record<Verdict, string> = {
  clear: "Clear. The whole phrase came through.",
  close: "Close. Listen again and copy the rhythm.",
  miss: "Not yet. Listen, then try it slower.",
};

export function SayPanel({
  target,
  onVerdict,
}: {
  target: Target;
  onVerdict?: (verdict: Verdict) => void;
}) {
  const say = useSay(target);
  const reported = say.verdict;
  useEffect(() => {
    if (reported) onVerdict?.(reported);
    // Only a new result should report; the callback identity may change every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reported, say.heard]);
  if (!canListen) {
    return (
      <p className="hint">
        Speaking check needs a browser with speech recognition, such as Chrome,
        Edge or Safari. Say it aloud and rate yourself below.
      </p>
    );
  }
  const listening = say.phase === "listening";
  return (
    <div className="say">
      <div className="row">
        <button
          type="button"
          className={listening ? "btn rec" : "btn"}
          onClick={say.toggle}
        >
          {listening ? "Stop" : "Say it"}
        </button>
      </div>
      {say.phase !== "idle" && (
        <div className="heard" aria-live="polite">
          <p className="label">What the recognizer heard</p>
          <p className={listening ? "said live" : "said"} lang="ja">
            {say.heard || (listening ? "Listening…" : "")}
          </p>
          {say.score !== null && say.verdict && (
            <>
              <div className="meter" aria-hidden="true">
                <div
                  className={say.verdict}
                  style={{ width: `${Math.round(say.score * 100)}%` }}
                />
              </div>
              <p className="verdict">
                {Math.round(say.score * 100)}% match.{" "}
                {VERDICT_TEXT[say.verdict]}
              </p>
              <p className="hint">
                This compares the words and sounds picked up. It does not judge
                pitch accent.
              </p>
            </>
          )}
          {say.phase === "denied" && (
            <p className="verdict">
              Microphone access was declined. You can still rate yourself below.
            </p>
          )}
          {say.phase === "none" && (
            <p className="verdict">
              Nothing was picked up. Try again closer to the microphone.
            </p>
          )}
          {say.phase === "error" && (
            <p className="verdict">
              Listening failed this time. Try again in a moment.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Rating({
  id,
  onRate,
}: {
  id: string;
  onRate: (grade: Grade) => void;
}) {
  const { data } = useProgress();
  const now = Date.now();
  const state = data.srs[id];
  return (
    <div>
      <p className="label">How did that feel?</p>
      <div className="rate">
        {([0, 1, 2, 3] as const).map((g) => (
          <button key={g} type="button" onClick={() => onRate(g)}>
            {GRADE_LABELS[g]}
            <small>{previewLabel(state, g, now)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
