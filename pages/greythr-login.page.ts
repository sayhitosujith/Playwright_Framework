import { expect, Page } from '@playwright/test';

export class GreytHrLoginPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('https://careneuro.greythr.com/');
  }

  async login(loginId: string, password: string) {
    await this.goto();
    await this.page.locator('#username').waitFor({ state: 'visible' });
    await this.page.locator('#username').fill(loginId);
    await this.page.locator('#password').fill(password);
    await this.page.locator('button[type="submit"]').click();
  }

  async signInToAttendance(location: 'Office' | 'Work from Home') {
    const attendanceButton = this.page.getByRole('button', { name: /^(Sign In|Sign Out)$/ }).first();
    await expect(attendanceButton).toBeVisible({ timeout: 15_000 });

    if (await attendanceButton.innerText() === 'Sign Out') {
      return 'already-signed-in';
    }

    await attendanceButton.click();
    await expect(this.page.getByText('You are not signed in yet.', { exact: true })).toBeVisible();
    await this.page.getByRole('button', { name: /^(Work from Home|Office|Client Location|On-Duty)$/ })
      .last()
      .click();
    await this.page.getByText(location, { exact: true }).last().click();
    await this.page.getByRole('button', { name: 'Sign In', exact: true }).last().click();
    await expect(this.page.getByRole('button', { name: 'Sign Out', exact: true }).first())
      .toBeVisible({ timeout: 30_000 });
    return 'signed-in';
  }

  async signOutFromAttendance() {
    const attendanceButton = this.page.getByRole('button', { name: /^(Sign In|Sign Out)$/ }).first();
    await expect(attendanceButton).toBeVisible({ timeout: 15_000 });

    if (await attendanceButton.innerText() === 'Sign In') {
      return 'already-signed-out';
    }

    await attendanceButton.click();
    const signOutButtons = this.page.getByRole('button', { name: 'Sign Out', exact: true });

    await expect.poll(async () => {
      const signInCount = await this.page.getByRole('button', { name: 'Sign In', exact: true }).count();
      const signOutCount = await signOutButtons.count();
      return signInCount > 0 || signOutCount > 1;
    }, { timeout: 15_000 }).toBe(true);

    if (await signOutButtons.count() > 1) {
      await signOutButtons.last().click();
    }

    await expect(this.page.getByRole('button', { name: 'Sign In', exact: true }).first())
      .toBeVisible({ timeout: 30_000 });
    return 'signed-out';
  }
}
