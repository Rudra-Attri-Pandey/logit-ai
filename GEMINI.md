# GEMINI.md

LogIt AI is an Express app (ISC) that turns free text into a structured
wellness entry using deterministic regex parsing, with optional Gemini
extraction when `GEMINI_API_KEY` is set. Entries persist to optional Supabase
PostgREST or to a gitignored local JSONL file in development. There is no auth.

Project instructions, layout and commands:

@./AGENTS.md

When you need to use the app rather than change it, load the API quick
reference:

@./SKILL.md

Verify any change with `node --test test/api.test.cjs`. The suite sets its own
env and needs no network or AI key.
