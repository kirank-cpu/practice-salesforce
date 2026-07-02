import { defineConfig } from '@playwright/test';

// Self-contained e2e config: Playwright boots the Vite dev server itself (or
// reuses one that is already running) so `npm run test:e2e` works out of the box.
export default defineConfig({
  testDir: 'tests',
  timeout: 30000,
  expect: { timeout: 5000 },
  reporter: 'line',
  outputDir: 'test-results',
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:5173',
    browserName: 'chromium',
    trace: 'off'
  },
  webServer: {
    command: 'npm run dev',
    url: process.env.BASE_URL || 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 60000
  }
});
