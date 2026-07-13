// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// Whisper OpenClaw plugin. Registers the live Whisper tool surface (keyless verify/RDAP for
// everyone; the full control plane with a key) and an egress hook that source-binds the agent
// runtime's traffic to a routable Whisper /128 when a key is present.
//
// It targets the OpenClaw Plugin SDK (`@openclaw/plugin-sdk`). The SDK surface used here is the
// documented one: an exported `register(api)` that calls api.registerTool(...) and api.on(...).
// Kept dependency-light and defensive so a missing CLI/key degrades gracefully (Postel).

import { listTools, callTool, onPath, ensureEgress } from './bridge.js';

// Minimal structural type for the bit of the OpenClaw plugin API we use, so this file is
// self-describing even before the SDK types are resolved at build time.
export interface OpenClawApi {
  registerTool(spec: {
    name: string;
    description: string;
    parameters: unknown;
    handler: (args: Record<string, unknown>) => Promise<string>;
  }): void;
  on?(event: string, handler: () => void | Promise<void>): void;
}

export async function register(api: OpenClawApi): Promise<void> {
  if (!onPath()) {
    // No CLI: nothing to register. The plugin stays inert rather than erroring the host.
    return;
  }

  let tools: Awaited<ReturnType<typeof listTools>> = [];
  try {
    tools = await listTools();
  } catch {
    // Control plane unreachable - register nothing rather than register broken tools.
    return;
  }

  for (const t of tools) {
    api.registerTool({
      name: t.name,
      description: t.description,
      parameters: t.inputSchema,
      handler: (args) => callTool(t.name, args),
    });
  }

  // Bring egress up when the runtime starts a task, if a key is present (idempotent, non-blocking).
  api.on?.('session:start', () => ensureEgress());
  api.on?.('agent:start', () => ensureEgress());
}

export default register;
