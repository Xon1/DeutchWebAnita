import { defineConfig, devices } from '@playwright/test'

const isolated = process.env.NUXT_APP_ORIGIN === 'http://127.0.0.1:55330'
  && process.env.NUXT_PUBLIC_SUPABASE_URL === 'http://127.0.0.1:58321'
const baseURL = isolated ? 'http://127.0.0.1:55330' : 'http://127.0.0.1:4310'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
  webServer: isolated && process.env.PLAYWRIGHT_USE_RUNNING_APP === '1'
    ? undefined
    : {
        command: 'node .output/server/index.mjs',
        env: { HOST: '127.0.0.1', PORT: new URL(baseURL).port },
        url: baseURL + '/api/v1/health',
        timeout: 60_000,
      },
})
