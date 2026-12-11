// `npm run test:unit`: runs Vitest from a path with an upper-case drive letter (see upperDrive).
// Arguments go straight to Vitest, e.g. `npm run test:unit -- lib/x.test.ts -t "FR-01.AC-1"`.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { upperDrive } from './lib.mjs'

const root = upperDrive(process.cwd())
// vitest.mjs (the bin) is not in the package exports, so resolve it next to package.json.
const pkg = createRequire(path.join(root, 'package.json')).resolve('vitest/package.json')
const vitest = path.join(path.dirname(pkg), 'vitest.mjs')

const child = spawn(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
})
child.on('exit', (code) => process.exit(code ?? 1))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
