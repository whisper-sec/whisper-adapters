# Whisper for Hermes (Nous Research)

Give a Hermes agent a real, routable, verifiable Whisper network identity - and, with a key,
source-bind its host egress to a Whisper `/128`.

<!-- STATUS -->
> **Status: ⚪ Staged** - planned; not yet published to its own registry, so the one-liner below will not work until that channel is validated and published. Rolling out. Publishing to whisper-sec/whisper-hermes after a live-Hermes e2e; the MCP recipe works today.
<!-- /STATUS -->

## Install - native plugin (one line)

```
hermes plugins install whisper-sec/whisper-hermes --enable
```

Then restart Hermes.

## Install - MCP recipe (no plugin)

Hermes speaks MCP natively. Add the block from [`config-recipe.yaml`](./config-recipe.yaml) to
`~/.hermes/config.yaml` under `mcp_servers` and restart - Hermes auto-registers each tool as
`mcp_whisper_<tool>`:

```yaml
mcp_servers:
  whisper:
    command: whisper
    args: ["mcp"]
    transport: stdio
```

**Prerequisite (both paths):** the `whisper` CLI on your PATH
(`curl -fsSL https://get.whisper.online | sh`).

## Two-tier (auth optional)

- **No key:** `whisper_verify` / `whisper_rdap` - verify whether any address or hostname is a real
  Whisper agent, and whose.
- **With `WHISPER_API_KEY`** (or `whisper login`): the full control plane (`whisper_register`,
  `whisper_list`, `whisper_policy`, `whisper_logs`, `whisper_revoke`, `whisper_egress_config`),
  and the plugin brings host egress up through your `/128` at load.

## How it works

`schemas.py` mirrors the live `whisper mcp` tool list (so the surface tracks your key state), and
`tools.py` forwards each call to the CLI's MCP server via `_bridge.py` - one mechanism, no
re-implemented protocol. Egress is `whisper connect --ensure` (idempotent, non-blocking).

## Prove the egress

```
whisper run curl -s https://api64.ipify.org    # prints the agent's /128
dig -x <that /128>                              # reverse-DNS -> the agent's Whisper hostname
```

Learn more: https://whisper.online
