---
name: whisper
description: "Verify agent identities keyless; provision a routable /128 and source-bind egress with your Whisper key."
---

# Whisper - agent identity on the wire

Whisper gives an AI agent a **real network identity**: a routable IPv6 `/128` it
egresses from, that reverse-DNS, RDAP, DANE and DNSSEC all resolve back to it - so any
peer can verify *who* an agent is, and an operator can govern *what* it may reach.

This context tells you how to use the Whisper tools that are available in this session.

## Two tiers (auth is optional)

- **Keyless - works for everyone, no API key.** Verify whether any address or hostname is a
  real Whisper agent (and whose), and look up the RDAP registration for a `/128`. Use this to
  check a peer's claimed identity before trusting it.
- **Keyed - unlocks with a Whisper API key** (`WHISPER_API_KEY` in the environment, or
  `whisper login` once on the machine). Adds the full control plane: mint a named agent and
  get its routable `/128`, list your agents, set DNS resolver policy, read activity logs, revoke,
  and get the ready-to-run egress config. And it lets this project **egress from its `/128`**.

## Tools

Keyless (always):
- `whisper_verify` - is `<address|fqdn>` a real Whisper agent, and whose? Returns a JSON verdict.
- `whisper_rdap` - RDAP for a Whisper `/128` (who operates it, since when, under which tenant).

Keyed (with a key):
- `whisper_register` - mint a named agent: a human name in, a routable `/128` + DNS name out.
- `whisper_list` - your agents (name, `/128`, DNS name, state).
- `whisper_policy` - read (no args) or set (`block`/`allow`/`default`) your resolver policy.
- `whisper_logs` - recent DNS / connection / allocation activity, filterable by agent and window.
- `whisper_revoke` - irreversibly tear an agent down.
- `whisper_egress_config` - the exact proxy endpoints + env + `whisper connect`/`whisper run`
  commands to run a workload FROM an agent's `/128`.

## Egress (routing traffic through a /128)

The identity tools run in-chat, but a chat tool can't hold a network tunnel open. To make a
workload's traffic *leave* from a Whisper `/128`:

```
whisper connect            # bring up a local proxy bound to your agent's /128 (holds open)
whisper run <command>      # run ONE command with egress wired in, no held-open terminal
whisper run curl -s https://api64.ipify.org   # prints the agent's /128 when egress is live
```

Verify externally that traffic really sourced from the identity:

```
dig -x <the /128>          # reverse-DNS PTR -> the agent's Whisper hostname
```

Or call `whisper_rdap` on the `/128` for the registration record.

## Good defaults

- Prefer **verify before trust**: when you're handed a peer address/hostname, run `whisper_verify`.
- Every agent has a **human name** (`whisper_register` requires one) - pick a memorable one.
- Resolver policy is per-tenant; read it first (`whisper_policy` with no args) before changing it.
- `whisper_revoke` has no undo - list first, confirm the exact agent.

Learn more: https://whisper.online
