# Auth v2 — phase 2 backend security baseline

Development branch only. Do not deploy or merge until database migration and integration tests are completed.

## Changes

- New passwords are hashed with bcrypt (cost 12); login verifies bcrypt hashes only.
- Legacy plaintext credentials fail closed. Existing users must be securely reset or migrated under an approved, separately reviewed policy. No database data has been changed.
- Local login retains the existing JSON code and safe identity fields, never returns password/hash fields, and checks bans and trainer approval. Registration retains the three existing route names and maps role server-side.
- Raw auth logs and database error responses removed; admin list/search projections exclude password columns.
- Legacy account recovery, social login and profile/password update routes temporarily return HTTP 503 because they do not establish verified ownership. Frontend messaging and role-specific trainer endpoint still need phase 3 work.
- This is not a complete authorization system: other legacy routes and client-side Vuex state need server-side authorization review. Rate limiting, session issuance, token validation and secure recovery are remaining work.

## Local prerequisites

1. Back up the local database and inspect actual table case, constraints and schema.
2. Review and manually apply SQL/auth-v2-password-columns.sql to extend the original VARCHAR(30) columns. No automated schema or data mutation is performed.
3. Configure bodytrue_back/.env using .env.example; install dependencies.
4. Use new disposable test accounts with valid passwords; legacy accounts cannot log in until a verified reset/migration policy is implemented.
5. With Node.js 20+ run `node --test test/auth-security.test.js` from bodytrue_back. The tests use a mock database, not production data.
6. Run actual database integration and UI regression tests before merge.

Status: source changes and test source committed; actual runtime tests and migration execution not performed by the remote GitHub connector.
