import { test, expect } from '@playwright/test';

// Smoke test: the public part of the site works without Supabase or Gemini.
test('landing page, intro block and sign-in wall', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Truly Understand');
  await expect(page.getByRole('button', { name: /try it now, no sign-up/i })).toBeVisible();

  // The made-up statistics are gone; the intro block with limits and privacy replaced them.
  await expect(page.getByText('DUV in Numbers')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /before you start/i })).toBeAttached();
  await expect(page.getByText(/sent to Google Gemini/i)).toBeAttached();

  // Protected pages send visitors to the sign-in page, which offers guest mode.
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('button', { name: /try as a guest/i })).toBeVisible();
});
