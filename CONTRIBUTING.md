# Contributing

Thanks for helping. Fixes to Japanese content are as valuable as code.

## Set up

```bash
npm install
npm run dev
```

## Before you open a pull request

```bash
npm run check
```

This runs the same steps as CI: typecheck, lint, format check, tests and the production build.

## Guidelines

- Keep `src/domain` free of browser and React imports.
- Add or update a test with every behaviour change.
- For content changes, `npm run validate:content` gives the fastest feedback.
- Keep reading fields in kana and romaji in Hepburn. See [docs/CURRICULUM.md](docs/CURRICULUM.md).
- One topic per pull request, and describe what you checked.

## Reporting a content error

Open an issue with the item (phrase, word or lesson), what is wrong, and the correction. A source helps.
