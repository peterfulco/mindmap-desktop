#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

function argValue(flag, fallback = null) {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const serverScript = path.resolve(argValue('--server', path.join(HERE, 'mindmap-desktop-mcp.mjs')));
const workerPath = argValue('--worker', process.env.MINDMAP_ENGINE_WORKER || null);

if (!workerPath) {
  console.error('Usage: node self-test.mjs --worker <path-to-0.4.x-mindmap-engine> [--server <path-to-mindmap-desktop-mcp.mjs>]');
  process.exit(2);
}
if (!fs.existsSync(serverScript)) {
  console.error(`Server script not found: ${serverScript}`);
  process.exit(1);
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'mindmap-mcp-selftest-'));
const corpus = path.join(tempRoot, 'corpus');
const mapsOut = path.join(tempRoot, 'maps-output');
const jobsDir = path.join(tempRoot, 'jobs');
fs.mkdirSync(corpus, { recursive: true });
fs.mkdirSync(mapsOut, { recursive: true });
const phrase = 'mindmap self test beacon line';
fs.writeFileSync(path.join(corpus, 'alpha.txt'), `first line\n${phrase}\nlast line\n`, 'utf8');
fs.writeFileSync(path.join(corpus, 'beta.txt'), `other text\n${phrase} two\n`, 'utf8');

const outIndex = path.join(mapsOut, 'selftest.index.json');
const cachePath = path.join(mapsOut, 'selftest.cache.json.gz');
const syncIndex = path.join(mapsOut, 'selftest-sync.index.json');

const child = spawn(process.execPath, [serverScript, '--worker', path.resolve(workerPath)], {
  stdio: ['pipe', 'pipe', 'pipe'],
  windowsHide: true,
  shell: false,
  detached: process.platform !== 'win32',
  env: Object.assign({}, process.env, { MINDMAP_MCP_JOBS_DIR: jobsDir }),
});
child.stdin.on('error', () => {});

let stderrText = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', (d) => {
  stderrText += d;
  if (stderrText.length > 4000) stderrText = stderrText.slice(-4000);
});

const pending = new Map();
function rejectAllPending(err) {
  for (const p of pending.values()) {
    clearTimeout(p.timer);
    p.reject(err);
  }
  pending.clear();
}

function killChildTree(sig) {
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 10000 });
    } else if (child.pid != null) {
      try {
        process.kill(-child.pid, sig);
      } catch {
        try { child.kill(sig); } catch {}
      }
    }
  } catch {}
}

let buffer = '';
child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch (err) {
      rejectAllPending(new Error(`Non-JSON line on MCP stdout: ${line.slice(0, 200)}`));
      continue;
    }
    if (obj.id !== undefined && pending.has(obj.id)) {
      const p = pending.get(obj.id);
      pending.delete(obj.id);
      clearTimeout(p.timer);
      p.resolve(obj);
    }
  }
});

child.on('error', (err) => {
  rejectAllPending(err);
});
child.on('close', (code) => {
  rejectAllPending(new Error(`MCP server exited early with code ${code}: ${stderrText}`));
});

let nextId = 0;
function rpc(method, params) {
  const id = ++nextId;
  const msg = { jsonrpc: '2.0', id, method };
  if (params !== undefined) msg.params = params;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timed out waiting for MCP ${method}`));
    }, 120000);
    pending.set(id, { resolve, reject, timer });
    child.stdin.write(JSON.stringify(msg) + '\n');
  });
}

async function callTool(name, args) {
  const r = await rpc('tools/call', { name, arguments: args });
  if (!r.result || r.result.isError) {
    throw new Error(`${name} failed: ${JSON.stringify(r.result && r.result.structuredContent ? r.result.structuredContent : r)}`);
  }
  return r.result.structuredContent;
}

async function main() {
  try {
    const init = await rpc('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'mindmap-mcp-selftest', version: '1.0.0' },
    });
    if (init.result?.serverInfo?.name !== 'mindmap-desktop-mcp') {
      throw new Error(`Unexpected serverInfo: ${JSON.stringify(init.result?.serverInfo)}`);
    }
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

    const list = await rpc('tools/list', {});
    const toolNames = (list.result?.tools || []).map((t) => t.name);
    if (!Array.isArray(list.result?.tools) || list.result.tools.length !== 9) {
      throw new Error(`Expected 9 tools in tools/list, got ${JSON.stringify(toolNames)}`);
    }
    for (const required of ['mindmap_desktop_job_status', 'mindmap_desktop_job_cancel']) {
      if (!toolNames.includes(required)) throw new Error(`Missing expected tool ${required}`);
    }

    const health = await callTool('mindmap_desktop_health', {});
    if (!health.ok || !health.features_ok) {
      throw new Error(`Worker health/compatibility failed (need a 0.4.x worker): ${JSON.stringify(health)}`);
    }

    // 1. Default background build + polling (tests background default contract)
    const started = await callTool('mindmap_desktop_build', { root: corpus, out: outIndex, cache_path: cachePath });
    if (!started.job_id || started.background !== true) {
      throw new Error(`Expected background build response with job_id: ${JSON.stringify(started)}`);
    }
    const deadline = Date.now() + 90000;
    let jobStatus = null;
    while (Date.now() < deadline) {
      jobStatus = await callTool('mindmap_desktop_job_status', { job_id: started.job_id });
      if (jobStatus.status !== 'running') break;
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!jobStatus || jobStatus.status !== 'complete') {
      throw new Error(`Background build did not complete: ${JSON.stringify(jobStatus)}`);
    }

    // 2. Synchronous small build with background: false
    const syncBuild = await callTool('mindmap_desktop_build', { root: corpus, out: syncIndex, background: false });
    if (syncBuild.documents !== 2 || syncBuild.graph_digest !== jobStatus.result.graph_digest) {
      throw new Error(`Sync/background build mismatch: ${JSON.stringify(syncBuild)}`);
    }

    const found = await callTool('mindmap_desktop_find', { index: outIndex, text: phrase });
    if (found.count !== 2) throw new Error(`Expected 2 matches, got ${JSON.stringify(found)}`);

    const limited = await callTool('mindmap_desktop_find', { index: outIndex, text: phrase, limit: 1 });
    if (limited.count !== 2 || limited.returned !== 1 || limited.truncated !== true) {
      throw new Error(`Limit truncation contract failed: ${JSON.stringify(limited)}`);
    }

    const fresh = await callTool('mindmap_desktop_freshness', { root: corpus, cache_path: cachePath });
    if (fresh.status !== 'fresh') throw new Error(`Expected fresh status, got ${JSON.stringify(fresh)}`);

    console.log(
      JSON.stringify(
        {
          ok: true,
          workerPath: health.worker_path,
          workerSha256: health.worker_sha256,
          graphDigest: jobStatus.result.graph_digest,
          findCount: found.count,
          limitTruncatedCorrectly: true,
          freshnessStatus: fresh.status,
          backgroundJobTested: true,
          syncBuildTested: true,
          toolsCount: toolNames.length,
          customerFixesOk: health.customer_fixes_ok === true,
        },
        null,
        2
      )
    );
  } finally {
    try {
      child.stdin.end();
    } catch {}
    const alreadyGone = child.exitCode !== null || child.signalCode !== null;
    if (!alreadyGone) killChildTree('SIGTERM');
    const exited = alreadyGone || await new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), 3000);
      child.once('close', () => { clearTimeout(timer); resolve(true); });
    });
    if (!exited) killChildTree('SIGKILL');
    rejectAllPending(new Error('Self-test finished'));
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  rejectAllPending(err instanceof Error ? err : new Error(String(err)));
  killChildTree('SIGKILL');
  try {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  } catch {}
  console.error(`Self-test FAILED: ${err && err.message ? err.message : String(err)}`);
  process.exitCode = 1;
});
