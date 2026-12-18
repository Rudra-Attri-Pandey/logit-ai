# LogIt AI — Chat to Log Your Life

[![CI](https://github.com/Rudra-Attri-Pandey/logit-ai/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Rudra-Attri-Pandey/logit-ai/actions/workflows/ci.yml)

**Natural-language habit, sleep, and mood tracking with structured wellness logs and personal analytics.**

> **[Open the live app →](https://logit-ai-rho.vercel.app)**
>
> Free to use. This repository contains the source for the private pilot.

Chat-style habit / sleep / mood logger with a real Express backend.

---

## Working on this repo (humans and agents)

This repo is a room: take one task from the board, finish it, and leave the
journal entry that helps the next worker.

- [`AGENTS.md`](AGENTS.md) - rules, layout and commands
- [`SKILL.md`](SKILL.md) - task-level API and usage guide
- [`ROOM.md`](ROOM.md) - current state, board and claim protocol
- [`docs/JOURNAL.md`](docs/JOURNAL.md) - append-only visit history

Verify a change with `node --test test/api.test.cjs`. Claude Code and Gemini
CLI/Antigravity load `CLAUDE.md` and `GEMINI.md`; other agents can start from
`llms.txt`.

---

## Run

```bash
npm install
cp .env.example .env   # optional; server runs keyless in regex mode
                       # set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY to persist to Supabase
npm start              # http://localhost:3013 (or first free 30xx port)
```

Open `http://localhost:3013` in a browser. No build step.

## API

| Endpoint | Description |
|---|---|
| `POST /api/parse {text}` | Server-side regex parse → `{entry, ai:false}`. Persists to Supabase (`logit_entries`) when configured, else `data/log.jsonl` (dev). `400` on empty/oversize, `422` when no metrics found. |
| `POST /api/parse-ai {text}` | Gemini extraction (same entry schema, `{ai:true}`). `503` with no `GEMINI_API_KEY`, `502` on model failure — never faked. |
| `GET /api/stats?days=7` | Counts + averages (nulls skipped) + `streak_days` from the store (Supabase when configured, else JSONL). |
| `GET /api/logs?limit=100` | Latest N entries, newest first. |
| `GET /api/export.csv` | Real CSV download of the store. |
| `DELETE /api/logs` | Clears the store. |
| `GET /api/health` | `{ok, mode: "ai"\|"regex", ai, simulated:false, count}`. |

Entry schema:

```json
{
  "id": "…", "date": "2026-09-30",
  "sleep_hours": 6.5, "mood": 7,
  "workout": { "minutes": null, "distance_km": 5, "kind": "run" },
  "water_ml": 500, "diet": ["vegan"], "tags": ["tired"],
  "raw": "slept 6.5h, mood 7, ran 5k", "created_at": "…"
}
```

Parser notes: `ran 5k` → `distance_km: 5` (never 5 minutes); `slept`/`sleeping`/`sleep` forms all match; miles convert to km; `L`/`glasses`/`cups`/`oz` convert to ml; diet keywords (vegan, keto, pizza, …) extracted.

## Honest capability list

- **Real (server):** regex parsing (`/api/parse`), persistence to **Supabase PostgREST** (`logit_entries`) when `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set — else local JSONL file in dev mode, stats/streaks, CSV export, rate-limit + helmet + CORS, sensitive-file guard (`/server.js`, `/supabase.js`, `.env`, `data/` → 404).
- **Real when keyed:** Gemini free-form extraction (`/api/parse-ai`, models `gemini-3.8-flash` → `gemini-3.5-flash-lite`). Keyless = honest `503`, never simulated.
- **Real (browser):** Web Speech API mic (Chrome/Edge); elsewhere shows "not supported" instead of faking. Canvas chart, XSS-escaped renders, localStorage offline cache with server fallback.
- **Not built:** auth / multi-user accounts (the service-role key is server-side only), Whisper transcription (browser speech-to-text only, no audio upload endpoint). The JSONL fallback store is **ephemeral on Vercel** — set the Supabase env vars for production deploys.

## Architecture (as built)

```
browser (chat + chart) --fetch--> Express (server.js)
                                       |-- regex parser  -> Supabase (logit_entries) when configured
                                       |-- Gemini (keyed) -> Supabase (logit_entries) when configured
                                       |                  -> data/log.jsonl (dev fallback, ephemeral on Vercel)
localStorage = offline cache only
```

## Private pilot access

Hosted deployments require HTTP Basic authentication on data routes. The
health endpoint stays available for monitoring and omits record counts when
private access is active. Set `APP_ACCESS_PASSWORD` to a randomly generated
password of at least 24 characters in the server environment and redeploy.
Use `operator` as the username and serve the app over HTTPS. If the password
is missing or too short, hosted data routes return HTTP 503.

The password grants access to the shared pilot dataset. Give it only to
trusted operators. A public launch needs an isolated demo using synthetic
records, or accounts with per-user authorization.

---

## Launch readiness check (18 Dec 2026)

- **Live app:** https://logit-ai-rho.vercel.app
- **Source:** https://github.com/Rudra-Attri-Pandey/logit-ai
- **Screenshots:** ![Dashboard](docs/screenshots/dashboard.png)

  _Genuine capture of this app running against synthetic data during the launch audit on 18 Dec 2026; not a mockup. Promotional graphics are stored separately and labeled as promotional._
- **Tests:** `npm install` then `node --test test/api.test.cjs`. The same command runs in CI on every push.
- **Deployment status:** the CORS/auth remediation in this branch is **not yet deployed to production**. Local and CI results are local evidence only; hosted verification is pending a redeploy.

- **Verified locally:** regex `POST /api/parse`, stats, CSV export and JSONL development persistence work with synthetic entries. `GET /api/export.csv` is a real CSV download.
- **Fixed in this change:** `parseWorkout` no longer throws on a duration without a captured unit; durations are validated (0 < value ≤ 1440) and ambiguous durations such as `slept 90 minutes` are not stored as workouts. The browser offline fallback now shares `workout-parse.js` with the server and reports the detected activity `kind`.
- **Hosted pilot access:** data routes require Basic auth configured with `APP_ACCESS_PASSWORD` (random, 24+ chars, username `operator`). Without it hosted data routes return `503`; the public health endpoint omits record counts while private access is active.
- **Known limitations:** the JSONL fallback store is ephemeral on Vercel — set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` for durable storage; there are no per-user accounts. Hosted verification is pending redeploy and environment configuration.
