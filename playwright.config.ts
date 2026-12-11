import { defineConfig, devices } from '@playwright/test'

// Address of the app under test. Change with PLAYWRIGHT_BASE_URL (e.g. a deployed build).
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  // Folder with *.spec.ts files, relative to this config.
  testDir: './e2e',

  // Max time for one test, in ms. Raise it if login or the first page compile is slow.
  timeout: 30_000,

  // Default timeout for expect(...) assertions, in ms. Polling assertions wait up to this long.
  expect: { timeout: 5_000 },

  // In CI, fail the run if a test.only was left in the code.
  forbidOnly: !!process.env.CI,

  // Retry failed tests: 0 locally (so failures are visible at once), 1 in CI.
  retries: process.env.CI ? 1 : 0,

  // Tests share one test account and its server-side cart, so they must run one at a time.
  // Raise it only when every test uses its own account.
  workers: 1,
  fullyParallel: false,

  // 'list' prints results in the terminal; 'html' writes ./playwright-report (open with `npx playwright show-report`).
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL,
    // Keep a trace (DOM, network, console) only for failed tests. Open with `npx playwright show-trace <file>`.
    trace: 'retain-on-failure',
    // Screenshot only when a test fails.
    screenshot: 'only-on-failure',
    video: 'off',
  },

  // Single browser profile: Chromium only. Add more entries here to run other browsers.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Start `npm run dev` if nothing answers on baseURL. If the app is already running, it is reused.
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    // Reuse a running server locally. In CI always start a fresh one.
    reuseExistingServer: !process.env.CI,
    // Max wait for the server to answer, in ms. The first `next dev` start can be slow.
    timeout: 120_000,
  },
})
