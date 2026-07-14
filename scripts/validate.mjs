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
const M = JSON.parse(readFileSync(join(ROOT, 'source', 'whisper.json'), 'utf8'));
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

// Claude Code - root marketplace + plugin subdir + .mcp.json + hook + commands (must stay intact)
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
// Gemini - self-contained adapter extension AND a repo-ROOT extension for the whole-repo git install
{
  const ext = readJSON(join(A, 'gemini', 'gemini-extension.json'));
  assert(launchesWhisperMcp(ext?.mcpServers?.whisper), 'gemini: adapter extension launches `whisper mcp`');
  assert(ext?.contextFileName && existsSync(join(A, 'gemini', ext.contextFileName)), 'gemini: adapter contextFile present');
  assert(existsSync(join(A, 'gemini', 'commands', 'whisper', 'verify.toml')), 'gemini: /whisper:verify TOML present');
  // Root extension: Gemini treats the repo root as the extension on `gemini extensions install <git url>`.
  const root = readJSON(join(ROOT, 'gemini-extension.json'));
  assert(launchesWhisperMcp(root?.mcpServers?.whisper), 'gemini: ROOT extension launches `whisper mcp`');
  assert(root?.contextFileName && existsSync(join(ROOT, root.contextFileName)),
    'gemini: ROOT extension contextFile resolves (subdir path)');
  // Gemini discovers commands ONLY from <extensionRoot>/commands/, so they must exist at the repo root.
  for (const c of ['verify', 'identity', 'connect', 'policy', 'logs'])
    assert(existsSync(join(ROOT, 'commands', 'whisper', `${c}.toml`)), `gemini: root /whisper:${c} command present`);
}
// Codex - plugin (inline stdio mcpServers) + repo-ROOT `.agents/plugins/marketplace.json` index
{
  const cx = readJSON(join(A, 'codex', '.codex-plugin', 'plugin.json'));
  assert(launchesWhisperMcp(cx?.mcpServers?.whisper), 'codex: plugin launches `whisper mcp`');
  const mkt = readJSON(join(ROOT, '.agents', 'plugins', 'marketplace.json'));
  assert(mkt?.plugins?.[0]?.name === 'whisper', 'codex: root marketplace lists the whisper plugin');
  assert(mkt?.plugins?.[0]?.source?.path === './adapters/codex', 'codex: root marketplace points at ./adapters/codex');
  assert(['ON_USE', 'ON_INSTALL'].includes(mkt?.plugins?.[0]?.policy?.authentication),
    'codex: marketplace authentication is ON_USE|ON_INSTALL (never NONE)');
}
// Copilot - Claude-Code-style: plugin.json (metadata) + SEPARATE .mcp.json + root `marketplace.json`
{
  const plg = readJSON(join(A, 'copilot', '.copilot-plugin', 'plugin.json'));
  assert(plg?.name === 'whisper' && plg.version, 'copilot: plugin.json has name + version');
  assert(!plg?.mcpServers, 'copilot: plugin.json does NOT embed mcpServers (Copilot ignores them there)');
  const mcp = readJSON(join(A, 'copilot', '.mcp.json'));
  assert(launchesWhisperMcp(mcp?.mcpServers?.whisper), 'copilot: separate .mcp.json launches `whisper mcp`');
  const mkt = readJSON(join(ROOT, 'marketplace.json'));
  assert(mkt?.plugins?.[0]?.name === 'whisper', 'copilot: root marketplace lists the whisper plugin');
  assert(mkt?.plugins?.[0]?.source === './adapters/copilot', 'copilot: root marketplace points at ./adapters/copilot');
  // Completeness: the root marketplace.json is the full catalog, not copilot-only - every
  // marketplace-style adapter (claude-code/gemini/codex, alongside the load-bearing copilot
  // entry above) must have its own distinctly-named entry pointing at its own adapter dir.
  const bySuffix = Object.fromEntries((mkt?.plugins ?? []).map((p) => [p.name, p]));
  for (const suffix of ['claude-code', 'gemini', 'codex']) {
    const name = `${M.name}-${suffix}`;
    assert(bySuffix[name]?.source === `./adapters/${suffix}`,
      `root marketplace.json: catalog includes ${name} -> adapters/${suffix}`);
  }
}
// Long-tail - each ships its REAL delivery artifact (no fictional manifests)
{
  const LT = join(A, 'long-tail');
  assert(launchesWhisperMcp(readJSON(join(LT, 'pi', 'mcp.json'))?.mcpServers?.whisper),
    'pi: mcp.json launches `whisper mcp` (merge into ~/.pi/agent/mcp.json)');
  assert(existsSync(join(LT, 'swival', '.swival', 'skills', 'whisper', 'SKILL.md')),
    'swival: UPPERCASE SKILL.md present in a skills dir');
  assert(launchesWhisperMcp(readJSON(join(LT, 'swival', '.mcp.json'))?.mcpServers?.whisper),
    'swival: .mcp.json launches `whisper mcp` (--mcp-config / project .mcp.json)');
  assert(launchesWhisperMcp(readJSON(join(LT, 'swival', '.swival', 'mcp.json'))?.mcpServers?.whisper),
    'swival: .swival/mcp.json launches `whisper mcp` (zero-flag, auto-discovered like skills)');
  assert(launchesWhisperMcp(readJSON(join(LT, 'devin', 'mcp.json'))?.mcpServers?.whisper),
    'devin: mcp.json launches `whisper mcp` (paste into the web UI)');
  assert(launchesWhisperMcp(readJSON(join(LT, 'qoder', '.qoder', 'settings.local.json'))?.mcpServers?.whisper),
    'qoder: .qoder/settings.local.json launches `whisper mcp`');
}
// Code adapters: version sync + real runtime artifacts
{
  const meta = readJSON(join(A, 'opencode', 'whisper.meta.json'));
  const oc = readJSON(join(A, 'opencode', 'package.json'));
  assert(meta && oc?.version === meta.version, 'opencode: package.json version == source version');
  const claw = readJSON(join(A, 'openclaw', 'package.json'));
  assert(claw?.version === meta?.version, 'openclaw: package.json version == source version');
  // OpenClaw: built against the real SDK - extensions entry + generated manifest with 8 tools.
  assert(Array.isArray(claw?.openclaw?.extensions) && claw.openclaw.extensions[0] === './dist/index.js',
    'openclaw: package.json openclaw.extensions points at ./dist/index.js');
  const clawManifest = readJSON(join(A, 'openclaw', 'openclaw.plugin.json'));
  assert(clawManifest?.id === 'whisper', 'openclaw: openclaw.plugin.json id == whisper');
  assert((clawManifest?.contracts?.tools?.length ?? 0) === 8, 'openclaw: manifest declares all 8 tools');
  assert(existsSync(join(A, 'hermes', 'plugin.yaml')), 'hermes: plugin.yaml present');
  assert(existsSync(join(A, 'hermes', 'config-recipe.yaml')), 'hermes: mcp config recipe present');
}

// Honest status + security surface
{
  const readTxt = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
  assert(existsSync(join(ROOT, 'SECURITY.md')), 'SECURITY.md generated');
  const chan = readTxt(join(ROOT, 'CHANNELS.md'));
  assert(chan.includes('| Status |'), 'CHANNELS.md has a Status column');
  // Data-driven, not hardcoded: assert CHANNELS.md shows every tier actually in use right now
  // (source/whisper.json's channelStatus), rather than requiring all three defined statusLevels
  // to be occupied - a tier can legitimately go empty (e.g. every channel proven Live at once).
  const activeLevels = [...new Set(Object.values(M.channelStatus))];
  for (const level of activeLevels) {
    const badge = `${M.statusLevels[level].emoji} ${M.statusLevels[level].badge}`;
    assert(chan.includes(badge), `CHANNELS.md shows the ${level} status tier (${badge})`);
  }
  assert(readTxt(join(A, 'claude-code', 'README.md')).includes('Status: 🟢 Live'),
    'claude-code README badged Live');
  assert(readTxt(join(A, 'gemini', 'README.md')).includes('Status: 🟢 Live'),
    'gemini README badged Live (proven on a real install)');
  assert(readTxt(join(A, 'codex', 'README.md')).includes('Status: 🟢 Live'),
    'codex README badged Live');
  assert(readTxt(join(A, 'copilot', 'README.md')).includes('Status: 🟢 Live'),
    'copilot README badged Live');
  assert(readTxt(join(A, 'openclaw', 'README.md')).includes('Status: ⚪ Staged'),
    'openclaw README badged Staged (marker filled)');
  assert(readTxt(join(A, 'hermes', 'README.md')).includes('Status: ⚪ Staged'),
    'hermes README badged Staged (marker filled)');
  assert(readTxt(join(A, 'opencode', 'README.md')).includes('Status: ⚪ Staged'),
    'opencode README badged Staged (marker filled)');
}

console.log(failures === 0 ? '\nALL ADAPTERS VALID' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
