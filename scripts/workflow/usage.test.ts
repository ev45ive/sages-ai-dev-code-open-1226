import { describe, expect, it } from 'vitest'
import {
  costOf,
  formatLine,
  formatTable,
  formatTime,
  formatTokens,
  parseLog,
  summarize,
  type HistoryEntry,
} from './usage'

const M = 1_000_000
const at = (minute: number, second = 0) => new Date(Date.UTC(2026, 11, 11, 16, minute, second))
const ms = (minute: number) => at(minute).getTime()

const line = (id: string, minute: number, output = 100, model = 'claude-sonnet-5-5') =>
  JSON.stringify({
    type: 'assistant',
    timestamp: at(minute).toISOString(),
    message: { id, model, content: 'secret', usage: { input_tokens: 0, output_tokens: output } },
  })
const entry = (minute: number, to: string, iteration = 0): HistoryEntry => ({
  ts: at(minute).toISOString(),
  to,
  iteration,
})

describe('costOf', () => {
  it('charges every kind of token at its own rate', () => {
    const usage = {
      input_tokens: M,
      output_tokens: M,
      cache_read_input_tokens: M,
      cache_creation_input_tokens: 2 * M,
      cache_creation: { ephemeral_1h_input_tokens: M },
    }
    // 4 input + 20 output + 0.2 read + 5 write (5m) + 8 write (1h)
    expect(costOf('claude-opus-5-5', usage)).toBeCloseTo(37.2)
  })

  it('raises the Haiku 5.5 price above 100k prompt tokens', () => {
    const at100k = { input_tokens: 100_000, output_tokens: 0 }
    const above = { input_tokens: 100_001, output_tokens: 0 }
    expect(costOf('claude-haiku-5-5', at100k)).toBeCloseTo(0.01)
    expect(costOf('claude-haiku-5-5', above)).toBeCloseTo(0.05)
  })

  it('doubles the price in fast mode', () => {
    expect(
      costOf('claude-opus-5-5', { input_tokens: M, output_tokens: 0, speed: 'fast' })
    ).toBeCloseTo(8)
  })

  it('ignores a date or context suffix, but never guesses another model', () => {
    const usage = { input_tokens: M, output_tokens: 0 }
    expect(costOf('claude-opus-5-5[1m]', usage)).toBeCloseTo(4)
    expect(costOf('claude-haiku-4-5-20251001', usage)).toBeCloseTo(1)
    expect(costOf('claude-opus-5-9', usage)).toBeNull()
  })
})

describe('parseLog', () => {
  it('counts a message once, with its final usage', () => {
    const log = parseLog([line('a', 0, 5), line('a', 0, 80), line('b', 1)].join('\n'), 'main')
    expect(log.messages.map((m) => [m.id, m.usage.output_tokens])).toEqual([
      ['a', 80],
      ['b', 100],
    ])
  })

  it('skips broken lines, entries without usage and synthetic messages', () => {
    const user = JSON.stringify({ type: 'user', timestamp: at(0).toISOString(), message: {} })
    const text = ['', '{"type":"assis', user, line('a', 1, 0, '<synthetic>')].join('\n')
    const log = parseLog(text, 'main')
    expect(log.messages).toEqual([])
    expect(log.times).toHaveLength(2)
  })

  it('keeps no conversation content', () => {
    expect(JSON.stringify(parseLog(line('a', 0), 'main'))).not.toContain('secret')
  })
})

describe('summarize', () => {
  const history = [entry(0, 'SPEC'), entry(10, 'IMPLEMENT', 1), entry(20, 'DONE', 1)]

  it('assigns messages to phases by time and ignores the rest', () => {
    const main = parseLog([line('a', 1), line('b', 12), line('late', 25)].join('\n'), 'main')
    const agent = parseLog(line('c', 15), 'implementer', 'agent-1')
    const { phases, total } = summarize(history, [main, agent], ms(60))
    expect(phases.map((p) => [p.label, p.rows.map((r) => [r.who, r.output])])).toEqual([
      ['SPEC', [['main', 100]]],
      [
        'IMPLEMENT #1',
        [
          ['main', 100],
          ['implementer', 100],
        ],
      ],
    ])
    expect(total).toMatchObject({ wallMs: 20 * 60_000, agents: 1, tokens: 300 })
  })

  it('does not count the messages repeated by a forked session', () => {
    const origin = parseLog(line('a', 1), 'main')
    const fork = parseLog([line('a', 1), line('b', 2)].join('\n'), 'main')
    expect(summarize(history, [origin, fork], ms(60)).total.tokens).toBe(200)
  })

  it('counts an unfinished phase up to now', () => {
    const { phases } = summarize([entry(0, 'VERIFY', 1)], [], ms(7))
    expect(phases).toMatchObject([{ label: 'VERIFY #1', wallMs: 7 * 60_000 }])
  })

  it('adds up returns to the same phase', () => {
    const h = [entry(0, 'AC'), entry(3, 'TRIAGE'), entry(4, 'AC'), entry(6, 'DONE')]
    const { phases } = summarize(h, [], ms(60))
    expect(phases.map((p) => [p.label, p.wallMs / 60_000])).toEqual([
      ['AC', 5],
      ['TRIAGE', 1],
    ])
  })

  it('leaves waiting longer than 5 minutes out of the active time', () => {
    const log = parseLog([line('a', 0), line('b', 2), line('c', 9)].join('\n'), 'main')
    expect(summarize(history, [log], ms(60)).total.activeMs).toBe(2 * 60_000)
  })
})

describe('formatting', () => {
  const report = (model: string) =>
    summarize([entry(0, 'SPEC')], [parseLog(line('a', 1, M, model), 'main')], ms(5))

  it('shows short values', () => {
    expect([formatTime(47_000), formatTime(12 * 60_000), formatTime(65 * 60_000)]).toEqual([
      '47s',
      '12m',
      '1h 05m',
    ])
    expect([formatTokens(999), formatTokens(523_478), formatTokens(2_468_164)]).toEqual([
      '999',
      '523k',
      '2.47M',
    ])
  })

  it('marks an incomplete cost', () => {
    expect(formatLine(report('claude-sonnet-5-5'))).toContain('$10.00')
    expect(formatLine(report('claude-new'))).toContain('$0.00+?')
    expect(formatTable(report('claude-new'))).toContain('no price for: claude-new')
  })

  it('says when there is no data', () => {
    expect(formatLine(summarize([], [], ms(0)))).toBe('usage: no data')
    expect(formatTable(summarize([], [], ms(0)))).toBe('usage: no data')
  })
})
