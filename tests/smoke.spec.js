import { expect, test } from '@playwright/test';

test('sales console core demo flow', async ({ page }) => {
  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:5173/');

  await expect(page.getByTestId('login-screen')).toBeVisible();
  await page.getByTestId('login-username').fill('admin');
  await page.getByTestId('login-password').fill('admin');
  await page.getByTestId('login-submit').click();

  await expect(page.getByTestId('workspace')).toBeVisible();
  await expect(page.getByTestId('home-page')).toBeVisible();

  await page.getByTestId('nav-leads').click();
  await expect(page.getByTestId('leads-page')).toBeVisible();
  await page.getByTestId('new-lead-button').click();
  await expect(page.getByTestId('lead-modal')).toBeVisible();
  await page.getByTestId('field-lastName').fill('Automation');
  await page.getByTestId('field-company').fill('Demo Labs');
  await page.getByTestId('field-email').fill('automation@demo.example');
  await page.getByTestId('modal-save').click();
  await expect(page.getByText('Lead created')).toBeVisible();

  await page.getByTestId('nav-opportunities').click();
  await expect(page.getByTestId('opportunities-page')).toBeVisible();
  await expect(page.getByTestId('opportunity-kanban')).toBeVisible();
  await page.getByTestId('toggle-opportunity-view').click();
  await expect(page.getByTestId('list-search')).toBeVisible();

  await page.getByTestId('nav-tasks').click();
  await expect(page.getByTestId('tasks-page')).toBeVisible();
  await page.getByTestId('task-filter').selectOption('Completed');
  await expect(page.getByTestId('task-filter')).toHaveValue('Completed');
});
