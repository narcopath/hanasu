# Changelog

## 2.3.0

- Sentence builder: seven patterns, explore and challenge modes, feedback that names the wrong particle or word
- Mistake notebook for quiz and exam misses; missed review cards return in the same session
- Role-plays can be run from English only
- Daily quests with bonus XP, and a per-level readiness figure separate from XP
- How to study page with sources
- Program screen shows new, learning and due counts per unit
- Screens for Review, Speak, Test, Units, Read, Write, Log, Settings and Pricing
- Progress data gains a `mistakes` field; older backups still load

## 2.2.0

Quizzes, exams, grammar reference and reading.

- **Grammar reference:** every lesson in one searchable list, filterable by level, with patterns, points and examples
- **Conjugator:** 13 verb forms (polite, て, negative, past, potential, volitional, want to, ば, たら) for group 1, group 2 and irregular verbs, plus い- and な-adjectives, from rules, with the group guessed and overridable
- **Read:** 6 original passages (3 N5, 3 N4) with tap-for-meaning, furigana on or off, line-by-line and whole-text audio, an English translation toggle and a comprehension check
- **Test:** a quiz builder (words, kanji, fill the word, particles, grammar, listening, reading; by level; 10, 20 or 30 questions)
- **Fill the word:** sentences with a blank, the English meaning, and clues that escalate: the word's meaning, its first kana, then two wrong choices removed
- **Practice exams:** N5 and N4 papers of 40 questions in 30 or 35 minutes with vocabulary and kanji, grammar, reading and listening sections, a countdown and a score by section. The pass rule (60% overall, 40% per section) is this app's own and is labelled as practice
- Quizzes and exams award XP and count toward the streak, but not as speaking practice
- Navigation: Read and Test join the tab bar; Log moved to an icon beside Settings
- Free edition: quizzes use free units only, one passage is open, practice exams are Pro
- Progress data is now version 3 (adds `exams`, the last 10 sittings per exam). Versions 1 and 2 still load and upgrade automatically
- New docs: docs/LAUNCH.md

## 2.1.0

- **JLPT levels.** Units now belong to a level. The Program screen lays out N5 to N1; N3 to N1 are shown as planned
- **N4 course:** four units (asking and permitting, can and want, plans and reasons, opinions and conditions) with 58 words, 42 kanji, 24 phrases, 8 grammar lessons and 4 role-plays
- **Handwriting practice:** a drawing pad for kana and kanji by level; you write from memory, reveal the answer and rate yourself into the review schedule
- Level coverage figures show how much of each level the course contains

## 2.0.0

A redesign and a product layer.

- **Today** screen: the day as four sets (warm-up, new material, main set, speaking set) with counts, a daily XP goal and one button for what to do next
- **Log** screen: streak, XP and level, a consistency heatmap, reviews per day, personal bests and a day-by-day history table
- **Role-plays**: 8 spoken conversations, one per unit, scored line by line with the speaking check
- **Kana Dojo**: a timed four-choice kana reading drill, with a Relaxed mode
- Review keyboard shortcuts: Space reveals, 1 to 4 rate
- Light, dark and system themes; a daily goal setting
- Installable offline app (PWA) with generated icons
- New visual system: quiet hairline layout, tabular figures, a bottom tab bar on phones
- **Hanasu Pro**: optional free tier plus a one-time unlock using offline signed license keys, with CLI tools to generate keys and issue licenses. See docs/MONETIZATION.md
- Progress data is now version 2 (activity history, role-play results, theme, goal). Version 1 backups still load and are upgraded automatically

## 1.0.0

First release.

- Hiragana and katakana charts, 91 N5 kanji, 108 words, 54 spoken phrases
- 12 grammar lessons with exercises and a pass mark
- Spaced-repetition review with say-it and hear-it drills
- Text to speech and a speech-recognition speaking check
- Local progress with JSON backup, merge and restore
- Docker and GitHub Pages deployment, CI on every push
