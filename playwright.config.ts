import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 1,
  use: {
    baseURL: 'https://www.naukri.com/',
    headless: false,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
    // { name: 'Firefox', use: { ...devices['Desktop Firefox'] } }
  ],
  reporter: [['list'], ['html', { outputFolder: 'playwright-report' }]],
});
