import { defineConfig, devices } from '@playwright/test';

// E2E runs its own copy of the app (API :3100 with a fresh e2e.db, client :5174),
// so it never touches dev.db or a running `npm run dev`.
const API_PORT = 3100;
const CLIENT_PORT = 5174;

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${CLIENT_PORT}`, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run e2e:start -w server',
      url: `http://localhost:${API_PORT}/api/health`,
      env: { PORT: String(API_PORT) },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run dev -w client',
      url: `http://localhost:${CLIENT_PORT}`,
      env: { CLIENT_PORT: String(CLIENT_PORT), API_URL: `http://localhost:${API_PORT}` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
