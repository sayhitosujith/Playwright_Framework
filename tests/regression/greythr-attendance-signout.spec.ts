import { test, expect } from '@playwright/test';
import { GreytHrLoginPage } from '../../pages/greythr-login.page';

function getIndiaTime() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

test('GreytHR attendance sign-out @P2 @Regression', async ({ page }) => {
  const loginId = process.env.GREYTHR_LOGIN_ID;
  const password = process.env.GREYTHR_PASSWORD;
  const indiaTime = getIndiaTime();
  const weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(indiaTime.weekday);
  const isAfterScheduleTime =
    indiaTime.hour === '22' && Number(indiaTime.minute) >= 45;

  test.skip(process.env.GREYTHR_ENABLE_ATTENDANCE_SIGNOUT !== 'true',
    'Set GREYTHR_ENABLE_ATTENDANCE_SIGNOUT=true to enable the live attendance sign-out.');
  test.skip(!weekday || !isAfterScheduleTime,
    'Attendance sign-out only runs on weekdays after 10:45 PM India time.');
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
