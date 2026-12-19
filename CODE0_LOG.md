# Code0 Activity Log — Draft

This file records the Code0 activities to complete after a real Code0 session.
It does not claim that Code0 was used when it was not.

## Activity 1 — Password Reset Flow Review

**Prompt to use in Code0**

> Review the password reset flow in `server/controllers/authController.js`,
> `server/models/User.js`, and `server/services/emailService.js`. Identify security
> issues involving token hashing, expiry, one-time use, generic responses,
> password hashing, and session invalidation. Do not change code; report findings
> and verification commands.

**Independent verification**

- Run `npm test --prefix server`.
- Verify that reset tokens are stored as SHA-256 hashes.
- Verify that reset links expire and cannot be reused.
- Verify that password changes invalidate earlier JWT sessions.
- Verify that registered and unregistered email requests return the same response.

**Status**

Draft only. Complete this activity in Code0 and add the actual Code0 output,
task/session reference, findings, and final outcome here.

## Activity 2 — Audit Diff Review

**Prompt to use in Code0**

> Review the changes to `server/.env.example` and
> `server/services/emailService.js`. Check environment variable names,
> SMTP configuration, TLS defaults, secret handling, and documentation.
> Report any security or configuration issue and suggest a precise fix.

**Independent verification**

- Confirm that `.env` files are ignored by Git.
- Confirm that no password or reset token is logged.
- Confirm that `SMTP_TLS_REJECT_UNAUTHORIZED` defaults to secure behavior.
- Confirm that the README documents every required SMTP variable.
- Run the backend tests and production build.

**Status**

Draft only. Complete this activity in Code0 and add the actual Code0 output,
task/session reference, findings, and final outcome here.
