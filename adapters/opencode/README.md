# Whisper for OpenCode

Give an OpenCode agent a real, routable, verifiable Whisper network identity.

<!-- STATUS -->
> **Status: ⚪ Staged** - planned; not yet published to its own registry, so the one-liner below will not work until that channel is validated and published. Rolling out. Publishing npm @whisper/opencode after a live-OpenCode e2e; the native MCP snippet works today.
<!-- /STATUS -->

## Install (one line)

Add the plugin to your project's `opencode.json`:

```json
{
  "plugin": ["@whisper/opencode"]
}
```

**Prerequisite:** the `whisper` CLI on your PATH (`curl -fsSL https://get.whisper.online | sh`).

## Zero-code alternative (native MCP)

OpenCode speaks MCP natively - if you only want the tools (no egress lifecycle), skip the plugin
and add the server directly to `opencode.json`:

```json
{
  "mcp": {
    "whisper": { "type": "local", "command": ["whisper", "mcp"], "enabled": true }
  }
}
```

## Two-tier (auth optional)

- **No key:** the `whisper_verify` / `whisper_rdap` tools work - check whether any address or
  hostname is a real Whisper agent, and whose.
- **With `WHISPER_API_KEY`** (or `whisper login`): the full control plane (`whisper_register`,
  `whisper_list`, `whisper_policy`, `whisper_logs`, `whisper_revoke`, `whisper_egress_config`)
  unlocks, and the plugin brings this session's egress up through your `/128` on start.

## Prove the egress

```
whisper run curl -s https://api64.ipify.org    # prints the agent's /128
dig -x <that /128>                              # reverse-DNS -> the agent's Whisper hostname
```

Learn more: https://whisper.online
