# Whisper for the GitHub Copilot CLI

Give any AI agent a real, routable, verifiable network identity - a Whisper IPv6 /128 it egresses from, and keyless tools to verify any peer.

> **Status: 🟢 Live** - installable now - proven on a real install of the framework's own CLI: the adapter installs and `whisper mcp` registers, and the routable /128 egress works. In-chat tool invocation additionally needs that framework's own account/login. Install + registration proven on Copilot CLI 1.0 (`copilot mcp get whisper` shows the server). In-chat use needs a Copilot subscription.

## Install (one line each)

```
copilot plugin marketplace add whisper-sec/whisper-adapters
copilot plugin install whisper@whisper
```

**Prerequisite:** the `whisper` CLI on your PATH (the adapter runs `whisper mcp` and,
for egress, `whisper connect`). Install it: `curl -fsSL https://get.whisper.online | sh`
(or see https://get.whisper.online).

**Two-tier (auth optional).** With **no API key** the keyless tools work for everyone -
verify whether any address/hostname is a real Whisper agent (and whose) and read its RDAP. With
your **Whisper API key** (`WHISPER_API_KEY` in the client's environment, or `whisper login`)
the full control plane unlocks - mint a named agent and get its routable `/128`, set resolver
policy, read logs, revoke - and this project can **egress from its `/128`**.

## What you get

- The `whisper mcp` server as a bundled MCP provider:

| Tool | Tier | What it does |
|---|---|---|
| `whisper_verify` | keyless | Is an address/FQDN a real Whisper agent, and whose? (reverse-DNS + DANE + DNSSEC + JWS). No key needed. |
| `whisper_rdap` | keyless | RDAP for a Whisper /128 - who operates the identity. No key needed. |
| `whisper_register` | with key | Mint a named agent: name -> routable IPv6 /128 identity. |
| `whisper_list` | with key | Your agents (name, /128, DNS name, state). |
| `whisper_policy` | with key | Read or set your DNS resolver policy. |
| `whisper_logs` | with key | Recent per-agent DNS / connection / allocation activity. |
| `whisper_revoke` | with key | Tear an agent down (irreversible). |
| `whisper_egress_config` | with key | Ready-to-run proxy/env config to egress from an agent's /128. |

> Note: verified on Copilot CLI 1.0. If a future Copilot version changes the plugin manifest
> shape, add the `whisper mcp` server to Copilot's MCP configuration directly as a fallback.

Learn more: https://whisper.online
