// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// A tiny, dependency-free stdio bridge to `whisper mcp` (newline-delimited JSON-RPC 2.0). The
// OpenClaw plugin registers whatever tools the live Whisper MCP surface exposes (2 keyless, or
// all 8 with a key) and forwards calls here - one mechanism, no re-implemented protocol.

import { spawn, spawnSync } from 'node:child_process';

export interface WhisperTool {
  name: string;
  description: string;
  inputSchema: unknown;
}

const CMD = 'whisper';

export function onPath(): boolean {
  return spawnSync(CMD, ['--version'], { stdio: 'ignore' }).status === 0;
}

export function hasKey(): boolean {
  return spawnSync(CMD, ['whoami'], { stdio: 'ignore' }).status === 0;
}

function rpc(requests: unknown[]): Promise<Record<string, any>> {
  return new Promise((resolve, reject) => {
    const child = spawn(CMD, ['mcp'], { stdio: ['pipe', 'pipe', 'ignore'] });
    let out = '';
    child.on('error', (e: NodeJS.ErrnoException) =>
      reject(new Error(`whisper CLI not runnable (${e.code ?? e.message}) - install: https://get.whisper.online`)));
    child.stdout.on('data', (d) => (out += d));
    child.on('close', () => {
      const results: Record<string, any> = {};
      for (const line of out.split('\n')) {
        const s = line.trim();
        if (!s) continue;
        try {
          const msg = JSON.parse(s);
          if (msg.id != null) results[msg.id] = msg;
        } catch { /* ignore diagnostics */ }
      }
      resolve(results);
    });
    for (const r of requests) child.stdin.write(JSON.stringify(r) + '\n');
    child.stdin.end();
  });
}

const INIT = { jsonrpc: '2.0', id: 'init', method: 'initialize', params: { protocolVersion: '2024-11-05' } };

export async function listTools(): Promise<WhisperTool[]> {
  const r = await rpc([INIT, { jsonrpc: '2.0', id: 'list', method: 'tools/list' }]);
  return (r.list?.result?.tools ?? []) as WhisperTool[];
}

export async function callTool(name: string, args: Record<string, unknown>): Promise<string> {
  const r = await rpc([INIT, { jsonrpc: '2.0', id: 'call', method: 'tools/call', params: { name, arguments: args } }]);
  const res = r.call?.result;
  if (!res) throw new Error(`no result from whisper tool ${name}`);
  const text: string = (res.content ?? []).map((c: any) => c.text).join('\n');
  if (res.isError) throw new Error(text || `whisper tool ${name} failed`);
  return text;
}

// Best-effort egress bring-up (keyed). Never throws.
export function ensureEgress(): void {
  if (!onPath() || !hasKey()) return;
  spawnSync(CMD, ['connect', '--ensure', '--quiet'], { stdio: 'ignore' });
}
