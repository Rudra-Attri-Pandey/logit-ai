# CLAUDE.md

LogIt AI is an Express app (ISC) that turns free text into a structured
wellness entry using deterministic regex parsing, with optional Gemini
extraction when `GEMINI_API_KEY` is set. Entries persist to optional Supabase
PostgREST or to a gitignored local JSONL file in development. There is no auth.

Repo rules, layout and commands live in `AGENTS.md` and are imported below.
Task-level usage lives in `SKILL.md`.

@AGENTS.md

@SKILL.md

## Quick check before you finish

```bash
npm ci
node --test test/api.test.cjs
```
