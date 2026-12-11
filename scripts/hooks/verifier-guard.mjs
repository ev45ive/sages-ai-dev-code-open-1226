// PreToolUse guard for the `verifier` subagent (.claude/agents/verifier.md).
// The verifier checks acceptance criteria as a black box, so it must not see application code:
// - Read: only specs, manual-test docs and the manual-test skill (tracker, templates).
// - Write/Edit: only its own reports in docs/testy-manualne/.
// - Browser navigation: only the local app (in a worktree: its own port from .worktree.json), without Next.js internals (source maps, chunks).
import path from 'node:path'
import { CONFIG_FILE, DEFAULT_URL, readConfig } from '../worktree/lib.mjs'

const READ_ALLOWED = [
  'docs/specyfikacje/',
  'docs/testy-manualne/',
  '.claude/skills/testy-manualne/',
]
const WRITE_ALLOWED = ['docs/testy-manualne/']
const ALWAYS_DENIED = ['docs/ai-sessions/']

const deny = (reason) => {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `verifier-guard: ${reason}`,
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
const APP_ORIGIN = readConfig(projectDir)?.baseUrl ?? DEFAULT_URL

// Project-relative path with forward slashes; lowercased on Windows (case-insensitive FS).
const toProjectPath = (p) => {
  const rel = path.relative(projectDir, path.resolve(cwd, p)).split(path.sep).join('/')
  return process.platform === 'win32' ? rel.toLowerCase() : rel
}

if (tool === 'Read' || tool === 'Write' || tool === 'Edit') {
  const filePath = toolInput.file_path
  if (!filePath) deny('missing file_path')
  const rel = toProjectPath(filePath)
  if (rel.startsWith('..') || path.isAbsolute(rel)) deny(`path outside the project: ${filePath}`)
  if (ALWAYS_DENIED.some((d) => rel.startsWith(d))) deny(`forbidden path: ${rel}`)
  const allowed = tool === 'Read' ? READ_ALLOWED : WRITE_ALLOWED
  const isConfig = tool === 'Read' && rel === CONFIG_FILE
  if (!isConfig && !allowed.some((d) => rel.startsWith(d))) {
    deny(
      `${tool} not allowed for ${rel}; verifier works without reading application code (allowed: ${allowed.join(', ')})`
    )
  }
}

if (tool === 'mcp__playwright__browser_navigate') {
  let url
  try {
    url = new URL(toolInput.url)
  } catch {
    deny(`invalid URL: ${toolInput.url}`)
  }
  if (url.origin !== APP_ORIGIN) deny(`navigation allowed only to ${APP_ORIGIN}, got ${url.origin}`)
  if (url.pathname.startsWith('/_next'))
    deny('Next.js internals (/_next) are not part of black-box testing')
}

// In-page code could fetch bundles or source maps; `fetch` itself stays allowed (the tracker wraps it).
if (
  tool === 'mcp__playwright__browser_evaluate' &&
  String(toolInput.function ?? '').includes('/_next')
) {
  deny('in-page access to Next.js internals (/_next) is not part of black-box testing')
}

process.exit(0)
