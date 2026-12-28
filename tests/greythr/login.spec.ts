import { test, expect } from '@playwright/test';
import { GreytHrLoginPage } from '../../pages/greythr-login.page';

test('GreytHR login and attendance sign-in - smoke @P1 @Smoke', async ({ page }) => {
  const loginId = process.env.GREYTHR_LOGIN_ID;
  const password = process.env.GREYTHR_PASSWORD;
  const dayOfWeek = new Date().getDay();

  test.skip(!loginId || !password, 'Set GREYTHR_LOGIN_ID and GREYTHR_PASSWORD to run this test.');
  expect(loginId, 'GREYTHR_LOGIN_ID must be set').toBeTruthy();
  expect(password, 'GREYTHR_PASSWORD must be set').toBeTruthy();
  test.skip(dayOfWeek === 0 || dayOfWeek === 6, 'Attendance sign-in is disabled on weekends.');

  const loginPage = new GreytHrLoginPage(page);
  await loginPage.login(loginId!, password!);

  await expect(page).toHaveURL(/\/v3\/portal\/ess\/home/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  if (!process.env.CI) {
    const location = dayOfWeek === 2 || dayOfWeek === 3 ? 'Office' : 'Work from Home';
    await test.step('Sign in to attendance when needed', async () => {
      await loginPage.signInToAttendance(location);
    });
  }
});
