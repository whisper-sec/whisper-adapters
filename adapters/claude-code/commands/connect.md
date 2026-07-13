---
description: "Provision a routable /128 and bring this project's egress up through it."
---

Provision a routable Whisper `/128` and bring this project's egress up through it, so the
workload's traffic sources from a real, verifiable network identity.

This is a **keyed** action (needs a Whisper API key). If the control tools are unavailable,
tell the user their key isn't set, and stop.

Do this:
1. Call `whisper_egress_config` (optionally pass `agent` to pin a specific identity). It returns
   the local proxy endpoints, the exact proxy env block, and the `whisper connect` / `whisper run`
   commands - the MCP server itself cannot hold a tunnel open, so the returned command must be run
   in the workload's shell.
2. Bring egress up by running the returned start command, typically:
   - `whisper connect` - brings up a local proxy bound to the agent's `/128` and holds it open, or
   - `whisper run <command>` - runs a single command with egress wired in.
3. Prove it sourced from the `/128`: `whisper run curl -s https://api64.ipify.org` should print the
   agent's `/128`; `dig -x <that /128>` should return the agent's Whisper hostname.
4. Report the agent name, the `/128`, the local proxy endpoint, and the verification result.

Keep it zero-config: if the user didn't pin an agent, use the project's default identity.
