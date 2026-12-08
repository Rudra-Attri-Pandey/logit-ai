# Release engineering — logit-ai

## Versioning
Preserve the current manifest version until a release is approved. Use SemVer: patch for compatible fixes, minor for compatible features, major for incompatible changes. Use prerelease identifiers for explicitly approved previews. Keep package.json and the root package-lock.json version synchronized using npm version when a version is actually approved; do not overwrite existing tags.

## Release readiness checklist
- [ ] Verify existing tags and published releases; select an unused version.
- [ ] Review changes and update CHANGELOG.md with accurate release notes.
- [ ] Commit and verify a reproducible dependency lockfile; run npm ci.
- [ ] Run the existing API regression suite and verify the exact release commit in CI.
- [ ] Run npm audit --audit-level=high; resolve high and critical findings before any stable release.
- [ ] Verify security policy, deployment configuration, privacy controls, authentication and authorization where applicable, and rollback readiness.
- [ ] Review external integrations using synthetic data and separate test credentials.
- [ ] Obtain maintainer approval before tagging or publishing; publish notes with limitations and verification evidence.

## Current release posture
Known dependency audit failures remain unresolved. Stable release publication is blocked until compatible remediation and fresh validation. No stable release is authorized by this document. Do not equate passing functional CI with security compliance.

## Rollback
Record the previous deployed commit and configuration before release. If verification fails, stop publication or restore the last known-good deployment using the platform's rollback mechanism. Never rewrite a published tag to hide a failure; document corrections transparently.
