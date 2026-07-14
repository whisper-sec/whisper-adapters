# Whisper for OpenCode

Give an OpenCode agent a real, routable, verifiable Whisper network identity.

<!-- STATUS -->
> **Status: ⚪ Staged** - no one-command registry install yet; the adapter's REAL add-step (a config snippet or a manual UI step) is shipped and documented in the channel's README. Rolling out one-command installs channel by channel. The native MCP snippet in opencode.json works today (8 tools, egress proven); the npm @whisper/opencode plugin is fixed and pending publish.
<!-- /STATUS -->

## Add it - native MCP (works today, zero code)

OpenCode speaks MCP natively. Add the `whisper mcp` server directly to your `opencode.json` - this
is the zero-config path and works today (8 tools with a key, `/128` egress proven):

```json
{
  "mcp": {
    "whisper": { "type": "local", "command": ["whisper", "mcp"], "enabled": true }
  }
}
```

**Prerequisite:** the `whisper` CLI on your PATH (`curl -fsSL https://get.whisper.online | sh`).

## Native plugin (staged)

The `@whisper/opencode` plugin adds the same tools plus an egress lifecycle hook. It is fixed and
pending an npm publish; once published, add it to your project's `opencode.json`:

```json
{
  "plugin": ["@whisper/opencode"]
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
