/**
 * Browser speech: text to speech through speechSynthesis, and speech to text through the Web
 * Speech API where it exists (Chrome, Edge, Safari). Both are optional; callers must check
 * the capability flags and degrade gracefully.
 */

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

function japaneseVoice(): SpeechSynthesisVoice | null {
  if (!canSpeak) return null;
  const ja = window.speechSynthesis.getVoices().filter((v) => /^ja/i.test(v.lang));
  return ja.find((v) => /kyoko|nanami|google|haruka|otoya|o-ren/i.test(v.name)) ?? ja[0] ?? null;
}

export function hasJapaneseVoice(): boolean {
  return japaneseVoice() !== null;
}

/** Calls back when the browser's voice list changes (it loads asynchronously). */
export function onVoicesChanged(callback: () => void): () => void {
  if (!canSpeak) return () => undefined;
  window.speechSynthesis.addEventListener('voiceschanged', callback);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', callback);
}

export function speak(text: string, rate = 1): void {
  if (!canSpeak) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  const voice = japaneseVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (canSpeak) window.speechSynthesis.cancel();
}

/* ---- recognition ---- */

interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  0: RecognitionAlternative;
  isFinal: boolean;
}
interface RecognitionEvent {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const canListen = recognitionCtor() !== null;

export type ListenEnd = 'done' | 'denied' | 'none' | 'error';

export interface ListenHandle {
  stop(): void;
}

/**
 * Listen once in Japanese. `onText` receives the whole transcript so far, interim included.
 * `onEnd` fires exactly once with why listening finished.
 */
export function listen(
  onText: (text: string) => void,
  onEnd: (why: ListenEnd) => void,
): ListenHandle {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    queueMicrotask(() => onEnd('error'));
    return { stop: () => undefined };
  }
  const rec = new Ctor();
  rec.lang = 'ja-JP';
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  let heard = '';
  let reason: ListenEnd = 'done';
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onEnd(heard.trim() === '' && reason === 'done' ? 'none' : reason);
  };

  rec.onresult = (e) => {
    let text = '';
    for (let i = 0; i < e.results.length; i++) text += e.results[i]?.[0].transcript ?? '';
    heard = text;
    onText(text);
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') reason = 'denied';
    else if (e.error === 'no-speech') reason = 'done';
    else if (e.error !== 'aborted') reason = 'error';
  };
  rec.onend = finish;

  try {
    rec.start();
  } catch {
    reason = 'error';
    finish();
  }
  return { stop: () => rec.stop() };
}
