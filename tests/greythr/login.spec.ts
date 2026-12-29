import { test, expect } from '@playwright/test';
import { GreytHrLoginPage } from '../../pages/greythr-login.page';
import { getIndiaTime } from '../../utils/india-time';

test('GreytHR login and attendance sign-in - smoke @P1 @Smoke', async ({ page }) => {
  const loginId = process.env.GREYTHR_LOGIN_ID;
  const password = process.env.GREYTHR_PASSWORD;
  const indiaTime = getIndiaTime();
  const weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(indiaTime.weekday);
  const scheduledSignIn = process.env.GREYTHR_ENABLE_ATTENDANCE_SIGNIN === 'true';

  if (!loginId || !password) {
    if (scheduledSignIn) {
      throw new Error('Scheduled attendance sign-in requires GREYTHR_LOGIN_ID and GREYTHR_PASSWORD.');
    }
    test.skip(true, 'Set GREYTHR_LOGIN_ID and GREYTHR_PASSWORD to run this test.');
  }
  expect(loginId, 'GREYTHR_LOGIN_ID must be set').toBeTruthy();
  expect(password, 'GREYTHR_PASSWORD must be set').toBeTruthy();
  test.skip(!weekday, 'Attendance sign-in is disabled on weekends.');
  test.skip(scheduledSignIn && indiaTime.hour !== 11,
    'Scheduled attendance sign-in only runs during 11 AM India time.');

  const loginPage = new GreytHrLoginPage(page);
  await loginPage.login(loginId!, password!);

  await expect(page).toHaveURL(/\/v3\/portal\/ess\/home/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  if (!process.env.CI || scheduledSignIn) {
    const location = ['Tue', 'Wed'].includes(indiaTime.weekday) ? 'Office' : 'Work from Home';
    await test.step('Sign in to attendance when needed', async () => {
      await loginPage.signInToAttendance(location);
    });
  }
});
