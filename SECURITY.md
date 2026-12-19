# Security policy — logit-ai

## Supported versions
Security fixes target the current main branch. This project is an application blueprint; no support SLA is promised.

## Reporting a vulnerability
Use the repository's [Security tab](https://github.com/Rudra-Attri-Pandey/logit-ai/security) to report privately if private vulnerability reporting is enabled. Otherwise use a private contact channel agreed with the maintainer. Do not publish sensitive details, credentials, personal information or exploit demonstrations in public issues. Include a sanitized description, affected version, impact and suggested mitigation. Only test systems you own or have explicit permission to test.

## Data protection
This application may process personal wellness logs. Use synthetic data in public demos and tests. Do not submit confidential or personal information until deployment authentication, isolation and retention controls have been independently validated.

## Configuration
Keep deployment credentials in environment variables, never in source control or client-side code. Use separate test credentials, review third-party access and rotate confirmed exposed secrets. Review dependency audit findings before updating packages.

## CORS and origin handling

`CORS_ORIGINS` is an explicit comma-separated allowlist (empty by default). Browser origins are matched exactly against trusted deployment configuration (Vercel deployment and branch URLs, and the configured production domain outside previews), or the local loopback socket in development. Request Host and forwarded headers are not used to grant origin access. Other origins receive no permissive CORS headers and state-changing requests are rejected with HTTP 403. Requests without an Origin header remain allowed; CORS is not authentication. Never configure a wildcard.

Hosted deployments of this app require HTTP Basic authentication configured through `APP_ACCESS_PASSWORD` (random, at least 24 characters, username `operator`, served over HTTPS). The health endpoint stays public and omits record counts while private access is active. If the variable is missing or too short, hosted data routes return HTTP 503.
