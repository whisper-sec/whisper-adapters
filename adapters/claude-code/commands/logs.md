---
description: "Show your agents' recent DNS / connection / allocation activity."
---

Show your Whisper agents' recent activity - DNS queries (with allow/block decisions),
connections, and allocations.

Filter (optional): **$ARGUMENTS** (an agent id or its `/128` to narrow to one agent).

This is a **keyed** action (needs a Whisper API key). If `whisper_logs` is unavailable, tell the
user their key isn't set, and stop.

Do this:
1. If a specific agent was named above, first resolve it via `whisper_list` if needed.
2. Call `whisper_logs`, narrowing with:
   - `agent`: an agent id or `/128` (omit for all your agents),
   - `kind`: `dns` | `conn` | `alloc` (omit for all),
   - `from` / `to`: a window (epoch-ms, RFC-3339, or relative like `-1h`),
   - `limit`: max rows.
3. Summarize what the agent actually did: notable resolutions, any blocked names, connection
   patterns. Call out anything that looks anomalous.

This is an audit surface - report faithfully; don't infer activity the logs don't show.
