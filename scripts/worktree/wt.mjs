#!/usr/bin/env node
// Worktree per feature: own branch, port, .env and database, shared node_modules.
//
//   npm run -s wt -- new <slug> [--from <ref>]   create and prepare .claude/worktrees/<slug>
//   npm run -s wt -- list                        show worktrees, ports and running servers
//   npm run -s wt -- deps <slug>                 give the worktree its own node_modules
//   npm run -s wt -- rm <slug>                   delete the worktree, keep the branch
//
// node_modules is found by walking up from .claude/worktrees/<slug>, so nothing is linked or copied.
// Run `deps` before changing package-lock.json or prisma/schema.prisma in a worktree: otherwise
// `npm install` is incomplete and `prisma generate` overwrites the client of the main checkout.
import { execFileSync, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FORBIDDEN_DIR } from '../workflow/protected.mjs'
import {
  CONFIG_FILE,
  WORKTREES_DIR,
  describe,
  isValidSlug,
  parseWorktrees,
  pickPort,
  readConfig,
  removeTree,
  renderEnv,
} from './lib.mjs'

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const worktrees = () => parseWorktrees(git(scriptDir, 'worktree', 'list', '--porcelain'))
const mainDir = worktrees()[0].dir
const dirOf = (slug) => path.join(mainDir, WORKTREES_DIR, slug)

const samePath = (a, b) => path.relative(a, b) === ''
const isInside = (child, parent) => {
  const rel = path.relative(parent, child)
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))
}

const isListening = (port) =>
  new Promise((resolve) => {
    const socket = net.connect({ port, host: 'localhost' })
    const done = (result) => {
      socket.destroy()
      resolve(result)
    }
    socket.setTimeout(1000, () => done(false))
    socket.on('connect', () => done(true)).on('error', () => done(false))
  })

function step(name, command, args, options) {
  console.log(`[${name}]`)
  const result = spawnSync(command, args, { stdio: ['ignore', 'inherit', 'inherit'], ...options })
  if (result.status !== 0) throw new Error(`step "${name}" failed (exit ${result.status})`)
}

/** Existing worktree managed by this script, or an error. */
function requireWorktree(slug) {
  if (!isValidSlug(slug)) throw new Error(`invalid slug: ${slug ?? '(missing)'}`)
  const dir = dirOf(slug)
  const entry = worktrees().find((w) => samePath(w.dir, dir))
  if (!entry || !readConfig(dir)) throw new Error(`no worktree "${slug}" created by wt`)
  return { ...entry, config: readConfig(dir) }
}

// The worktree's own .env must win over variables of the calling shell, above all DATABASE_URL.
const worktreeEnv = (config) => ({
  ...process.env,
  DATABASE_URL: 'file:./workshop.db',
  WORKSHOP_MODE: 'true',
  PORT: String(config.port),
})

async function create(slug, from) {
  if (!isValidSlug(slug)) throw new Error(`invalid slug: ${slug ?? '(missing)'}`)
  const dir = dirOf(slug)
  if (existsSync(dir)) throw new Error(`already exists: ${dir}`)

  const taken = worktrees().flatMap((w) => readConfig(w.dir)?.port ?? [])
  let port = pickPort(taken)
  while (await isListening(port)) {
    taken.push(port)
    port = pickPort(taken)
  }
  const config = describe(slug, port)

  const branchExists =
    spawnSync('git', ['rev-parse', '--verify', '--quiet', `refs/heads/${config.branch}`], {
      cwd: mainDir,
    }).status === 0
  if (branchExists && from) {
    throw new Error(`branch ${config.branch} already exists, --from would be ignored`)
  }

  // The lock makes `git worktree remove` (also from VS Code) refuse: see removeTree in lib.mjs.
  step(
    'worktree',
    'git',
    ['worktree', 'add', '--no-checkout', '--lock', '--reason', 'use: npm run wt -- rm', dir].concat(
      branchExists ? [config.branch] : ['-b', config.branch, from ?? 'main']
    ),
    { cwd: mainDir }
  )
  writeFileSync(path.join(dir, CONFIG_FILE), JSON.stringify(config, null, 2) + '\n')
  // AI transcripts are tracked but sensitive: do not multiply them.
  git(dir, 'sparse-checkout', 'set', '--no-cone', '/*', `!/${FORBIDDEN_DIR}`)
  git(dir, 'checkout', '--quiet')

  writeFileSync(
    path.join(dir, '.env'),
    renderEnv(
      readFileSync(path.join(dir, '.env.example'), 'utf8'),
      config,
      randomBytes(32).toString('hex')
    )
  )

  const bin = (...parts) => path.join(mainDir, 'node_modules', ...parts)
  const options = { cwd: dir, env: worktreeEnv(config) }
  // .husky/_ is generated and ignored by git; without it git skips the hooks without a word.
  step('husky', process.execPath, [bin('husky', 'bin.js')], options)
  step('db push', process.execPath, [bin('prisma', 'build', 'index.js'), 'db', 'push'], options)
  step('seed', process.execPath, [bin('tsx', 'dist', 'cli.mjs'), 'prisma/seed.ts'], options)

  const differs = ['package-lock.json', 'prisma/schema.prisma'].filter((f) => {
    const read = (root) => readFileSync(path.join(root, f), 'utf8').replaceAll('\r\n', '\n')
    return read(dir) !== read(mainDir)
  })
  console.log(`\nready: ${dir}\nbranch: ${config.branch}\napp: ${config.baseUrl} (npm run dev)`)
  console.log(`open:  code "${dir}"`)
  if (differs.length) {
    console.log(`WARNING: ${differs.join(', ')} differs from main checkout, run: wt deps ${slug}`)
  }
}

async function list() {
  for (const { dir, branch } of worktrees()) {
    const config = readConfig(dir)
    const port = config?.port ?? (samePath(dir, mainDir) ? 3000 : null)
    const state =
      port === null ? 'not managed by wt' : `${port} ${(await isListening(port)) ? 'up' : 'down'}`
    const deps = existsSync(path.join(dir, 'node_modules', 'next')) ? 'own' : 'shared'
    console.log(`${branch.padEnd(32)} ${state.padEnd(18)} deps:${deps.padEnd(7)} ${dir}`)
  }
}

async function ownDeps(slug) {
  const { dir, config } = requireWorktree(slug)
  if (await isListening(config.port)) throw new Error(`stop the server on ${config.port} first`)
  const target = path.join(dir, 'node_modules')
  if (existsSync(path.join(target, 'next')))
    throw new Error('the worktree already has node_modules')

  console.log('[copy node_modules]')
  const source = path.join(mainDir, 'node_modules')
  if (process.platform === 'win32') {
    const flags = ['/E', '/XJ', '/MT:32', '/R:1', '/W:1', '/NFL', '/NDL', '/NJH', '/NJS', '/NP']
    const { status } = spawnSync('robocopy', [source, target, ...flags], { stdio: 'ignore' })
    if (status === null || status >= 8) throw new Error(`robocopy failed (exit ${status})`)
  } else {
    cpSync(source, target, { recursive: true, verbatimSymlinks: true })
  }

  const prisma = path.join(target, 'prisma', 'build', 'index.js')
  step('prisma generate', process.execPath, [prisma, 'generate'], {
    cwd: dir,
    env: worktreeEnv(config),
  })
  console.log('done. If package-lock.json changed, run npm install in the worktree.')
}

async function remove(slug) {
  const { dir, branch, config } = requireWorktree(slug)
  if (isInside(process.cwd(), dir) || isInside(scriptDir, dir))
    throw new Error('run this from the main checkout')
  if (await isListening(config.port)) throw new Error(`stop the server on ${config.port} first`)
  if (existsSync(path.join(dir, FORBIDDEN_DIR))) {
    throw new Error('the worktree contains AI session transcripts; move or delete them yourself')
  }
  const dirty = git(dir, 'status', '--porcelain')
  if (dirty) throw new Error(`uncommitted changes:\n${dirty}`)

  // Renaming fails while any program holds the directory, so nothing gets half-deleted.
  const trash = path.join(mainDir, WORKTREES_DIR, `.trash-${slug}`)
  try {
    renameSync(dir, trash)
  } catch (e) {
    throw new Error(`directory is in use (close its VS Code window and terminals): ${e.code}`)
  }

  const state = path.join(trash, '.workflow')
  if (existsSync(state)) {
    const archive = path.join(mainDir, '.workflow', `archive-${slug}-${Date.now()}`)
    mkdirSync(archive, { recursive: true })
    cpSync(state, archive, { recursive: true })
    console.log(`workflow state: ${archive}`)
  }
  removeTree(trash)
  git(mainDir, 'worktree', 'unlock', dir)
  git(mainDir, 'worktree', 'prune')
  console.log(`removed ${dir}\nkept branch ${branch}`)
}

const [command, slug, ...rest] = process.argv.slice(2)
try {
  if (command === 'new') {
    const i = rest.indexOf('--from')
    await create(slug, i >= 0 ? rest[i + 1] : undefined)
  } else if (command === 'list') await list()
  else if (command === 'deps') await ownDeps(slug)
  else if (command === 'rm') await remove(slug)
  else throw new Error('usage: new <slug> [--from <ref>] | list | deps <slug> | rm <slug>')
} catch (e) {
  console.error(`wt: ${e instanceof Error ? e.message : e}`)
  process.exitCode = 1
}
