import { test, expect } from '@playwright/test';

test('Placeholder dashboard test @P2 @Regression', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
});
