// Files the implementer must not change: acceptance criteria, reports, its own rules and guards.
// Shared by scripts/hooks/implementer-guard.mjs (blocks Write/Edit) and scripts/workflow/cli.ts
// (hash check after the implementer finishes, which also catches changes made through Bash).
export const PROTECTED_DIRS = [
  'docs/specyfikacje/',
  'docs/testy-manualne/',
  '.claude/',
  '.workflow/',
  'scripts/hooks/',
  'scripts/workflow/',
  'scripts/worktree/',
]

export const PROTECTED_FILES = [
  'CLAUDE.md',
  '.gitignore',
  '.mcp.json',
  '.worktree.json',
  'package.json',
  'package-lock.json',
  'vitest.config.mts',
  'playwright.config.ts',
]

// AI session transcripts contain sensitive data: never read, staged or committed.
export const FORBIDDEN_DIR = 'docs/ai-sessions/'
