# Auth v2 — phase 5 validation and duplicate registration

- Shared validation rules align with the historical schema: email 50, name 30, address/detail 50, postcode five digits, Korean mobile format; password policy unchanged.
- Field feedback after interaction/submit, live password conditions, first-invalid-field focus, safe mapped server errors and both role email checks.
- Email is normalized to lowercase and trimmed. Uniqueness is per role (user/trainer separately). Pre-insert lookup improves UX; UNIQUE indexes plus ER_DUP_ENTRY handling prevent concurrent duplicate registration only after migration.
- Apply SQL/auth-v2-password-columns.sql then review SQL/auth-v2-unique-emails.sql on a backed-up local test database. Stop if duplicate counts are nonzero; resolve manually. DDL can commit implicitly. No database migration has been executed.
- HTTP statuses now reflect failures; legacy blocked-account code 402 uses HTTP 403 with body code 402. Frontend handles both.
- Test commands: backend node --test test/auth-security.test.js; frontend node --test test/auth-contract.test.mjs. Verify concurrent signup against real MySQL, not just mock duplicate errors.
- No new production session, rate limiter, recovery, or social login; those are still pending. Do not deploy. Runtime/browser tests not yet executed.
