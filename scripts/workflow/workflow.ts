// ac-workflow as a state machine. Pure: no agents, files or git (see cli.ts for those).
// The skill proposes events; this module decides the next phase, so no phase can be skipped.

export type Phase =
  | 'SPEC'
  | 'AC'
  | 'BASELINE'
  | 'IMPLEMENT'
  | 'CHECK'
  | 'VERIFY'
  | 'TRIAGE'
  | 'CLOSE'
  | 'DONE'
  | 'BLOCKED'

// manual: checked by the verifier agent in VERIFY; e2e/unit: checked by the test run in CHECK.
export type Method = 'manual' | 'e2e' | 'unit'
export type Status = 'PENDING' | 'PASS' | 'FAIL' | 'BLOCKED'
export type Issue = 'implementation' | 'ac-spec' | 'method' | 'environment'

export type Ac = { id: string; method: Method; status: Status; issue?: Issue; note?: string }

export type State = {
  slug: string
  phase: Phase
  iteration: number
  maxIterations: number
  specDir?: string
  acFile?: string
  candidateCommit?: string
  checks?: 'green' | 'red'
  checksNote?: string
  acs: Ac[]
}

export type VerifyResult = {
  id: string
  status: 'PASS' | 'FAIL' | 'BLOCKED'
  issue?: Issue
  note?: string
}
export type IssueReport = { id: string; issue: Issue; note?: string }

// `decision` is the user's answer, quoted; events that carry it are the gates.
export type WorkflowEvent =
  | { type: 'spec-ready'; specDir: string }
  | {
      type: 'ac-approved'
      acFile: string
      acs: { id: string; method: Method }[]
      removed?: string[]
      decision: string
    }
  | { type: 'verified'; commit?: string; results: VerifyResult[] }
  | { type: 'triaged' }
  | {
      type: 'resolved'
      acs?: { id: string; method?: Method; issue?: 'implementation' | 'ac-spec' }[]
      dropped?: string[]
      decision: string
    }
  | { type: 'implemented'; commit?: string; issues?: IssueReport[] }
  | { type: 'checked'; ok: boolean; passed?: string[]; note?: string }
  | { type: 'accepted'; decision: string }
  | { type: 'rejected'; issues: IssueReport[]; decision: string }
  | { type: 'resumed'; extraIterations: number; decision: string }

const ALLOWED: Record<WorkflowEvent['type'], Phase[]> = {
  'spec-ready': ['SPEC'],
  'ac-approved': ['AC'],
  verified: ['BASELINE', 'VERIFY'],
  triaged: ['TRIAGE'],
  resolved: ['TRIAGE'],
  implemented: ['IMPLEMENT'],
  checked: ['CHECK'],
  accepted: ['CLOSE'],
  rejected: ['CLOSE'],
  resumed: ['BLOCKED'],
}

const AC_ID = /^[A-Z]+-\d+\.AC-\d+$/
const ISSUES: Issue[] = ['implementation', 'ac-spec', 'method', 'environment']
const METHODS: Method[] = ['manual', 'e2e', 'unit']

const requirementOf = (acId: string) => acId.split('.')[0]

export const initialState = (slug: string, maxIterations = 3): State => ({
  slug,
  phase: 'SPEC',
  iteration: 0,
  maxIterations,
  acs: [],
})

// ACs the implementer has to work on now.
export const workItems = (s: State): Ac[] =>
  s.acs.filter(
    (ac) =>
      (ac.status === 'FAIL' && ac.issue === 'implementation') ||
      (ac.status === 'PENDING' && ac.method !== 'manual')
  )

// ACs the verifier has to check now.
export const toVerify = (s: State): Ac[] =>
  s.acs.filter((ac) => ac.method === 'manual' && ac.status === 'PENDING')

const allPass = (s: State) => s.acs.length > 0 && s.acs.every((ac) => ac.status === 'PASS')

// Next phase when nothing is left to do in the current one.
function settle(s: State): State {
  if (s.checks === 'red') return { ...s, phase: 'TRIAGE' }
  if (toVerify(s).length > 0) return { ...s, phase: s.iteration === 0 ? 'BASELINE' : 'VERIFY' }
  return { ...s, phase: allPass(s) ? 'CLOSE' : 'TRIAGE' }
}

function startIteration(s: State): State {
  return s.iteration >= s.maxIterations
    ? { ...s, phase: 'BLOCKED' }
    : { ...s, phase: 'IMPLEMENT', iteration: s.iteration + 1 }
}

function assertKnown(s: State, ids: string[]) {
  const unknown = ids.filter((id) => !s.acs.some((ac) => ac.id === id))
  if (unknown.length) throw new Error(`unknown AC: ${unknown.join(', ')}`)
  const duplicated = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (duplicated.length) throw new Error(`duplicated AC: ${duplicated.join(', ')}`)
}

function assertIssue(id: string, issue: Issue | undefined) {
  if (!issue || !ISSUES.includes(issue)) {
    throw new Error(`${id} needs an issue class: ${ISSUES.join(', ')}`)
  }
}

const update = (s: State, id: string, patch: Partial<Ac>): State => ({
  ...s,
  acs: s.acs.map((ac) => (ac.id === id ? { ...ac, ...patch } : ac)),
})

const reportIssue = (s: State, r: IssueReport): State =>
  update(s, r.id, {
    status: r.issue === 'implementation' ? 'FAIL' : 'BLOCKED',
    issue: r.issue,
    note: r.note,
  })

const RESET: Partial<Ac> = { status: 'PENDING', issue: undefined, note: undefined }

export function apply(s: State, e: WorkflowEvent): State {
  const phases = ALLOWED[e.type]
  if (!phases) throw new Error(`unknown event: ${(e as { type: string }).type}`)
  if (!phases.includes(s.phase)) {
    throw new Error(
      `event "${e.type}" is not allowed in phase ${s.phase} (only: ${phases.join(', ')})`
    )
  }
  if (GATES.includes(e.type) && !('decision' in e && e.decision?.trim())) {
    throw new Error(`event "${e.type}" is a gate: "decision" must quote the user's answer`)
  }

  switch (e.type) {
    case 'spec-ready':
      return { ...s, phase: 'AC', specDir: e.specDir }

    case 'ac-approved': {
      const ids = e.acs.map((ac) => ac.id)
      const bad = e.acs.filter((ac) => !AC_ID.test(ac.id) || !METHODS.includes(ac.method))
      if (bad.length) throw new Error(`invalid AC: ${bad.map((ac) => ac.id).join(', ')}`)
      if (new Set(ids).size !== ids.length) throw new Error('duplicated AC ids')
      const removed = e.removed ?? []
      // Coming back from triage: every questioned AC must be rewritten or removed.
      const unanswered = s.acs.filter(
        (ac) => ac.issue === 'ac-spec' && !ids.includes(ac.id) && !removed.includes(ac.id)
      )
      if (unanswered.length) {
        throw new Error(`still unresolved: ${unanswered.map((ac) => ac.id).join(', ')}`)
      }
      const kept = s.acs.filter((ac) => !ids.includes(ac.id) && !removed.includes(ac.id))
      const acs = [
        ...kept,
        ...e.acs.map(({ id, method }): Ac => ({ id, method, status: 'PENDING' })),
      ]
      if (acs.length === 0) throw new Error('at least one AC is required')
      return settle({ ...s, acFile: e.acFile, acs })
    }

    case 'verified': {
      const ids = e.results.map((r) => r.id)
      assertKnown(s, ids)
      const missing = toVerify(s).filter((ac) => !ids.includes(ac.id))
      if (missing.length)
        throw new Error(`missing results: ${missing.map((ac) => ac.id).join(', ')}`)
      const notManual = s.acs.filter((ac) => ids.includes(ac.id) && ac.method !== 'manual')
      if (notManual.length) {
        throw new Error(`not verified manually: ${notManual.map((ac) => ac.id).join(', ')}`)
      }
      if (s.phase === 'VERIFY' && s.candidateCommit && e.commit !== s.candidateCommit) {
        throw new Error(`verified commit ${e.commit} is not the candidate ${s.candidateCommit}`)
      }
      let n = s
      for (const r of e.results) {
        if (r.status !== 'PASS') assertIssue(r.id, r.issue)
        n = update(n, r.id, {
          status: r.status,
          issue: r.status === 'PASS' ? undefined : r.issue,
          note: r.note,
        })
      }
      return settle(n)
    }

    case 'triaged': {
      if (s.acs.some((ac) => ac.issue === 'ac-spec')) return { ...s, phase: 'AC' }
      const unresolved = s.acs.filter((ac) => ac.issue === 'environment' || ac.issue === 'method')
      if (unresolved.length) {
        throw new Error(
          `ask the user first ("resolved"): ${unresolved.map((ac) => ac.id).join(', ')}`
        )
      }
      if (s.checks === 'red' || workItems(s).length > 0) return startIteration(s)
      return settle(s)
    }

    case 'resolved': {
      const acs = e.acs ?? []
      const dropped = e.dropped ?? []
      assertKnown(s, [...acs.map((ac) => ac.id), ...dropped])
      let n: State = { ...s, acs: s.acs.filter((ac) => !dropped.includes(ac.id)) }
      if (n.acs.length === 0) throw new Error('at least one AC is required')
      for (const ac of acs) {
        if (ac.method && !METHODS.includes(ac.method))
          throw new Error(`invalid method: ${ac.method}`)
        n = update(n, ac.id, { ...RESET, ...(ac.method && { method: ac.method }) })
        if (ac.issue) n = reportIssue(n, { id: ac.id, issue: ac.issue })
      }
      return n
    }

    case 'implemented': {
      const issues = e.issues ?? []
      assertKnown(
        s,
        issues.map((r) => r.id)
      )
      for (const r of issues) assertIssue(r.id, r.issue)
      const done = workItems(s).filter((ac) => !issues.some((r) => r.id === ac.id))
      if (!e.commit && (done.length > 0 || issues.length === 0)) {
        throw new Error('"commit" is required unless every work item is reported as an issue')
      }
      let n = s
      for (const r of issues) n = reportIssue(n, r)
      if (!e.commit) return { ...n, phase: 'TRIAGE' }
      for (const ac of done) n = update(n, ac.id, RESET)
      // Regression: a changed requirement invalidates its earlier manual results.
      const touched = new Set(done.map((ac) => requirementOf(ac.id)))
      for (const ac of n.acs) {
        if (ac.method === 'manual' && ac.status === 'PASS' && touched.has(requirementOf(ac.id))) {
          n = update(n, ac.id, RESET)
        }
      }
      return {
        ...n,
        phase: 'CHECK',
        candidateCommit: e.commit,
        checks: undefined,
        checksNote: undefined,
      }
    }

    case 'checked': {
      if (!e.ok) return startIteration({ ...s, checks: 'red', checksNote: e.note })
      const passed = e.passed ?? []
      assertKnown(s, passed)
      const manual = s.acs.filter((ac) => passed.includes(ac.id) && ac.method === 'manual')
      if (manual.length) {
        throw new Error(`only the verifier can pass: ${manual.map((ac) => ac.id).join(', ')}`)
      }
      let n: State = { ...s, checks: 'green', checksNote: undefined }
      for (const ac of workItems(s)) {
        n = passed.includes(ac.id)
          ? update(n, ac.id, { status: 'PASS', issue: undefined, note: undefined })
          : reportIssue(n, {
              id: ac.id,
              issue: 'implementation',
              note: 'no passing test for this AC',
            })
      }
      return settle(n)
    }

    case 'accepted':
      return { ...s, phase: 'DONE' }

    case 'rejected': {
      if (!e.issues?.length) throw new Error('"issues" must say what was rejected')
      assertKnown(
        s,
        e.issues.map((r) => r.id)
      )
      let n: State = { ...s, phase: 'TRIAGE' }
      for (const r of e.issues) {
        assertIssue(r.id, r.issue)
        n = reportIssue(n, r)
      }
      return n
    }

    case 'resumed': {
      if (!Number.isInteger(e.extraIterations) || e.extraIterations < 1) {
        throw new Error('"extraIterations" must be a positive integer')
      }
      return { ...s, phase: 'TRIAGE', maxIterations: s.maxIterations + e.extraIterations }
    }
  }
}

// Events that need the user's decision: G2/G4 ac-approved, G4 resolved, G5 accepted/rejected.
export const GATES: WorkflowEvent['type'][] = [
  'ac-approved',
  'resolved',
  'accepted',
  'rejected',
  'resumed',
]
