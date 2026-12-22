# Curriculum

## Roadmap

| Level | Status  | Course size now                                      |
| ----- | ------- | ---------------------------------------------------- |
| N5    | Written | 8 units, 91 kanji, 108 words, 54 phrases, 12 lessons |
| N4    | Written | 4 units, 42 kanji, 58 words, 24 phrases, 8 lessons   |
| N3    | Planned | Not started                                          |
| N2    | Planned | Not started                                          |
| N1    | Planned | Not started                                          |

Commonly cited sizes are about 100 kanji and 800 words for N5, 300 and 1,500 for N4, 650 and 3,750 for N3, 1,000 and 6,000 for N2, and 2,000 and 10,000 for N1. The JLPT publishes no official lists, so these are estimates, and the app shows them only as a coverage guide. Both written levels are well short of those totals, so treat them as a guided core, not exhaustive coverage.

To add a level: add units with `level: 'N3'` in `src/content/units.ts`, add content rows tagged with those unit ids, add one role-play per unit, and flip the level to `available` in `src/content/levels.ts`. The content tests then validate everything.

## Scope

Hanasu covers a beginner foundation, roughly JLPT N5:

- the full hiragana and katakana charts
- 91 kanji, chosen for everyday frequency and for appearing in the vocabulary and phrases
- 108 vocabulary words
- 54 spoken phrases
- 12 grammar lessons: A は B です, も and の, numbers and time, polite verbs, requests and invitations, existence, place particles, demonstratives, adjectives, past tense, wanting and liking, te-form

It does not claim to cover every N5 item. The official JLPT does not publish an official list, so treat it as a practical starting course.

## Teaching order

Units run in this order. Each unit holds phrases, vocabulary, kanji and usually one or two grammar lessons.

1. Greetings
2. Introductions
3. Numbers and time
4. Eating out
5. Getting around
6. Shopping
7. Daily life
8. Help and clarity

"Learn new" draws from one track at a time (phrases, vocabulary, kanji or kana) in this order, so you can keep speaking practice ahead of reading practice, or the reverse.

## Adding content

All content is typed data in `src/content`. The tests in `src/content/content.test.ts` check every addition.

**A phrase**: add a row to `src/content/phrases.ts`:

```ts
['お元気ですか', 'おげんきですか', 'ogenki desu ka', 'How are you?', 'polite', 'Usage note.', 'intro'],
```

The columns are written form, kana reading, romaji, English, register, usage note, unit id.

**Vocabulary and kanji** follow the same pattern in `vocab.ts` and `kanji.ts`.

**A grammar lesson**: add an object to `grammarA.ts` or `grammarB.ts`. Use the `ex`, `choice` and `build` helpers. In a `choice` exercise the **first option is the correct answer**; the interface shuffles them at display time.

**A unit**: add it to `units.ts`. Order in that file is teaching order.

### Rules the tests enforce

- Reading fields (`kana`) contain kana only, never kanji.
- Romaji must match the kana. Macrons (ō, ū), apostrophes (`kin'yōbi`) and the particles は, を, へ (written `wa`, `o`, `e`) are accepted.
- Every item and lesson belongs to a real unit.
- Every unit has at least one phrase and one vocabulary word.
- IDs are unique. Phrase ids come from the kana reading, so two phrases cannot share one.
- Each grammar lesson has at least 3 points, 2 patterns, 3 examples and 4 exercises.
- There is exactly one role-play per unit (`src/content/dialogues.ts`), with at least 6 lines, 3 spoken by the learner and 2 by the app. Every line needs readable kana and romaji that matches it.

### Readings, particles and exams

- Every reading chunk containing kanji needs a kana `r` reading. Readings must be kana only. Each passage needs a translation per line and 3 or more questions with 4 distinct options (answer first in the source).
- Particle questions (`content/particles.ts`) need exactly three wrong choices, one blank, and an English line that allows only the right particle.
- A level gets an exam by adding an entry to `EXAM_SPECS` in `domain/exam.ts`. The content test fails if the level cannot fill every section, which is the signal to write more content first.

## Known limits

- The practice exams copy the JLPT's sections but not its scoring or difficulty calibration. They show readiness, not a predicted result.
- Pitch accent is not taught or scored.
- Kanji stroke order is not included.
- Speech quality depends on the voices on the learner's device.
- Natural usage notes were written carefully but have not had a native-speaker review. Corrections are welcome.
