#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 viaGraph B.V. (Whisper Security)
//
// validate.mjs - structural checks on every generated adapter. It does NOT need any framework
// installed: it parses each manifest, asserts the required fields, and asserts the MCP server in
// every adapter launches `whisper mcp`. Exit non-zero on the first failure. Run after generate.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const A = join(ROOT, 'adapters');
let failures = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m) => { console.error(`  FAIL ${m}`); failures++; };

function readJSON(p) {
  if (!existsSync(p)) { bad(`missing ${p}`); return null; }
  try { return JSON.parse(readFileSync(p, 'utf8').replace(/^\/\/.*\n/, '')); }
  catch (e) { bad(`invalid JSON ${p}: ${e.message}`); return null; }
}
function assert(cond, msg) { cond ? ok(msg) : bad(msg); }
function launchesWhisperMcp(server) {
  return server && server.command === 'whisper' && Array.isArray(server.args) && server.args[0] === 'mcp';
}

// Claude Code
{
  const mkt = readJSON(join(ROOT, '.claude-plugin', 'marketplace.json'));
  const plg = readJSON(join(A, 'claude-code', '.claude-plugin', 'plugin.json'));
  const mcp = readJSON(join(A, 'claude-code', '.mcp.json'));
  const hooks = readJSON(join(A, 'claude-code', 'hooks', 'hooks.json'));
  assert(mkt?.plugins?.[0]?.name === 'whisper', 'claude-code: root marketplace lists the whisper plugin');
  assert(mkt?.plugins?.[0]?.source === './adapters/claude-code',
    'claude-code: root marketplace points at the plugin subdir');
  assert(plg?.name === 'whisper' && plg.version, 'claude-code: plugin.json has name + version');
  assert(launchesWhisperMcp(mcp?.mcpServers?.whisper), 'claude-code: .mcp.json launches `whisper mcp`');
  assert(hooks?.hooks?.SessionStart?.[0]?.hooks?.[0]?.command?.includes('session-start-egress.sh'),
    'claude-code: SessionStart egress hook present');
  assert(existsSync(join(A, 'claude-code', 'hooks', 'session-start-egress.sh')), 'claude-code: hook script bundled');
  for (const c of ['verify', 'identity', 'connect', 'policy', 'logs'])
    assert(existsSync(join(A, 'claude-code', 'commands', `${c}.md`)), `claude-code: /whisper:${c} command present`);
}
// Gemini
{
  const ext = readJSON(join(A, 'gemini', 'gemini-extension.json'));
  assert(launchesWhisperMcp(ext?.mcpServers?.whisper), 'gemini: extension launches `whisper mcp`');
  assert(ext?.contextFileName && existsSync(join(A, 'gemini', ext.contextFileName)), 'gemini: contextFile present');
  assert(existsSync(join(A, 'gemini', 'commands', 'whisper', 'verify.toml')), 'gemini: /whisper:verify TOML present');
}
// Codex + Copilot
{
  const cx = readJSON(join(A, 'codex', '.codex-plugin', 'plugin.json'));
  assert(launchesWhisperMcp(cx?.mcpServers?.whisper), 'codex: plugin launches `whisper mcp`');
  const cp = readJSON(join(A, 'copilot', '.copilot-plugin', 'plugin.json'));
  assert(launchesWhisperMcp(cp?.mcpServers?.whisper), 'copilot: plugin launches `whisper mcp`');
}
// Long-tail
{
  assert(launchesWhisperMcp(readJSON(join(A, 'long-tail', 'pi', 'pi-extension', 'extension.json'))?.mcpServers?.whisper),
    'pi: extension launches `whisper mcp`');
  assert(launchesWhisperMcp(readJSON(join(A, 'long-tail', 'devin', '.devin-plugin', 'plugin.json'))?.mcpServers?.whisper),
    'devin: plugin launches `whisper mcp`');
  assert(launchesWhisperMcp(readJSON(join(A, 'long-tail', 'swival', 'skills', 'whisper', 'mcp.json'))?.mcpServers?.whisper),
    'swival: skill mcp.json launches `whisper mcp`');
  assert(launchesWhisperMcp(readJSON(join(A, 'long-tail', 'qoder', '.qoder-plugin', 'plugin.json'))?.mcpServers?.whisper),
    'qoder: plugin launches `whisper mcp`');
}
// Code adapters: version sync
{
  const meta = readJSON(join(A, 'opencode', 'whisper.meta.json'));
  const oc = readJSON(join(A, 'opencode', 'package.json'));
  assert(meta && oc?.version === meta.version, 'opencode: package.json version == source version');
  const claw = readJSON(join(A, 'openclaw', 'package.json'));
  assert(claw?.version === meta?.version, 'openclaw: package.json version == source version');
  assert(existsSync(join(A, 'hermes', 'plugin.yaml')), 'hermes: plugin.yaml present');
  assert(existsSync(join(A, 'hermes', 'config-recipe.yaml')), 'hermes: mcp config recipe present');
}

// Honest status + security surface
{
  const readTxt = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
  assert(existsSync(join(ROOT, 'SECURITY.md')), 'SECURITY.md generated');
  const chan = readTxt(join(ROOT, 'CHANNELS.md'));
  assert(chan.includes('| Status |'), 'CHANNELS.md has a Status column');
  assert(chan.includes('🟢 Live') && chan.includes('🟡 Beta') && chan.includes('⚪ Staged'),
    'CHANNELS.md shows all three status tiers');
  assert(readTxt(join(A, 'claude-code', 'README.md')).includes('Status: 🟢 Live'),
    'claude-code README badged Live');
  assert(readTxt(join(A, 'gemini', 'README.md')).includes('Status: 🟡 Beta'),
    'gemini README badged Beta');
  assert(readTxt(join(A, 'openclaw', 'README.md')).includes('Status: ⚪ Staged'),
    'openclaw README badged Staged (marker filled)');
  assert(readTxt(join(A, 'hermes', 'README.md')).includes('Status: ⚪ Staged'),
    'hermes README badged Staged (marker filled)');
  assert(readTxt(join(A, 'opencode', 'README.md')).includes('Status: ⚪ Staged'),
    'opencode README badged Staged (marker filled)');
}

console.log(failures === 0 ? '\nALL ADAPTERS VALID' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
