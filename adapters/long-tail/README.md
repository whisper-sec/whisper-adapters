# Whisper long-tail adapters

Thin adapters for smaller agent harnesses, all generated from the same source of truth. Each wires
the `whisper mcp` server (keyless verify/RDAP; control + egress with a key) into the harness via
that harness's REAL mechanism - no fictional one-liners.

| Harness | How to add it | Status |
|---|---|---|
| **Pi** | merge adapters/long-tail/pi/mcp.json into ~/.pi/agent/mcp.json (mcpServers) | ⚪ Staged |
| **Swival** | drop .swival/mcp.json + .swival/skills/whisper/SKILL.md into your project (or swival --mcp-config <path>/mcp.json) | ⚪ Staged |
| **Devin** | add the whisper MCP server in Devin: Settings › Connections › MCP servers (command: whisper, args: mcp) | ⚪ Staged |
| **Qoder** | add the whisper MCP server in Qoder: Settings › MCP (command: whisper, args: mcp) | ⚪ Staged |

## Pi

Pi reads MCP servers from `~/.pi/agent/mcp.json`. Merge the `mcpServers` block from
[`pi/mcp.json`](pi/mcp.json) into that file (create it if missing). The `whisper mcp` tools then
appear in Pi. Keyless verify/RDAP work with no key; set `WHISPER_API_KEY` (or `whisper login`)
to unlock control + egress.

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
