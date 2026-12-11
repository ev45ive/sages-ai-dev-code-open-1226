// PreToolUse guard for the `implementer` subagent (.claude/agents/implementer.md).
// Enforces the tdd-lite rules from CLAUDE.md:
// - WIP commits only on feature/* branches; no push, branch switching, history rewrites.
// - No environment-changing commands (install, prisma db push/migrate, seed, setup, format).
// - No access to secrets (.env*, *.db).
import { execFileSync } from 'node:child_process'
import path from 'node:path'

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

if (tool === 'Read' || tool === 'Write' || tool === 'Edit') {
  if (toolInput.file_path && isSecretPath(toolInput.file_path)) {
    deny(`access to secrets is not allowed: ${path.basename(toolInput.file_path)}`)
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
    [/(^|[\s/\\'"])\.env(?!\.example)(\.[\w-]+)?\b/, 'access to .env files is not allowed'],
    [/\bworkshop\.db\b/, 'access to the database file is not allowed'],
  ]
  for (const [re, reason] of forbidden) {
    if (re.test(cmd)) deny(reason)
  }

  if (/\bgit\s+commit\b/.test(cmd)) {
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
  }
}

process.exit(0)
