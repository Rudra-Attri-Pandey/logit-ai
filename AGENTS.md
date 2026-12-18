# AGENTS.md

Guidance for AI coding agents working on LogIt AI.

## What this is

LogIt AI is a single-process Express application (ISC) that turns free text such
as "slept 6.5h, mood 7, ran 5k" into a structured wellness entry. Parsing is
deterministic regex by default. With `GEMINI_API_KEY` set, `POST /api/parse-ai`
adds Gemini-backed extraction. Entries persist to optional Supabase PostgREST,
or to a local `data/log.jsonl` file in development. There is no auth and no
multi-user accounts.

## Start here

Contributing at random? `ROOM.md` holds the live board, the claim protocol and
the current state. This file holds the rules you must follow while you work.
Task-level usage lives in `SKILL.md`.

## Hard constraints

- Node 22 is what CI runs. CommonJS (`require`) only, no build step.
- The app must work with no AI key. Regex mode is a supported product state.
  `POST /api/parse-ai` returns an honest `503` without a key and `502` on model
  failure. Never fake an AI parse, a score or an entry.
- `GET /api/health` returns `{ ok, mode, ai, simulated: false, count }`. Keep
  that shape; the tests and the UI depend on it.
- The local JSONL store is a development fallback and is ephemeral on Vercel.
  It is gitignored. Do not commit `data/`, `*.db`, logs or real personal
  entries. Use synthetic entries only.
- Keep the sensitive-file guard: `/server.js`, `/supabase.js`, `.env` and
  `data/` must return 404, never file contents.
- `server.js` owns the routes and the regex parser. Do not rename or reshape
  routes without updating `README.md`, `SKILL.md` and the tests.
- One Express process and no new frameworks. No new database unless the board
  says so.

## Layout

- `server.js` - Express app, routes, regex parser, store calls, file guard
- `supabase.js` - optional PostgREST persistence
- `app.js`, `index.html`, `styles.css` - the single-page chat UI
- `test/api.test.cjs` - `node:test` HTTP regression suite
- `SKILL.md` - task-level API guide; `CLAUDE.md`, `GEMINI.md` and `llms.txt`
  are thin entry points - change this file or `SKILL.md`, not them

## Commands

```bash
npm install
npm start
# http://localhost:3013, or the first free port in 3013-3099

node --test test/api.test.cjs
```

There is no `npm test` script yet (board task LI-002). CI runs `npm ci` and
the `node --test` line above on Node 22. The suite needs no network and no AI
key. Note that it posts one real entry and asserts `persisted: true`, so it
writes to `data/log.jsonl` unless Supabase is configured (board task LI-005).

## Style rules

- CommonJS, two-space indent, single quotes; match the file you edit.
- Validate request bodies at the route boundary and return JSON errors.
- Do not log secrets, API keys, full request bodies or personal entries.
- New routes need a test in `test/api.test.cjs` that boots the app on port 0.
- Keep changes focused. Put follow-up ideas on the board instead of widening
  the task.

## Before committing

- `node --test test/api.test.cjs` passes
- The app starts with no AI key and `GET /api/health` reports
  `mode: "regex"`, `ai: false`, `simulated: false`
- `POST /api/parse-ai` returns 503 without a key
- `git status` shows no `.env`, `data/`, logs or `node_modules`
- The board row is updated in `ROOM.md` and an entry is appended to
  `docs/JOURNAL.md`

## Launch remediation (18 Dec 2026)

- Launch remediation (18 Dec 2026): same-origin browser CORS is accepted on any deployment host; `CORS_ORIGINS` is only a cross-origin allowlist and disallowed state-changing requests get HTTP 403 (not 500). `parseWorkout` and the offline parser share `workout-parse.js`; invalid/ambiguous durations no longer crash or become workouts. Hosted deployments require `APP_ACCESS_PASSWORD` (24+ random chars, Basic user `operator`) on data routes. Production verification is pending redeploy and env setup.
- Run `node --test test/api.test.cjs` before committing API changes; tests set `CORS_ORIGINS` explicitly for the CORS regression test.
- `parseWorkout` lives in `workout-parse.js` and is shared by `server.js` and the browser offline parser in `app.js`; keep both paths using it.
