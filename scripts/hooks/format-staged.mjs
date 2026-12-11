// lint-staged entry point: receives staged file paths as arguments.
// Same safety rules as the Claude hook (see prettier-safe.mjs).
import { formatIfSafe } from './prettier-safe.mjs'

for (const file of process.argv.slice(2)) {
  const result = await formatIfSafe(file)
  const reason = result.reason ? ` (${result.reason})` : ''
  console.log(`[prettier-staged] ${file}: ${result.status}${reason}`)
}
