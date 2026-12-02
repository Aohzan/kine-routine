import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const url = `http://localhost:${port}/kine-routine/`;

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: url,
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  // The phones the app is mostly used on: Chromium for Android, WebKit for iOS.
  projects: [
    { name: 'chromium', use: { ...devices['Pixel 7'] } },
    { name: 'webkit', use: { ...devices['iPhone 13'] } },
  ],
  // The built site, as deployed.
  webServer: {
    command: `npx vite build && npx vite preview --port ${port} --strictPort`,
    url,
    reuseExistingServer: !process.env.CI,
  },
});
