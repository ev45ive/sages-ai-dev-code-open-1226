// PreToolUse guard for the `implementer` subagent (.claude/agents/implementer.md).
// Enforces the tdd-lite rules from CLAUDE.md:
// - WIP commits only on feature/* branches; no push, branch switching, history rewrites.
// - Explicit staging only, so AI transcripts and unrelated files never end up in a commit.
// - No environment-changing commands (install, prisma db push/migrate, seed, setup, format).
// - No access to secrets (.env*, *.db) and no edits to acceptance criteria, rules or guards.
import { execFileSync, spawnSync } from 'node:child_process'
import path from 'node:path'
import { FORBIDDEN_DIR, PROTECTED_DIRS, PROTECTED_FILES } from '../workflow/protected.mjs'

const deny = (reason) => {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `implementer-guard: ${reason}`,
      },
    })
  )
  process.exit(0)
}

const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
let input
try {
  input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
} catch {
  deny('invalid hook input')
}

const tool = input.tool_name ?? ''
const toolInput = input.tool_input ?? {}
const cwd = input.cwd ?? process.cwd()
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? cwd

// .env, .env.local etc. are secrets; .env.example is the documented template.
const isSecretPath = (p) => {
  const base = path.basename(p).toLowerCase()
  return (base.startsWith('.env') && base !== '.env.example') || base.endsWith('.db')
}

// Project-relative, forward slashes, lowercase (Windows paths are case-insensitive).
const toProjectPath = (p) =>
  path.relative(projectDir, path.resolve(cwd, p)).split(path.sep).join('/').toLowerCase()

if (tool === 'Read' || tool === 'Write' || tool === 'Edit') {
  const filePath = toolInput.file_path
  if (!filePath) deny('missing file_path')
  if (isSecretPath(filePath)) deny(`access to secrets is not allowed: ${path.basename(filePath)}`)
  const rel = toProjectPath(filePath)
  if (rel.startsWith(FORBIDDEN_DIR)) deny('AI session transcripts are off limits')
  if (tool !== 'Read') {
    if (rel.startsWith('..') || path.isAbsolute(rel)) deny(`path outside the project: ${filePath}`)
    const isProtected =
      PROTECTED_DIRS.some((d) => rel.startsWith(d.toLowerCase())) ||
      PROTECTED_FILES.some((f) => rel === f.toLowerCase())
    if (isProtected) {
      deny(`${rel} is protected (criteria, rules, config); report it as BLOCKED or AC-SPEC instead`)
    }
  }
}

if (tool === 'Bash') {
  const cmd = String(toolInput.command ?? '')

  const forbidden = [
    [/\bgit\s+push\b/, 'git push is not allowed'],
    [
      /\bgit\s+(checkout|switch|merge|rebase|cherry-pick)\b/,
      'branch switching and history changes are done by the orchestrator',
    ],
    [/\bgit\s+reset\s+--hard\b/, 'git reset --hard is not allowed'],
    [/\bgit\s+clean\b/, 'git clean is not allowed'],
    [/\bgit\s+branch\s+-[dD]\b/, 'deleting branches is not allowed'],
    [
      /\bgit\s+(add|stage)\b[^\n;&|]*\s(-A|--all|-u|--update|\.\/?|\*|:\/|docs\/?)(?=\s|$|[;&|])/,
      'stage explicit file paths only (no -A, -u, ".", "*" or whole docs/)',
    ],
    [
      /\bgit\s+commit\b[^\n]*--(amend|no-verify)\b/,
      'git commit --amend / --no-verify is not allowed',
    ],
    [
      /\b(npm|pnpm|yarn)\s+(install|i|ci|add|uninstall|remove|update|up)\b/,
      'dependency changes need user consent',
    ],
    [
      /\bprisma\s+(db\s+push|migrate|db\s+seed)\b/,
      'database schema/data changes need user consent',
    ],
    [
      /\bnpm\s+run\s+(setup|seed|format)\b/,
      'setup/seed/format change the environment and need user consent',
    ],
    [
      /\bnpm\s+run\s+(-s\s+|--silent\s+)?workflow\b|scripts\/workflow\/cli/,
      'workflow state is managed by the orchestrator',
    ],
    [
      /\bnpm\s+run\s+(-s\s+|--silent\s+)?wt\b|scripts\/worktree\/wt/,
      'worktrees are managed by the orchestrator',
    ],
    [
      /\bprisma\s+generate\b/,
      'the Prisma client may be shared with other worktrees; report a schema change as BLOCKED',
    ],
    [/(^|[\s/\\'"])\.env(?!\.example)(\.[\w-]+)?\b/, 'access to .env files is not allowed'],
    [/\bworkshop\.db\b/, 'access to the database file is not allowed'],
  ]
  for (const [re, reason] of forbidden) {
    if (re.test(cmd)) deny(reason)
  }

  if (/\bgit\s+commit\b/.test(cmd)) {
    // This hook runs before the command, so files staged by the same command cannot be checked.
    if (/\bgit\s+(add|stage)\b/.test(cmd)) deny('run git add and git commit as separate commands')
    const withoutQuotes = cmd.replace(/"[^"]*"|'[^']*'/g, '""')
    if (
      /\bgit\s+commit\b[^\n]*\s(--all|--include|--only|-[a-zA-Z]*[aio][a-zA-Z]*)(?=\s|$)/.test(
        withoutQuotes
      )
    ) {
      deny('commit staged files only (no -a, -i, -o)')
    }

    let branch = ''
    try {
      branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
        cwd: projectDir,
        encoding: 'utf8',
      }).trim()
    } catch {
      deny('cannot determine the current branch')
    }
    if (!branch.startsWith('feature/'))
      deny(`WIP commits are allowed only on feature/* branches (current: ${branch})`)
    if (!/\bwip\((red|green|test)\):/.test(cmd))
      deny('commit message must start with wip(red|green|test): <AC-ID> ...')

    // --quiet only sets the exit code, so file names are never listed.
    const staged = spawnSync(
      'git',
      ['diff', '--cached', '--quiet', '--', FORBIDDEN_DIR, ...PROTECTED_DIRS, ...PROTECTED_FILES],
      { cwd: projectDir }
    )
    if (staged.status !== 0)
      deny('protected files or AI transcripts are staged; unstage everything outside the AC scope')
  }
}

process.exit(0)
