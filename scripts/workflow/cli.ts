// CLI for the ac-workflow state machine (see .claude/skills/ac-workflow/SKILL.md).
// State lives in .workflow/<slug>/ (gitignored). Event payloads come as JSON on stdin,
// because quoting JSON arguments through npm on Windows is unreliable.
//
//   npm run -s workflow -- init <slug>
//   npm run -s workflow -- status [<slug>]
//   npm run -s workflow -- handoff <slug>
//   npm run -s workflow -- usage <slug> [<session id>...]
//   echo '{"commit":"abc"}' | npm run -s workflow -- event <slug> implemented
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { PROTECTED_DIRS, PROTECTED_FILES } from './protected.mjs'
import { formatLine, formatTable, readLogs, summarize, type HistoryEntry } from './usage'
import {
  apply,
  initialState,
  toVerify,
  workItems,
  type State,
  type WorkflowEvent,
} from './workflow'

const ROOT = '.workflow'

// Code the candidate commit must fully contain.
const APP_PATHS = [
  'app',
  'components',
  'lib',
  'hooks',
  'store',
  'types',
  'prisma',
  'e2e',
  'proxy.ts',
]

const dirOf = (slug: string) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error(`invalid slug: ${slug}`)
  return path.join(ROOT, slug)
}
const stateFile = (slug: string) => path.join(dirOf(slug), 'state.json')
const snapshotFile = (slug: string) => path.join(dirOf(slug), 'protected.json')
const historyFile = (slug: string) => path.join(dirOf(slug), 'history.jsonl')

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const commitSha = (ref: string) => git('rev-parse', '--verify', `${ref}^{commit}`)

function load(slug: string): State {
  if (!existsSync(stateFile(slug))) throw new Error(`no workflow "${slug}"; run: init ${slug}`)
  return JSON.parse(readFileSync(stateFile(slug), 'utf8'))
}

const save = (s: State) => writeFileSync(stateFile(s.slug), JSON.stringify(s, null, 2) + '\n')

// The session id links the workflow to the Claude Code logs that hold its usage.
function appendHistory(slug: string, entry: Record<string, unknown>) {
  const session = process.env.CLAUDE_CODE_SESSION_ID
  appendFileSync(
    historyFile(slug),
    JSON.stringify({ ts: new Date().toISOString(), session, ...entry }) + '\n'
  )
}

function loadHistory(slug: string): HistoryEntry[] {
  if (!existsSync(historyFile(slug))) return []
  const lines = readFileSync(historyFile(slug), 'utf8').split('\n')
  return lines.filter(Boolean).map((line) => JSON.parse(line))
}

// Usage is a side note: whatever goes wrong here must not stop the workflow.
function usage(slug: string, format: typeof formatLine, extraSessions: string[] = []): string {
  try {
    const history = loadHistory(slug)
    const sessions = [...history.flatMap((e) => e.session ?? []), ...extraSessions]
    return format(summarize(history, readLogs(sessions), Date.now()))
  } catch (e) {
    return `usage: no data (${e instanceof Error ? e.message : e})`
  }
}

// Hashes of criteria, rules and config. .workflow/ itself is ignored by git, so it is not listed.
function snapshot(): Record<string, string> {
  const files = git(
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '-z',
    '--',
    ...PROTECTED_DIRS,
    ...PROTECTED_FILES
  )
    .split('\0')
    .filter((f) => f && existsSync(f))
  return Object.fromEntries(
    files.map((f) => [f, createHash('sha256').update(readFileSync(f)).digest('hex')])
  )
}

function changedSince(slug: string): string[] {
  if (!existsSync(snapshotFile(slug))) return []
  const before: Record<string, string> = JSON.parse(readFileSync(snapshotFile(slug), 'utf8'))
  const after = snapshot()
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (f) => before[f] !== after[f]
  )
}

function requireFeatureBranch(): string {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
  if (!branch.startsWith('feature/')) {
    throw new Error(`IMPLEMENT needs a feature/* branch (current: ${branch})`)
  }
  return branch
}

// Facts the model could get wrong are checked against git before the event is applied.
function checkAgainstRepo(
  s: State,
  type: string,
  payload: Record<string, unknown>
): Record<string, unknown> {
  if (type === 'implemented') {
    const changed = changedSince(s.slug)
    if (changed.length && !String(payload.protectedDecision ?? '').trim()) {
      throw new Error(
        `protected files changed since IMPLEMENT started:\n  ${changed.join('\n  ')}\n` +
          'Show them to the user; to accept, add "protectedDecision" with their answer.'
      )
    }
  }
  if ((type === 'implemented' || type === 'verified') && payload.commit) {
    const commit = commitSha(String(payload.commit))
    if (commit !== commitSha('HEAD')) throw new Error(`commit ${commit} is not HEAD`)
    if (type === 'implemented') {
      requireFeatureBranch()
      const dirty = git('status', '--porcelain', '--', ...APP_PATHS)
      if (dirty) throw new Error(`uncommitted application changes:\n${dirty}`)
      if (commit === s.candidateCommit) throw new Error('no new commit since the last candidate')
    }
    return { ...payload, commit }
  }
  return payload
}

const HINTS: Record<State['phase'], string> = {
  SPEC: 'skill specyfikacja (auto) -> event spec-ready {specDir}',
  AC: 'skill specyfikacja acceptance-criteria, then gate G2/G4 -> event ac-approved {acFile, acs, decision}',
  BASELINE: 'preflight, agent verifier (handoff) -> event verified {results}',
  IMPLEMENT: 'feature/* branch, agent implementer (handoff) -> event implemented {commit, issues}',
  CHECK: 'typecheck, lint, test:unit, test:e2e -> event checked {ok, passed, note}',
  VERIFY: 'preflight, agent verifier (handoff) -> event verified {commit, results}',
  TRIAGE: 'ask the user about method/environment issues (resolved), then -> event triaged',
  CLOSE: 'update docs, gate G5 -> event accepted {decision} or rejected {issues, decision}',
  DONE: 'finished',
  BLOCKED: 'report open ACs to the user -> event resumed {extraIterations, decision}',
}

function print(s: State) {
  console.log(`${s.slug}: ${s.phase} (iteration ${s.iteration}/${s.maxIterations})`)
  if (s.acFile) console.log(`AC file: ${s.acFile}`)
  if (s.candidateCommit) console.log(`candidate: ${s.candidateCommit.slice(0, 7)}`)
  if (s.checks) console.log(`checks: ${s.checks}${s.checksNote ? ` (${s.checksNote})` : ''}`)
  for (const ac of s.acs) {
    const issue = ac.issue ? ` [${ac.issue}]` : ''
    console.log(
      `  ${ac.id.padEnd(12)} ${ac.method.padEnd(7)} ${ac.status}${issue} ${ac.note ?? ''}`.trimEnd()
    )
  }
  console.log(usage(s.slug, formatLine))
  console.log(`next: ${HINTS[s.phase]}`)
}

function handoff(s: State) {
  const acIds = toVerify(s).map((ac) => ac.id)
  if (s.phase === 'BASELINE' || s.phase === 'VERIFY') {
    // No notes, results or rationale: the verifier must not know what to expect.
    const date = new Date().toISOString().slice(0, 10)
    return {
      task: 'verify',
      slug: s.slug,
      commit: commitSha('HEAD'),
      specDir: s.specDir,
      acFile: s.acFile,
      acs: acIds,
      report: `docs/testy-manualne/${date}-${s.slug}-i${s.iteration}-verifier.md`,
    }
  }
  if (s.phase === 'IMPLEMENT') {
    return {
      task: 'implement',
      slug: s.slug,
      branch: requireFeatureBranch(),
      iteration: s.iteration,
      specDir: s.specDir,
      acFile: s.acFile,
      acs: workItems(s).map(({ id, method, note }) => ({ id, method, finding: note })),
      failedChecks: s.checks === 'red' ? (s.checksNote ?? 'see CHECK output') : undefined,
    }
  }
  throw new Error(`no handoff in phase ${s.phase}`)
}

function main() {
  const [command, slug, type] = process.argv.slice(2)

  if (command === 'init' && slug) {
    if (existsSync(stateFile(slug))) throw new Error(`workflow "${slug}" already exists`)
    mkdirSync(dirOf(slug), { recursive: true })
    const s = initialState(slug)
    save(s)
    appendHistory(slug, { to: s.phase, iteration: s.iteration, event: { type: 'init' } })
    return print(s)
  }
  if (command === 'status') {
    const slugs = slug ? [slug] : existsSync(ROOT) ? readdirSync(ROOT) : []
    if (slugs.length === 0) console.log('no workflows')
    return slugs.filter((x) => slug || existsSync(stateFile(x))).forEach((x) => print(load(x)))
  }
  if (command === 'handoff' && slug) {
    return console.log(JSON.stringify(handoff(load(slug)), null, 2))
  }
  if (command === 'usage' && slug) {
    load(slug)
    return console.log(usage(slug, formatTable, process.argv.slice(4)))
  }
  if (command === 'event' && slug && type) {
    const before = load(slug)
    const raw = readFileSync(0, 'utf8').trim()
    const payload = checkAgainstRepo(before, type, raw ? JSON.parse(raw) : {})
    const after = apply(before, { ...payload, type } as WorkflowEvent)
    if (after.phase === 'IMPLEMENT') {
      writeFileSync(snapshotFile(slug), JSON.stringify(snapshot(), null, 2))
    }
    save(after)
    appendHistory(slug, {
      from: before.phase,
      to: after.phase,
      iteration: after.iteration,
      event: { ...payload, type },
    })
    return print(after)
  }
  throw new Error(
    'usage: init <slug> | status [<slug>] | handoff <slug> | usage <slug> | event <slug> <type>'
  )
}

try {
  main()
} catch (e) {
  console.error(`workflow: ${e instanceof Error ? e.message : e}`)
  process.exitCode = 1
}
