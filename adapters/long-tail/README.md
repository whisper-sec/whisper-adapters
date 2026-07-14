# Whisper long-tail adapters

Thin adapters for smaller agent harnesses, all generated from the same source of truth. Each wires
the `whisper mcp` server (keyless verify/RDAP; control + egress with a key) into the harness via
that harness's REAL mechanism - no fictional one-liners.

| Harness | How to add it | Status |
|---|---|---|
| **Pi** | pi install npm:whisper-pi | 🟢 Live |
| **Swival** | drop .swival/mcp.json + .swival/skills/whisper/SKILL.md into your project (or swival --mcp-config <path>/mcp.json) | ⚪ Staged |
| **Devin** | add the whisper MCP server in Devin: Settings › Connections › MCP servers (command: whisper, args: mcp) | ⚪ Staged |
| **Qoder** | add the whisper MCP server in Qoder: Settings › MCP (command: whisper, args: mcp) | ⚪ Staged |

## Pi

One command - the native extension is published to npm as
[`whisper-pi`](https://www.npmjs.com/package/whisper-pi)
([source](https://github.com/whisper-sec/whisper-pi)):

```
pi install npm:whisper-pi
```

On start it launches `whisper mcp` and registers its tools with Pi natively - no separate MCP
bridge, no config file to edit. Keyless verify/RDAP work with no key; set `WHISPER_API_KEY` (or
`whisper login`) to unlock the control plane + `/128` egress. If the `whisper` CLI is not on
PATH the extension is a silent no-op.

_Alternative (only if you already run the community `pi-mcp-adapter`):_ that adapter reads MCP
servers from files like `~/.pi/agent/mcp.json` or a project `.mcp.json`; merge the `mcpServers`
block from [`pi/mcp.json`](pi/mcp.json) into one of those. Pi core itself does not read those
files, so this path needs pi-mcp-adapter installed - the `whisper-pi` package above needs nothing
extra.

## Swival

A Swival skill is auto-discovered from `.swival/skills/`, `.agents/skills/`, or
`~/.config/swival/skills/` and needs an UPPERCASE `SKILL.md`. Drop
[`swival/.swival/skills/whisper/SKILL.md`](swival/.swival/skills/whisper/SKILL.md) into one of
those dirs. For the tools, drop [`swival/.swival/mcp.json`](swival/.swival/mcp.json) into your
project at `.swival/mcp.json` - the same auto-discovery convention as skills, zero flags. You can
also point Swival at any config file directly with `swival --mcp-config <path>/mcp.json` (a bare
example is at [`swival/.mcp.json`](swival/.mcp.json)).

## Devin (hosted)

Devin is a hosted SaaS - there is no install CLI. Add the server in the web UI under
**Settings › Connections › MCP servers**: command `whisper`, args `mcp` (see
[`devin/mcp.json`](devin/mcp.json)).

## Qoder (desktop IDE)

Qoder is a desktop GUI. Add the server via **Settings › MCP** (or drop the block into
`.qoder/settings.local.json`): command `whisper`, args `mcp` (see
[`qoder/.qoder/settings.local.json`](qoder/.qoder/settings.local.json)).

**Prerequisite:** the `whisper` CLI on your PATH (the adapter runs `whisper mcp` and,
for egress, `whisper connect`). Install it: `curl -fsSL https://get.whisper.online | sh`
(or see https://get.whisper.online).

Learn more: https://whisper.online
