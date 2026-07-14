// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// A tiny, dependency-free stdio bridge to `whisper mcp` (newline-delimited JSON-RPC 2.0). The
// OpenClaw plugin declares the Whisper tool surface statically and forwards each call here - one
// mechanism, no re-implemented protocol. Keyless verify/RDAP work with no key; the control +
// egress tools return a clear "needs a key" message from the CLI when no credential resolves.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const CMD = 'whisper';

export function onPath(): boolean {
  return spawnSync(CMD, ['--version'], { stdio: 'ignore' }).status === 0;
}

// A Whisper key is present iff WHISPER_API_KEY is set OR the `whisper login` key file exists.
// (Detected without spawning the CLI - `whisper whoami` is not a command; never shell it.)
export function hasKey(): boolean {
  const env = process.env.WHISPER_API_KEY;
  if (typeof env === 'string' && env.trim() !== '') return true;
  const cfg = process.env.XDG_CONFIG_HOME || join(homedir(), '.config');
  return existsSync(join(cfg, 'whisper-ns', 'key'));
}

const INIT = { jsonrpc: '2.0', id: 'init', method: 'initialize', params: { protocolVersion: '2024-11-05' } };
const INITIALIZED = { jsonrpc: '2.0', method: 'notifications/initialized' };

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

export async function callTool(name: string, args: Record<string, unknown>): Promise<string> {
  const r = await rpc([INIT, INITIALIZED, { jsonrpc: '2.0', id: 'call', method: 'tools/call', params: { name, arguments: args } }]);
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
