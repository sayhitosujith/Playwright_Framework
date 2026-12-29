import { test, expect } from '@playwright/test';
import { GreytHrLoginPage } from '../../pages/greythr-login.page';
import { getIndiaTime } from '../../utils/india-time';

test('GreytHR attendance sign-out @P2 @Regression', async ({ page }) => {
  const loginId = process.env.GREYTHR_LOGIN_ID;
  const password = process.env.GREYTHR_PASSWORD;
  const indiaTime = getIndiaTime();
  const weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(indiaTime.weekday);
  const isScheduledHour = indiaTime.hour === 23;

  test.skip(process.env.GREYTHR_ENABLE_ATTENDANCE_SIGNOUT !== 'true',
    'Set GREYTHR_ENABLE_ATTENDANCE_SIGNOUT=true to enable the live attendance sign-out.');
  test.skip(!weekday || !isScheduledHour,
    'Attendance sign-out only runs during 11 PM India time on weekdays.');
  expect(loginId, 'GREYTHR_LOGIN_ID must be set').toBeTruthy();
  expect(password, 'GREYTHR_PASSWORD must be set').toBeTruthy();

  const loginPage = new GreytHrLoginPage(page);
  await loginPage.login(loginId!, password!);

  await expect(page).toHaveURL(/\/v3\/portal\/ess\/home/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await test.step('Sign out of attendance if currently signed in', async () => {
    await loginPage.signOutFromAttendance();
  });
});
