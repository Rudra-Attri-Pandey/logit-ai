# Journal

Append-only. One entry per visit, newest at the bottom. Date, worker, what
changed, and anything the next worker needs to know.

## 2026-12-12 - room opened, agent entry points added

Worker: OpenCode agent

- Added `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `llms.txt` and this journal.
- Added `ROOM.md` with 11 board rows.
- Added the pull request template and a short agent section in `README.md`.
- Expanded `SKILL.md` with the keyless mode, storage tiers, route table and
  verification steps.
- Verified: clean tree at `85329bb`, CI green, and
  `node --test test/api.test.cjs` passes 1/1 with no AI key.
- Note: that test posts one entry and asserts `persisted: true`, so it wrote
  into the gitignored `data/log.jsonl` during this visit. The file is not
  tracked. LI-005 tracks isolating it.

Next worker: LI-001 and LI-002 are mechanical. LI-003 and LI-004 protect real
behavior that nothing currently tests. LI-005 matters because test runs grow
the local store. Do not commit `.env`, `data/` or personal entries.
