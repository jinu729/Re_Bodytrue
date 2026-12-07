# Auth v2 — phase 3 frontend component refactor

Development branch only; do not deploy or merge before integration testing.

- Existing /login, /login_main, /login2 and /join, /join_main resolve to shared role-choice screens. Role-specific paths remain compatible.
- Shared AuthLoginForm / AuthJoinForm replace duplicate active route components; legacy source files retained for history/reference but no longer routed.
- Explicit roles map to the phase 2 endpoints. Server response determines identity and navigation; Vuex stores only selected identity fields, clearing the opposite role. This is UI state, not server authorization.
- API layer checks HTTP status AND JSON code, handles timeouts/network failure and avoids displaying raw server errors or logging credentials.
- Legacy social login/recovery and profile edit routes show limitation notices; no requests to disabled flows. Social SDK initialization removed from main.js.
- User email check retained; trainer email-check endpoint does not exist in phase 2, so trainer duplicate check is pending backend support. Existing server registration uniqueness and authorization require further review.
- Address lookup retained with manual-entry fallback; full design refresh deferred to phase 4.
- Tests: from bodytrue_front run `node --test test/auth-contract.test.mjs` (Node 20+). Also run npm install, npm run build and npm run serve after phase 2 DB prerequisites; actual browser and DB regression tests required.
- Configure optional VUE_APP_API_BASE_URL in local frontend environment; default http://localhost:3000. Never put secrets in frontend env.
- Known limits: backend lacks authenticated sessions and full route authorization; existing plaintext accounts need migration/reset; restricted features remain unavailable; no production readiness claim.
