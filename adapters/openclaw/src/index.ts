// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// Whisper OpenClaw plugin. Declares the Whisper tool surface (keyless verify/RDAP for everyone;
// the full control plane with a key) as a SYNCHRONOUS static tool list via `defineToolPlugin`, and
// forwards each call to `whisper mcp`. On the first control-plane call it best-effort brings the
// runtime's egress up through the agent's routable Whisper /128 (idempotent, non-blocking).
//
// Built against the real OpenClaw Plugin SDK (`openclaw/plugin-sdk`). Dependency-light and
// defensive so a missing CLI/key degrades gracefully (Postel's Law).

import { Type } from 'typebox';
import { defineToolPlugin } from 'openclaw/plugin-sdk/tool-plugin';

import { callTool, ensureEgress } from './bridge.js';

// Two-tier Whisper tool surface (mirrors `whisper mcp`). Keyless tools work with no key; keyed
// tools return a clear "needs a key" message from the CLI when no credential resolves. The static
// list is declared up front (no async discovery) so registration is synchronous.
const KEYLESS = new Set(['whisper_verify', 'whisper_rdap']);

const TOOLS = [
  {
    name: 'whisper_verify',
    description:
      'Is an address/FQDN a real Whisper agent, and whose? Runs the keyless trust chain ' +
      '(reverse-DNS + DANE-EE TLSA pin + DNSSEC + JWS). No API key needed.',
    parameters: Type.Object({
      target: Type.String({ description: 'an IPv6 /128 address or an agent FQDN' }),
    }),
  },
  {
    name: 'whisper_rdap',
    description: 'RDAP for a Whisper /128 - who operates the identity. No API key needed.',
    parameters: Type.Object({
      ip: Type.String({ description: 'an IPv6 /128 address' }),
    }),
  },
  {
    name: 'whisper_register',
    description: 'Mint a named agent in your tenant: a human name in, a routable IPv6 /128 + DNS name out. Needs a Whisper API key.',
    parameters: Type.Object({
      name: Type.String({ description: "the agent's human name (required), e.g. \"scout\"" }),
      email: Type.Optional(Type.String({ description: 'optional public contact email (surfaced in RDAP)' })),
      with_key: Type.Optional(Type.Boolean({ description: 'mint the agent its OWN API key (shown once). Default false.' })),
    }),
  },
  {
    name: 'whisper_list',
    description: 'List your agents (name, /128, DNS name, state). Needs a Whisper API key.',
    parameters: Type.Object({
      kind: Type.Optional(Type.String({ description: 'what to list: agents | records | identities (default agents)' })),
    }),
  },
  {
    name: 'whisper_policy',
    description: 'Read (no args) or set your DNS resolver policy (block/allow/default). Needs a Whisper API key.',
    parameters: Type.Object({
      block: Type.Optional(Type.Array(Type.String(), { description: 'domain names to block' })),
      allow: Type.Optional(Type.Array(Type.String(), { description: 'domain names to allow' })),
      default: Type.Optional(Type.String({ description: "default action for unlisted names: 'allow' or 'deny'" })),
    }),
  },
  {
    name: 'whisper_logs',
    description: "Recent per-agent DNS / connection / allocation activity. Needs a Whisper API key.",
    parameters: Type.Object({
      agent: Type.Optional(Type.String({ description: 'narrow to one agent (id or /128 address)' })),
      kind: Type.Optional(Type.String({ description: "event kind: dns | conn | alloc | all" })),
      from: Type.Optional(Type.String({ description: 'window start (epoch-ms, RFC-3339, or relative like -1h)' })),
      to: Type.Optional(Type.String({ description: 'window end' })),
      limit: Type.Optional(Type.Integer({ description: 'max rows (default 1000, cap 10k)' })),
    }),
  },
  {
    name: 'whisper_revoke',
    description: 'Irreversibly revoke an agent (withdraw its /128, reverse-DNS, tokens). Needs a Whisper API key.',
    parameters: Type.Object({
      agent: Type.String({ description: 'the agent id or its /128 address' }),
    }),
  },
  {
    name: 'whisper_egress_config',
    description: "The ready-to-use egress config to run a workload FROM an agent's /128 (proxy endpoints + env + whisper connect/run). Needs a Whisper API key.",
    parameters: Type.Object({
      agent: Type.Optional(Type.String({ description: 'bind egress to this agent (id or /128); omit for your most recent agent' })),
      port: Type.Optional(Type.Integer({ description: 'pin the local proxy port' })),
    }),
  },
] as const;

// Bring egress up at most once, lazily, when a control-plane tool is first used (best-effort,
// fire-and-forget - never blocks or throws into the tool call).
let egressAttempted = false;
function maybeStartEgress(): void {
  if (egressAttempted) return;
  egressAttempted = true;
  void Promise.resolve().then(() => {
    try { ensureEgress(); } catch { /* best-effort */ }
  });
}

export default defineToolPlugin({
  id: 'whisper',
  name: 'Whisper',
  description:
    'Give an OpenClaw agent a real, routable, verifiable Whisper network identity - keyless ' +
    'verify/RDAP for any peer, and with a Whisper API key the full control plane + /128 egress.',
  activation: { onStartup: true },
  tools: (tool) =>
    TOOLS.map((t) =>
      tool({
        name: t.name,
        description: t.description,
        parameters: t.parameters,
        execute: async (params: Record<string, unknown>) => {
          if (!KEYLESS.has(t.name)) maybeStartEgress();
          return callTool(t.name, params ?? {});
        },
      }),
    ),
});
