import { describe, expect, it } from 'vitest'
import {
  apply,
  initialState,
  toVerify,
  workItems,
  type State,
  type WorkflowEvent,
} from './workflow'

const decision = 'user: approved'
const run = (s: State, ...events: WorkflowEvent[]) => events.reduce(apply, s)
const statusOf = (s: State, id: string) => s.acs.find((ac) => ac.id === id)?.status

const started = (...acs: [id: string, method?: 'manual' | 'e2e' | 'unit'][]) =>
  run(
    initialState('demo'),
    { type: 'spec-ready', specDir: 'docs/specyfikacje/demo' },
    {
      type: 'ac-approved',
      acFile: 'docs/specyfikacje/demo-ac/02.md',
      acs: acs.map(([id, method = 'manual']) => ({ id, method })),
      decision,
    }
  )

const fail = (id: string): WorkflowEvent => ({
  type: 'verified',
  results: [{ id, status: 'FAIL', issue: 'implementation' }],
})

// Baseline found FR-01.AC-1 missing; the implementer delivered commit "c1"; checks are green.
const implemented = () =>
  run(
    started(['FR-01.AC-1']),
    fail('FR-01.AC-1'),
    { type: 'triaged' },
    { type: 'implemented', commit: 'c1' },
    { type: 'checked', ok: true }
  )

describe('happy path', () => {
  it('goes from spec to done', () => {
    let s = implemented()
    expect(s.phase).toBe('VERIFY')
    s = apply(s, {
      type: 'verified',
      commit: 'c1',
      results: [{ id: 'FR-01.AC-1', status: 'PASS' }],
    })
    expect(s.phase).toBe('CLOSE')
    expect(apply(s, { type: 'accepted', decision }).phase).toBe('DONE')
  })

  it('skips implementation when everything already works in the baseline', () => {
    const s = apply(started(['FR-01.AC-1']), {
      type: 'verified',
      results: [{ id: 'FR-01.AC-1', status: 'PASS' }],
    })
    expect(s.phase).toBe('CLOSE')
    expect(s.iteration).toBe(0)
  })

  it('sends only failing ACs to the implementer', () => {
    const s = run(
      started(['FR-01.AC-1'], ['FR-01.AC-2']),
      {
        type: 'verified',
        results: [
          { id: 'FR-01.AC-1', status: 'PASS' },
          { id: 'FR-01.AC-2', status: 'FAIL', issue: 'implementation' },
        ],
      },
      { type: 'triaged' }
    )
    expect(s.phase).toBe('IMPLEMENT')
    expect(workItems(s).map((ac) => ac.id)).toEqual(['FR-01.AC-2'])
  })
})

describe('phases cannot be skipped', () => {
  it.each<[string, WorkflowEvent]>([
    ['accepted', { type: 'accepted', decision }],
    ['implemented', { type: 'implemented', commit: 'c1' }],
    ['checked', { type: 'checked', ok: true }],
  ])('rejects "%s" in the baseline', (_name, event) => {
    expect(() => apply(started(['FR-01.AC-1']), event)).toThrow(/not allowed in phase BASELINE/)
  })

  it('rejects unknown events', () => {
    expect(() => apply(initialState('x'), { type: 'nope' } as unknown as WorkflowEvent)).toThrow(
      /unknown event/
    )
  })

  it('rejects gates without a user decision', () => {
    const s = apply(started(['FR-01.AC-1']), {
      type: 'verified',
      results: [{ id: 'FR-01.AC-1', status: 'PASS' }],
    })
    expect(() => apply(s, { type: 'accepted', decision: ' ' })).toThrow(/gate/)
  })
})

describe('verification', () => {
  it('rejects a report for another commit', () => {
    expect(() =>
      apply(implemented(), {
        type: 'verified',
        commit: 'old',
        results: [{ id: 'FR-01.AC-1', status: 'PASS' }],
      })
    ).toThrow(/not the candidate/)
  })

  it('rejects an incomplete report', () => {
    expect(() => apply(started(['FR-01.AC-1'], ['FR-01.AC-2']), fail('FR-01.AC-1'))).toThrow(
      /missing results: FR-01.AC-2/
    )
  })

  it('requires an issue class for anything but PASS', () => {
    expect(() =>
      apply(started(['FR-01.AC-1']), {
        type: 'verified',
        results: [{ id: 'FR-01.AC-1', status: 'BLOCKED' }],
      })
    ).toThrow(/issue class/)
  })

  it('re-verifies passing ACs of a changed requirement, but not of others', () => {
    const s = run(
      started(['FR-01.AC-1'], ['FR-01.AC-2'], ['FR-02.AC-1']),
      {
        type: 'verified',
        results: [
          { id: 'FR-01.AC-1', status: 'FAIL', issue: 'implementation' },
          { id: 'FR-01.AC-2', status: 'PASS' },
          { id: 'FR-02.AC-1', status: 'PASS' },
        ],
      },
      { type: 'triaged' },
      { type: 'implemented', commit: 'c1' }
    )
    expect(toVerify(s).map((ac) => ac.id)).toEqual(['FR-01.AC-1', 'FR-01.AC-2'])
  })
})

describe('checks', () => {
  it('sends red checks back to the implementer', () => {
    const s = run(
      started(['FR-01.AC-1']),
      fail('FR-01.AC-1'),
      { type: 'triaged' },
      { type: 'implemented', commit: 'c1' },
      { type: 'checked', ok: false, note: 'typecheck failed' }
    )
    expect(s).toMatchObject({ phase: 'IMPLEMENT', iteration: 2, checksNote: 'typecheck failed' })
  })

  it('passes e2e/unit ACs only when their test passed', () => {
    const s = run(
      started(['FR-01.AC-1', 'e2e'], ['FR-01.AC-2', 'unit']),
      { type: 'triaged' },
      { type: 'implemented', commit: 'c1' },
      { type: 'checked', ok: true, passed: ['FR-01.AC-1'] }
    )
    expect(statusOf(s, 'FR-01.AC-1')).toBe('PASS')
    expect(statusOf(s, 'FR-01.AC-2')).toBe('FAIL')
    expect(s.phase).toBe('TRIAGE')
  })

  it('does not let tests pass a manual AC', () => {
    const s = run(
      started(['FR-01.AC-1']),
      fail('FR-01.AC-1'),
      { type: 'triaged' },
      { type: 'implemented', commit: 'c1' }
    )
    expect(() => apply(s, { type: 'checked', ok: true, passed: ['FR-01.AC-1'] })).toThrow(
      /only the verifier/
    )
  })

  it('never verifies a red candidate, even after the limit is raised', () => {
    let s = run(started(['FR-01.AC-1']), fail('FR-01.AC-1'), { type: 'triaged' })
    for (let i = 0; i < 3; i++) {
      s = run(s, { type: 'implemented', commit: `c${i}` }, { type: 'checked', ok: false })
    }
    expect(s.phase).toBe('BLOCKED')
    s = run(s, { type: 'resumed', extraIterations: 1, decision }, { type: 'triaged' })
    expect(s).toMatchObject({ phase: 'IMPLEMENT', iteration: 4 })
  })
})

describe('triage', () => {
  it('blocks after the iteration limit', () => {
    let s = run(started(['FR-01.AC-1']), fail('FR-01.AC-1'), { type: 'triaged' })
    for (const commit of ['c1', 'c2', 'c3']) {
      s = run(
        s,
        { type: 'implemented', commit },
        { type: 'checked', ok: true },
        {
          type: 'verified',
          commit,
          results: [{ id: 'FR-01.AC-1', status: 'FAIL', issue: 'implementation' }],
        },
        { type: 'triaged' }
      )
    }
    expect(s).toMatchObject({ phase: 'BLOCKED', iteration: 3 })
  })

  it('sends ambiguous ACs back to the AC phase without using an iteration', () => {
    const s = run(
      started(['FR-01.AC-3']),
      {
        type: 'verified',
        results: [{ id: 'FR-01.AC-3', status: 'FAIL', issue: 'ac-spec' }],
      },
      { type: 'triaged' }
    )
    expect(s).toMatchObject({ phase: 'AC', iteration: 0 })
    expect(() => apply(s, { type: 'ac-approved', acFile: 'x', acs: [], decision })).toThrow(
      /still unresolved: FR-01.AC-3/
    )
    const fixed = apply(s, {
      type: 'ac-approved',
      acFile: 'x',
      acs: [{ id: 'FR-01.AC-3', method: 'manual' }],
      decision,
    })
    expect(fixed.phase).toBe('BASELINE')
  })

  it('asks the user about the environment and about the method', () => {
    const s = apply(started(['FR-01.AC-1'], ['FR-01.AC-2']), {
      type: 'verified',
      results: [
        { id: 'FR-01.AC-1', status: 'BLOCKED', issue: 'environment' },
        { id: 'FR-01.AC-2', status: 'BLOCKED', issue: 'method' },
      ],
    })
    expect(() => apply(s, { type: 'triaged' })).toThrow(/ask the user first/)
    const n = run(
      s,
      {
        type: 'resolved',
        acs: [{ id: 'FR-01.AC-2', method: 'e2e' }],
        dropped: ['FR-01.AC-1'],
        decision,
      },
      { type: 'triaged' }
    )
    expect(n.phase).toBe('IMPLEMENT')
    expect(n.acs).toMatchObject([{ id: 'FR-01.AC-2', method: 'e2e', status: 'PENDING' }])
  })

  it('handles an implementer that only reports issues', () => {
    const s = run(started(['FR-01.AC-1', 'e2e']), { type: 'triaged' })
    expect(() => apply(s, { type: 'implemented' })).toThrow(/"commit" is required/)
    const n = apply(s, {
      type: 'implemented',
      issues: [{ id: 'FR-01.AC-1', issue: 'ac-spec', note: 'contradicts FR-04' }],
    })
    expect(n.phase).toBe('TRIAGE')
  })
})

describe('closing', () => {
  it('returns rejected ACs to triage', () => {
    const s = run(
      started(['FR-01.AC-1']),
      { type: 'verified', results: [{ id: 'FR-01.AC-1', status: 'PASS' }] },
      {
        type: 'rejected',
        issues: [{ id: 'FR-01.AC-1', issue: 'implementation', note: 'wrong label' }],
        decision,
      }
    )
    expect(s.phase).toBe('TRIAGE')
    expect(statusOf(s, 'FR-01.AC-1')).toBe('FAIL')
  })
})
