# The Room

This repo is a room, not a queue assigned to anyone. Workers - human or AI -
arrive at random intervals, take one piece of work, finish it, and leave the
room ready for the next arrival.

No meetings, no assignment, no schedule. The board is the only coordination.

## Where the project stands

Updated 2026-12-12.

- Version 2.0.0 in `package.json`; Express 4.19, Node 22 in CI, CommonJS,
  no build step.
- CI is green on `main` at `85329bb`: `npm ci`, then
  `node --test test/api.test.cjs`.
- One regression test exists. It checks health headers and shape, rejects an
  empty parse body, then posts `slept 7 hours` and asserts `persisted: true`
  and `ai: false`. It does not test `/api/parse-ai`, stats, export, the file
  guard, or store isolation.
- Seven routes: `GET /api/health`, `POST /api/parse`, `POST /api/parse-ai`,
  `GET /api/stats`, `GET /api/logs`, `GET /api/export.csv`,
  `DELETE /api/logs`.
- `GEMINI_API_KEY` is optional. Without it the server runs in regex mode and
  `/api/parse-ai` returns an honest 503. With it, Gemini extraction may fall
  back between models and returns 502 rather than inventing an entry.
- Storage is optional Supabase PostgREST (`logit_entries`) when
  `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are both set. Otherwise the
  server appends to `data/log.jsonl`, which is gitignored and ephemeral on
  Vercel.
- The test's successful parse writes into that local store. The file is
  ignored, but repeated runs grow it; tracked as LI-005.
- `package.json` has no `repository` or `homepage` field. 6 Dependabot PRs are
  open, including an Express 5 major.
- Rules: `AGENTS.md`. Task-level API guide: `SKILL.md`. Visit history:
  `docs/JOURNAL.md`.

## The board

Take one `open` task per visit. Do not start a second one in the same visit.

Sizes: **S** one sitting, **M** a long sitting, **L** needs a plan or several
sittings.

| ID | Task | Done when | Size | Status |
| --- | --- | --- | --- | --- |
| LI-001 | Add repository metadata | `package.json` repository and homepage point at `Rudra-Attri-Pandey/logit-ai` | S | open |
| LI-002 | Add `npm test` and use it in CI | `npm test` runs the `node:test` suite; CI calls it | S | open |
| LI-003 | Test the keyless AI failure | `/api/parse-ai` returns 503 with no key and does not persist anything | S | open |
| LI-004 | Test the sensitive-file guard | `/server.js`, `/supabase.js`, `.env` and `data/log.jsonl` return 404 | S | open |
| LI-005 | Isolate test writes from the dev store | A test run uses a temporary store or cleans up; repeated runs do not grow `data/log.jsonl` | M | open |
| LI-006 | Test stats and CSV export shape | Known fixture entries produce expected counts, averages and a valid CSV body | M | open |
| LI-007 | Cover parse validation edges | Empty, oversize and metric-free text return 400/400/422 with JSON errors | S | open |
| LI-008 | Triage the Dependabot backlog | 6 open PRs merged or closed with a reason; CI green | M | open |
| LI-009 | Write `docs/API.md` from the routes | Every route, query parameter, status code and storage behavior documented | M | open |
| LI-010 | Split `server.js` | Parser, store and routes live in separate modules without changing URLs | L | open |
| LI-011 | Document the Vercel storage caveat | README and `SKILL.md` state plainly that JSONL is ephemeral and Supabase is required for durable deploys | S | open |

### Ideas without a shape yet

Turn one of these into a board row before starting it.

- A fixture file of synthetic entries shared by tests and demos.
- A rate-limit test that proves 429 behavior without hammering a real store.
- A health check that distinguishes "store unreachable" from "zero entries".

## How to take a task

1. Read `AGENTS.md`, and the `SKILL.md` section for the route you will touch.
2. Pick one `open` row.
3. Claim it in its own commit: change the status to
   `claimed by <name> at <YYYY-MM-DD HH:MM UTC>`, then push that commit before
   you start. If the push is rejected, `git pull --rebase`; if the row is no
   longer yours, pick another task.
4. Work on a branch named `task/<id>-<short-name>`.
5. Run the checks in `AGENTS.md`, plus `node --test test/api.test.cjs`.
6. Open a PR. In the same PR, mark the row `done` and append one entry to
   `docs/JOURNAL.md`.
7. If you stop early, set the row back to `open` and leave a handoff note in
   the journal. Unfinished is fine; silent is not.

Workers without push access: open an issue titled `[claim] LI-00X` with your
plan, then send a PR when it is ready.

## Rules of the room

- One task per visit. Small PRs only.
- If a task does not fit in one PR, split it and put the rest back on the board.
- Never rewrite someone else's claim or journal entry. Append, do not delete.
- Do not change route names, mode flags or failure behavior without a test.
- New idea mid-task? Add a row. Do not silently widen the task.
- Keep the room clean: no secrets, no personal entries, no local stores, no
  absolute local paths.

## Leaving the room

The next worker should be able to start from the board and the journal alone.
That is the only definition of done that matters here.
