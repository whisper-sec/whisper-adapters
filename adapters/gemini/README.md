# Whisper for the Gemini CLI (and Antigravity)

Give any AI agent a real, routable, verifiable network identity - a Whisper IPv6 /128 it egresses from, and keyless tools to verify any peer.

> **Status: 🟡 Beta** - in validation; the manifest ships in this public repo and installs from the GitHub URL, but it is not yet proven on a live install and may change.

## Install (one line)

```
gemini extensions install https://github.com/whisper-sec/whisper-adapters
```

The same `gemini-extension.json` also installs under **Antigravity**:

```
agy plugin install https://github.com/whisper-sec/whisper-adapters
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

- The `whisper mcp` server wired in as an MCP provider:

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

- **Context:** `GEMINI.md` (loaded as the extension's context file).
- **Commands:** `/whisper:verify`, `/whisper:identity`, `/whisper:connect`, `/whisper:policy`, `/whisper:logs`.

## Try it

```
/whisper:verify 2a04:2a01:...:your-peer-128     # keyless
/whisper:connect                                 # with your key: egress from your /128
```

Learn more: https://whisper.online
