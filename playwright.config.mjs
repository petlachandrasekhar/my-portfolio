import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.mjs',
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5174',
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'npm run dev --workspace server',
      url: 'http://127.0.0.1:5507/api/health',
      env: {
        PORT: '5507',
        CLIENT_URL: 'http://127.0.0.1:5174',
        MONGODB_URI: '',
      },
      reuseExistingServer: false,
      timeout: 120000,
    },
    {
      command: 'npm run dev:e2e --workspace client',
      url: 'http://127.0.0.1:5174',
      env: {
        VITE_API_URL: 'http://127.0.0.1:5507',
      },
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
})
