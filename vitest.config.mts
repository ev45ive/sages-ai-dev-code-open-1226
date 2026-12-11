import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests only: `*.test.ts` next to the module. `*.spec.ts` in e2e/ belongs to Playwright.
const root = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  resolve: {
    // Mirror the `@/*` path alias from tsconfig.json.
    alias: [{ find: /^@\//, replacement: root }],
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
    exclude: ['**/node_modules/**', '.next/**', 'e2e/**', '.claude/worktrees/**', 'confuzilla/**'],
    passWithNoTests: true,
  },
})
