import { expect, test } from '@playwright/test';

test('app loads the board', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Team Board' })).toBeVisible();
});
