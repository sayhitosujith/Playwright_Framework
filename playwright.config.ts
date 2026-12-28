import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 1,
  use: {
    baseURL: 'https://www.naukri.com/',
    headless: Boolean(process.env.CI),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
    // { name: 'Firefox', use: { ...devices['Desktop Firefox'] } }
  ],
  reporter: [['list'], ['./reporters/extent-html-reporter.ts']],
});
