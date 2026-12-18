# Changelog

Track notable changes under Unreleased until a release is verified and published. Use semantic versioning for future releases.

## Unreleased

### Added
- Release engineering documentation and readiness checklist.
- Repository contribution standards, issue templates, ownership metadata and standalone license.
- Automated API regression tests, CI workflow and dynamic CI badge.
- Baseline HTTP response protections, API cache-control regression checks and privacy guidance.


### Fixed
- CORS: same-origin browser requests are matched against the request host and accepted on any deployment domain; `CORS_ORIGINS` remains an explicit cross-origin allowlist. Disallowed origins receive no permissive CORS headers and their state-changing requests are rejected with `403 {"error":"Cross-origin request rejected."}` instead of HTTP 500. Added regression tests for disallowed, same-origin and allowlisted origins.
- `parseWorkout` no longer crashes when the duration match has no unit; workout minutes are validated and ambiguous durations (for example `slept 90 minutes`) are no longer stored as workouts. Added unit and API regression tests for valid, invalid and ambiguous durations.
- The offline parser in `app.js` now uses the shared `workout-parse.js` module and derives the workout `kind` from the detected activity instead of hardcoding `workout`.


### Known limitations
- Production deployment, access control, data isolation and external service behavior have not been comprehensively verified.
- Existing dependency audit findings remain unresolved; do not treat this baseline as production-stable.

## Existing manifest version: 2.0.0

Habit and wellness logging. This is the current package version recorded during the 2026-12-09 repository audit, not a reconstruction of past release dates or confirmation of a published GitHub release. Historical tags and release records still require verification.
