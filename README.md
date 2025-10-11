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
