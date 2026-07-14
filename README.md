# Whisper agent-framework adapters

Whisper gives an AI agent a **real network identity**: a routable IPv6 `/128` it egresses from,
that reverse-DNS, RDAP, DANE and DNSSEC all resolve back to it - so any peer can verify *who* an
agent is, and an operator can govern *what* it may reach.

This repo makes Whisper **one native command away** in every major agent framework. One source of
truth, thin generated adapters - the same model that lets a good ruleset be everywhere at once,
applied to real infrastructure.

## What you can install right now

**🟢 Claude Code is live** - published here and end-to-end proven (the routable `/128` egress
works). Everything else is **rolling out**: the Gemini/Codex/Copilot manifests ship in this repo
and install from the GitHub URL but are still **in validation** (🟡), and the registry-published
channels (OpenClaw, Hermes, OpenCode, and the long-tail) are **planned** (⚪) - their one-liners
won't work until each is published and proven. **Read the Status column before you run a command.**

| Status | Framework | Install |
|---|---|---|
| 🟢 Live | **Claude Code** | `/plugin marketplace add whisper-sec/whisper-adapters` then `/plugin install whisper@whisper` |
| 🟡 Beta | **Gemini CLI** | `gemini extensions install https://github.com/whisper-sec/whisper-adapters` |
| 🟡 Beta | **Antigravity** | `agy plugin install https://github.com/whisper-sec/whisper-adapters` |
| 🟡 Beta | **OpenAI Codex** | `codex plugin marketplace add whisper-sec/whisper-adapters` then `codex plugin add whisper@whisper` |
| 🟡 Beta | **GitHub Copilot CLI** | `copilot plugin marketplace add whisper-sec/whisper-adapters` then `copilot plugin install whisper@whisper` |
| ⚪ Staged | **OpenClaw / ClawHub** | `clawhub install whisper` |
| ⚪ Staged | **Hermes** | `hermes plugins install whisper-sec/whisper-hermes --enable` |
| ⚪ Staged | **OpenCode** | add `"@whisper/opencode"` to the `plugin` array in `opencode.json` |
| ⚪ Staged | **Pi / Devin / Swival / Qoder** | see [`adapters/long-tail/`](adapters/long-tail/) |

🟢 Live · 🟡 Beta (in validation, may change) · ⚪ Staged (planned, not yet published). Each
adapter's own README carries its status badge + the copy-paste example. The full matrix is in
[`CHANNELS.md`](CHANNELS.md).

## Two-tier by design (auth is optional)

Every adapter follows the Robustness Principle: be liberal in what you accept.

- **No API key** → the keyless tools work for everyone: verify whether any address or hostname is
  a real Whisper agent (`whisper_verify`), and read its RDAP registration (`whisper_rdap`).
- **With a Whisper API key** (`WHISPER_API_KEY` in the client's environment, or `whisper login`) →
  the full control plane unlocks - mint a named agent and get its routable `/128`, list agents,
  set resolver policy, read logs, revoke, get the egress config - and the session can **egress
  from its `/128`**.

A keyless-only adapter would be half-baked; every adapter here delivers both halves.

## Prerequisite

The `whisper` CLI on your PATH - the adapters run `whisper mcp` (the tool surface) and, for
egress, `whisper connect`:

```
curl -fsSL https://get.whisper.online | sh
```

## Architecture - one source of truth, generated adapters

```
source/                     the ONLY thing you hand-edit
  whisper.json              canonical metadata: version, tools, commands, one-liners
  WHISPER.md                canonical agent context
  commands/*.md             canonical /whisper:* command bodies
  hooks/session-start-egress.sh   the two-tier egress hook
scripts/
  generate.mjs              emits every adapter from source/
  validate.mjs              structural checks (no framework install needed)
adapters/
  claude-code/  gemini/  codex/  copilot/  long-tail/     (generated)
  openclaw/  hermes/  opencode/                            (runtime code; context + version synced)
```

Regenerate everything and validate:

```
node scripts/generate.mjs
node scripts/validate.mjs
```

Add a framework = add one emitter in `generate.mjs`. Change a tool description or bump the version
= edit `source/whisper.json` and re-run. Nothing downstream is hand-maintained twice.

## The tools

| Tool | Tier | What it does |
|---|---|---|
| `whisper_verify` | keyless | Is `<address\|fqdn>` a real Whisper agent, and whose? (reverse-DNS + DANE + DNSSEC + JWS) |
| `whisper_rdap` | keyless | RDAP for a Whisper `/128` - who operates the identity |
| `whisper_register` | with key | Mint a named agent: a name in, a routable `/128` + DNS name out |
| `whisper_list` | with key | Your agents (name, `/128`, DNS name, state) |
| `whisper_policy` | with key | Read or set your DNS resolver policy |
| `whisper_logs` | with key | Recent per-agent DNS / connection / allocation activity |
| `whisper_revoke` | with key | Tear an agent down (irreversible) |
| `whisper_egress_config` | with key | Ready-to-run proxy/env config to egress from an agent's `/128` |

## Security

This repo is the **public client surface only** - no API keys, no credentials, no internal
infrastructure. Every adapter simply launches the `whisper` CLI (`whisper mcp` for tools,
`whisper connect` for egress); **no host addresses are embedded in any manifest**. The CLI reaches
Whisper's public endpoints only (`whisper.online`, `graph.whisper.security`, `mcp.whisper.security`).
Your API key is read at runtime from your environment or the `whisper login` key file on your own
machine - never stored here. See [`SECURITY.md`](SECURITY.md); report issues to
security@whisper.security.

Learn more: https://whisper.online
