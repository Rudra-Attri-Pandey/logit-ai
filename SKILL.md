# logit-ai - Application guide

Parse habit, sleep, mood, workout, water and diet entries from free text with
deterministic rules, or with optional Gemini extraction. Store entries in
optional Supabase PostgREST or a local JSONL file. Use synthetic entries only.
There is no auth.

## Local usage

```bash
npm install
npm start
```

Default port: 3013, or the first free port in 3013-3099. No build step.
Express.js backend. Existing package manifest declares ISC; licensing terms are
unchanged.

`GEMINI_API_KEY` is optional. Without it the server runs in regex mode and
`POST /api/parse-ai` returns 503. With it, Gemini extraction may fall back
between models and returns 502 rather than inventing an entry.

Storage: set both `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to persist to
the `logit_entries` table. Leave them unset to append to `data/log.jsonl`,
which is gitignored and ephemeral on Vercel. The JSONL file is for development,
not durable production storage.

## API

- `GET /api/health` -> `{ ok, mode: "ai"|"regex", ai, simulated: false, count }`
- `POST /api/parse { text }` -> `{ entry, ai: false }`; 400 on empty or
  oversize text, 422 when no metrics are found
- `POST /api/parse-ai { text }` -> `{ entry, ai: true }`; 503 without a key,
  502 on model failure
- `GET /api/stats?days=7` -> counts, averages and `streak_days`
- `GET /api/logs?limit=100` -> latest entries, newest first
- `GET /api/export.csv` -> CSV download of the store
- `DELETE /api/logs` -> clears the store

## Verify

```bash
node --test test/api.test.cjs
```

The suite boots the app on a random port and needs no network or AI key. It
posts one real entry and asserts `persisted: true`, so it writes to the local
store unless Supabase is configured. There is no `npm test` script yet.
