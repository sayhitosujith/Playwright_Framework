import { Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameSelector = 'input[placeholder="Email ID / Username"]';
  readonly passwordSelector = 'input[placeholder="Password"]';
  readonly submitSelector = 'button[type="submit"]';

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    // ✅ Always use absolute URL or baseURL-relative navigation
    await this.page.goto('/nlogin/login', { waitUntil: 'domcontentloaded' });
  }

  async login(username: string, password: string) {
    await this.goto();

    // ✅ Ensure input fields are ready before filling
    await this.page.waitForSelector(this.usernameSelector, { state: 'visible' });

    // ✅ Fill credentials
    await this.page.fill(this.usernameSelector, username);
    await this.page.fill(this.passwordSelector, password);

    // ✅ Click submit and wait for navigation stability
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.page.click(this.submitSelector)
    ]);

    // ✅ Optional sanity check
    await expect(this.page).not.toHaveURL(/nlogin\/login/);
  }
}
