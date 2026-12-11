// Time, tokens and cost of a workflow, read from Claude Code session logs.
// The logs hold whole conversations: take only timestamps, ids, model names and token counts.
// Their format is internal to Claude Code, so callers must treat a failure as "no data".
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

export type HistoryEntry = { ts: string; to: string; iteration: number; session?: string }

export type Usage = {
  input_tokens: number
  output_tokens: number
  cache_read_input_tokens?: number
  cache_creation_input_tokens?: number
  cache_creation?: { ephemeral_1h_input_tokens?: number } | null
  speed?: string | null
}
export type Message = { id: string; at: number; model: string; usage: Usage }
// `agent` identifies a subagent run; the main session has none.
export type Log = { who: string; agent?: string; messages: Message[]; times: number[] }

export type Row = {
  who: string
  model: string
  tokens: number
  output: number
  cost: number
  priced: boolean
}
export type PhaseUsage = { label: string; wallMs: number; activeMs: number; rows: Row[] }
export type Report = {
  phases: PhaseUsage[]
  total: {
    wallMs: number
    activeMs: number
    agents: number
    tokens: number
    cost: number
    unpriced: string[]
  }
}

// USD per million tokens: [input, 5m cache write, 1h cache write, cache read, output].
// Source: https://platform.claude.com/docs/en/about-claude/pricing (2026-12-11).
type Price = [number, number, number, number, number]
const PRICES: Record<string, Price> = {
  'claude-fable-5-2': [8, 10, 16, 0.2, 40],
  'claude-opus-5-5': [4, 5, 8, 0.2, 20],
  'claude-opus-5': [5, 6.25, 10, 0.5, 25],
  'claude-sonnet-5-5': [2, 2.5, 4, 0.1, 10],
  'claude-sonnet-5': [2, 2.5, 4, 0.2, 10],
  'claude-haiku-5-5': [0.1, 0.125, 0.2, 0.01, 0.5],
  'claude-haiku-4-5': [1, 1.25, 2, 0.1, 5],
}
const HAIKU_LONG_PROMPT = 100_000

// A longer silence means waiting for the user, not work.
const MAX_ACTIVE_GAP_MS = 5 * 60_000

const promptTokens = (u: Usage) =>
  u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)

// Cost in USD, or null for a model without a known price.
export function costOf(model: string, u: Usage): number | null {
  // "claude-x-20260101" and "claude-x[1m]" cost the same as "claude-x".
  const name = model.replace(/\[.*\]$/, '').replace(/-\d{8}$/, '')
  const price = PRICES[name]
  if (!price) return null
  const [input, write5m, write1h, read, output] = price
  const hour = u.cache_creation?.ephemeral_1h_input_tokens ?? 0
  const fiveMin = (u.cache_creation_input_tokens ?? 0) - hour
  const base =
    u.input_tokens * input +
    fiveMin * write5m +
    hour * write1h +
    (u.cache_read_input_tokens ?? 0) * read +
    u.output_tokens * output
  const longPrompt = name === 'claude-haiku-5-5' && promptTokens(u) > HAIKU_LONG_PROMPT ? 5 : 1
  const fast = u.speed === 'fast' ? 2 : 1
  return (base * longPrompt * fast) / 1e6
}

export function parseLog(text: string, who: string, agent?: string): Log {
  const messages = new Map<string, Message>()
  const times: number[] = []
  for (const line of text.split('\n')) {
    let entry
    try {
      entry = JSON.parse(line)
    } catch {
      continue // empty, or the last line while it is being written
    }
    const at = Date.parse(entry?.timestamp)
    if (Number.isNaN(at)) continue
    times.push(at)
    const m = entry.type === 'assistant' ? entry.message : undefined
    if (!m?.id || !m.usage || m.model === '<synthetic>') continue
    // One message spans several lines that repeat its usage; the largest count is the final one.
    const seen = messages.get(m.id)
    if (!seen || m.usage.output_tokens >= seen.usage.output_tokens) {
      messages.set(m.id, { id: m.id, at, model: m.model, usage: m.usage })
    }
  }
  return { who, agent, messages: [...messages.values()], times }
}

export function summarize(history: HistoryEntry[], logs: Log[], now: number): Report {
  const windows = history
    .map((e, i) => ({
      label: e.iteration > 0 ? `${e.to} #${e.iteration}` : e.to,
      from: Date.parse(e.ts),
      to: i + 1 < history.length ? Date.parse(history[i + 1].ts) : now,
      closed: e.to === 'DONE',
    }))
    .filter((w) => !w.closed)
  const phases = new Map<string, PhaseUsage>()
  for (const w of windows) {
    const p = phases.get(w.label) ?? { label: w.label, wallMs: 0, activeMs: 0, rows: [] }
    p.wallMs += w.to - w.from
    phases.set(w.label, p)
  }
  const phaseAt = (t: number) => {
    const w = windows.find((x) => t >= x.from && t < x.to)
    return w && phases.get(w.label)
  }

  const counted = new Set<string>() // a forked session repeats the messages of its origin
  const agents = new Set<string>()
  const unpriced = new Set<string>()
  for (const log of logs) {
    for (const m of log.messages) {
      const phase = phaseAt(m.at)
      if (!phase || counted.has(m.id)) continue
      counted.add(m.id)
      if (log.agent) agents.add(log.agent)
      const cost = costOf(m.model, m.usage)
      if (cost === null) unpriced.add(m.model)
      let row = phase.rows.find((r) => r.who === log.who && r.model === m.model)
      if (!row) {
        row = { who: log.who, model: m.model, tokens: 0, output: 0, cost: 0, priced: cost !== null }
        phase.rows.push(row)
      }
      row.tokens += promptTokens(m.usage) + m.usage.output_tokens
      row.output += m.usage.output_tokens
      row.cost += cost ?? 0
    }
  }

  const times = logs.flatMap((l) => l.times).sort((a, b) => a - b)
  for (let i = 1; i < times.length; i++) {
    const gap = times[i] - times[i - 1]
    const phase = phaseAt(times[i - 1])
    if (phase && gap <= MAX_ACTIVE_GAP_MS) phase.activeMs += gap
  }

  const list = [...phases.values()]
  const rows = list.flatMap((p) => p.rows)
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
  return {
    phases: list,
    total: {
      wallMs: sum(list.map((p) => p.wallMs)),
      activeMs: sum(list.map((p) => p.activeMs)),
      agents: agents.size,
      tokens: sum(rows.map((r) => r.tokens)),
      cost: sum(rows.map((r) => r.cost)),
      unpriced: [...unpriced],
    },
  }
}

export function formatTime(ms: number): string {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s}s`
  const min = Math.round(s / 60)
  return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`
}

export function formatTokens(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  return n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)
}

const formatCost = (cost: number, complete: boolean) => `$${cost.toFixed(2)}${complete ? '' : '+?'}`

export function formatLine({ total }: Report): string {
  if (total.tokens === 0) return 'usage: no data'
  return (
    `usage: ${formatTime(total.activeMs)} active, ${total.agents} agent run(s), ` +
    `${formatTokens(total.tokens)} tokens, ${formatCost(total.cost, total.unpriced.length === 0)}`
  )
}

export function formatTable(report: Report): string {
  if (report.total.tokens === 0) return formatLine(report)
  const lines = [['phase', 'wall', 'active', 'who', 'model', 'tokens', 'output', 'cost']]
  for (const p of report.phases) {
    const time = [p.label, formatTime(p.wallMs), formatTime(p.activeMs)]
    if (p.rows.length === 0) lines.push([...time, '-', '-', '-', '-', '-'])
    p.rows.forEach((r, i) =>
      lines.push([
        ...(i === 0 ? time : ['', '', '']),
        r.who,
        r.model.replace(/^claude-/, ''),
        formatTokens(r.tokens),
        formatTokens(r.output),
        r.priced ? formatCost(r.cost, true) : '?',
      ])
    )
  }
  const widths = lines[0].map((_, col) => Math.max(...lines.map((l) => l[col].length)))
  const table = lines.map((l) =>
    l
      .map((cell, col) => cell.padEnd(widths[col]))
      .join('  ')
      .trimEnd()
  )
  const notes = [
    'API list prices, not a bill. Phases are matched by time, so side conversations count too.',
  ]
  if (report.total.unpriced.length) notes.push(`no price for: ${report.total.unpriced.join(', ')}`)
  return [...table, '', formatLine(report), ...notes].join('\n')
}

// Logs of the given sessions and of the subagents they started.
export function readLogs(sessions: string[]): Log[] {
  const projects = path.join(
    process.env.CLAUDE_CONFIG_DIR ?? path.join(homedir(), '.claude'),
    'projects'
  )
  if (!existsSync(projects)) return []
  const logs: Log[] = []
  for (const session of new Set(sessions)) {
    if (!/^[\w-]+$/.test(session)) throw new Error(`invalid session id: ${session}`)
    for (const project of readdirSync(projects)) {
      const main = path.join(projects, project, `${session}.jsonl`)
      if (!existsSync(main)) continue
      logs.push(parseLog(readFileSync(main, 'utf8'), 'main'))
      const dir = path.join(projects, project, session, 'subagents')
      if (!existsSync(dir)) continue
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.jsonl'))) {
        const metaFile = path.join(dir, file.replace(/\.jsonl$/, '.meta.json'))
        const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {}
        logs.push(
          parseLog(readFileSync(path.join(dir, file), 'utf8'), meta.agentType ?? 'agent', file)
        )
      }
    }
  }
  return logs
}
