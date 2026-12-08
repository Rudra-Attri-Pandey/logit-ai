# Security policy — logit-ai

## Supported versions
Security fixes target the current main branch. This project is an application blueprint; no support SLA is promised.

## Reporting a vulnerability
Use the repository's [Security tab](https://github.com/Rudra-Attri-Pandey/logit-ai/security) to report privately if private vulnerability reporting is enabled. Otherwise use a private contact channel agreed with the maintainer. Do not publish sensitive details, credentials, personal information or exploit demonstrations in public issues. Include a sanitized description, affected version, impact and suggested mitigation. Only test systems you own or have explicit permission to test.

## Data protection
This application may process personal wellness logs. Use synthetic data in public demos and tests. Do not submit confidential or personal information until deployment authentication, isolation and retention controls have been independently validated.

## Configuration
Keep deployment credentials in environment variables, never in source control or client-side code. Use separate test credentials, review third-party access and rotate confirmed exposed secrets. Review dependency audit findings before updating packages.
