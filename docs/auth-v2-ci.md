# Integration CI

Uses disposable MySQL 8.4 and synthetic accounts only. Auth-only Express server mounts the actual authentication router; unrelated service APIs are not tested. Playwright tests built Vue routes, six widths and one real signup/login flow. External address SDK is blocked in browser tests. No real database or credentials used. CI results must be checked separately.
