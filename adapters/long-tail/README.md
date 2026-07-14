# Whisper long-tail adapters

Thin adapters for smaller agent harnesses, all generated from the same source of truth. Each
bundles the `whisper mcp` server (keyless verify/RDAP; control + egress with a key) and the
`WHISPER.md` context.

> **All four are ⚪ Staged - planned.** The manifests live in this repo, but each
> harness needs a separate registry publish + a live end-to-end run before its one-liner works.
> Rolling out one at a time.

| Harness | Install | Status |
|---|---|---|
| **Pi** | `pi install git:github.com/whisper-sec/whisper-adapters` | ⚪ Staged |
| **Devin** | `devin plugins install whisper-sec/whisper-adapters` | ⚪ Staged |
| **Swival** | `swival skills add --global https://github.com/whisper-sec/whisper-adapters` | ⚪ Staged |
| **Qoder** | `copy .qoder-plugin/plugin.json into your project` | ⚪ Staged |

**Prerequisite:** the `whisper` CLI on your PATH (the adapter runs `whisper mcp` and,
for egress, `whisper connect`). Install it: `curl -fsSL https://get.whisper.online | sh`
(or see https://get.whisper.online).

Learn more: https://whisper.online
