# Google sign-in rollout (draft)
This branch adds opt-in Google sign-in via Supabase Auth PKCE. Default private pilot remains unchanged when APP_AUTH_MODE is unset. No production setting has been changed.
## Configuration
- Create a Google OAuth web client in Google Cloud and enable Google in Supabase Authentication > Providers. Store the Google client secret only in the Supabase dashboard.
- Use the Supabase callback URL shown in that provider setup as the Google authorized redirect URI. Allow only the exact application callback in Supabase Auth URL Configuration (APP_AUTH_ORIGIN/auth/callback).
- Review and apply account-schema.sql as a tracked migration in the intended database. No existing shared pilot records are automatically assigned to any account.
- Set APP_AUTH_MODE=google, APP_AUTH_ORIGIN=https://<exact-app-domain>, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the deployment. Never use the service-role key for account queries. Use a dedicated preview callback for testing before production.
- In this initial design sessions expire after at most one hour and require Google sign-in again; no refresh token is retained. Logout removes the local session cookie. Account mode disables shared-browser offline storage and global Slack messages to avoid cross-account leaks.
## Release gate (not yet verified)
Verify Google callback success, rejected invalid/replayed callbacks, logout, expired and invalid tokens, account A/B read/write/update/delete isolation including QR or export endpoints, no public/anonymous access, no cache crossover, and no data migration. Review existing project grants/policies before enabling public signups. Preserve pilot mode and launch dates until this evidence exists.
