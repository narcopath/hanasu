# Architecture

## Layers

```
ui  ->  app  ->  services  ->  domain
              \->  content  ->  domain
```

- **domain**: pure TypeScript. No DOM, no React, no storage. Everything here is a plain function over plain data, so it is trivial to test.
- **content**: the curriculum as typed arrays. It depends only on `domain` types and on the kana table.
- **services**: the browser edges, namely `localStorage` and the speech APIs. Each has a narrow interface so it can be swapped or faked in tests.
- **app**: the hash router, the progress store (React context) and derived statistics.
- **ui**: screens and small shared components.

## Spaced repetition

`domain/srs.ts` implements a small SM-2 variant. `schedule(prev, grade, now)` is a pure function returning the next state. A lapse resets the streak and schedules a 10 minute relearn; Hard, Good and Easy grow the interval with the ease factor. Ease never drops below 1.3.

## Progress data

One JSON document, versioned (`version: 3`):

```json
{
  "version": 3,
  "srs": {},
  "lessons": {},
  "dialogues": {},
  "exams": {},
  "activity": {},
  "settings": {}
}
```

`activity` is keyed by local `YYYY-MM-DD` and holds per-day counts (`reviews`, `fresh`, `lessons`, `practice`, `xp`). It feeds the streak, level, heatmap and the Today session. Days older than 400 are pruned so storage stays small. XP and level are derived (`domain/activity.ts`), never stored.

`services/storage.ts` validates anything it reads from `localStorage` or from an imported file. Malformed entries are dropped instead of trusted. Versions 1 and 2 load as version 3 with the missing parts empty. `exams` holds the last 10 sittings per exam id, newest first. To change the shape, bump `version` and add a migration in `parseProgress`. The storage key stays `hanasu.progress.v1` so existing learners keep their data.

Restoring a backup can **merge** (keeps the newest review of each item and the larger count for each day) or **replace**.

## Session, log and drills

Pure functions in `domain/` keep the new screens thin:

- `plan.ts` turns today's logged activity plus what is due or available into the four sets shown on Today. A set with nothing to do is skipped instead of blocking the day.
- `log.ts` builds the history table and personal bests.
- `dojo.ts` builds Kana Dojo rounds from an injectable random source, so tests are deterministic.

## Licensing

`domain/license.ts` verifies `HANASU1.<payload>.<signature>` tokens with Web Crypto (ECDSA P-256) against `VITE_LICENSE_PUBLIC_KEY`. `app/license.tsx` exposes `useAccess()`, and `domain/access.ts` answers "may this learner open this unit?". With no key configured the edition is `open` and every unit is unlocked. `tools/` holds the Node scripts that generate keys and sign licenses; they are never imported by the app. See [MONETIZATION.md](MONETIZATION.md).

## Speaking check

`services/speech.ts` wraps `SpeechRecognition`. `domain/match.ts` normalises both the heard text and the target (katakana folds to hiragana, punctuation and the long-vowel mark are dropped) and scores them with Levenshtein similarity. At least 85% is "clear" and at least 60% is "close". This measures whether the right sounds came through. It is not a pronunciation or pitch score, and the UI says so.

## Romaji validation

`domain/romaji.ts` converts kana to Hepburn so the content tests can verify every romaji string against its kana reading. The comparison normalises spelling variants that are both correct, such as `ō` and `ou`, or `wa` and `ha` for the particle は.

## Quizzes, exams and reading

All question logic is pure and takes its content as a `Bank` argument plus a random source, so tests can seed it.

- `domain/quiz.ts` turns the bank into `Question` objects (id, section, prompt, shuffled choices, answer index, explanation). `buildQuiz` interleaves kinds; `availability` reports how many questions a scope supports.
- `domain/cloze.ts` finds word blanks automatically (a vocabulary word that appears exactly once in a sentence and is not inside a longer vocabulary word). Particle questions are **hand-written** in `content/particles.ts`: choosing particles automatically produced questions with two correct answers, so each item is written so its English line allows only one.
- `domain/exam.ts` holds the exam specs, `buildExam`, `scoreExam` and the pass rule.
- `domain/conjugate.ts` is rule-based. Kana cannot tell 帰る (group 1) from 食べる (group 2), so `guessGroup` is a guess and the UI lets the learner override it.
- Reading passages (`content/readings.ts`) are hand-segmented into chunks with a reading and gloss. A test requires a kana reading on every chunk with kanji. Audio speaks the readings, never the raw kanji, so the voice cannot misread a word.
- `ui/bank.ts` narrows the bank to what the learner's edition may open, so a free learner never receives questions from Pro units.
- Quizzes and exams call `recordQuiz` / `recordExam`, which award XP only. Speaking practice stays a separate count, and any XP counts as an active day for the streak.

## Routing

A small hash router (`app/router.ts`) keeps the build a plain static site that works from any path, including GitHub Pages project sites.
