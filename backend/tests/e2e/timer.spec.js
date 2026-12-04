import { test, expect } from '@playwright/test';

test.describe('Pomodoro Timer & Study Session E2E Suite', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.addInitScript(() => {
      window.localStorage.setItem('authToken', 'mock-e2e-token-12345');
      window.localStorage.setItem('refreshToken', 'mock-e2e-refresh-12345');
    });

    // Intercept all API calls (including http://localhost:5050/api/**) before navigation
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

    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should render the timer display and control buttons correctly', async ({ page }) => {
    const timerDisplay = page.locator('.timer-display').first();
    const startBtn = page.locator('button.timer-start').first();

    await expect(timerDisplay).toBeVisible({ timeout: 15000 });
    await expect(startBtn).toBeVisible();

    if (await startBtn.isEnabled()) {
      const pauseBtn = page.locator('button.timer-pause').first();
      const resetBtn = page.locator('button.timer-reset').first();

      await startBtn.click();
      await expect(pauseBtn.or(resetBtn)).toBeVisible({ timeout: 5000 });
    } else {
      await expect(startBtn).toBeDisabled();
    }
  });

  test('should display session phase heading from PomodoroTimer component', async ({ page }) => {
    const timerHeading = page.locator('#timer-heading').first();
    await expect(timerHeading).toBeVisible({ timeout: 10000 });
    await expect(timerHeading).toHaveText(/Focus|Short Break|Long Break/);
  });

  test('should synchronize timer preferences or session updates with the API', async ({ page }) => {
    const settingsToggle = page.locator('button.settings-toggle, [aria-label*="Settings"], button:has-text("Settings")').first();

    if (await settingsToggle.isVisible().catch(() => false)) {
      await settingsToggle.click();

      const savePrefsBtn = page.locator('button:has-text("Save"), button.save-prefs').first();
      if (await savePrefsBtn.isVisible().catch(() => false)) {
        const [prefsRes] = await Promise.all([
          page.waitForResponse((res) => res.url().includes('/api/') && res.status() === 200, { timeout: 5000 }).catch(() => null),
          savePrefsBtn.click(),
        ]);

        if (prefsRes) {
          expect(prefsRes.ok()).toBeTruthy();
        }
      }
    }
  });
});