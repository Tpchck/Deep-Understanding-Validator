# Deep Understanding Validator

A web app that checks whether a developer understands their own code: it asks questions about the code, grades the answers and shows the gaps.

**Live demo:** https://deep-understanding-validator.vercel.app (no sign-up needed: press "Try It Now")

![Demo: a guest pastes an example, answers the AI's question and gets a verdict](docs/demo.gif)

## How a session works

1. Paste a snippet in any language, or pick one of the built-in examples (JavaScript, Python, Java).
2. An input filter rejects anything that is not code, including prompt-injection attempts.
3. Gemini 2.5 Flash asks one question about how the code behaves and rates the snippet beginner, intermediate or advanced.
4. Each answer gets a 0–100 score, feedback and the weak spots it found. A partial answer (20–79) gets up to 3 targeted follow-up questions.
5. The session ends with a verdict (strong, partial or weak understanding), the list of gaps and a button to start a new session.

Grading is done by an AI model and can be wrong; the app says so to the visitor.

| Landing | First-visit intro |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Intro dialog with steps, limits and privacy notice](docs/screenshots/intro.png) |
| **Question and answer** | **Verdict** |
| ![The AI's question about the example code](docs/screenshots/question.png) | ![Follow-up, 100% answer and the session verdict](docs/screenshots/verdict.png) |

<p align="center">
  <img src="docs/screenshots/mobile-new-session.png" alt="New session page on a phone" width="260">
  <img src="docs/screenshots/mobile-intro.png" alt="Intro dialog on a phone" width="260">
</p>

## Features

- Guest mode (Supabase anonymous sign-in) or an account with email and password or Google
- First-visit intro with the three steps, limits and a privacy notice; reopenable from the menu
- Example snippets, a character counter and the remaining sessions for today
- Dashboard with the history of past sessions, filters and deletion (accounts and current guests)
- Clear messages for every failure: not code, prompt injection, daily limit reached, Gemini quota exhausted, timeout, network error; failed AI calls can be retried and are never graded as a wrong answer
- Works on phones; respects `prefers-reduced-motion`; AI output is announced to screen readers

## Abuse protection

The demo runs on Gemini's free tier, so it is built to stay usable when strangers poke at it.

- **Daily limits in Supabase:** 3 sessions a day for a guest, 10 for an account and 25 for the whole app, plus at most 8 AI calls per session. Limits live in SQL functions (`supabase/migrations/003_usage_limits.sql`), so a client cannot raise them, and every check fails closed.
- **Input filter:** static checks first (length, obvious prompt injection), then Gemini 2.5 Flash-Lite. If the model is unavailable the filter falls back to static analysis instead of letting everything through.
- **Grader hardening:** answers that try to instruct the grader score 0 without a model call; the answer is escaped and passed as untrusted data; the prompt requires verifying claims against the code before praising them.
- **Request checks:** sign-in required for every AI route, length caps on code and answers, exact-origin CORS/CSRF checks, a Content-Security-Policy and row-level security on all tables.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Vercel AI SDK with Google Gemini (2.5 Flash and Flash-Lite), Supabase (Auth, Postgres, RLS), Vitest, Playwright, GitHub Actions, Vercel.

## Getting started

Prerequisites: Node.js 20, a Supabase project and a Gemini API key.

```bash
git clone https://github.com/Tpchck/Deep-Understanding-Validator.git
cd Deep-Understanding-Validator
npm install
cp .env.example .env.local
```

1. Fill in `.env.local`: Supabase URL and anon key, `GEMINI_API_KEY`, `STORAGE_MODE=supabase`, `NEXT_PUBLIC_SITE_URL`.
2. In the Supabase SQL Editor run the files in `supabase/migrations/` in order (`000` to `003`).
3. In Supabase, Authentication → Sign In / Providers, enable "Allow anonymous sign-ins" for guest mode.
4. Start the app:

```bash
npm run dev
```

It runs at http://localhost:3000. To change the limits, edit `duv_limits()` in migration 003 and `lib/limits.ts`, which shows them to visitors.

On Vercel, also set `CRON_SECRET`: the daily cron in `vercel.json` keeps the free Supabase database awake.

## Tests

```bash
npm run test       # unit tests (Vitest): guards, grader, error messages, middleware, UI
npm run test:e2e   # smoke test (Playwright); starts the dev server if none is running
npm run lint
npm run build
```

CI runs lint, unit tests, the production build and the e2e smoke test on every push and pull request.

## Project structure

- `app/` - pages and API routes (question generation, follow-ups, auth callback, cron, OG image)
- `actions/` - server actions: auth and guest sign-in, code submission, grading, history, settings
- `components/` - UI: quiz, intro dialog, verdict, sidebar, landing pieces
- `lib/` - AI client, input filter, guards, error messages, usage limits, Supabase clients
- `supabase/migrations/` - schema, RLS policies and usage-limit functions
- `__tests__/`, `e2e/` - unit tests and the e2e smoke test

## Author

Built by [Tpchck](https://github.com/Tpchck) as a portfolio project. MIT license, see `LICENSE`.
