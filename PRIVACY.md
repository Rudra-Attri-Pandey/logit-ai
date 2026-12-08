# Privacy and safe demonstration — logit-ai

## Scope
This is a development and demonstration project, not a verified production privacy policy. Deployment operators must assess applicable requirements and actual configuration before accepting real user data.

## Data handling
- Potential inputs: Habit and wellness entries.
- Storage: Local file storage or configured Supabase. Temporary files, logs, backups and third-party retention are not independently verified.
- External processing: Optional AI processing may transmit entries to the configured provider.

## Safe demonstrations
Use invented examples only. Do not paste private records, real contact details, credentials, or confidential material. Use example.com for fictional email addresses. Never include personal data in public issues, screenshots, test fixtures or CI logs.

## Retention and deletion
No automatic retention period has been verified. Operators should define a purpose-limited retention schedule, restrict access, review records regularly, and provide authorized deletion procedures covering primary storage and backups. Do not assume deleting an application record removes provider copies. Do not enable automatic deletion of existing records without an approved migration and backup policy.

## Deployment safeguards
Require appropriate authentication and user-level authorization before collecting sensitive data, minimize collected fields, use encrypted transport, secure server-side credentials, and review external processors and their retention terms. Public demos should not collect real personal data. Report suspected exposure privately to the maintainer; do not post sensitive details publicly.
