// Claude Code PostToolUse hook (matcher: Edit|Write|MultiEdit).
// Reads the hook payload from stdin and formats only the edited file.
// Never blocks: always exits 0, so a formatting problem cannot stop the session.
import { formatIfSafe } from './prettier-safe.mjs'

let input = ''
for await (const chunk of process.stdin) input += chunk

try {
  const payload = JSON.parse(input || '{}')
  const filePath = payload?.tool_input?.file_path
  if (filePath) {
    const result = await formatIfSafe(filePath)
    const reason = result.reason ? ` (${result.reason})` : ''
    console.error(`[prettier-hook] ${filePath}: ${result.status}${reason}`)
  }
} catch (error) {
  console.error(`[prettier-hook] skipped: ${error.message}`)
}
