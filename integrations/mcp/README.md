# `mindmap-desktop` MCP server (cross-platform, worker-backed)

This folder contains the local MCP server referenced in [`AI-INTEGRATIONS.md`](../../AI-INTEGRATIONS.md) and [`docs/ai/`](../../docs/ai/claude.md). It wraps a **0.4.x `mindmap-engine` worker binary** (version **1.2.2**, 9 tools) so MCP clients get PDF/DOCX text extraction (plus XLSX/HTML on hotfix workers), verified exact text search, freshness, `REQUIREMENT_CODE` lookups, focus PNG rendering, **background builds with status polling, deduplication and process-tree cancel**, and exclusions (on `exclude-filters` workers) over local stdio.

## Files

- **`mindmap-desktop-mcp.mjs`** — primary server: **Node.js ≥ 18, zero npm dependencies** (built-ins only: `fs`, `os`, `path`, `crypto`, `readline`, `child_process`, `url`).
- **`mindmap_desktop_mcp.py`** — equivalent server: **Python ≥ 3.11, standard library only**. Exposes the exact same 9 tools, schemas, descriptions, annotations, and `instructions` (byte-identical `tools/list` and `instructions` verified by cross-implementation parity tests). Wrapper 1.2.2 uses a single shared embedded contract JSON so both implementations cannot drift. Requires `python -B mindmap_desktop_mcp.py` (note `-B` is Python-only, never pass it to Node).
- **`self-test.mjs`** — zero-dependency end-to-end smoke test you can run from a terminal after setup.
- **`build-mcpb.mjs`** — dependency-free deterministic builder for a Claude Desktop `.mcpb` one-click bundle.
- **`mcpb-manifest-v0.3.schema.json`** — unmodified official MCPB v0.3 JSON schema from [`anthropics/mcpb`](https://github.com/anthropics/mcpb) (`schemas/mcpb-manifest-latest.schema.json`), included so bundles can be validated offline. Licensed under **Apache-2.0** (the `anthropics/mcpb` [`LICENSE`](https://github.com/anthropics/mcpb/blob/main/LICENSE) states that specification contributions are licensed under Apache-2.0). Only `manifest.json` inside a `.mcpb` is governed by this schema.
- **`LICENSE-APACHE-2.0.txt`** and **`NOTICE`** — Apache License 2.0 text and upstream `Mindmap Original` copyright notice (byte-identical to the engine's `LICENSE` and `NOTICE`). Both the MCP wrapper scripts and the `mindmap-engine` worker are Apache-2.0.

## Prerequisites

1. **Runtime for the wrapper:** Node.js ≥ 18 (`node` on PATH or full `node.exe` path) — or Python ≥ 3.11 for `mindmap_desktop_mcp.py`.
2. **A 0.4.x `mindmap-engine` worker binary** (embeds Python, `pypdf` 7.4.2, and Pillow; `PIL.ImageMath` excluded):
   - Do **not** use a **0.2.0** worker — 0.2.0 lacks `document-extraction`, `exact-fields`, and `freshness` worker commands. `mindmap_desktop_health` checks required features and returns `ok: false` / `features_ok: false` with a recommendation on a 0.2.0 worker.
   - `mcp-1.2.2` `.mcpb` bundles package **official `0.4.3` hotfix workers** (SHA-256 values in [`CAPABILITIES.md` §1](../../CAPABILITIES.md#1-release-and-worker-version-facts)) which report `features_ok: true` and `customer_fixes_ok: true`; wrapper `1.2.2` also works with official `0.4.1` workers (`customer_fixes_ok: false`).
   - Official 0.4.1 worker SHA-256 values and exact paths inside unpacked official packages are listed in [`CAPABILITIES.md` §1](../../CAPABILITIES.md#1-release-and-worker-version-facts).

## Run the smoke test (recommended right after installing)

From your machine's terminal (Node ≥ 18):

```bash
# Linux/macOS:
node integrations/mcp/self-test.mjs --worker "/abs/path/to/mindmap-engine"

# Windows PowerShell:
node .\integrations\mcp\self-test.mjs --worker "C:\path\to\mindmap-engine.exe"
```

The self-test creates a temporary corpus with two small text files and isolated temp job/maps folders, launches `mindmap-desktop-mcp.mjs`, performs a real MCP `initialize` and `tools/list` (**expects 9 tools**, checks `job_status` and `job_cancel` present), runs `mindmap_desktop_health` (asserts base `ok`/`features_ok: true` and records `customer_fixes_ok`), runs the **default background `mindmap_desktop_build`** (`background` omitted → `true`), polls `mindmap_desktop_job_status` until `status == "complete"`, verifies `background: false` sync build produces the same `graph_digest`, runs `mindmap_desktop_find` (expects 2 exact matches and verifies `limit: 1` reports `count: 2, returned: 1, truncated: true`), and runs `mindmap_desktop_freshness` (`status: "fresh"`). It prints one JSON object with `ok: true`, `workerSha256`, `graphDigest`, `customerFixesOk`, `toolsCount: 9`, `backgroundJobTested`, `syncBuildTested`, closes the server cleanly, and deletes its temporary directory. It never writes inside the corpus folder and makes no network calls. Pass a **hotfix** worker to see `customerFixesOk: true` (official 0.4.1 worker gives `customerFixesOk: false` while passing base checks).

## How to run the server manually / configure in a client

Node form (args use script path first, optional `--worker` after):

```bash
node /abs/path/to/mindmap-desktop-mcp.mjs --worker /abs/path/to/mindmap-engine
```

Python form:

```bash
python3 -B /abs/path/to/mindmap_desktop_mcp.py --worker /abs/path/to/mindmap-engine
```

Or set environment variable **`MINDMAP_ENGINE_WORKER`** to the absolute worker path (used when `--worker` CLI argument is not given). Precedence: **`--worker` CLI arg > `MINDMAP_ENGINE_WORKER` env > sibling `engine-worker/` folders (script folder or parent folder, used by `.mcpb` layout) > standard Desktop install paths / PATH on POSIX**.

Server configuration variables understood:

- `MINDMAP_ENGINE_WORKER` (optional string): full absolute path to `mindmap-engine` / `mindmap-engine.exe`.
- Standard Node/Python env such as `PATH` (needed if `command` is `node`/`python` without absolute path) and OS temp/home vars. **No API keys or network tokens are needed or read by this server.**

Build and run parameters on tools:

- Tool execution / supervision timeouts:
  - `health` worker `compatibility` call: **30s**; `job_status`: local file read, no worker spawned (returns promptly even while builds run); `job_cancel`: up to ~3s graceful process-tree stop then `SIGKILL` escalation.
- `build` with `background: true` (default): spawns `mindmap-engine` directly (`detached: true`, unref'd; no separate supervisor process and never spawns `process.execPath`/`sys.executable`) and returns `job_id` immediately; there is **no default wall-clock timeout** (`timeout_seconds` omitted = run until complete or `job_cancel`). If caller explicitly passes `timeout_seconds` (integer ≥30, no maximum), timeout is enforced via timer while wrapper runs and checked on `job_status` polls after wrapper restart (SIGTERM grace then SIGKILL on POSIX, `taskkill /T /F` on Windows; `job` ends `status: "timeout"`).
  - `build` with `background: false` (sync): no default wall-clock cutoff unless `timeout_seconds` explicitly passed; `runWorker` stops worker process tree on explicit timeout or >64 MiB stdout / >8 MiB stderr overflow.
  - `find` / `overview` / `exact_fields`: **120s** worker process cap (use `limit` on `find` to keep returned matches small).
  - `freshness`: **600s** worker cap. `focus`: **300s** worker cap.
- **Host-side MCP timeout note:** wrapper 1.2.2's background default means big builds no longer hit Claude Desktop's ~60s MCP request timeout (Claude Desktop has no config key for that timeout). Host tool timeout settings below still matter if you call `background: false` or large `find` queries:
  - Codex `tool_timeout_sec` defaults to **60s** — configs set `1800` (`../configs/codex.config.toml`).
  - Antigravity `timeoutSeconds` defaults to **180s** per call — configs set `1800` (seconds).
  - Gemini CLI `timeout` defaults to `600000` ms — configs set `1800000` (milliseconds).
  - Grok Terminal UI `tool_timeout_sec` defaults to 6000s, but inline MCP output cap defaults to **20,000 bytes** (`GROK_MAX_MCP_OUTPUT_BYTES` or `[mcp] max_output_bytes` raises it).

## Background jobs and worker compatibility quick reference (1.2.2)

- `mindmap_desktop_health` reports `features_ok` (base 0.4.x support) and `customer_fixes_ok` (worker advertises `unreadable-file-skip`, `utf8-stdio`, `exclude-filters`, `office-web-extraction`, `lock-timeout`). Official `0.4.1` workers report `features_ok: true`, `customer_fixes_ok: false`: base search, PDF/DOCX, freshness, exact-fields, UTF-8 `find` (via wrapper env), background jobs, and cancel all work; passing `exclude_dirs`/`exclude_extensions` on such a worker returns a clear `isError` naming `exclude-filters`.
- `job.json` status values: `running`, `complete`, `failed`, `timeout`, `cancelled`. Jobs folder override: `MINDMAP_MCP_JOBS_DIR` (defaults in [`../skills/mindmap-mcp/references/tools.md`](../skills/mindmap-mcp/references/tools.md), which also documents all 9 tool argument and return shapes in full).
- When building `.mcpb` bundles or manually updating an unpacked extension folder, always regenerate/copy matching `manifest.json` from this 1.2.2 server: `manifest.json` `tools` and `version` come from `TOOLS`/`SERVER_VERSION` (1.2.2 → 9 tools). Mixing an old 7-tool `manifest.json` with 1.2.2 `server/index.mjs` causes tool-list mismatch in MCPB hosts.

## Protocol and behavior details (for AI developers)

- **Transport:** MCP stdio — newline-delimited JSON-RPC 2.0 objects on `stdin`/`stdout`, UTF-8. Only valid JSON-RPC responses are written to `stdout` (diagnostics never pollute `stdout`; child worker stdout/stderr are captured via pipes with `stdin` of child set to `ignore`/`DEVNULL` so workers never steal MCP bytes).
- **Supported classic MCP `protocolVersion` values:** `2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25` (server echoes client's requested version when in this set, else responds with `2025-06-18`). Implements `initialize` (returns `capabilities: {"tools": {"listChanged": false}}`, `serverInfo`, and `instructions`), `ping`, `tools/list`, `tools/call`. JSON-RPC notifications (messages without `id`) receive **no response** (per spec). Unknown methods (including OpenCode's `server/discover` probe) return `-32601` so clients fall back cleanly. Malformed JSON returns `-32700` and server continues.
- **Tool schemas and annotations:** `inputSchema` objects use simple JSON Schema (`type: object`, `properties`, `required`, `additionalProperties: false`, `minimum`, `maximum`, `minItems`, `maxItems`, string `items`) without `$schema` or root combinators. Every tool includes `annotations` (`title`, `readOnlyHint`, `destructiveHint`, `idempotentHint` on read-only tools, `openWorldHint: false`).
- **Tool result envelope:** `structuredContent` contains the result object (`{ ok: false, error }` on runtime failure) and `content` contains `[{ "type": "text", "text": <pretty JSON of same object> }]`; failures set `isError: true`. (`mindmap_desktop_health` on an unreachable worker returns a normal tool result with `structuredContent.ok === false` and `checked_paths` so MCP stays connected and diagnosable.)
- **EOF, ordering, and signal handling:** Node processes lines asynchronously (serialized stdout write queue); immediate responses (including `-32700` parse errors and `-32602` errors) are queued in **exact input line order**, while concurrent worker-backed `tools/call` calls may finish out of order — clients correlate by JSON-RPC `id`. Python processes lines sequentially in input order. Both servers **drain cleanly before exiting on stdin EOF** and handle broken pipes (`EPIPE`/`BrokenPipeError`) without crashing or printing tracebacks if a client closes stdout early. On `SIGINT`/`SIGTERM`, Node kills worker process trees and exits (130/143); Python's signal handler kills active workers and exits via `SystemExit(130/143)` with `finally` cleanup. Worker timeouts and output cap overflow (>64 MiB stdout or >8 MiB stderr) also kill the process tree cleanly (Windows `taskkill /PID <pid> /T /F`; POSIX process-group `SIGKILL` with `detached: true` spawn groups). Child processes spawn with `windowsHide: true` and `shell: false` so no console windows flash on Windows and shell injection through paths is avoided.

## Building a Claude Desktop `.mcpb` one-click bundle

Run with Node ≥ 18 (no npm install needed):

```bash
# Windows x64 bundle (default --platform win32; icon and license files default from repo/script folder):
node integrations/mcp/build-mcpb.mjs --worker "C:/path/to/mindmap-engine.exe" --out mindmap-desktop-mcp-win32-x64.mcpb

# Explicit options if needed (--name and --display-name keep multi-arch bundles distinct in Claude Desktop's extension list,
# because compatibility.platforms only distinguishes darwin/win32/linux, not CPU architecture):
node integrations/mcp/build-mcpb.mjs --worker "<worker>" --icon "<icon.png>" --out "<out.mcpb>" --platform win32
node integrations/mcp/build-mcpb.mjs --worker "<mac-arm64-worker>" --platform darwin --name mindmap-desktop-mcp-darwin-arm64 --display-name "Mindmap Desktop (macOS Apple Silicon)" --out mindmap-mcp-darwin-arm64.mcpb
```

What `build-mcpb.mjs` produces:

- A standard ZIP archive named `.mcpb` containing `manifest.json`, `server/index.mjs` (byte-identical copy of `mindmap-desktop-mcp.mjs`), `engine-worker/mindmap-engine.exe` (for `win32`, executable mode `0o755` on POSIX workers), `engine/LICENSE` (Apache-2.0), `engine/NOTICE` (engine NOTICE), `THIRD-PARTY-LICENSES.txt` (`pypdf` BSD-3-Clause), `LICENSE` (Apache-2.0 text), and `icon.png`.
- Default locations (no extra flags needed): icon `../../assets/mindmap-icon.png` (fallback sibling `icon.png`), Apache text sibling `LICENSE-APACHE-2.0.txt`, engine notice sibling `NOTICE`, and `THIRD-PARTY-LICENSES.txt` from repo root (fallback sibling `THIRD-PARTY-LICENSES.txt`). All license/notice/icon files must exist — the builder fails rather than omitting required notices.
- `manifest.json` declares `"license": "Apache-2.0"` because this bundle contains only the Apache-2.0 MCP wrapper, Apache-2.0 `mindmap-engine` worker, `pypdf` (BSD-3-Clause), and their license notices — **not** the proprietary Electron GUI. The proprietary Mindmap Desktop GUI license (`../../LICENSE` at repo root) is intentionally not placed inside the `.mcpb` bundle.
- `manifest.json` (`manifest_version: "0.3"`, `server.type: "node"`, `entry_point: "server/index.mjs"`) sets `mcp_config`:
  - `command`: `"node"` (Claude Desktop uses its built-in Node for `type: "node"` bundles)
  - `args`: `["${__dirname}/server/index.mjs"]`
  - `env.MINDMAP_ENGINE_WORKER`: `"${__dirname}/engine-worker/mindmap-engine.exe"` — resolved by MCPB host substitution to the exact installed bundle directory, so users don't configure paths on install.
- `tools` array in the manifest is generated directly from the server's `TOOLS` export (names and descriptions cannot drift), with `tools_generated: false`.
- Bundles for other platforms can be built with `--platform darwin` or `--platform linux` and a matching platform worker binary; `.mcpb` bundles are per-platform when bundling native executables.

To validate `manifest.json` offline against `mcpb-manifest-v0.3.schema.json`, use any Draft-07 JSON Schema validator (for example Node `ajv`, or `jsonschema` in Python). To inspect a `.mcpb`, treat it as a standard ZIP and verify member paths have no absolute paths or `..` traversal segments before extracting. (We verified our built bundles with Python `zipfile` CRC checks, path-safety checks, official-schema `ajv` validation, and a live MCP handshake/health run from the extracted `server/index.mjs`.)

## Running on headless / server / sandbox environments

- Local stdio servers only work where the **agent host spawns processes on the same machine/filesystem as the source files**. If your AI runs in a cloud VM (Copilot cloud agent, Grok Bot cloud computer, Grok Build Hosted Cloud Agents, Codex Cloud, Devin Cloud), place the **matching OS worker binary** and the `.mjs` script **inside that VM** (or expose a Streamable HTTP MCP endpoint reachable by the host). Never paste Windows `C:\...` paths into cloud Linux configs.
- On Linux, the worker needs standard shared libraries for a PyInstaller onefile binary (`glibc`, etc.) and executable permission (`chmod +x mindmap-engine` — wrapper also attempts to set executable bit on sibling/explicit worker files if missing on POSIX). Official `0.4.1` Linux `tar.gz` stores `mindmap-engine` with mode `0o755`.

## License

- The MCP wrapper scripts (`mindmap-desktop-mcp.mjs`, `mindmap_desktop_mcp.py`, `self-test.mjs`, `build-mcpb.mjs`), the `mindmap-mcp` skill, and the `mindmap-engine` engine are **Apache-2.0** — see [`LICENSE-APACHE-2.0.txt`](LICENSE-APACHE-2.0.txt) and [`NOTICE`](NOTICE). Bundled `pypdf` 7.4.2 is BSD-3-Clause (text in repo root `THIRD-PARTY-LICENSES.txt`, also shipped inside `.mcpb` bundles).
- The proprietary **Mindmap Desktop GUI** (Electron shell, offline activation, commercial packaging) is governed separately by repo root `LICENSE`. It is **not** included in this folder or in `.mcpb` bundles and is **not** required to run this MCP server (the standalone `mindmap-engine` worker binary has no license check).
