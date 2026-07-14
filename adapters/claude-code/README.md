# Whisper for Claude Code

Give any AI agent a real, routable, verifiable network identity - a Whisper IPv6 /128 it egresses from, and keyless tools to verify any peer.

> **Status: 🟢 Live** - installable now - proven on a real install of the framework's own CLI: the adapter installs and `whisper mcp` registers, and the routable /128 egress works. In-chat tool invocation additionally needs that framework's own account/login.

## Install (one line each)

```
/plugin marketplace add whisper-sec/whisper-adapters
/plugin install whisper@whisper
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

- **MCP tools** in-chat (`whisper mcp`):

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

- **Slash commands:** `/whisper:verify`, `/whisper:identity`, `/whisper:connect`, `/whisper:policy`, `/whisper:logs`, `/whisper:assess`, `/whisper:graph`.
- **SessionStart egress hook:** with a key, each session provisions/attaches a routable `/128`
  and brings this project's egress up through it (idempotent, non-blocking); with no key it is a
  silent no-op and the keyless tools still work.

## Try it

Keyless (no key):

```
/whisper:verify 2a04:2a01:...:your-peer-128
```

With your key:

```
/whisper:identity my-agent      # mint / show this project's routable /128
/whisper:connect                # bring egress up through it
whisper run curl -s https://api64.ipify.org   # prints the agent's /128
dig -x <that /128>              # reverse-DNS -> the agent's Whisper hostname
```

Learn more: https://whisper.online
