// Pure helpers for the worktree CLI (wt.mjs) and the dev server launcher (dev.mjs).
import { existsSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'

export const CONFIG_FILE = '.worktree.json'
export const WORKTREES_DIR = '.claude/worktrees'
export const DEFAULT_URL = 'http://localhost:3000'

// 3000 and up is where Next falls back to when 3000 is taken, so worktrees start well above it.
const BASE_PORT = 3100
const MAX_SLOTS = 20

export const isValidSlug = (slug) => /^[a-z0-9][a-z0-9-]*$/.test(slug ?? '')

/** Lowest free port for a new worktree. `taken` holds ports of existing worktrees and listeners. */
export function pickPort(taken) {
  for (let slot = 1; slot <= MAX_SLOTS; slot++) {
    const port = BASE_PORT + slot
    if (!taken.includes(port)) return port
  }
  throw new Error(`no free port in ${BASE_PORT + 1}-${BASE_PORT + MAX_SLOTS}`)
}

export const describe = (slug, port) => ({
  slug,
  branch: `feature/${slug}`,
  port,
  baseUrl: `http://localhost:${port}`,
})

/** Config of the worktree rooted at `dir`, or null in the main checkout. */
export function readConfig(dir) {
  const file = path.join(dir, CONFIG_FILE)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
}

/**
 * Text of the worktree's .env, built from .env.example. Never from the main .env: a copied
 * port or database path would point the worktree at the main app.
 */
export function renderEnv(example, { port, baseUrl }, secret) {
  const values = {
    DATABASE_URL: 'file:./workshop.db',
    WORKSHOP_MODE: 'true',
    SESSION_SECRET: secret,
    PORT: String(port),
    NEXT_PUBLIC_BASE_URL: baseUrl,
    PLAYWRIGHT_BASE_URL: baseUrl,
  }
  let text = example.replaceAll('\r\n', '\n').trimEnd()
  for (const [key, value] of Object.entries(values)) {
    const line = `${key}="${value}"`
    const pattern = new RegExp(`^${key}=.*$`, 'm')
    text = pattern.test(text) ? text.replace(pattern, () => line) : `${text}\n${line}`
  }
  return text + '\n'
}

/**
 * Parses `git worktree list --porcelain`. The first entry is always the main checkout.
 * @param {string} porcelain
 */
export function parseWorktrees(porcelain) {
  return porcelain
    .replaceAll('\r\n', '\n')
    .split('\n\n')
    .filter((block) => block.trim())
    .map((block) => {
      const field = (name) => block.match(new RegExp(`^${name} (.*)$`, 'm'))?.[1]
      return {
        dir: path.resolve(field('worktree')),
        branch: field('branch')?.replace('refs/heads/', '') ?? '(detached)',
      }
    })
}

/**
 * Deletes a directory without following links. Do not replace with `git worktree remove`:
 * on Windows it follows junctions, and Turbopack puts junctions to the main node_modules in .next.
 */
export const removeTree = (dir) =>
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })

/**
 * Windows drive letter in upper case. VS Code terminals often start in c:\ and tools then load the
 * same files under two paths: Turbopack multiplies CSS workers until memory runs out, Vitest loads
 * itself twice and runs no tests.
 * @param {string} dir
 */
export const upperDrive = (dir) => dir.replace(/^[a-z]:/, (drive) => drive.toUpperCase())
