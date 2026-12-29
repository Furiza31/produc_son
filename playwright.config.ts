import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  webServer: {
    env: { SMTP_HOST: '', SMTP_FROM: '' },
    command: 'bun run build && bun run preview --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
  use: {
    baseURL,
    launchOptions: {
      executablePath: existsSync('/usr/bin/chromium')
        ? '/usr/bin/chromium'
        : undefined,
    },
  },
  testMatch: '**/*.e2e.ts',
})
