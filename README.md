# Playwright Naukri Framework (TypeScript)

This is a ready-to-run Playwright Test framework (TypeScript) targeted at the Naukri login page.

## Quick start

1. Install dependencies
```bash
npm ci
```

2. Install Playwright browsers (first time)
```bash
npx playwright install --with-deps
```

3. Run smoke tests (P1)
```bash
npx playwright test --grep "@P1"
```

4. Run all tests
```bash
npx playwright test
```

Credentials are stored in `data/testdata.json` as placeholders — replace with local values before running if you want to test real login.

Playwright writes a standalone Extent-style HTML report to `extent-report/index.html` after each run. Open it with:
```bash
npm run report
```

The GreytHR smoke test reads `GREYTHR_LOGIN_ID` and `GREYTHR_PASSWORD` from the environment. It records attendance as Office on Tuesday/Wednesday and Work from Home Monday/Thursday/Friday; weekends are skipped, and an existing signed-in state is left unchanged. This test submits a real attendance sign-in when needed.

The GreytHR attendance sign-out regression test in `tests/regression/greythr-attendance-signout.spec.ts` is disabled unless `GREYTHR_ENABLE_ATTENDANCE_SIGNOUT=true` is set. When enabled, it runs only on weekdays during 11 PM Asia/Kolkata time, and leaves an already-signed-out account unchanged. Schedule that test externally for 11 PM IST on weekdays; provide the login environment variables through a secure credential store and do not put credentials in the scheduler command or repository.
