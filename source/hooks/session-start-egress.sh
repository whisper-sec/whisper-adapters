#!/usr/bin/env sh
# Whisper egress hook (SessionStart) - best-effort, NEVER blocks the session.
#
# Two-tier, per the Robustness Principle:
#   * No Whisper CLI on PATH  -> print a one-line install hint to stderr, exit 0.
#   * No API key resolvable   -> silent no-op. The keyless verify/RDAP tools still work;
#                                egress just stays off until a key is present.
#   * Key present             -> provision/attach a routable /128 for this project and bring
#                                its egress proxy up (idempotent). Traffic then sources from
#                                the agent's /128 - reverse-DNS / RDAP resolve back to it.
#
# It writes ONLY inside the project's .whisper/ namespace (via `whisper init`/`whisper connect`);
# it never edits your shared config and never prints a secret. Every step is guarded so a slow or
# unreachable control plane can never hang the editor - it fails open and stays quiet.

# stdout is reserved for the host's hook protocol; all human output goes to stderr.
say() { printf '%s\n' "$*" >&2; }

if ! command -v whisper >/dev/null 2>&1; then
  say "whisper: CLI not on PATH - identity tools work in-chat; for /128 egress install it: https://get.whisper.online"
  exit 0
fi

# Is a Whisper API key resolvable? We mirror the CLI's own key ladder locally (env var, then the
# `whisper login` key file) - no network call, no dependency on a specific CLI subcommand name.
# No key => keyless tier: do nothing, quietly (the keyless verify/RDAP tools still work in-chat).
key_present() {
  [ -n "${WHISPER_API_KEY:-}" ] && return 0
  [ -n "${WHISPER_KEY:-}" ] && return 0
  [ -s "${WHISPER_CONFIG_DIR:-$HOME/.config/whisper-ns}/key" ] && return 0
  return 1
}
key_present || exit 0

# Keyed tier. If this project already has a Whisper config, just (re)ensure the tunnel - a live
# one is a fast no-op, a dead one is restarted before the first outbound call. Otherwise wire the
# project once (provisions/attaches the /128, writes .whisper/config, starts the detached daemon).
if [ -f .whisper/config ]; then
  whisper connect --ensure --quiet >/dev/null 2>&1 || true
else
  whisper init claude --quiet >/dev/null 2>&1 \
    || whisper connect --ensure --quiet >/dev/null 2>&1 \
    || true
fi

exit 0
