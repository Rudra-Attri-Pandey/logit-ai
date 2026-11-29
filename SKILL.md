# LogIt AI — Skill: Habit / Sleep / Mood Logger from Plain Language

## What this skill does
LogIt AI is a chat-style habit, sleep, and mood logger. Users log their life in plain language and the AI structures it into organized records with timestamps and categories.

## Capabilities
- **Plain language logging** — "I slept 7 hours and felt great" → structured record
- **Habit tracking** — Daily/weekly habit streaks
- **Sleep logging** — Duration, quality, bedtime/wake time
- **Mood tracking** — Emotion classification over time
- **Express backend** — Real API with JSON persistence

## How to invoke
```bash
git clone https://github.com/Rudra-Attri-Pandey/logit-ai.git
cd logit-ai
npm install
npm run dev
# Open http://localhost:3006

# Live app: https://logit-ai-rho.vercel.app
```

## Input/Output
- **Input:** Natural language log entries ("worked out for 45 mins", "ate healthy lunch")
- **Output:** Structured habit/sleep/mood records with timestamps

## Stack
- Express.js + JSON file ledger
- NVIDIA Nemotron 3 Ultra 550B

## License
MIT License 2026 — VoidReformer
