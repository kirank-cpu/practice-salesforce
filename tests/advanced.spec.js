import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/');
  await expect(page.getByTestId('login-screen')).toBeVisible();
  await page.getByTestId('login-username').fill('admin');
  await page.getByTestId('login-password').fill('admin');
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('workspace')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await login(page);
});

test('global search typeahead suggests and opens a record', async ({ page }) => {
  await page.getByTestId('global-search').fill('Globex');
  const results = page.getByTestId('global-search-results');
  await expect(results).toBeVisible();
  await results.getByText('Globex Inc').first().click();
  await expect(page.getByTestId('account-detail')).toBeVisible();
  await expect(page.getByTestId('record-title')).toHaveText('Globex Inc');
});

test('notifications dropdown lists activity', async ({ page }) => {
  await page.getByTestId('topbar-notifications').click();
  const panel = page.getByTestId('notifications-panel');
  await expect(panel).toBeVisible();
  // "Deal won" is derived from a Closed Won opportunity and is date-independent.
  await expect(panel.getByText('Deal won').first()).toBeVisible();
});

test('dynamic filter builder narrows a list and saves a view', async ({ page }) => {
  await page.getByTestId('nav-leads').click();
  await expect(page.getByTestId('leads-page')).toBeVisible();

  await page.getByTestId('filter-toggle').click();
  await page.getByTestId('filter-add-condition').click();
  await page.getByTestId('filter-field-0').selectOption('status');
  await page.getByTestId('filter-operator-0').selectOption('is');
  await page.getByTestId('filter-value-0').selectOption('Qualified');
  await page.getByTestId('filter-apply').click();

  // Only Anna Schmidt (l-4003) is Qualified in the seed data.
  await expect(page.getByTestId('lead-row-l-4003')).toBeVisible();
  await expect(page.getByTestId('lead-row-l-4001')).toHaveCount(0);

  // Save and re-select the view.
  await page.getByTestId('filter-toggle').click();
  await page.getByTestId('filter-view-name').fill('Qualified Leads');
  await page.getByTestId('filter-save-view').click();
  await page.getByTestId('filter-clear-inline').click();
  await expect(page.getByTestId('lead-row-l-4001')).toBeVisible();
  await page.getByTestId('filter-view-select').selectOption('Qualified Leads');
  await expect(page.getByTestId('lead-row-l-4003')).toBeVisible();
  await expect(page.getByTestId('lead-row-l-4001')).toHaveCount(0);
});

test('guided opportunity wizard creates a record', async ({ page }) => {
  await page.getByTestId('nav-opportunities').click();
  await page.getByTestId('opportunity-wizard-button').click();
  await expect(page.getByTestId('opportunity-wizard')).toBeVisible();

  // Step 1: pick an existing account.
  await page.getByTestId('wizard-account').selectOption({ label: 'Initech' });
  await page.getByTestId('wizard-next').click();

  // Step 2: details.
  await expect(page.getByTestId('wizard-panel-details')).toBeVisible();
  await page.getByTestId('wizard-name').fill('Initech - Guided Expansion');
  await page.getByTestId('wizard-amount').fill('75000');
  await page.getByTestId('wizard-next').click();

  // Step 3: review + async finish.
  await expect(page.getByTestId('wizard-panel-review')).toBeVisible();
  await page.getByTestId('wizard-finish').click();

  await expect(page.getByTestId('opportunity-detail')).toBeVisible();
  await expect(page.getByTestId('record-title')).toHaveText('Initech - Guided Expansion');
});

test('file upload adds to the files related list', async ({ page }) => {
  await page.getByTestId('nav-opportunities').click();
  await page.getByTestId('opportunity-card-o-3001').click();
  await expect(page.getByTestId('files-panel')).toBeVisible();

  await page.getByTestId('file-upload-input').setInputFiles({
    name: 'automation-notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('uploaded by an automation script')
  });

  await expect(page.getByTestId('files-panel').getByText('automation-notes.txt')).toBeVisible();
});

test('sync shows a loading spinner then confirms', async ({ page }) => {
  await page.getByTestId('home-sync-button').click();
  await expect(page.getByTestId('sync-spinner')).toBeVisible();
  await expect(page.getByTestId('toast')).toHaveText('Data synced');
  await expect(page.getByTestId('sync-spinner')).toHaveCount(0);
});

test('embedded iframe calculator computes commission', async ({ page }) => {
  await page.getByTestId('nav-reports').click();
  const frame = page.frameLocator('[data-testid="calculator-frame"]');
  await frame.getByTestId('calc-amount').fill('100000');
  await frame.getByTestId('calc-rate').fill('10');
  await frame.getByTestId('calc-compute').click();
  await expect(frame.getByTestId('calc-result')).toHaveText('$10,000');
});

test('shadow DOM note widget accepts input', async ({ page }) => {
  // Playwright locators pierce open shadow roots by default.
  await expect(page.getByTestId('shadow-note-widget')).toBeVisible();
  await page.getByTestId('shadow-note-input').fill('Follow up next week');
  await page.getByTestId('shadow-note-add').click();
  await expect(page.getByTestId('shadow-note-list').getByText('Follow up next week')).toBeVisible();
});
