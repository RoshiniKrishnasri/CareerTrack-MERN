# Code0 Activity Log

This file records genuine Code0 activities supported by repository evidence.

## Activity 1 — Password-Reset Flow Review

Code0 reviewed `forgotPassword` and `resetPassword` and confirmed:

- Reset tokens are stored as SHA-256 hashes.
- Reset links expire after 15 minutes.
- Reset tokens are one-time tokens.
- Registered and unregistered email requests receive a generic response.
- Passwords are hashed through the User model's `save()` hook.

Independent verification performed:

- Read the password-reset controller, User model, and email service.
- Searched Git history for secrets.
- Ran the server test suite.
- Verified reset-token expiry, one-time use, generic responses, and session invalidation
  in the automated authentication tests.

**Pending manual result:** Live email delivery, reset-link login, and stored-hash
inspection have not been independently recorded here.

## Activity 2 — Technical Audit

A 20-task audit plan completed 7 tasks before OpenRouter's free daily limit stopped
it. The command guard blocked one undeclared command.

The audit branch wrote my real Gmail address and a secret into the public
`server/.env.example`. I did not merge or push that branch, deleted it, and confirmed
that `main` and GitHub contained only placeholders.

Independent verification performed:

- Checked `.gitignore` for `.env` exclusions.
- Checked tracked files and Git history for environment files.
- Confirmed the public repository and `main` branch contained placeholders.
- Confirmed no actual `.env` file was tracked.

## Activity 3 — Auth Controller Explanation

Code0 provided a read-only explanation of `server/controllers/authController.js`.
It flagged missing rate limiting, which I confirmed by inspecting the authentication
routes and middleware.

Code0 also created an extra file despite the read-only instruction. I deleted that
file and checked the worktree.

**Pending verification list:** Add the exact independent checks performed for the
auth-controller explanation if they are available from the original session.

## Activity 4 — Rate Limiting Attempt

Code0 completed 3 of 5 tasks before the OpenRouter limit stopped it. The partial
change was reverted rather than shipped as untested code.

The rate-limiting functionality was later completed and verified in the current
repository:

- Login limit: 10 requests per 15 minutes per IP.
- Forgot-password limit: 5 requests per 15 minutes per IP.
- HTTP 429 JSON responses are returned.
- Automated server tests cover both limits.
- Production key behavior was checked to prevent a test header from partitioning
  the limit.

## Other AI Tools

GitHub Copilot and a general-purpose AI assistant were also used. The initial code
and parts of the portal and authentication work were AI-assisted, so the repository
is not entirely handwritten. I reviewed the code and can explain it.
