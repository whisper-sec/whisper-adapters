# Whisper for OpenClaw

Give an OpenClaw agent a real, routable, verifiable Whisper network identity - and, with a key,
source-bind its egress to a Whisper `/128`.

<!-- STATUS -->
> **Status: ⚪ Staged** - planned; not yet published to its own registry, so the one-liner below will not work until that channel is validated and published. Rolling out. Publishing to ClawHub (registry account required) after a live-runtime e2e.
<!-- /STATUS -->

## Install (one line)

```
clawhub install whisper
```

(Or install from npm / drop into `~/.openclaw/plugins/`.)

**Prerequisite:** the `whisper` CLI on your PATH (`curl -fsSL https://get.whisper.online | sh`).

## Two-tier (auth optional)

- **No key:** registers the `whisper_verify` / `whisper_rdap` tools - verify whether any address
  or hostname is a real Whisper agent, and whose.
- **With `WHISPER_API_KEY`** (or `whisper login`): registers the full control plane
  (`whisper_register`, `whisper_list`, `whisper_policy`, `whisper_logs`, `whisper_revoke`,
  `whisper_egress_config`), and the plugin brings the runtime's egress up through your `/128` on
  session/agent start.

## How it works

The plugin discovers the live Whisper tool surface from `whisper mcp` and registers each tool via
the OpenClaw Plugin SDK - so the tools you see track your key state exactly, with no re-implemented
protocol. The egress hook shells `whisper connect --ensure` (idempotent, non-blocking).

## Build

```
npm install
npm run build     # tsc -> dist/
```

## Prove the egress

```
whisper run curl -s https://api64.ipify.org    # prints the agent's /128
dig -x <that /128>                              # reverse-DNS -> the agent's Whisper hostname
```

Learn more: https://whisper.online
