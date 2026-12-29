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

GitHub Actions schedules GreytHR attendance Sign In at 11:00 AM IST and Sign Out at 11:00 PM IST, Monday through Friday. Sign In uses Office Tuesday/Wednesday and Work from Home Monday/Thursday/Friday. Both actions record real attendance events and use the `GREYTHR_LOGIN_ID` and `GREYTHR_PASSWORD` repository Actions secrets. Push and pull-request runs do not submit attendance punches.
