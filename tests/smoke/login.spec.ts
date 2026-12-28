import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import data from '../../data/testdata.json';

test('Naukri login - smoke @P1 @Smoke', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const creds = data.credentials[0]; // placeholder - replace locally
  test.skip(
    creds.username.startsWith('replace_with_') || creds.password === 'replace_with_password',
    'Replace the placeholder Naukri credentials in data/testdata.json to run this test.',
  );
  await loginPage.login(creds.username, creds.password);

  await expect(page).toHaveURL(/.*(jobs|myprofile|home).*/i, { timeout: 15000 }).catch(async () => {
    const userMenu = page.locator('a[href*="logout"], text=My Naukri, div:has-text("Logout")');
    await expect(userMenu.first()).toBeVisible({ timeout: 15000 });
  });
});
