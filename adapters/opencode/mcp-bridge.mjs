// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// mcp-bridge.mjs - a tiny, dependency-free stdio bridge to `whisper mcp`. It spawns the Whisper
// CLI's MCP server, speaks newline-delimited JSON-RPC 2.0, and exposes list()/call(). Every
// adapter that runs on Node reuses this instead of re-implementing the Whisper protocol, so the
// two-tier surface (keyless verify/RDAP; keyed control + egress) is exactly the CLI's.

import { spawn } from 'node:child_process';

const CMD = 'whisper';
const ARGS = ['mcp'];

// One-shot request/response over a fresh `whisper mcp` child. Stateless and simple: the MCP
// server is cheap to start, and a per-call child avoids any long-lived process to manage inside
// the host runtime.
function rpc(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(CMD, ARGS, { stdio: ['pipe', 'pipe', 'ignore'] });
    let out = '';
    child.on('error', (e) =>
      reject(new Error(`whisper CLI not runnable (${e.code || e.message}) - install it: https://get.whisper.online`)));
    child.stdout.on('data', (d) => (out += d));
    child.on('close', () => {
      const results = {};
      for (const line of out.split('\n')) {
        const s = line.trim();
        if (!s) continue;
        try {
          const msg = JSON.parse(s);
          if (msg.id != null) results[msg.id] = msg;
        } catch { /* ignore non-JSON diagnostics */ }
      }
      resolve(results);
    });
    for (const r of requests) child.stdin.write(JSON.stringify(r) + '\n');
    child.stdin.end();
  });
}

const init = { jsonrpc: '2.0', id: 'init', method: 'initialize', params: { protocolVersion: '2024-11-05' } };
const initialized = { jsonrpc: '2.0', method: 'notifications/initialized' };

export async function list() {
  const r = await rpc([init, initialized, { jsonrpc: '2.0', id: 'list', method: 'tools/list' }]);
  return r.list?.result?.tools ?? [];
}

export async function call(name, args = {}) {
  const r = await rpc([init, initialized, { jsonrpc: '2.0', id: 'call', method: 'tools/call', params: { name, arguments: args } }]);
  const res = r.call?.result;
  if (!res) throw new Error(`no result from whisper tool ${name}`);
  const text = (res.content || []).map((c) => c.text).join('\n');
  if (res.isError) throw new Error(text || `whisper tool ${name} failed`);
  return text;
}
