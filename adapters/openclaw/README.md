# Whisper for OpenClaw

Give an OpenClaw agent a real, routable, verifiable Whisper network identity - and, with a key,
source-bind its egress to a Whisper `/128`.

<!-- STATUS -->
> **Status: ⚪ Staged** - no one-command registry install yet; the adapter's REAL add-step (a config snippet or a manual UI step) is shipped and documented in the channel's README. Rolling out one-command installs channel by channel. Rebuilt against the real openclaw/plugin-sdk and inspector-clean; publish to ClawHub (registry account required) is the remaining step.
<!-- /STATUS -->

## Add it

Once published, `clawhub install whisper`. Until then, install from this directory:

```
npm install
npm run plugin:build          # tsc -> dist/, then generates openclaw.plugin.json
openclaw plugins install .    # load it into OpenClaw
```

**Prerequisite:** the `whisper` CLI on your PATH (`curl -fsSL https://get.whisper.online | sh`).

## Two-tier (auth optional)

- **No key:** the `whisper_verify` / `whisper_rdap` tools verify whether any address or hostname is
  a real Whisper agent, and whose.
- **With `WHISPER_API_KEY`** (or `whisper login`): the full control plane (`whisper_register`,
  `whisper_list`, `whisper_policy`, `whisper_logs`, `whisper_revoke`, `whisper_egress_config`)
  unlocks, and the plugin brings the runtime's egress up through your `/128` on first use.

## How it works

Built against the real OpenClaw Plugin SDK (`openclaw/plugin-sdk`), the plugin declares the eight
Whisper tools as a synchronous static list via `defineToolPlugin` and forwards each call to
`whisper mcp` - one mechanism, no re-implemented protocol. The keyed tools return a clear
"needs a key" message from the CLI when no credential resolves. On the first control-plane call it
best-effort brings egress up (`whisper connect --ensure`, idempotent, non-blocking).

The generated `openclaw.plugin.json` (from `openclaw plugins build`) is committed; the plugin
passes `plugin-inspector check --real-sdk` with zero findings and registers all eight tools.

## Build

```
npm install
npm run plugin:build     # tsc -> dist/ + regenerate openclaw.plugin.json
```

## Prove the egress

```
whisper run curl -s https://api64.ipify.org    # prints the agent's /128
dig -x <that /128>                              # reverse-DNS -> the agent's Whisper hostname
```

Learn more: https://whisper.online
