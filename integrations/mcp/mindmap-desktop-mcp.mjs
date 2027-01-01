#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONTRACT = JSON.parse("{\"serverName\": \"mindmap-desktop-mcp\", \"version\": \"1.2.2\", \"customerFixFeatures\": [\"unreadable-file-skip\", \"utf8-stdio\", \"exclude-filters\", \"office-web-extraction\", \"lock-timeout\"], \"instructions\": \"Mindmap Desktop local retrieval via engine worker (wrapper 1.2.2). Source files are read-only and never modified. Always keep out (index) and cache_path outside source root and outside cloud-sync folders like Google Drive H: (use local disk such as C:/Mindmap-MCP-Maps or ~/Mindmap-MCP-Maps; cache_path must be outside root). Workflow: 1) call mindmap_desktop_health once (check features_ok for base 0.4.x support and customer_fixes_ok for hotfix features). 2) mindmap_desktop_build runs in BACKGROUND by default (background=true) and returns job_id immediately so hosts with ~60s tool timeouts do not disconnect; poll mindmap_desktop_job_status with job_id until status is 'complete' (pass background=false only for small folders to get result directly). On Google Drive or large folders, pass exclude_extensions such as ['.zip', '.gsheet', '.gdoc'] and exclude_dirs (relative folder paths from root) to skip downloading huge ZIPs or Drive shortcuts; excluded extensions are skipped before opening files. Do not start a second build for the same root+out while one is running: build deduplicates and returns already_running=true with the existing job_id; lock_timeout_seconds queues builds on the same drive lock. Use mindmap_desktop_job_cancel to stop a running job cleanly (POSIX worker group gets SIGTERM grace then SIGKILL escalation; Windows taskkill /T /F; last good index preserved). 3) mindmap_desktop_find on index (= job index_path) does case-insensitive literal substring search per line and skips files whose current SHA-256 differs from build, so edits need a rebuild to be found. Run mindmap_desktop_freshness with root and cache_path to check for changes. No OCR: image-only scanned PDFs and image/drawing files return no text matches. Text-layer PDF and DOCX and (on hotfix worker) .xlsx and .html text are searchable with --extract-documents; AES-encrypted PDFs open only when they have an empty user password and hotfix worker bundles cryptography; non-empty-password PDFs are skipped with a password note. PDF matches give page (1-based physical page) and page-relative line, plus page_label when PDF page labels differ (on updated hotfix worker); DOCX/XLSX/HTML give line only. Unreadable files (for example Google Drive .gsheet shortcuts raising EINVAL) are skipped on hotfix worker instead of aborting the build (check skipped_unreadable_count and extraction_failed_examples). mindmap_desktop_exact_fields supports only REQUIREMENT_CODE (1-100 unique IDs matching [A-Za-z0-9_-]{1,128}) and returns fallback=true on missing, duplicate, or conflicting evidence: treat fallback=true as abstention, never guess. focus PNG is visual only; find lines are authoritative. Background jobs survive MCP client disconnect/restart and have NO default wall-clock timeout (omit timeout_seconds for large or slow-drive builds; poll job_status progress and use job_cancel to stop; pass timeout_seconds only to set an explicit hard cap). This MCP server does not provide Bash output compaction. On cloud-hosted agents or remote HTTP connectors, source files and worker must exist in that remote environment, not on a laptop. On updated hotfix worker PDF extraction repairs fused word spaces on low-space pages when verified safe and flags suspect font glyph encoding in overview.extraction_warning_documents (advisory; OCR advised for those pages, which wrapper itself does not run). overview also adds conditional fields when present: extraction_failed_documents, extraction_warning_documents, skipped_unreadable_files, excluded_dirs, excluded_extensions. binary_documents mixes non-text formats, no-OCR scans, and extraction failures; read those breakdown fields for why.\", \"tools\": {\"mindmap_desktop_health\": {\"description\": \"Verify the Mindmap engine worker connection, worker SHA-256, base 0.4.x compatibility (features_ok), and customer hotfix capabilities (customer_fixes_ok: UTF-8 stdio, EINVAL/unreadable skip, AES/exclusions/xlsx/html/lock-timeout worker features).\", \"properties\": {}, \"required\": [], \"annotations\": {\"title\": \"Check Mindmap worker health\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_build\": {\"description\": \"Build a Mindmap index with text extraction enabled (PDF/DOCX plus XLSX/HTML on hotfix worker). BACKGROUND by default (background=true): returns job_id immediately to avoid ~60s Claude/MCP host timeouts; poll mindmap_desktop_job_status until complete. NO default wall-clock timeout kills long builds; pass timeout_seconds only if you explicitly want a hard time cap. Use background=false only for small folders. Background mode starts mindmap-engine directly without a separate supervisor process. out and cache_path must be outside root and on local disk. Use exclude_extensions (e.g. ['.zip', '.gsheet']) and exclude_dirs (relative folder paths) to avoid downloading big ZIPs or hitting Drive shortcut errors. On updated hotfix worker overview includes excluded_dirs/excluded_extensions and conditional extraction_failed_documents / extraction_warning_documents / skipped_unreadable_files when non-zero. Unreadable non-permission files are skipped on hotfix worker (skipped_unreadable_count in result).\", \"properties\": {\"root\": {\"type\": \"string\", \"description\": \"Source folder to index (read-only; never modified). Pick a specific folder, not a whole drive root containing app caches.\"}, \"out\": {\"type\": \"string\", \"description\": \"Index JSON output file path; MUST be outside source root. Parent folders are created.\"}, \"cache_path\": {\"type\": \"string\", \"description\": \"Optional build cache .json.gz file path; MUST be outside source root. Put on local disk (not H:/cloud sync folder). Required by engine for mindmap_desktop_freshness.\"}, \"background\": {\"type\": \"boolean\", \"description\": \"Run build in background and return job_id immediately (default true; avoids Claude Desktop ~60s MCP timeout). Pass false for synchronous small builds. Background mode starts mindmap-engine directly without a separate supervisor process.\"}, \"exclude_dirs\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"description\": \"Optional relative directory paths from root to skip entirely (e.g. ['BANKING', 'Archive/Old']). Requires exclude-filters worker feature.\"}, \"exclude_extensions\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"description\": \"Optional file extensions to skip BEFORE opening/hashing files (e.g. ['.zip', '.gsheet', '.gdoc'] or ['zip']). Saves cloud-drive download time. Requires exclude-filters worker feature.\"}, \"lock_timeout_seconds\": {\"type\": \"integer\", \"minimum\": 0, \"maximum\": 14400, \"description\": \"Max seconds to wait for another build's filesystem/drive lock (lock wait only, not build runtime cap; default 1800 for background jobs to queue politely on shared drives like H:, 0 for sync builds unless given).\"}, \"timeout_seconds\": {\"type\": \"integer\", \"minimum\": 30, \"description\": \"Optional hard wall-clock cap on build runtime in seconds (graceful SIGTERM then SIGKILL on POSIX). Omit for NO wall-clock timeout (default for long builds on slow drives).\"}}, \"required\": [\"root\", \"out\"], \"annotations\": {\"title\": \"Build Mindmap index (background default, PDF/DOCX/XLSX/HTML enabled)\", \"readOnlyHint\": false, \"destructiveHint\": false, \"openWorldHint\": false}}, \"mindmap_desktop_job_status\": {\"description\": \"Check status and live progress of a background build job from mindmap_desktop_build. Returns status ('running', 'complete', 'failed', 'timeout', 'cancelled'), progress (phase, processed, total, percent, eta_seconds), index_path/index_ready when complete, and error when failed. Jobs survive MCP server restart (persisted in local jobs folder).\", \"properties\": {\"job_id\": {\"type\": \"string\", \"pattern\": \"^[A-Za-z0-9_-]{1,64}$\", \"description\": \"Job ID returned by mindmap_desktop_build (for example job_1735689600123_ab12cd34).\"}}, \"required\": [\"job_id\"], \"annotations\": {\"title\": \"Get background build status and progress\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_job_cancel\": {\"description\": \"Stop a running background build job cleanly. On POSIX sends SIGTERM to worker process group with bounded grace then escalates to SIGKILL; on Windows uses taskkill /PID /T /F. Never modifies source files; atomic index save preserves any previously completed index at out. Idempotent: cancelling an already finished job reports its status without killing anything.\", \"properties\": {\"job_id\": {\"type\": \"string\", \"pattern\": \"^[A-Za-z0-9_-]{1,64}$\", \"description\": \"Job ID returned by mindmap_desktop_build.\"}}, \"required\": [\"job_id\"], \"annotations\": {\"title\": \"Cancel background build job cleanly\", \"readOnlyHint\": false, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_find\": {\"description\": \"Exact text search over a built Mindmap index (case-insensitive literal substring per line; live SHA-256 verified; changed/missing/unreadable/unextractable files skipped). Returns path, line, text, and for PDFs page (1-based physical page) and page-relative line, plus page_label on updated hotfix worker when PDF page labels differ. Rebuild after source edits to find new/changed lines.\", \"properties\": {\"index\": {\"type\": \"string\", \"description\": \"Path to the index JSON produced by mindmap_desktop_build (or job index_path when status is complete).\"}, \"text\": {\"type\": \"string\", \"description\": \"Text substring to find (case-insensitive literal match; Unicode text supported over UTF-8 stdio).\"}, \"limit\": {\"type\": \"integer\", \"minimum\": 1, \"maximum\": 1000, \"description\": \"Maximum matches returned (default 50; count reports total matches).\"}}, \"required\": [\"index\", \"text\"], \"annotations\": {\"title\": \"Find exact text (SHA-256 verified)\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_overview\": {\"description\": \"Summarize total files (documents), text-searchable files (readable_documents), non-text/unreadable files (binary_documents), and extensions (snapshot as built). Also includes when non-zero/present: extraction_failed_documents, extraction_warning_documents (suspect font glyph encoding - OCR advised), skipped_unreadable_files, excluded_dirs, excluded_extensions.\", \"properties\": {\"index\": {\"type\": \"string\"}}, \"required\": [\"index\"], \"annotations\": {\"title\": \"Summarize index overview\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_exact_fields\": {\"description\": \"Return verified REQUIREMENT_CODE answers with source locators; abstains (fallback=true) when an ID maps to missing, duplicate, or conflicting values. Only REQUIREMENT_CODE is supported.\", \"properties\": {\"index\": {\"type\": \"string\"}, \"project_ids\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"minItems\": 1, \"maxItems\": 100, \"description\": \"1 to 100 unique IDs matching ^[A-Za-z0-9_-]{1,128}$\"}, \"field\": {\"type\": \"string\", \"description\": \"Field name. Only \\\"REQUIREMENT_CODE\\\" is supported by the engine (default REQUIREMENT_CODE).\"}}, \"required\": [\"index\", \"project_ids\"], \"annotations\": {\"title\": \"Extract verified REQUIREMENT_CODE values\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_freshness\": {\"description\": \"Exact SHA-256 freshness check comparing current source files against a retained build cache without rebuilding. Requires cache_path from a build that used cache_path; automatically honors the build's exclude_dirs/exclude_extensions and reports unreadable files in issues with status 'incomplete' instead of crashing.\", \"properties\": {\"root\": {\"type\": \"string\"}, \"cache_path\": {\"type\": \"string\", \"description\": \"Cache .json.gz path passed as cache_path during mindmap_desktop_build.\"}, \"previous_root\": {\"type\": \"string\", \"description\": \"Optional prior source path when source moved (passed as --cache-root).\"}, \"limit\": {\"type\": \"integer\", \"minimum\": 0, \"maximum\": 1000}}, \"required\": [\"root\", \"cache_path\"], \"annotations\": {\"title\": \"Check exact SHA-256 freshness\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_focus\": {\"description\": \"Render a budgeted focus PNG from an index using Pillow embedded in the engine worker (visual view only; exact lines from mindmap_desktop_find are authoritative).\", \"properties\": {\"index\": {\"type\": \"string\"}, \"task\": {\"type\": \"string\"}, \"out\": {\"type\": \"string\", \"description\": \"Output PNG file path outside source folder.\"}}, \"required\": [\"index\", \"task\", \"out\"], \"annotations\": {\"title\": \"Render focus PNG\", \"readOnlyHint\": false, \"destructiveHint\": false, \"openWorldHint\": false}}}}");
const SUPERVISOR_SRC = "'use strict';\nconst fs = require('fs');\nconst os = require('os');\nconst path = require('path');\nconst { spawn, spawnSync } = require('child_process');\n\nconst spec = JSON.parse(process.argv[1]);\nconst jobDir = spec.job_dir;\nconst jobJson = spec.job_json;\nconst progressPath = spec.progress_path;\nconst stdoutLog = path.join(jobDir, 'worker-stdout.log');\nconst stderrLog = path.join(jobDir, 'worker-stderr.log');\nconst timeoutNum = Number(spec.timeout_seconds);\nconst timeoutMs = (spec.timeout_seconds != null && Number.isFinite(timeoutNum) && timeoutNum > 0)\n  ? Math.max(1, Math.round(timeoutNum * 1000))\n  : null;\nconst startedDefault = Date.now() / 1000;\n\nconst state = { finished: false, cancelling: false, cancelled: false, timedOut: false, child: null, timer: null, graceTimer: null, spawnError: null };\n\nfunction nowSec() {\n  return Date.now() / 1000;\n}\n\nfunction sleepMs(ms) {\n  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);\n}\n\nfunction readJob() {\n  try {\n    return JSON.parse(fs.readFileSync(jobJson, 'utf8'));\n  } catch {\n    return {};\n  }\n}\n\nfunction writeJobPatch(patch) {\n  const cur = readJob();\n  Object.assign(cur, patch);\n  cur.updated_unix = nowSec();\n  if (cur.job_id == null) cur.job_id = spec.job_id;\n  if (cur.started_unix == null) cur.started_unix = startedDefault;\n  const tmp = jobJson + '.tmp-' + process.pid;\n  for (let attempt = 0; attempt < 6; attempt += 1) {\n    try {\n      fs.writeFileSync(tmp, JSON.stringify(cur), 'utf8');\n      fs.renameSync(tmp, jobJson);\n      return;\n    } catch {\n      try { sleepMs(25); } catch {}\n    }\n  }\n  try { fs.rmSync(tmp, { force: true }); } catch {}\n}\n\nfunction readTail(filePath, maxBytes) {\n  try {\n    const fd = fs.openSync(filePath, 'r');\n    try {\n      const size = fs.fstatSync(fd).size;\n      const len = Math.min(size, maxBytes);\n      const buf = Buffer.alloc(len);\n      fs.readSync(fd, buf, 0, len, Math.max(0, size - len));\n      return buf.toString('utf8');\n    } finally {\n      fs.closeSync(fd);\n    }\n  } catch {\n    return '';\n  }\n}\n\nfunction hardKillWorkerTree() {\n  const ch = state.child;\n  if (!ch || ch.pid == null) return;\n  if (process.platform === 'win32') {\n    try {\n      spawnSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 });\n    } catch {}\n  } else {\n    try { process.kill(-ch.pid, 'SIGKILL'); } catch {}\n    try { ch.kill('SIGKILL'); } catch {}\n  }\n}\n\nfunction beginTerminationGraceful() {\n  const ch = state.child;\n  if (!ch || ch.pid == null) {\n    if (!state.finished) {\n      state.finished = true;\n      if (state.cancelled) writeCancelledTerminal();\n      process.exit(0);\n    }\n    return;\n  }\n  if (process.platform === 'win32') {\n    hardKillWorkerTree();\n    return;\n  }\n  if (ch.exitCode !== null || ch.signalCode !== null) {\n    hardKillWorkerTree();\n    if (!state.finished) {\n      state.finished = true;\n      if (state.cancelled) writeCancelledTerminal();\n      process.exit(0);\n    }\n    return;\n  }\n  try { process.kill(-ch.pid, 'SIGTERM'); } catch {\n    try { ch.kill('SIGTERM'); } catch {}\n  }\n  if (state.graceTimer) clearTimeout(state.graceTimer);\n  state.graceTimer = setTimeout(() => {\n    hardKillWorkerTree();\n  }, 1800);\n}\n\nfunction writeCancelledTerminal() {\n  const cur = readJob();\n  writeJobPatch({\n    status: 'cancelled',\n    finished_unix: cur.finished_unix || nowSec(),\n    error: 'Cancelled by user via mindmap_desktop_job_cancel',\n  });\n}\n\nfunction onCancelSignal() {\n  if (state.finished || state.cancelling) return;\n  state.cancelling = true;\n  state.cancelled = true;\n  if (state.timer) clearTimeout(state.timer);\n  writeJobPatch({ cancel_requested: true });\n  beginTerminationGraceful();\n}\n\nprocess.on('SIGTERM', onCancelSignal);\nprocess.on('SIGINT', onCancelSignal);\n\nwriteJobPatch({ status: 'running', pid: process.pid, error: null });\n\nconst childEnv = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' });\nlet child;\nlet outFd = null;\nlet errFd = null;\ntry {\n  outFd = fs.openSync(stdoutLog, 'w');\n  errFd = fs.openSync(stderrLog, 'w');\n  child = spawn(String(spec.worker), spec.args.map(String).concat(['--progress-file', progressPath]), {\n    cwd: jobDir || os.tmpdir(),\n    stdio: ['ignore', outFd, errFd],\n    windowsHide: true,\n    shell: false,\n    detached: process.platform !== 'win32',\n    env: childEnv,\n  });\n  fs.closeSync(outFd); outFd = null;\n  fs.closeSync(errFd); errFd = null;\n} catch (err) {\n  if (outFd !== null) { try { fs.closeSync(outFd); } catch {} }\n  if (errFd !== null) { try { fs.closeSync(errFd); } catch {} }\n  state.finished = true;\n  writeJobPatch({\n    status: 'failed',\n    finished_unix: nowSec(),\n    error: 'Failed to spawn worker: ' + String((err && err.message) || err),\n  });\n  process.exit(0);\n}\n\nstate.child = child;\nwriteJobPatch({ worker_pid: child.pid || null, status: 'running' });\n\nchild.on('error', (err) => {\n  state.spawnError = err;\n});\n\nif (timeoutMs !== null) {\n  state.timer = setTimeout(() => {\n    if (state.finished || state.cancelling) return;\n    state.cancelling = true;\n    state.timedOut = true;\n    writeJobPatch({ timeout_started: true });\n    beginTerminationGraceful();\n  }, timeoutMs);\n}\n\nchild.on('close', (code, signal) => {\n  if (state.timer) clearTimeout(state.timer);\n  if (state.graceTimer) clearTimeout(state.graceTimer);\n  if (state.finished) return;\n  state.finished = true;\n\n  const cur = readJob();\n  if (state.cancelled || cur.cancel_requested || cur.status === 'cancelled') {\n    if (process.platform !== 'win32') hardKillWorkerTree();\n    writeCancelledTerminal();\n    process.exit(0);\n  }\n\n  if (state.timedOut) {\n    if (process.platform !== 'win32') hardKillWorkerTree();\n    writeJobPatch({\n      status: 'timeout',\n      finished_unix: nowSec(),\n      error: 'mindmap-engine timed out after ' + Math.round((timeoutMs || 0) / 1000) + 's and was terminated',\n      returncode: code,\n    });\n    process.exit(0);\n  }\n\n  const out = readTail(stdoutLog, 4 * 1024 * 1024);\n  const errText = readTail(stderrLog, 32768);\n  const lines = out.split(/\\r?\\n/);\n  let parsed = null;\n  for (let i = lines.length - 1; i >= 0; i -= 1) {\n    const t = lines[i].trim();\n    if (t.startsWith('{')) {\n      try {\n        const candidate = JSON.parse(t);\n        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {\n          parsed = candidate;\n          break;\n        }\n      } catch {}\n    }\n  }\n\n  if (state.spawnError) {\n    writeJobPatch({\n      status: 'failed',\n      finished_unix: nowSec(),\n      error: 'Failed to start mindmap-engine worker: ' + state.spawnError.message,\n      returncode: code,\n    });\n  } else if (parsed && parsed.ok && code === 0) {\n    writeJobPatch({ status: 'complete', result: parsed.result, returncode: 0, finished_unix: nowSec(), error: null });\n  } else {\n    const msg = (parsed && parsed.error) || errText.trim().slice(-1000) || ('mindmap-engine exited with code ' + code + (signal ? ' signal ' + signal : ''));\n    writeJobPatch({ status: 'failed', finished_unix: nowSec(), error: String(msg).slice(0, 2000), returncode: code });\n  }\n  process.exit(0);\n});\n";

const SERVER_NAME = CONTRACT.serverName;
const SERVER_VERSION = CONTRACT.version;
const SERVER_INSTRUCTIONS = CONTRACT.instructions;
const CUSTOMER_FIX_FEATURES = CONTRACT.customerFixFeatures;
const TOOLS = CONTRACT.tools;

const SUPPORTED_PROTOCOLS = new Set(['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25']);
const DEFAULT_PROTOCOL_VERSION = '2025-06-18';
const ENGINE_PROTOCOL_VERSION = 1;
const MAX_INDEX_BYTES_FOR_NODE_LISTING = 32 * 1024 * 1024;
const MAX_EXAMPLES = 50;
const MAX_STDOUT_BYTES = 64 * 1024 * 1024;
const MAX_STDERR_BYTES = 8 * 1024 * 1024;
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const TYPES = {
  string: (v) => typeof v === 'string',
  boolean: (v) => typeof v === 'boolean',
  integer: (v) => Number.isInteger(v),
  number: (v) => typeof v === 'number' && Number.isFinite(v),
  array: (v) => Array.isArray(v),
};

let CLI_WORKER = null;
const activeChildren = new Set();
let writeChain = Promise.resolve();
let shuttingDown = false;
const compatCache = new Map();
const inflightSyncBuilds = new Set();

export { TOOLS, SERVER_NAME, SERVER_VERSION, SERVER_INSTRUCTIONS, CUSTOMER_FIX_FEATURES, validateArguments, execute, handleMessage, resolveWorker, runWorker };

function expandHome(value) {
  if (value === '~') return os.homedir();
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2));
  return value;
}

function isRegularFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function ensureExecBit(p) {
  if (process.platform === 'win32') return;
  try {
    fs.accessSync(p, fs.constants.X_OK);
  } catch {
    try { fs.chmodSync(p, 0o755); } catch {}
  }
}

function candidateWorkerPaths() {
  const name = process.platform === 'win32' ? 'mindmap-engine.exe' : 'mindmap-engine';
  const candidates = [
    path.join(SCRIPT_DIR, 'engine-worker', name),
    path.join(path.dirname(SCRIPT_DIR), 'engine-worker', name),
  ];
  const env = process.env;
  const localApp = env.LOCALAPPDATA;
  if (process.platform === 'win32') {
    if (localApp) candidates.push(path.join(localApp, 'Programs', 'Mindmap Desktop', 'resources', 'engine-worker', name));
    for (const key of ['ProgramFiles', 'ProgramFiles(x86)']) {
      if (env[key]) candidates.push(path.join(env[key], 'Mindmap Desktop', 'resources', 'engine-worker', name));
    }
    if (localApp) {
      const programs = path.join(localApp, 'Programs');
      try {
        for (const entry of fs.readdirSync(programs).sort()) {
          candidates.push(path.join(programs, entry, 'resources', 'engine-worker', name));
        }
      } catch {}
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Mindmap Desktop.app/Contents/Resources/engine-worker/mindmap-engine');
    candidates.push(path.join(os.homedir(), 'Applications', 'Mindmap Desktop.app', 'Contents', 'Resources', 'engine-worker', 'mindmap-engine'));
  } else {
    candidates.push('/opt/Mindmap Desktop/resources/engine-worker/mindmap-engine', '/usr/local/bin/mindmap-engine');
    for (const dir of (env.PATH || '').split(path.delimiter).filter(Boolean)) {
      candidates.push(path.join(dir, name));
    }
  }
  return candidates;
}

function resolveWorker() {
  const explicit = CLI_WORKER || process.env.MINDMAP_ENGINE_WORKER;
  if (explicit && explicit.trim()) {
    const p = path.resolve(expandHome(explicit.trim()));
    return { worker: isRegularFile(p) ? p : null, checked: [p] };
  }
  const candidates = candidateWorkerPaths();
  for (const c of candidates) {
    if (isRegularFile(c)) {
      ensureExecBit(c);
      return { worker: c, checked: candidates.map((x) => String(x)) };
    }
  }
  return { worker: null, checked: candidates.map((x) => String(x)) };
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function killProcessTree(proc) {
  if (!proc || proc.pid == null) return;
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 });
    } catch {}
  } else {
    try { process.kill(-proc.pid, 'SIGKILL'); } catch {}
  }
  try { proc.kill('SIGKILL'); } catch {}
}

function killPidTreeByPid(pid) {
  const p = Number(pid);
  if (!Number.isInteger(p) || p <= 0) return;
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(p), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 });
    } catch {}
  } else {
    try { process.kill(-p, 'SIGKILL'); } catch {}
    try { process.kill(p, 'SIGKILL'); } catch {}
  }
}

const bgDirectWorkers = new Map();

function nowSeconds() {
  return Date.now() / 1000;
}

function readLogTail(filePath, maxBytes) {
  try {
    const fd = fs.openSync(filePath, 'r');
    try {
      const size = fs.fstatSync(fd).size;
      const len = Math.min(size, maxBytes);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, Math.max(0, size - len));
      return buf.toString('utf8');
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return '';
  }
}

function parseLastJsonObject(text) {
  const lines = String(text || '').split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const t = lines[i].trim();
    if (!t.startsWith('{')) continue;
    try {
      const candidate = JSON.parse(t);
      if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) return candidate;
    } catch {}
  }
  return null;
}

function killBgWorkerTreeHard(workPid) {
  const p = Number(workPid);
  if (!Number.isInteger(p) || p <= 0) return;
  if (process.platform === 'win32') {
    try { spawnSync('taskkill', ['/PID', String(p), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 }); } catch {}
  } else {
    try { process.kill(-p, 'SIGKILL'); } catch {}
    try { process.kill(p, 'SIGKILL'); } catch {}
  }
}

function signalBgWorkerTreeSigterm(workPid) {
  const p = Number(workPid);
  if (!Number.isInteger(p) || p <= 0) return;
  try { process.kill(-p, 'SIGTERM'); } catch {
    try { process.kill(p, 'SIGTERM'); } catch {}
  }
}

function computeDirectExitPatch(cur, jobDir, outPath, code, signal, codeKnown, spawnError) {
  const finished = nowSeconds();
  if (cur.cancel_requested || cur.status === 'cancelled') {
    return { status: 'cancelled', finished_unix: cur.finished_unix || finished, error: 'Cancelled by user via mindmap_desktop_job_cancel', cancel_requested: true };
  }
  if (cur.timeout_requested) {
    return {
      status: 'timeout',
      finished_unix: cur.finished_unix || finished,
      error: 'mindmap-engine timed out after ' + Math.round(Number(cur.timeout_seconds || 0)) + 's and was terminated',
      returncode: codeKnown && code != null ? code : null,
    };
  }
  if (spawnError) {
    return {
      status: 'failed',
      finished_unix: finished,
      error: 'Failed to start mindmap-engine worker: ' + String(spawnError.message || spawnError).slice(0, 1500),
      returncode: codeKnown && code != null ? code : null,
    };
  }
  const outText = readLogTail(path.join(jobDir, 'worker-stdout.log'), 4 * 1024 * 1024);
  const errText = readLogTail(path.join(jobDir, 'worker-stderr.log'), 32768);
  const parsed = parseLastJsonObject(outText);
  const succeeded = Boolean(parsed && parsed.ok) && (codeKnown ? code === 0 : isRegularFile(outPath));
  if (succeeded) {
    return { status: 'complete', result: parsed.result, returncode: codeKnown ? (code == null ? 0 : code) : 0, finished_unix: finished, error: null };
  }
  const fallbackMsg = codeKnown
    ? ('mindmap-engine exited with code ' + (code == null ? 'null' : code) + (signal ? ' signal ' + signal : ''))
    : 'mindmap-engine background worker exited without reporting completion (check worker-stderr.log and worker-stdout.log).';
  const msg = (parsed && parsed.error) || errText.trim().slice(-1000) || fallbackMsg;
  return {
    status: 'failed',
    finished_unix: finished,
    error: String(msg).slice(0, 2000),
    returncode: codeKnown ? (code == null ? null : code) : (cur.returncode == null ? null : cur.returncode),
  };
}

function finishDirectEntry(jobId, entry, code, signal, codeKnown) {
  if (entry.finished) return;
  entry.finished = true;
  if (entry.timer) clearTimeout(entry.timer);
  if (entry.graceTimer) clearTimeout(entry.graceTimer);
  bgDirectWorkers.delete(jobId);
  const cur = readJobJson(entry.jobJson, 2) || {};
  if (cur.status !== 'running') return;
  const patch = computeDirectExitPatch(cur, entry.jobDir, String(cur.out || entry.out || ''), code, signal, codeKnown, entry.spawnError);
  try { writeJobPatchFs(entry.jobJson, patch); } catch {}
}

function startDirectTimeoutKill(entry, jobJson, workPid) {
  try { writeJobPatchFs(jobJson, { timeout_requested: true }); } catch {}
  if (process.platform === 'win32') {
    killBgWorkerTreeHard(workPid);
    return;
  }
  signalBgWorkerTreeSigterm(workPid);
  const holder = entry || { graceTimer: null, finished: false };
  if (holder.graceTimer == null && !holder.finished) {
    holder.graceTimer = setTimeout(() => killBgWorkerTreeHard(workPid), 1800);
    holder.graceTimer.unref?.();
  }
}

function pidAlive(pid) {
  const p = Number(pid);
  if (!Number.isInteger(p) || p <= 0) return false;
  if (process.platform !== 'win32' && fs.existsSync('/proc')) {
    try {
      const txt = fs.readFileSync(`/proc/${p}/stat`, 'utf8');
      const r = txt.lastIndexOf(')');
      if (r >= 0) {
        const state = txt.slice(r + 2).split(' ')[0];
        if (state === 'Z' || state === 'X') return false;
      }
    } catch {}
  }
  try {
    process.kill(p, 0);
    return true;
  } catch (err) {
    return Boolean(err && err.code === 'EPERM');
  }
}

function runWorker(args, timeoutMs = 120000) {
  const { worker, checked } = resolveWorker();
  if (!worker) {
    return Promise.reject(
      new Error('mindmap-engine worker not found. Set MINDMAP_ENGINE_WORKER to the full path of mindmap-engine (or mindmap-engine.exe), or pass --worker. Checked: ' + checked.slice(0, 6).join('; '))
    );
  }
  ensureExecBit(worker);

  return new Promise((resolve, reject) => {
    const cmdArgs = args.map((a) => String(a));
    const childEnv = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' });
    const child = spawn(worker, cmdArgs, {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      shell: false,
      detached: process.platform !== 'win32',
      env: childEnv,
    });
    activeChildren.add(child);

    const stdoutChunks = [];
    const stderrChunks = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let settled = false;
    let abortedReason = null;

    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      activeChildren.delete(child);
      fn(value);
    };

    const timer = Number(timeoutMs) > 0 ? setTimeout(() => {
      abortedReason = new Error(`mindmap-engine timed out after ${Math.round(Number(timeoutMs) / 1000)}s and was terminated`);
      killProcessTree(child);
      finish(reject, abortedReason);
    }, Number(timeoutMs)) : null;

    child.on('error', (err) => {
      finish(reject, new Error(`Failed to start mindmap-engine worker at ${worker}: ${err.message}`));
    });

    child.stdout.on('data', (chunk) => {
      if (settled) return;
      stdoutBytes += chunk.length;
      if (stdoutBytes > MAX_STDOUT_BYTES) {
        abortedReason = new Error('mindmap-engine stdout exceeded 64 MiB buffer cap and was terminated');
        killProcessTree(child);
        finish(reject, abortedReason);
        return;
      }
      stdoutChunks.push(chunk);
    });

    child.stderr.on('data', (chunk) => {
      if (settled) return;
      const remaining = MAX_STDERR_BYTES - stderrBytes;
      if (remaining <= 0) return;
      const slice = chunk.length <= remaining ? chunk : chunk.subarray(0, remaining);
      stderrChunks.push(slice);
      stderrBytes += slice.length;
    });

    child.on('close', (code, signal) => {
      if (settled) return;
      const out = Buffer.concat(stdoutChunks, stdoutBytes).toString('utf8');
      const errText = Buffer.concat(stderrChunks, stderrBytes).toString('utf8');
      let parsed = null;
      const lines = out.split(/\r?\n/);
      for (let i = lines.length - 1; i >= 0; i -= 1) {
        const t = lines[i].trim();
        if (t.startsWith('{')) {
          try {
            const candidate = JSON.parse(t);
            if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
              parsed = candidate;
              break;
            }
          } catch {}
        }
      }
      if (!parsed) {
        const detail = (errText.trim() || out.trim()).slice(-1500);
        finish(reject, new Error(`mindmap-engine exited with code ${code} (signal ${signal}) and no JSON result: ${detail}`));
        return;
      }
      if (code !== 0 || !parsed.ok) {
        const msg = parsed.error || errText.trim().slice(-1000) || `engine exit ${code}`;
        finish(reject, new Error(String(msg).slice(0, 1500)));
        return;
      }
      finish(resolve, parsed.result);
    });
  });
}

function assertOutsideRoot(child, root, label) {
  const rc = path.resolve(expandHome(root));
  const cc = path.resolve(expandHome(child));
  const rel = path.relative(rc, cc);
  if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
    throw new Error(`${label} must be outside the source root (got ${cc} inside ${rc}; put indexes and caches in a separate folder such as C:/Mindmap-MCP-Maps or $HOME/Mindmap-MCP-Maps)`);
  }
  return cc;
}

function nodeListings(indexPath) {
  const p = path.resolve(indexPath);
  let st;
  try {
    st = fs.statSync(p);
  } catch {
    return {};
  }
  if (!st.isFile() || st.size > MAX_INDEX_BYTES_FOR_NODE_LISTING) return {};
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const nodes = Array.isArray(data.nodes) ? data.nodes.filter((n) => n && n.kind === 'document') : [];
  const failed = nodes.filter((n) => n.extraction_error).map((n) => ({ path: n.path, error: n.extraction_error }));
  const nonText = nodes.filter((n) => !n.readable_text && !n.extraction_error).map((n) => n.path);
  return {
    extraction_failed_count: failed.length,
    extraction_failed_examples: failed.slice(0, MAX_EXAMPLES),
    non_text_files_count: nonText.length,
    non_text_files_examples: nonText.slice(0, MAX_EXAMPLES),
    path_lists_truncated: failed.length > MAX_EXAMPLES || nonText.length > MAX_EXAMPLES,
  };
}

function enrichBuildPayload(built, out, cache) {
  const payload = Object.assign({}, built);
  if (cache) payload.cache_path = cache;
  try {
    Object.assign(payload, nodeListings(out));
  } catch (err) {
    payload.node_listing_note = `Built index successfully; unreadable-file example listing unavailable: ${err.message}`;
  }
  const overview = payload.overview || {};
  if (overview.binary_documents > 0) {
    payload.note =
      `${overview.binary_documents} of ${overview.documents} files are not text-searchable. ` +
      'That includes non-text formats, image-only scans (no OCR), and encrypted/unextractable PDFs; see overview.extraction_failed_documents when present. Only text-bearing files return matches in mindmap_desktop_find.';
  }
  return payload;
}

function validateArguments(name, arguments_) {
  const spec = TOOLS[name];
  if (!arguments_ || typeof arguments_ !== 'object' || Array.isArray(arguments_)) {
    throw new Error('arguments must be an object');
  }
  const keys = Object.keys(arguments_);
  const unknown = keys.filter((k) => !Object.prototype.hasOwnProperty.call(spec.properties, k)).sort();
  if (unknown.length) throw new Error(`Unknown arguments: ${unknown.join(', ')}`);
  const missing = spec.required.filter((k) => !keys.includes(k));
  if (missing.length) throw new Error(`Missing arguments: ${missing.join(', ')}`);
  for (const key of keys) {
    const schema = spec.properties[key];
    const value = arguments_[key];
    if (typeof value === 'boolean' && (schema.type === 'integer' || schema.type === 'number')) {
      throw new Error(`${key} must be ${schema.type}`);
    }
    if (!TYPES[schema.type](value)) throw new Error(`${key} must be ${schema.type}`);
    if (schema.type === 'string' && value.trim().length === 0) throw new Error(`${key} must not be empty`);
    if (schema.minimum !== undefined && value < schema.minimum) throw new Error(`${key} must be >= ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) throw new Error(`${key} must be <= ${schema.maximum}`);
    if (schema.type === 'array') {
      if (schema.minItems !== undefined && value.length < schema.minItems) {
        throw new Error(`${key} must have at least ${schema.minItems} item(s)`);
      }
      if (schema.maxItems !== undefined && value.length > schema.maxItems) {
        throw new Error(`${key} must have at most ${schema.maxItems} items`);
      }
      if (schema.items && schema.items.type === 'string') {
        for (const item of value) {
          if (typeof item !== 'string' || item.trim().length === 0) throw new Error(`${key} items must be non-empty strings`);
        }
      }
    }
  }
}

function jobsRoot() {
  const override = process.env.MINDMAP_MCP_JOBS_DIR;
  if (override && override.trim()) return path.resolve(expandHome(override.trim()));
  if (process.platform === 'win32') {
    const base = process.env.LOCALAPPDATA || os.tmpdir();
    return path.join(base, 'MindmapMCP', 'jobs');
  }
  if (process.platform === 'darwin') {
    const home = os.homedir() || os.tmpdir();
    return path.join(home, 'Library', 'Caches', 'MindmapMCP', 'jobs');
  }
  const home = os.homedir();
  const base = process.env.XDG_CACHE_HOME || (home ? path.join(home, '.cache') : os.tmpdir());
  return path.join(base, 'mindmap-mcp', 'jobs');
}

function validateJobId(jobId) {
  if (typeof jobId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(jobId)) {
    throw new Error('Invalid job_id format: expected 1-64 letters, digits, underscores, or hyphens');
  }
  return jobId;
}

function jobFilePaths(jobId) {
  validateJobId(jobId);
  const rootDir = jobsRoot();
  const jobDir = path.join(rootDir, jobId);
  if (path.dirname(jobDir) !== rootDir) throw new Error('job_id path containment check failed');
  return { jobDir, jobJson: path.join(jobDir, 'job.json'), progressPath: path.join(jobDir, 'progress.ndjson') };
}

function sleepSyncMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function readJobJson(jobJson, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return JSON.parse(fs.readFileSync(jobJson, 'utf8'));
    } catch {
      if (attempt < retries) sleepSyncMs(20);
    }
  }
  return null;
}

function writeJobPatchFs(jobJson, patch) {
  const cur = readJobJson(jobJson, 2) || {};
  Object.assign(cur, patch);
  const tmp = jobJson + '.tmp-' + process.pid;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      fs.writeFileSync(tmp, JSON.stringify(cur, null, 2), 'utf8');
      fs.renameSync(tmp, jobJson);
      return cur;
    } catch {
      sleepSyncMs(25);
    }
  }
  try { fs.rmSync(tmp, { force: true }); } catch {}
  throw new Error('Could not write background job state file atomically: ' + jobJson);
}

function readProgressTail(progressPath) {
  try {
    const fd = fs.openSync(progressPath, 'r');
    try {
      const size = fs.fstatSync(fd).size;
      const len = Math.min(size, 65536);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, Math.max(0, size - len));
      const lines = buf.toString('utf8').split(/\r?\n/).reverse();
      for (const line of lines) {
        const t = line.trim();
        if (!t.startsWith('{')) continue;
        try {
          const obj = JSON.parse(t);
          if (obj && typeof obj.phase === 'string') {
            const processed = Number(obj.processed || 0);
            const total = obj.total == null ? null : Number(obj.total);
            const percent = total !== null && total > 0 ? Math.floor(((100 * processed) / total) * 10 + 0.5) / 10 : (total === 0 ? 0 : null);
            return {
              phase: obj.phase,
              processed,
              total,
              percent,
              eta_seconds: obj.eta_seconds == null ? null : Number(obj.eta_seconds),
            };
          }
        } catch {}
      }
    } finally {
      fs.closeSync(fd);
    }
  } catch {}
  return null;
}

function summarizeJob(job, progressPath) {
  const nowSec = Date.now() / 1000;
  const started = Number(job.started_unix || nowSec);
  const finished = job.finished_unix == null ? null : Number(job.finished_unix);
  const elapsedRaw = Math.max(0, (finished !== null ? finished : nowSec) - started);
  const elapsed = Math.floor(elapsedRaw * 10 + 0.5) / 10;
  const status = String(job.status || 'unknown');
  const error = job.error == null ? null : String(job.error);
  let hint = null;
  if (status === 'failed' && error && error.includes('already running')) {
    hint = 'Another build currently holds the lock for this drive/filesystem. Poll its job_id if known, or retry with a larger lock_timeout_seconds (queued builds wait for the drive lock).';
  } else if (status === 'complete') {
    hint = 'Index ready. Call mindmap_desktop_find with index set to index_path (and mindmap_desktop_freshness with root and cache_path when cache_path was used).';
  }
  const indexPath = String(job.out || job.index_path || '');
  return {
    ok: true,
    job_id: String(job.job_id),
    status,
    background: true,
    root: String(job.root || ''),
    out: indexPath,
    index_path: indexPath,
    cache_path: job.cache_path == null ? null : String(job.cache_path),
    pid: job.pid == null ? null : Number(job.pid),
    worker_pid: job.worker_pid == null ? null : Number(job.worker_pid),
    started_unix: started,
    finished_unix: finished,
    elapsed_seconds: elapsed,
    progress: status === 'running' ? readProgressTail(progressPath) : null,
    result: status === 'complete' ? (job.result == null ? null : enrichBuildPayload(job.result, String(job.out || ''), job.cache_path || null)) : null,
    error,
    returncode: job.returncode == null ? null : Number(job.returncode),
    index_ready: status === 'complete' && Boolean(indexPath) && isRegularFile(indexPath),
    hint,
  };
}

function getJobRecordAndPaths(jobId) {
  const { jobDir, jobJson, progressPath } = jobFilePaths(jobId);
  if (!isRegularFile(jobJson)) throw new Error('Unknown job_id (no background job found with this ID): ' + jobId);
  let job = readJobJson(jobJson, 3);
  if (!job || typeof job !== 'object') throw new Error('Job state file unreadable for job_id: ' + jobId);
  if (job.status === 'running' && job.runner_mode === 'direct-worker') {
    const workPid = Number(job.worker_pid || job.pid || 0);
    const age = Date.now() / 1000 - Number(job.started_unix || Date.now() / 1000);
    const entry = bgDirectWorkers.get(jobId);
    const timeoutSec = job.timeout_seconds == null ? null : Number(job.timeout_seconds);
    if (timeoutSec !== null && Number.isFinite(timeoutSec) && timeoutSec > 0 && age >= timeoutSec && workPid > 0 && pidAlive(workPid)) {
      startDirectTimeoutKill(entry, jobJson, workPid);
      job = readJobJson(jobJson, 1) || job;
    } else if (workPid <= 0 && age > 10) {
      job = writeJobPatchFs(jobJson, {
        status: 'failed',
        finished_unix: nowSeconds(),
        error: 'Background worker failed to record a worker PID within startup window; worker did not start cleanly. Rerun or use background=false.',
      });
    } else if (!entry && (workPid <= 0 || !pidAlive(workPid))) {
      const cur = readJobJson(jobJson, 2) || job;
      const patch = computeDirectExitPatch(cur, jobDir, String(cur.out || ''), null, null, false, null);
      if (patch.status === 'complete' || patch.status === 'cancelled' || patch.status === 'timeout') {
        if (patch.status !== 'complete') killBgWorkerTreeHard(workPid);
      }
      job = writeJobPatchFs(jobJson, patch);
    }
  } else if (job.status === 'running') {
    const pid = Number(job.pid || 0);
    const age = Date.now() / 1000 - Number(job.started_unix || Date.now() / 1000);
    const dead = (pid > 0 && !pidAlive(pid)) || (pid <= 0 && age > 10);
    if (dead) {
      job = writeJobPatchFs(jobJson, {
        status: 'failed',
        finished_unix: Date.now() / 1000,
        error: 'Background job runner exited before reporting final status (force-killed or crashed). Check whether index_path was saved, or rerun with cache_path to resume from checkpoints.',
      });
    }
  }
  return { job, jobDir, jobJson, progressPath };
}

function findRunningJobForTarget(rootAbs, outAbs) {
  const rootDir = jobsRoot();
  let names;
  try {
    names = fs.readdirSync(rootDir).filter((n) => n.startsWith('job_')).sort().reverse().slice(0, 300);
  } catch {
    return null;
  }
  for (const name of names) {
    const jobJson = path.join(rootDir, name, 'job.json');
    const job = readJobJson(jobJson, 0);
    if (!job || job.status !== 'running') continue;
    if (job.root !== rootAbs || job.out !== outAbs) continue;
    const pid = Number(job.pid || 0);
    const age = Date.now() / 1000 - Number(job.started_unix || Date.now() / 1000);
    if ((pid > 0 && pidAlive(pid)) || (pid <= 0 && age <= 10)) return job;
  }
  return null;
}

async function workerFeatures(worker) {
  let st = null;
  try { st = fs.statSync(worker); } catch {}
  const key = worker + '::' + (st ? String(st.mtimeMs) + ':' + String(st.size) : 'unknown');
  if (compatCache.has(key)) return compatCache.get(key);
  const compat = await runWorker(['compatibility'], 30000);
  const features = Array.isArray(compat && compat.features) ? compat.features.slice() : [];
  compatCache.set(key, features);
  return features;
}

function validateExclusionArgs(arguments_) {
  const dirs = Array.isArray(arguments_.exclude_dirs) ? arguments_.exclude_dirs.slice() : [];
  const exts = Array.isArray(arguments_.exclude_extensions) ? arguments_.exclude_extensions.slice() : [];
  for (const d of dirs) {
    if (typeof d !== 'string' || !d.trim()) throw new Error('exclude_dirs entries must be non-empty strings');
    const norm = d.trim().replace(/\\/g, '/');
    const parts = norm.split('/');
    if (norm.startsWith('/') || /^[A-Za-z]:/.test(norm) || parts.includes('..')) {
      throw new Error('exclude_dirs entries must be relative folder paths inside root (no .., not absolute, not root itself): ' + d);
    }
    const trimmed = norm.replace(/^\.\//, '').replace(/\/+$/, '');
    if (!trimmed || trimmed === '.') throw new Error('exclude_dirs cannot exclude the source root itself: ' + d);
  }
  for (const e of exts) {
    if (typeof e !== 'string' || !e.trim() || e.includes('/') || e.includes('\\')) {
      throw new Error('exclude_extensions entries must be extension strings such as ".zip": ' + String(e));
    }
  }
  return { dirs, exts };
}

async function buildWorkerArgs(root, out, cache, arguments_, background, timeoutSeconds) {
  const { dirs, exts } = validateExclusionArgs(arguments_);
  const explicitLock = Object.prototype.hasOwnProperty.call(arguments_, 'lock_timeout_seconds');
  const lockTimeout = explicitLock ? Number(arguments_.lock_timeout_seconds) : (background ? 1800 : 0);

  let features = null;
  if (dirs.length || exts.length || lockTimeout > 0 || explicitLock) {
    const { worker } = resolveWorker();
    features = await workerFeatures(worker);
  }

  if ((dirs.length || exts.length) && !(features || []).includes('exclude-filters')) {
    throw new Error('Configured mindmap-engine worker does not support exclude_dirs/exclude_extensions (missing feature "exclude-filters"). Use the customer-fixed 1.2 mindmap-engine worker.');
  }

  const cmd = ['build', root, '--out', out, '--extract-documents'];
  if (cache) cmd.push('--cache-path', cache);
  for (const d of dirs) cmd.push('--exclude-dir', d);
  for (const e of exts) cmd.push('--exclude-ext', e);
  if (lockTimeout > 0) {
    if ((features || []).includes('lock-timeout')) {
      cmd.push('--lock-timeout', String(lockTimeout));
    } else if (explicitLock) {
      throw new Error('Configured mindmap-engine worker does not support lock_timeout_seconds (missing feature "lock-timeout"). Use the customer-fixed 1.2 mindmap-engine worker.');
    }
  } else if (explicitLock && (features || []).includes('lock-timeout')) {
    cmd.push('--lock-timeout', '0');
  }
  return cmd;
}

function buildBackgroundResponse(jobSummary, alreadyRunning, note) {
  return {
    ok: true,
    background: true,
    job_id: jobSummary.job_id,
    status: jobSummary.status,
    already_running: alreadyRunning,
    root: jobSummary.root,
    out: jobSummary.out,
    index_path: jobSummary.index_path,
    cache_path: jobSummary.cache_path,
    poll_tool: 'mindmap_desktop_job_status',
    cancel_tool: 'mindmap_desktop_job_cancel',
    note,
  };
}

function startBackgroundBuild(root, out, cache, cmd, timeoutSeconds) {
  const existing = findRunningJobForTarget(root, out);
  if (existing) {
    const { progressPath } = jobFilePaths(String(existing.job_id));
    return buildBackgroundResponse(
      summarizeJob(existing, progressPath),
      true,
      'A build for this root and out is already running; returning its existing job_id instead of starting a duplicate build.',
    );
  }

  const jobId = 'job_' + String(Date.now()).padStart(13, '0') + '_' + crypto.randomBytes(4).toString('hex');
  const { jobDir, jobJson, progressPath } = jobFilePaths(jobId);
  fs.mkdirSync(jobDir, { recursive: true });
  const startedUnix = Date.now() / 1000;
  fs.writeFileSync(
    jobJson,
    JSON.stringify({
      job_id: jobId,
      status: 'running',
      root,
      out,
      index_path: out,
      cache_path: cache,
      pid: null,
      worker_pid: null,
      started_unix: startedUnix,
      finished_unix: null,
      result: null,
      error: null,
      returncode: null,
      timeout_seconds: timeoutSeconds,
      cancel_requested: false,
      runner_mode: 'direct-worker',
    }, null, 2),
    'utf8',
  );

  const resolved = resolveWorker();
  const workerPath = resolved.worker;
  if (!workerPath) {
    const errMsg = 'mindmap-engine worker not found. Set MINDMAP_ENGINE_WORKER to the full path of mindmap-engine (or mindmap-engine.exe), or pass --worker. Checked: ' + (resolved.checked || []).slice(0, 6).join('; ');
    writeJobPatchFs(jobJson, { status: 'failed', finished_unix: nowSeconds(), error: errMsg });
    const { job: failedJob } = getJobRecordAndPaths(jobId);
    return buildBackgroundResponse(summarizeJob(failedJob, progressPath), false, 'Background worker could not be resolved; inspect job_status for details.');
  }
  ensureExecBit(workerPath);

  const args = cmd.map(String).concat(['--progress-file', progressPath]);
  const childEnv = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' });
  let outFd = null;
  let errFd = null;
  let child = null;
  try {
    outFd = fs.openSync(path.join(jobDir, 'worker-stdout.log'), 'w');
    errFd = fs.openSync(path.join(jobDir, 'worker-stderr.log'), 'w');
    child = spawn(workerPath, args, {
      cwd: jobDir || os.tmpdir(),
      stdio: ['ignore', outFd, errFd],
      windowsHide: true,
      shell: false,
      detached: true,
      env: childEnv,
    });
  } catch (err) {
    writeJobPatchFs(jobJson, {
      status: 'failed',
      finished_unix: nowSeconds(),
      error: 'Failed to spawn mindmap-engine worker: ' + String((err && err.message) || err).slice(0, 1500),
    });
    const { job: failedJob } = getJobRecordAndPaths(jobId);
    return buildBackgroundResponse(summarizeJob(failedJob, progressPath), false, 'Background worker spawn failed immediately; inspect job_status error for details.');
  } finally {
    if (outFd !== null) { try { fs.closeSync(outFd); } catch {} }
    if (errFd !== null) { try { fs.closeSync(errFd); } catch {} }
  }

  const entry = { child, jobDir, jobJson, out, finished: false, spawnError: null, timer: null, graceTimer: null };
  bgDirectWorkers.set(jobId, entry);
  child.on('error', (err) => {
    if (entry.finished) return;
    entry.spawnError = err;
    finishDirectEntry(jobId, entry, null, null, false);
  });
  child.on('close', (code, signal) => {
    finishDirectEntry(jobId, entry, code, signal, true);
  });

  if (child.pid == null) {
    entry.spawnError = new Error('spawn returned no process id');
    finishDirectEntry(jobId, entry, null, null, false);
    const { job: noPidJob } = getJobRecordAndPaths(jobId);
    return buildBackgroundResponse(summarizeJob(noPidJob, progressPath), false, 'Background worker returned no process ID; inspect job_status error.');
  }

  writeJobPatchFs(jobJson, { status: 'running', pid: child.pid, worker_pid: child.pid, error: null });

  if (timeoutSeconds !== null && Number.isFinite(Number(timeoutSeconds)) && Number(timeoutSeconds) > 0) {
    const workPid = child.pid;
    entry.timer = setTimeout(() => {
      if (entry.finished) return;
      startDirectTimeoutKill(entry, jobJson, workPid);
    }, Math.max(1, Math.round(Number(timeoutSeconds) * 1000)));
    entry.timer.unref?.();
  }

  child.unref();

  const { job } = getJobRecordAndPaths(jobId);
  const summary = summarizeJob(job, progressPath);
  return buildBackgroundResponse(
    summary,
    false,
    'Background build started directly on mindmap-engine worker (pid ' + child.pid + ', no separate supervisor process); poll mindmap_desktop_job_status with job_id until status is complete, then call mindmap_desktop_find with index = index_path.',
  );
}

async function cancelBackgroundJob(jobId) {
  const { job, jobJson, progressPath } = getJobRecordAndPaths(jobId);
  if (job.status !== 'running') {
    return {
      ok: true,
      job_id: jobId,
      status: String(job.status),
      already_finished: true,
      index_path: String(job.out || ''),
      note: 'Job already reached a terminal state; nothing was killed.',
    };
  }

  writeJobPatchFs(jobJson, { cancel_requested: true });
  const supPid = Number(job.pid || 0);
  const workPid = Number(job.worker_pid || job.pid || 0);

  if (job.runner_mode === 'direct-worker') {
    const entry = bgDirectWorkers.get(jobId);
    if (process.platform === 'win32') {
      if (workPid > 0) killBgWorkerTreeHard(workPid);
      const deadlineWin = Date.now() + 2000;
      while (Date.now() < deadlineWin && workPid > 0 && pidAlive(workPid)) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    } else {
      signalBgWorkerTreeSigterm(workPid);
      const deadlinePosix = Date.now() + 1800;
      while (Date.now() < deadlinePosix && workPid > 0 && pidAlive(workPid)) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      killBgWorkerTreeHard(workPid);
    }
    if (entry) {
      entry.finished = true;
      if (entry.timer) clearTimeout(entry.timer);
      if (entry.graceTimer) clearTimeout(entry.graceTimer);
      bgDirectWorkers.delete(jobId);
    }
  } else if (process.platform === 'win32') {
    if (supPid > 0) {
      try { spawnSync('taskkill', ['/PID', String(supPid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 }); } catch {}
    }
    if (Number(job.worker_pid || 0) > 0) {
      try { spawnSync('taskkill', ['/PID', String(job.worker_pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 15000 }); } catch {}
    }
  } else {
    if (supPid > 0 && pidAlive(supPid)) {
      try { process.kill(supPid, 'SIGTERM'); } catch {}
    } else if (workPid > 0 && pidAlive(workPid)) {
      killPidTreeByPid(workPid);
    }
    const deadline = Date.now() + 3000;
    while (Date.now() < deadline && supPid > 0 && pidAlive(supPid)) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (supPid > 0 && pidAlive(supPid)) killPidTreeByPid(supPid);
    if (workPid > 0 && pidAlive(workPid)) killPidTreeByPid(workPid);
  }

  writeJobPatchFs(jobJson, {
    status: 'cancelled',
    finished_unix: job.finished_unix || Date.now() / 1000,
    error: 'Cancelled by user via mindmap_desktop_job_cancel',
    cancel_requested: true,
  });
  void progressPath;
  return {
    ok: true,
    job_id: jobId,
    status: 'cancelled',
    already_finished: false,
    index_path: String(job.out || ''),
    note: 'Background job process tree terminated; source files and any previously completed index were preserved.',
  };
}

async function execute(name, arguments_) {
  validateArguments(name, arguments_);

  if (name === 'mindmap_desktop_health') {
    const { worker, checked } = resolveWorker();
    if (!worker) {
      return {
        ok: false,
        error: 'mindmap-engine worker not found; set MINDMAP_ENGINE_WORKER to mindmap-engine (or .exe)',
        checked_paths: checked,
      };
    }
    const compat = await runWorker(['compatibility'], 30000);
    const features = Array.isArray(compat && compat.features) ? compat.features : [];
    const requiredFeatures = ['build', 'find', 'overview', 'document-extraction', 'exact-fields', 'freshness'];
    const missingFeatures = requiredFeatures.filter((f) => !features.includes(f));
    const engineProtocolOk = Boolean(compat && compat.engineProtocolVersion === ENGINE_PROTOCOL_VERSION);
    const missingFix = CUSTOMER_FIX_FEATURES.filter((f) => !features.includes(f));
    const baseOk = engineProtocolOk && missingFeatures.length === 0;
    let recommendation = baseOk
      ? null
      : 'Incompatible worker for this MCP server: use a 0.4.x mindmap-engine worker (0.4.1 recommended; 0.2.0 workers lack document-extraction, exact-fields, and freshness).';
    if (baseOk && missingFix.length) {
      recommendation = 'Base 0.4.x features OK, but customer hotfix features are missing: ' + missingFix.join(', ') + '. Update mindmap-engine to the customer-fixed worker for Google Drive shortcut resilience, AES PDFs, large drawing streams, xlsx/html, exclusions, and queued lock waits.';
    }
    return {
      ok: baseOk,
      worker_path: worker,
      worker_sha256: sha256File(worker),
      compatibility: compat,
      engine_protocol_ok: engineProtocolOk,
      required_features: requiredFeatures,
      features_ok: missingFeatures.length === 0,
      missing_features: missingFeatures,
      recommendation,
      customer_fix_features: CUSTOMER_FIX_FEATURES.slice(),
      missing_customer_fix_features: missingFix,
      customer_fixes_ok: baseOk && missingFix.length === 0,
      wrapper_version: SERVER_VERSION,
      background_jobs_supported: true,
      utf8_worker_env_enforced: true,
    };
  }

  if (name === 'mindmap_desktop_build') {
    const root = path.resolve(expandHome(arguments_.root));
    let st;
    try { st = fs.statSync(root); } catch { throw new Error('Source root is not a directory: ' + root); }
    if (!st.isDirectory()) throw new Error('Source root is not a directory: ' + root);
    const out = assertOutsideRoot(arguments_.out, root, 'out');
    let cache = null;
    if (arguments_.cache_path) {
      cache = assertOutsideRoot(arguments_.cache_path, root, 'cache_path');
      if (cache === out) throw new Error('cache_path must differ from out');
    }
    const timeoutSeconds = arguments_.timeout_seconds == null ? null : Number(arguments_.timeout_seconds);
    const background = arguments_.background === undefined ? true : arguments_.background;
    const cmd = await buildWorkerArgs(root, out, cache, arguments_, background, timeoutSeconds);

    if (background) {
      return startBackgroundBuild(root, out, cache, cmd, timeoutSeconds);
    }

    const targetKey = root + '\n' + out;
    const runningBg = findRunningJobForTarget(root, out);
    if (runningBg || inflightSyncBuilds.has(targetKey)) {
      throw new Error('A build for this root and out is already running' + (runningBg ? ' (job_id ' + runningBg.job_id + ')' : '') + '; poll mindmap_desktop_job_status instead of starting a duplicate build.');
    }
    inflightSyncBuilds.add(targetKey);
    try {
      const built = await runWorker(cmd, timeoutSeconds ? timeoutSeconds * 1000 : null);
      return enrichBuildPayload(built, out, cache);
    } finally {
      inflightSyncBuilds.delete(targetKey);
    }
  }

  if (name === 'mindmap_desktop_job_status') {
    const { job, progressPath } = getJobRecordAndPaths(arguments_.job_id);
    return summarizeJob(job, progressPath);
  }

  if (name === 'mindmap_desktop_job_cancel') {
    return cancelBackgroundJob(arguments_.job_id);
  }

  if (name === 'mindmap_desktop_find') {
    const limit = arguments_.limit ?? 50;
    const found = await runWorker(['find', arguments_.index, arguments_.text], 120000);
    const matches = Array.isArray(found.matches) ? found.matches : [];
    const total = Number.isInteger(found.count) ? found.count : matches.length;
    const shown = matches.slice(0, limit);
    return { count: total, returned: shown.length, truncated: total > shown.length, matches: shown };
  }

  if (name === 'mindmap_desktop_overview') {
    return runWorker(['overview', arguments_.index], 120000);
  }

  if (name === 'mindmap_desktop_exact_fields') {
    const ids = arguments_.project_ids.slice();
    const field = arguments_.field || 'REQUIREMENT_CODE';
    for (const id of ids) {
      if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
        throw new Error(`Invalid project_id ${JSON.stringify(id)}: IDs may contain only letters, digits, underscores, and hyphens (1-128 chars)`);
      }
    }
    if (new Set(ids).size !== ids.length) throw new Error('project_ids must be unique');
    return runWorker(['exact-fields', arguments_.index, ...ids, '--field', field], 120000);
  }

  if (name === 'mindmap_desktop_freshness') {
    const limit = arguments_.limit ?? 100;
    const cmd = ['freshness', arguments_.root, '--cache-path', arguments_.cache_path, '--limit', String(limit)];
    if (arguments_.previous_root) cmd.push('--cache-root', arguments_.previous_root);
    return runWorker(cmd, 600000);
  }

  if (name === 'mindmap_desktop_focus') {
    const out = path.resolve(expandHome(arguments_.out));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const result = await runWorker(['focus', arguments_.index, arguments_.task, '--out', out], 300000);
    return { out, result, note: 'Visual focus PNG only; use mindmap_desktop_find for authoritative exact lines.' };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function toolResult(id, payload, isError) {
  return response(id, {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
    isError: Boolean(isError),
  });
}

function response(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function errorResponse(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
    return errorResponse(null, -32600, 'JSON-RPC request must be an object');
  }
  if (msg.id === undefined || msg.id === null) return null;
  const id = msg.id;
  const method = msg.method;
  if (typeof method !== 'string') return errorResponse(id, -32600, 'Invalid JSON-RPC request');

  if (method === 'initialize') {
    const requested = msg.params && typeof msg.params.protocolVersion === 'string' ? msg.params.protocolVersion : null;
    return response(id, {
      protocolVersion: requested && SUPPORTED_PROTOCOLS.has(requested) ? requested : DEFAULT_PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      instructions: SERVER_INSTRUCTIONS,
    });
  }
  if (method === 'ping') return response(id, {});
  if (method === 'tools/list') {
    return response(id, {
      tools: Object.entries(TOOLS).map(([name, spec]) => ({
        name,
        description: spec.description,
        inputSchema: {
          type: 'object',
          properties: spec.properties,
          required: spec.required,
          additionalProperties: false,
        },
        annotations: spec.annotations,
      })),
    });
  }
  if (method !== 'tools/call') return errorResponse(id, -32601, `Method not found: ${method}`);

  const params = msg.params && typeof msg.params === 'object' && !Array.isArray(msg.params) ? msg.params : {};
  if (msg.params !== undefined && msg.params !== null && (typeof msg.params !== 'object' || Array.isArray(msg.params))) {
    return errorResponse(id, -32602, 'params must be an object');
  }
  const name = params.name;
  if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(TOOLS, name)) {
    return errorResponse(id, -32602, `Unknown tool: ${JSON.stringify(name)}`);
  }
  const args = params.arguments === undefined || params.arguments === null ? {} : params.arguments;

  try {
    const result = await execute(name, args);
    return toolResult(id, result, false);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return toolResult(id, { ok: false, error: message.slice(0, 2000) }, true);
  }
}

function sendMessage(obj) {
  if (!obj) return;
  writeChain = writeChain.then(
    () =>
      new Promise((resolve) => {
        const line = JSON.stringify(obj) + '\n';
        process.stdout.write(line, 'utf8', () => resolve());
      })
  );
}

let pendingRequests = 0;
let stdinClosed = false;

function killAllChildren() {
  for (const child of activeChildren) killProcessTree(child);
  activeChildren.clear();
}

function maybeExitAfterDrain() {
  if (!stdinClosed || pendingRequests !== 0 || shuttingDown) return;
  shuttingDown = true;
  killAllChildren();
  writeChain.then(
    () => process.exit(0),
    () => process.exit(0)
  );
}

function shutdownNow(exitCode) {
  if (shuttingDown) return;
  shuttingDown = true;
  killAllChildren();
  writeChain.finally(() => process.exit(exitCode));
}

function main() {
  const argv = process.argv.slice(2);
  const wi = argv.indexOf('--worker');
  if (wi !== -1 && argv[wi + 1]) CLI_WORKER = argv[wi + 1];

  process.stdout.on('error', () => {});
  process.stdin.on('error', () => {
    stdinClosed = true;
    maybeExitAfterDrain();
  });

  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    if (shuttingDown || !line.trim()) return;
    pendingRequests += 1;
    const finishOne = () => {
      pendingRequests -= 1;
      maybeExitAfterDrain();
    };
    let work;
    try {
      work = handleMessage(JSON.parse(line));
    } catch (err) {
      work = Promise.resolve(errorResponse(null, -32700, String(err && err.message ? err.message : err)));
    }
    Promise.resolve(work)
      .then(sendMessage, (err) => sendMessage(errorResponse(null, -32603, String(err && err.message ? err.message : err))))
      .then(finishOne, finishOne);
  });
  rl.on('close', () => {
    stdinClosed = true;
    maybeExitAfterDrain();
  });
  process.on('SIGINT', () => shutdownNow(130));
  process.on('SIGTERM', () => shutdownNow(143));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
