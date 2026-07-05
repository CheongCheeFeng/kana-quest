# KanaQuest

A personal, spaced-repetition web app for mastering the Japanese **hiragana** and
**katakana** alphabets — the natural first step from beginner toward fluency.

New characters are introduced a few at a time and quizzed as **multiple choice**;
once a character sticks, it **graduates to typing** for stronger recall. A simple
**Leitner spaced-repetition** engine brings each kana back for review right before
you'd forget it, and your progress is saved to the browser's `localStorage` — no
account or backend required.

Built with [Vite](https://vitejs.dev/), [React](https://react.dev/),
[Redux Toolkit](https://redux-toolkit.js.org/), and
[Vitest](https://vitest.dev/) (scaffolded from `vite-template-redux`).

## How it works

- **`src/features/kana/kanaData.ts`** — the static table of all 92 basic kana.
- **`src/features/review/srsEngine.ts`** — pure, unit-tested spaced-repetition
  logic (grading, scheduling, session building). No React, no time-of-day
  dependence — the heart of the app.
- **`src/features/kana/kanaSlice.ts`** — Redux state wrapping the engine.
- **`src/lib/persistence.ts`** — `localStorage` load/save.
- **`src/screens/` & `src/features/review/*.tsx`** — Dashboard, quiz session,
  results, and a reference chart.

## Scripts

- `dev` / `start` — start the dev server
- `build` — build for production
- `preview` — locally preview the production build
- `test` — run the test suite
- `lint` / `type-check` / `format` — quality gates

## Roadmap (future levels)

Dakuten (`が`/`ぱ`) & combo (`きゃ`) kana → audio pronunciation → typing Japanese
(romaji → kana) → then reuse the same SRS engine for vocabulary, kanji, and grammar.
