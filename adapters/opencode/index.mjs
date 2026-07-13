// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// @whisper/opencode - an OpenCode plugin that gives an OpenCode agent a real Whisper network
// identity. Two-tier: the keyless verify/RDAP tools work with no key; a Whisper API key
// (WHISPER_API_KEY in the environment, or `whisper login`) unlocks the control tools and lets
// the session egress from its routable /128.
//
// The plugin bridges to `whisper mcp` (the CLI's MCP server) for all tool work - one mechanism,
// no re-implemented protocol - and, on session start, best-effort brings egress up via
// `whisper connect --ensure` when a key is present.

import { spawnSync } from 'node:child_process';
import { list as mcpList, call as mcpCall } from './mcp-bridge.mjs';

const whisperOnPath = () => spawnSync('whisper', ['--version'], { stdio: 'ignore' }).status === 0;
const hasKey = () => spawnSync('whisper', ['whoami'], { stdio: 'ignore' }).status === 0;

// OpenCode loads a plugin as an async factory. We register the Whisper tools discovered from the
// live `whisper mcp` surface (so keyless clients see 2 tools, keyed clients see all 8), and a
// SessionStart-style hook that brings egress up when a key is available.
export const WhisperPlugin = async ({ app } = {}) => {
  const tools = {};
  if (whisperOnPath()) {
    let discovered = [];
    try { discovered = await mcpList(); } catch { /* keep going; tools stay empty */ }
    for (const t of discovered) {
      tools[t.name] = {
        description: t.description,
        parameters: t.inputSchema,
        execute: async (args) => mcpCall(t.name, args),
      };
    }
  }

  return {
    tools,
    // Best-effort egress bring-up. Never throws - a missing CLI or key just leaves egress off,
    // and the keyless tools still work.
    'session.created': async () => {
      if (!whisperOnPath() || !hasKey()) return;
      spawnSync('whisper', ['connect', '--ensure', '--quiet'], { stdio: 'ignore' });
    },
  };
};

export default WhisperPlugin;
