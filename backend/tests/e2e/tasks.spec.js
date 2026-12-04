import { test, expect } from '@playwright/test';

test.describe('Task Management E2E Suite', () => {
  const baseTaskTitle = `E2E Task ${Date.now()}`;
  const taskDescription = 'Automated end-to-end task integration test description.';
  const taskDueDate = '2026-12-31';

  test.beforeEach(async ({ page, context }) => {
    await context.addInitScript(() => {
      window.localStorage.setItem('authToken', 'mock-e2e-token-12345');
      window.localStorage.setItem('refreshToken', 'mock-e2e-refresh-12345');
    });

    let tasks = [];
    let nextId = 101;

    await page.route('**/api/**', async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (url.includes('/api/tasks')) {
        // Collection endpoints: GET /api/tasks or POST /api/tasks
        if (/\/api\/tasks(\?.*)?$/.test(new URL(url).pathname + new URL(url).search)) {
          if (method === 'GET') {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify(tasks),
            });
            return;
          }

          if (method === 'POST') {
            const payload = route.request().postDataJSON() || {};
            const created = {
              id: nextId++,
              title: payload.title || 'Untitled Task',
              description: payload.description ?? null,
              due_date: payload.due_date ?? null,
              is_complete: false,
            };
            tasks.push(created);
            await route.fulfill({
              status: 201,
              contentType: 'application/json',
              body: JSON.stringify(created),
            });
            return;
          }
        }

        // Item endpoints: PUT /api/tasks/:id or DELETE /api/tasks/:id
        const idMatch = new URL(url).pathname.match(/\/api\/tasks\/([^/]+)$/);
        if (idMatch) {
          const taskId = idMatch[1];
          const idx = tasks.findIndex((t) => String(t.id) === String(taskId));

          if (method === 'PUT') {
            const updates = route.request().postDataJSON() || {};
            if (idx !== -1) {
              tasks[idx] = {
                ...tasks[idx],
                ...updates,
                isComplete: Boolean(updates.is_complete ?? updates.isComplete ?? tasks[idx].isComplete),
                is_complete: Boolean(updates.is_complete ?? updates.isComplete ?? tasks[idx].is_complete),
              };
              await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(tasks[idx]),
              });
              return;
            }
          }

          if (method === 'DELETE') {
            if (idx !== -1) {
              tasks.splice(idx, 1);
            }
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({ deleted: true }),
            });
            return;
          }
        }
      }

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

  test('should create, view, select, and delete tasks cleanly', async ({ page }) => {
    const taskTitle = `${baseTaskTitle} - CRUD`;

    const taskTriggerBtn = page.locator('button.settings-task-trigger');
    await expect(taskTriggerBtn).toBeVisible();
    await taskTriggerBtn.click();

    const titleInput = page.locator('#new-task-title');
    await expect(titleInput).toBeVisible();
    await titleInput.fill(taskTitle);

    const descriptionInput = page.locator('#new-task-description');
    if (await descriptionInput.isVisible()) {
      await descriptionInput.fill(taskDescription);
    }

    const dueDateInput = page.locator('#new-task-due-date');
    if (await dueDateInput.isVisible()) {
      await dueDateInput.fill(taskDueDate);
    }

    const submitTaskBtn = page.locator('button.task-manager-add-button');
    const [createRes] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/tasks') && res.request().method() === 'POST',
      ),
      submitTaskBtn.click(),
    ]);
    expect(createRes.ok()).toBeTruthy();

    await taskTriggerBtn.click();

    const taskItem = page.locator('.task-card-title', { hasText: taskTitle }).first();
    await expect(taskItem).toBeVisible({ timeout: 10000 });
    await taskItem.click();

    page.once('dialog', async (dialog) => {
      await dialog.accept();
    });

    const exactTaskSpan = page.locator(`text="${taskTitle}"`).first();
    const taskCard = exactTaskSpan.locator(
      'xpath=ancestor::div[contains(@class, "task") or contains(@class, "card") or self::li][1]',
    );
    const deleteBtn = taskCard
      .locator('button:has-text("Delete"), button.delete, button.task-delete, [aria-label*="Delete"]')
      .first();

    await expect(deleteBtn).toBeVisible({ timeout: 5000 });

    const [deleteRes] = await Promise.all([
      page.waitForResponse(
        (res) => /\/api\/tasks\/\d+/.test(res.url()) && res.request().method() === 'DELETE',
      ),
      deleteBtn.click(),
    ]);
    expect(deleteRes.ok()).toBeTruthy();

    await expect(page.locator(`text=${taskTitle}`).first()).not.toBeVisible({ timeout: 5000 });
  });

  test('should show completion confirmation and support Cancel and Complete Task', async ({ page }) => {
    const taskTitle = `${baseTaskTitle} - Complete`;

    // Create a task first
    await page.locator('button.settings-task-trigger').click();
    await page.locator('#new-task-title').fill(taskTitle);
    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/tasks') && res.request().method() === 'POST',
      ),
      page.locator('button.task-manager-add-button').click(),
    ]);
    await page.locator('button.settings-task-trigger').click();

    const exactTaskSpan = page.locator(`text="${taskTitle}"`).first();
    await expect(exactTaskSpan).toBeVisible({ timeout: 10000 });

    const taskCard = exactTaskSpan.locator(
      'xpath=ancestor::div[contains(@class, "task") or contains(@class, "card") or self::li][1]',
    );
    const completeTrigger = taskCard
      .locator('input[type="checkbox"], button:has-text("Complete"), [aria-label*="Complete"]')
      .first();
    await completeTrigger.click();

    const cancelBtn = page.getByRole('button', { name: 'Cancel' });
    const confirmCompleteBtn = page.getByRole('button', { name: 'Complete Task' });

    await expect(cancelBtn).toBeVisible({ timeout: 5000 });
    await expect(confirmCompleteBtn).toBeVisible({ timeout: 5000 });

    // Cancel should dismiss confirmation without sending PUT
    let putSent = false;
    page.on('request', (req) => {
      if (/\/api\/tasks\/\d+/.test(req.url()) && req.method() === 'PUT') {
        putSent = true;
      }
    });

    await cancelBtn.click();
    await expect(confirmCompleteBtn).not.toBeVisible({ timeout: 5000 });
    expect(putSent).toBe(false);

    // Re-trigger and click "Complete Task" to send PUT update
    await completeTrigger.click();
    await expect(confirmCompleteBtn).toBeVisible({ timeout: 5000 });

    const [updateRes] = await Promise.all([
      page.waitForResponse(
        (res) => /\/api\/tasks\/\d+/.test(res.url()) && res.request().method() === 'PUT',
      ),
      confirmCompleteBtn.click(),
    ]);
    expect(updateRes.ok()).toBeTruthy();
    await expect(confirmCompleteBtn).not.toBeVisible({ timeout: 5000 });
  });
});