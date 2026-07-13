# Whisper long-tail adapters

Thin adapters for smaller agent harnesses, all generated from the same source of truth. Each
bundles the `whisper mcp` server (keyless verify/RDAP; control + egress with a key) and the
`WHISPER.md` context.

| Harness | Install |
|---|---|
| **Pi** | `pi install git:github.com/whisper-sec/whisper-adapters` |
| **Devin** | `devin plugins install whisper-sec/whisper-adapters` |
| **Swival** | `swival skills add --global https://github.com/whisper-sec/whisper-adapters` |
| **Qoder** | `copy .qoder-plugin/plugin.json into your project` |

**Prerequisite:** the `whisper` CLI on your PATH (the adapter runs `whisper mcp` and,
for egress, `whisper connect`). Install it: `curl -fsSL https://get.whisper.online | sh`
(or see https://get.whisper.online).

Learn more: https://whisper.online
