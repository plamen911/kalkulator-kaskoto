import { defineConfig, devices } from '@playwright/test'

// The tests answer the API themselves (tests/mock-api.js): they never place a real order.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:5183', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'npx vite --port 5183 --strictPort',
    url: 'http://localhost:5183',
    reuseExistingServer: false,
  },
})
