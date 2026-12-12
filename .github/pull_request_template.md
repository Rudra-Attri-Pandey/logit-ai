# Pull request

**Task:** LI-00X (from `ROOM.md`)

**What changed:**
-
-

**Checks:**
- [ ] `node --test test/api.test.cjs` passes
- [ ] App starts with no AI key and reports regex mode
- [ ] `POST /api/parse-ai` still returns an honest 503 without a key
- [ ] `GET /api/health` still returns `{ ok, mode, ai, simulated, count }`
- [ ] Sensitive paths (`/server.js`, `/supabase.js`, `.env`, `data/`) still 404
- [ ] No fake entries, scores or AI results added
- [ ] No `.env`, `data/`, logs or personal entries added
- [ ] Board row updated in `ROOM.md`
- [ ] Journal entry added to `docs/JOURNAL.md`

**Notes for the next worker:**
