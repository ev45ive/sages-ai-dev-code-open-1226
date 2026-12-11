// Formats a single file with Prettier, but only when that is safe:
// - the file is inside the repo and has a supported extension,
// - the file is not ignored by .prettierignore,
// - the file is either new, or already Prettier-clean in HEAD. Legacy files that
//   are not clean yet are skipped, so unrelated lines are not reformatted.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import * as prettier from 'prettier'

const EXTENSIONS = new Set(['.ts', '.tsx', '.html', '.css'])
const ROOT = process.cwd()

function headVersion(relPath) {
  try {
    return execFileSync('git', ['show', `HEAD:${relPath}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    return null // not tracked in HEAD: a new file
  }
}

/**
 * @param {string} filePath absolute or repo-relative path
 * @returns {Promise<{ status: 'formatted' | 'unchanged' | 'skipped', reason?: string }>}
 */
export async function formatIfSafe(filePath) {
  const abs = path.resolve(ROOT, filePath)
  const rel = path.relative(ROOT, abs).split(path.sep).join('/')

  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return { status: 'skipped', reason: 'outside repo' }
  }
  if (!EXTENSIONS.has(path.extname(abs))) {
    return { status: 'skipped', reason: 'unsupported extension' }
  }
  if (!existsSync(abs)) {
    return { status: 'skipped', reason: 'file missing' }
  }

  const info = await prettier.getFileInfo(abs, { ignorePath: '.prettierignore' })
  if (info.ignored) {
    return { status: 'skipped', reason: 'ignored by .prettierignore' }
  }

  const config = await prettier.resolveConfig(abs)
  const head = headVersion(rel)
  if (head !== null && !(await prettier.check(head, { ...config, filepath: abs }))) {
    return { status: 'skipped', reason: 'legacy file, not Prettier-clean in HEAD' }
  }

  const source = readFileSync(abs, 'utf8')
  const formatted = await prettier.format(source, { ...config, filepath: abs })
  if (formatted === source) {
    return { status: 'unchanged' }
  }
  writeFileSync(abs, formatted)
  return { status: 'formatted' }
}
