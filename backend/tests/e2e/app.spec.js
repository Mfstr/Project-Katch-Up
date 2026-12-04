// @ts-check
import { test, expect } from '@playwright/test';

test.describe('App E2E Smoke Test', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.addInitScript(() => {
      window.localStorage.setItem('authToken', 'mock-e2e-token-12345');
      window.localStorage.setItem('refreshToken', 'mock-e2e-refresh-12345');
    });

    await page.route('**/api/**', async (route) => {
      const url = route.request().url();

      if (url.includes('/api/timer/status')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            phase: 'FOCUS',
            remainingSeconds: 1500,
            isActive: false,
            endTime: null,
          }),
        });
        return;
      }

      if (url.includes('/api/timer/insights')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ insights: [], recommendations: [] }),
        });
        return;
      }

      if (url.includes('/api/timer/sessions')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
        return;
      }

      if (url.includes('/api/tasks')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
        return;
      }

      if (url.includes('/api/calendars')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });
  });

  test('should load the home page title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Project Katch-Up|Katch-Up/i);
  });

  test('should mount dashboard when authenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('.smart-focus-ui')).toBeVisible({ timeout: 15000 });
  });

  test('should toggle Spotify player and keep it mutually exclusive with YouTube', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('.smart-focus-ui')).toBeVisible({ timeout: 15000 });

    const spotifyToggle = page.locator('button.settings-spotify-trigger').first();
    const youtubeToggle = page.locator('button.settings-youtube-trigger').first();

    if (await spotifyToggle.isVisible().catch(() => false)) {
      await spotifyToggle.click();
      await expect(page.locator('.dashboard-spotify-music')).toBeVisible({ timeout: 5000 });

      if (await youtubeToggle.isVisible().catch(() => false)) {
        await youtubeToggle.click();
        await expect(page.locator('.dashboard-youtube-music')).toBeVisible({ timeout: 5000 });
        await expect(page.locator('.dashboard-spotify-music')).not.toBeVisible({ timeout: 5000 });
      }
    }
  });
});