import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  describe as describeWorktree,
  isValidSlug,
  parseWorktrees,
  pickPort,
  readConfig,
  removeTree,
  renderEnv,
  upperDrive,
} from './lib.mjs'

const tmp: string[] = []
const makeTmp = () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'wt-test-'))
  tmp.push(dir)
  return dir
}
afterEach(() => tmp.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })))

describe('isValidSlug', () => {
  it.each(['lista', 'ulubione-lista', 'a1'])('accepts %s', (s) => expect(isValidSlug(s)).toBe(true))
  it.each(['', '-a', '../x', 'A', 'a/b', 'a b', undefined])('rejects %s', (s) =>
    expect(isValidSlug(s)).toBe(false)
  )
})

describe('pickPort', () => {
  it('starts above the range Next falls back to', () => expect(pickPort([3000, 3001])).toBe(3101))
  it('fills the lowest gap', () => expect(pickPort([3101, 3103])).toBe(3102))
  it('fails when every slot is taken', () => {
    const all = Array.from({ length: 20 }, (_, i) => 3101 + i)
    expect(() => pickPort(all)).toThrow(/no free port/)
  })
})

describe('renderEnv', () => {
  const example =
    'DATABASE_URL="file:./other.db"\r\nSESSION_SECRET="placeholder"\r\nPAYMENT_MOCK_MODE="normal"\r\n'
  const env = renderEnv(example, describeWorktree('demo', 3101), 'a$&b')

  it('points the app, links and tests at the worktree port', () => {
    expect(env).toContain('PORT="3101"')
    expect(env).toContain('NEXT_PUBLIC_BASE_URL="http://localhost:3101"')
    expect(env).toContain('PLAYWRIGHT_BASE_URL="http://localhost:3101"')
  })
  it('always uses the database inside the worktree', () => {
    expect(env).toContain('DATABASE_URL="file:./workshop.db"')
    expect(env).not.toContain('other.db')
  })
  it('replaces the secret literally and keeps other variables', () => {
    expect(env).toContain('SESSION_SECRET="a$&b"')
    expect(env).not.toContain('placeholder')
    expect(env).toContain('PAYMENT_MOCK_MODE="normal"')
  })
})

describe('parseWorktrees', () => {
  it('reads branches, detached heads and locked entries', () => {
    const out = [
      'worktree C:/repo\nHEAD abc\nbranch refs/heads/main',
      'worktree C:/repo/.claude/worktrees/x\nHEAD def\nbranch refs/heads/feature/x\nlocked by wt',
      'worktree C:/repo/y\nHEAD 123\ndetached\n',
    ].join('\n\n')
    expect(parseWorktrees(out).map((w) => w.branch)).toEqual(['main', 'feature/x', '(detached)'])
  })
})

describe('readConfig', () => {
  it('returns null outside a managed worktree', () => expect(readConfig(makeTmp())).toBeNull())
})

describe('removeTree', () => {
  it('keeps the target of a nested junction', () => {
    const dir = makeTmp()
    const target = path.join(dir, 'main', 'node_modules')
    const worktree = path.join(dir, 'worktree')
    mkdirSync(target, { recursive: true })
    writeFileSync(path.join(target, 'pkg.txt'), 'data')
    mkdirSync(path.join(worktree, '.next', 'dev'), { recursive: true })
    symlinkSync(target, path.join(worktree, '.next', 'dev', 'node_modules'), 'junction')

    removeTree(worktree)

    expect(existsSync(worktree)).toBe(false)
    expect(existsSync(path.join(target, 'pkg.txt'))).toBe(true)
  })
})

describe('upperDrive', () => {
  it.each([
    ['c:\\Projects\\shop', 'C:\\Projects\\shop'],
    ['C:\\Projects\\shop', 'C:\\Projects\\shop'],
    ['d:/x/c:', 'D:/x/c:'],
    ['/home/c:', '/home/c:'],
  ])('%s -> %s', (input, expected) => expect(upperDrive(input)).toBe(expected))
})
