# Hanasu 話す

A speaking-first Japanese curriculum that runs entirely in your browser. No account, no server, no tracking.

Hanasu is laid out like a kanji study app (units, tiles, strength bars) with the calm, log-style workflow of a training journal. It is built around **saying** Japanese, not only reading and writing it.

## What is in the box

| Track          | Content                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------ |
| Today          | A daily session laid out like a workout log: warm-up, new material, main set, speaking set |
| Kana           | Full hiragana and katakana charts: basic, voiced and combined sounds (208 total)           |
| Kanji          | 91 N5-level kanji with on'yomi, kun'yomi and an example word                               |
| Vocabulary     | 108 core words across eight units                                                          |
| Phrases        | 54 spoken phrases with usage notes, register and a beat-by-beat rhythm strip               |
| Lessons        | 20 grammar lessons (12 N5, 8 N4), each with examples and exercises                         |
| Grammar        | Searchable reference for every lesson, plus a verb and adjective conjugator                |
| Read           | 6 graded passages with furigana, tap-for-meaning, audio and a comprehension check          |
| Test           | A quiz builder with fill-the-word clues, and timed N5 and N4 practice exams                |
| Role-plays     | 8 spoken conversations, one per unit. The app speaks one side, you speak the other         |
| Kana Dojo      | A timed four-choice kana reading drill                                                     |
| Review         | Spaced repetition (SM-2 variant) with keyboard shortcuts and say-it / hear-it drills       |
| Log            | Streak, XP and level, a consistency heatmap, weekly bars, personal bests, history          |
| Installable    | Works offline and installs to a phone or desktop as an app (PWA)                           |
| Pro (optional) | Offline signed license keys for a free tier plus a one-time unlock                         |
| Your progress  | Stored in the browser, with JSON backup, restore and merge                                 |

**Scope, stated plainly.** Hanasu teaches reading, writing and speaking together, organised by JLPT level. **N5 and N4 are written and usable.** N3, N2 and N1 are on the roadmap and shown as planned in the app. Nothing in the app pretends they exist. N1 alone is around 2,000 kanji and 10,000 words, so reaching it is a long content project, not a feature. The N4 course is a first pass and, like N5, has not had a native-speaker review. The JLPT publishes no official kanji or vocabulary lists, so level targets in the app are commonly cited estimates. See [docs/CURRICULUM.md](docs/CURRICULUM.md) for scope, the roadmap and how to extend it.

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Command                    | What it does                                               |
| -------------------------- | ---------------------------------------------------------- |
| `npm run dev`              | Start the dev server with hot reload                       |
| `npm run build`            | Typecheck, then build a production bundle into `dist/`     |
| `npm run preview`          | Serve the production build locally                         |
| `npm test`                 | Run the whole test suite once                              |
| `npm run test:watch`       | Re-run tests as you edit                                   |
| `npm run validate:content` | Run only the curriculum integrity checks                   |
| `npm run typecheck`        | TypeScript in strict mode                                  |
| `npm run lint`             | ESLint                                                     |
| `npm run format`           | Prettier, writing changes                                  |
| `npm run check`            | Everything CI runs: typecheck, lint, format, tests, build  |
| `npm run icons`            | Re-render the PNG app icons (needs Playwright, see script) |

## Selling it

The same code builds an **open** edition (everything unlocked) or a **gated** edition with a free tier and a one-time Pro unlock using offline signed license keys. Read [docs/MONETIZATION.md](docs/MONETIZATION.md) for the model, the setup, the key tools (`tools/keygen.mjs`, `tools/issue-license.mjs`) and the limits. Configuration lives in `.env.example`.

## Hosting

The build is a static site with relative asset paths and hash routing, so it works from any URL or sub-folder.

**GitHub Pages.** In your repository go to Settings, Pages, and set the source to "GitHub Actions". Pushing a tag such as `v2.0.0` runs `.github/workflows/pages.yml` and publishes the site.

**Docker.**

```bash
docker compose up --build     # http://localhost:8080
```

**Any static host** (Netlify, Cloudflare Pages, S3, nginx): run `npm run build` and upload `dist/`.

> Speech recognition needs a secure context. It works on `localhost` and on any `https://` host, but not on plain `http://` over a network.

## Project layout

```
src/
  domain/     Pure logic with no browser or React code: SRS, rhythm, matching, romaji
  content/    The curriculum as typed data, plus tests that validate it
  services/   Browser edges: localStorage persistence, speech synthesis and recognition
  app/        Router, progress store, derived statistics
  ui/         React screens and shared components
tools/        License key generation and issuing (Node scripts, never bundled)
scripts/      Dev scripts, such as the app icon renderer
docs/         Curriculum scope, architecture and monetization notes
```

The rule that keeps this maintainable: `domain/` never imports from anywhere else, and everything with side effects lives in `services/`.

## Quality gates

- TypeScript strict mode, including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`
- ESLint with the TypeScript and React Hooks rules, Prettier formatting
- Unit tests for the scheduler, session planning, kana game, license verification, storage and routing, plus UI tests that drive real lessons, role-plays, the dojo and review sessions
- **Content tests** that fail the build if a reading contains kanji, if romaji disagrees with the kana, if an id is duplicated, or if a unit has nothing to speak, or if a role-play line is not readable kana
- GitHub Actions runs all of it on every push and pull request

## Browser support

| Feature                | Chrome / Edge | Safari | Firefox          |
| ---------------------- | ------------- | ------ | ---------------- |
| Study, lessons, review | Yes           | Yes    | Yes              |
| Listen (Japanese TTS)  | Yes           | Yes    | Needs a ja voice |
| Say it (recognition)   | Yes           | Yes    | Not available    |

Audio quality depends on the Japanese voice installed on your device. The speaking check compares the words the recognizer heard with the target phrase. It does not score pitch accent, and the app says so wherever it shows a result.

## Privacy

Everything stays on your device. Progress is saved to `localStorage`. The only network traffic is the page itself. Note that some browsers send microphone audio to their own speech service when you use "Say it". That is the browser's behaviour, not Hanasu's.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Content corrections from native speakers and teachers are especially welcome.

## License

[MIT](LICENSE)
