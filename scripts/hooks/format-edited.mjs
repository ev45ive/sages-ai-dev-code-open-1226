// Claude Code PostToolUse hook (matcher: Edit|Write|MultiEdit).
// Formats the edited file with Prettier when it is safe (rules in prettier-safe.mjs).
//
// Input: one JSON object on stdin. This hook reads only tool_input.file_path.
// Common fields Claude Code sends (not used here): session_id, transcript_path,
// cwd, permission_mode, hook_event_name, tool_name, tool_use_id, tool_response,
// duration_ms (optional).
//
// Example payload for Write (values are illustrative):
//   {
//     "session_id": "abc123",
//     "transcript_path": "C:\\Users\\me\\.claude\\projects\\p\\session.jsonl",
//     "cwd": "C:\\Projects\\app",
//     "permission_mode": "default",
//     "hook_event_name": "PostToolUse",
//     "tool_name": "Write",
//     "tool_input": { "file_path": "C:\\Projects\\app\\lib\\x.ts", "content": "const a = 1\n" },
//     "tool_response": { "filePath": "C:\\Projects\\app\\lib\\x.ts", "type": "create" },
//     "tool_use_id": "toolu_01ABC123"
//   }
//
// Example tool_input for Edit:
//   { "file_path": "C:\\Projects\\app\\lib\\x.ts", "old_string": "a", "new_string": "b", "replace_all": false }
//
// MultiEdit is matched, but its tool_input schema was not in the reference we read.
// The hook expects file_path there; this is not verified.
//
// Empty stdin, or a payload without tool_input.file_path: nothing is formatted, no error.
//
// Exit codes and what the model sees:
//   0  Used always. Claude Code applies JSON on stdout; this hook prints none.
//      stderr on exit 0 is not sent to Claude. It appears only in the transcript
//      (verbose mode). The model therefore gets only the normal tool result
//      (e.g. "file created") and does not know the file was reformatted.
//   2  Not used. For PostToolUse it would show stderr to Claude, but the tool has
//      already run, so it cannot be undone.
//   other non-zero  Not used. The user sees a hook-failed notice. Documentation
//      does not say whether Claude sees stderr for PostToolUse.
//
// How the model behaves after a format:
//   The tool result is already in context, and the file on disk may differ from
//   what Claude last wrote. An Edit whose old_string matches only the pre-format
//   text fails, so Claude should Read the file again first. Edits to unrelated
//   regions are not affected.
//
// Possible change (not implemented): on exit 0 print
//   { "hookSpecificOutput": { "hookEventName": "PostToolUse",
//     "additionalContext": "<file> was reformatted; Read it before editing." } }
// so the model is told about the reformat.
import { formatIfSafe } from './prettier-safe.mjs'

let input = ''
for await (const chunk of process.stdin) input += chunk

try {
  const payload = JSON.parse(input || '{}')
  const filePath = payload?.tool_input?.file_path
  if (filePath) {
    const result = await formatIfSafe(filePath)
    const reason = result.reason ? ` (${result.reason})` : ''
    // Exit 0: this line is visible in the transcript only, not sent to Claude.
    console.error(`[prettier-hook] ${filePath}: ${result.status}${reason}`)
  }
} catch (error) {
  console.error(`[prettier-hook] skipped: ${error.message}`)
}
