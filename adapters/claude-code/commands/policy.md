---
description: "Read or set your DNS resolver policy (what your agents may resolve)."
---

Read or set your Whisper DNS resolver policy - what your agents are allowed to resolve.

Requested change (optional): **$ARGUMENTS**

This is a **keyed** action (needs a Whisper API key). If `whisper_policy` is unavailable, tell the
user their key isn't set, and stop.

Do this:
1. First call `whisper_policy` with **no arguments** to READ the current policy. Always show the
   user the current state before changing anything.
2. If the user asked for a change, call `whisper_policy` again with the relevant arguments:
   - `block`: a list of domain names to deny,
   - `allow`: a list of domain names to permit,
   - `default`: `allow` or `deny` (the action for names on no list).
   Change only what the user asked for; preserve the rest.
3. Read the policy back once more and confirm the new state.

Explain the effect in plain terms (e.g. "your agents can no longer resolve X"). Never widen or
narrow policy beyond what the user requested.
