// `npm run dev`: starts `next dev` on the port of the current worktree (.worktree.json).
// Next does not read PORT from .env for this, it would silently pick 3001 instead.
// In the main checkout there is no .worktree.json and this is a plain `next dev`.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { readConfig, upperDrive } from './lib.mjs'

const root = upperDrive(process.cwd())
const next = createRequire(path.join(root, 'package.json')).resolve('next/dist/bin/next')
const config = readConfig(root)

const child = spawn(process.execPath, [next, 'dev', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: config ? { ...process.env, PORT: String(config.port) } : process.env,
})
child.on('exit', (code) => process.exit(code ?? 1))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
