// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// @whisper/opencode - an OpenCode plugin that gives an OpenCode agent a real Whisper network
// identity. Two-tier: the keyless verify/RDAP tools work with no key; a Whisper API key
// (WHISPER_API_KEY in the environment, or `whisper login`) unlocks the control tools and lets the
// session egress from its routable /128.
//
// OpenCode registers custom tools under the SINGULAR `tool` map ({ [name]: ToolDefinition }), each
// built with the `tool()` helper from `@opencode-ai/plugin` whose `args` is a zod shape (NOT a
// JSON-schema `parameters`). All tool work bridges to `whisper mcp` - one mechanism, no
// re-implemented protocol.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { tool } from '@opencode-ai/plugin';
import { call as mcpCall } from './mcp-bridge.mjs';

const z = tool.schema; // the SDK exposes zod as `tool.schema`

const whisperOnPath = () => spawnSync('whisper', ['--version'], { stdio: 'ignore' }).status === 0;

// A Whisper key is present iff WHISPER_API_KEY is set OR the `whisper login` key file exists.
// (`whisper whoami` is not a command - never shell it.)
function hasKey() {
  const env = process.env.WHISPER_API_KEY;
  if (typeof env === 'string' && env.trim() !== '') return true;
  const cfg = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  return existsSync(join(cfg, 'whisper-ns', 'key'));
}

const KEYLESS = new Set(['whisper_verify', 'whisper_rdap']);

// Static two-tier Whisper tool surface (mirrors `whisper mcp`). args are zod shapes.
const SPECS = [
  {
    name: 'whisper_verify',
    description: 'Is an address/FQDN a real Whisper agent, and whose? Keyless trust chain (reverse-DNS + DANE + DNSSEC + JWS). No key needed.',
    args: { target: z.string().describe('an IPv6 /128 address or an agent FQDN') },
  },
  {
    name: 'whisper_rdap',
    description: 'RDAP for a Whisper /128 - who operates the identity. No key needed.',
    args: { ip: z.string().describe('an IPv6 /128 address') },
  },
  {
    name: 'whisper_register',
    description: 'Mint a named agent: a human name in, a routable IPv6 /128 + DNS name out. Needs a Whisper API key.',
    args: {
      name: z.string().describe("the agent's human name (required), e.g. \"scout\""),
      email: z.string().optional().describe('optional public contact email (surfaced in RDAP)'),
      with_key: z.boolean().optional().describe('mint the agent its OWN API key (shown once). Default false.'),
    },
  },
  {
    name: 'whisper_list',
    description: 'List your agents (name, /128, DNS name, state). Needs a Whisper API key.',
    args: { kind: z.enum(['agents', 'records', 'identities']).optional().describe('what to list (default agents)') },
  },
  {
    name: 'whisper_policy',
    description: 'Read (no args) or set your DNS resolver policy. Needs a Whisper API key.',
    args: {
      block: z.array(z.string()).optional().describe('domain names to block'),
      allow: z.array(z.string()).optional().describe('domain names to allow'),
      default: z.enum(['allow', 'deny']).optional().describe('default action for unlisted names'),
    },
  },
  {
    name: 'whisper_logs',
    description: 'Recent per-agent DNS / connection / allocation activity. Needs a Whisper API key.',
    args: {
      agent: z.string().optional().describe('narrow to one agent (id or /128 address)'),
      kind: z.enum(['dns', 'conn', 'alloc', 'all']).optional().describe('event kind'),
      from: z.string().optional().describe('window start (epoch-ms, RFC-3339, or relative like -1h)'),
      to: z.string().optional().describe('window end'),
      limit: z.number().int().optional().describe('max rows (default 1000, cap 10k)'),
    },
  },
  {
    name: 'whisper_revoke',
    description: 'Irreversibly revoke an agent (withdraw its /128, reverse-DNS, tokens). Needs a Whisper API key.',
    args: { agent: z.string().describe('the agent id or its /128 address') },
  },
  {
    name: 'whisper_egress_config',
    description: "The ready-to-use egress config to run a workload FROM an agent's /128. Needs a Whisper API key.",
    args: {
      agent: z.string().optional().describe('bind egress to this agent (id or /128); omit for your most recent agent'),
      port: z.number().int().optional().describe('pin the local proxy port'),
    },
  },
];

// Bring egress up at most once, best-effort, when a key is present (idempotent, non-blocking).
let egressAttempted = false;
function maybeStartEgress() {
  if (egressAttempted) return;
  egressAttempted = true;
  if (!whisperOnPath() || !hasKey()) return;
  try {
    spawnSync('whisper', ['connect', '--ensure', '--quiet'], { stdio: 'ignore' });
  } catch { /* best-effort */ }
}

// OpenCode loads a plugin as an async factory returning Hooks. We register the Whisper tools under
// the singular `tool` map, and use the generic `event` hook to bring egress up (once) as the
// session gets going. Keyless verify/RDAP work with no key; the control tools return a clear
// "needs a key" message from the CLI when no credential resolves.
export const WhisperPlugin = async () => {
  const tools = {};
  if (whisperOnPath()) {
    for (const s of SPECS) {
      tools[s.name] = tool({
        description: s.description,
        args: s.args,
        async execute(args) {
          if (!KEYLESS.has(s.name)) maybeStartEgress();
          const text = await mcpCall(s.name, args ?? {});
          return { title: s.name, output: text };
        },
      });
    }
  }

  return {
    tool: tools,
    // Best-effort egress bring-up as the session starts (keyed). Never throws.
    event: async () => {
      maybeStartEgress();
    },
  };
};

export default WhisperPlugin;
