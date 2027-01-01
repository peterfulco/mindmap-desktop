# `mindmap-desktop` MCP tool reference (wrapper 1.2.2)

Server name in MCP `initialize`: `mindmap-desktop-mcp` (version `1.2.2`). Recommended config server key: `mindmap-desktop`. All 9 tools return `structuredContent` (an object) and `content[0].text` (JSON text of the same object). On tool/runtime errors, `isError` is `true` and `structuredContent` is `{ "ok": false, "error": "<message>" }`. Protocol-level errors (unknown tool → `-32602`, unknown method → `-32601`) use JSON-RPC `error` objects, and malformed JSON returns `-32700`.

Clients must correlate responses by JSON-RPC `id`: immediate responses preserve input order on Node, while concurrent worker-backed tool calls can complete out of order. Python wrapper processes lines sequentially in input order. Both drain cleanly on stdin EOF and tolerate broken pipes (`EPIPE`/`BrokenPipeError`) if client closes stdout early. `job_status` and `job_cancel` are handled by the wrapper itself without spawning a worker process, so they stay fast and responsive even while worker builds run.

Supported `protocolVersion` values: `2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25` (echoes requested when in set, else `2025-06-18`). Capabilities: `{"tools": {"listChanged": false}}`. Tools only (no `resources`/`prompts`). Every `inputSchema` is `type: "object"` with `additionalProperties: false`.

## Worker levels reported by `health`

- `engine_protocol_ok` — `compatibility.engineProtocolVersion === 1` (true on 0.2.0 and 0.4.x).
- `features_ok` — all 6 base features present (`build`, `find`, `overview`, `document-extraction`, `exact-fields`, `freshness`). True on official 0.4.x workers; false on 0.2.0 workers (`0.2.0` also passes `engine_protocol_ok` — check `features_ok`, not protocol version alone).
- `customer_fixes_ok` — `base ok` (`ok` is `true`) **and** all 5 customer hotfix worker features present in `compatibility.features`:
  - `unreadable-file-skip` — build skips non-permission `OSError` (for example `EINVAL` on `.gsheet` reparse reads) into `skipped_unreadable_count` / `skipped_unreadable_examples` instead of aborting; `freshness` records unreadable files in `issues` with `status: "incomplete"` instead of raising. (`PermissionError` / `EACCES` / `EPERM` still fails build loudly by design.)
  - `utf8-stdio` — worker CLI reconfigures `stdout`/`stderr`/`stdin` to UTF-8 at startup. (Wrapper 1.2.2 also sets `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1` on every worker subprocess environment, which fixes Unicode stdout encoding even on official 0.4.1 workers.)
  - `exclude-filters` — worker CLI accepts repeatable `--exclude-dir` and `--exclude-ext` flags; cache stores them and `freshness` applies them.
  - `office-web-extraction` — `DOCUMENT_EXTENSIONS` includes `.docx`, `.pdf`, `.xlsx`, `.html` with `document_extraction` version 2; PDF stream token budget raised to 20,000,000. (AES decryption requires a crypto backend bundled in the worker binary — Desktop 0.4.3+ hotfix worker bundles `pycryptodome` 4.8.1 and earlier hotfix builds bundle `cryptography`; official 0.4.1 worker did not bundle an AES backend.)
  - `lock-timeout` — worker CLI `build` accepts `--lock-timeout <seconds>` (queued wait on `BuildDeviceLock` instead of nonblocking fail).

## 1. `mindmap_desktop_health`

- Arguments: none (`{}`). Annotations: read-only (`readOnlyHint: true`).
- Worker found on disk and responds:
  - `ok` (`true` only when `engine_protocol_ok` and `features_ok`), `worker_path`, `worker_sha256`, `compatibility` (raw worker `compatibility` JSON), `engine_protocol_ok`, `required_features` (6 base names), `features_ok`, `missing_features`, `recommendation` (`null` when healthy; explains 0.2.0 incompatibility when `features_ok` false; explains missing hotfix features when base OK but `customer_fixes_ok` false).
  - Also: `customer_fix_features` (5 names above), `missing_customer_fix_features`, `customer_fixes_ok`, `wrapper_version` (`"1.2.2"`), `background_jobs_supported` (`true`), `utf8_worker_env_enforced` (`true`).
- Worker binary not found on disk: returns normal tool result (`isError: false`) with `structuredContent` `{ ok: false, error: "mindmap-engine worker not found; ...", checked_paths: [...] }` so MCP connection stays up and diagnosable.

## 2. `mindmap_desktop_build`

- Annotations: `readOnlyHint: false`, `destructiveHint: false`, `openWorldHint: false` (writes only at `out` / `cache_path` / job bookkeeping).
- Arguments:
  - `root` (string, required): existing source folder to index (read-only). Must be a directory.
  - `out` (string, required): index JSON output path — **must be outside `root`**.
  - `cache_path` (string, optional): build cache `.json.gz` path — **must be outside `root`** and **`cache_path != out`**. Required later by `freshness`. Keep on local disk outside cloud-sync folders.
  - `background` (boolean, optional, **default `true`**): background direct worker job (spawned directly from `mindmap-engine` with no separate supervisor process) returning immediately vs synchronous wait.
  - `exclude_dirs` (array of strings, optional): relative directory paths inside `root` to prune during walk (no `..`, no absolute paths, cannot be `.`/`root`). Non-empty requires `exclude-filters` worker feature (wrapper pre-checks `compatibility` and returns clear error on old worker).
  - `exclude_extensions` (array of strings, optional): extensions such as `[".zip", ".gsheet", ".gdoc"]` (`"zip"` without dot also normalized). Engine skips them **before opening/hashing files**. Non-empty requires `exclude-filters` worker feature.
  - `lock_timeout_seconds` (integer, optional, 0–14400): seconds to wait for another build's device/drive lock. Default when omitted: `1800` for background, `0` for sync. Passing > 0 on a worker without `lock-timeout` feature: if caller explicitly passed `lock_timeout_seconds`, wrapper returns clear error; if using background default, wrapper omits flag gracefully on old worker. Passing `0` explicitly passes `--lock-timeout 0` when supported.
  - `timeout_seconds` (integer, optional, minimum 30, NO default and NO maximum cap): explicit wall-clock limit on build runtime in seconds. Omit (default) for NO wall-clock cutoff so long builds on slow drives run to completion while you poll `job_status`. When explicitly set in 1.2.2 background direct mode, timeout is enforced via a wrapper timer while the wrapper runs and checked/enforced on `job_status` polls after wrapper restart (SIGTERM grace then SIGKILL on POSIX, Windows `taskkill /T /F`); job ends with `status: "timeout"`. Sync mode stops worker tree on explicit timeout.
- Build CLI command worker receives: `build <root> --out <out> --extract-documents [--cache-path <cache_path>] [--exclude-dir <d> ...] [--exclude-ext <e> ...] [--lock-timeout <sec>]` (background adds `--progress-file <jobDir>/progress.ndjson` and spawns `mindmap-engine` directly).
- Build lock is per source filesystem/drive (`BuildDeviceLock`), files stored locally (`%LOCALAPPDATA%\MindmapOriginal\build-locks` on Windows). With `lock-timeout > 0` builds queue instead of failing immediately.

### Return when `background: true` (default)

Returns in milliseconds — does **not** wait for build to finish:

```json
{
  "ok": true,
  "background": true,
  "job_id": "job_1735689600123_ab12cd34",
  "status": "running",
  "already_running": false,
  "root": "/abs/source",
  "out": "/abs/local/index.json",
  "index_path": "/abs/local/index.json",
  "cache_path": "/abs/local/cache.json.gz",
  "poll_tool": "mindmap_desktop_job_status",
  "cancel_tool": "mindmap_desktop_job_cancel",
  "note": "..."
}
```

- `cache_path` is `null` when omitted. `index_path` equals `out`.
- If a job is already running with same resolved `root` and `out` (and its worker PID alive), wrapper starts **no new process** and returns the existing `job_id` with `already_running: true`.

### Return when `background: false` (synchronous)

Returns the enriched worker build result object (same object stored in `job_status.result` on completion):
- From engine: `index` (= `out`), `documents`, `nodes`, `edges`, `clusters`, `exemplars`, `graph_digest`, `overview` (`documents`, `readable_documents`, `binary_documents`, `extensions`, `folders`), `incremental` (`enabled`, `hits`, `misses`), `skipped_unreadable_count` (0 on clean builds / on 0.4.1 worker field absent defaults wrapper keeps engine result fields), `excluded_dirs`, `excluded_extensions` (note: `skipped_unreadable_count` and `excluded_*` fields in worker result are emitted by hotfix `__main__`; official 0.4.1 worker omits them — wrapper passes worker fields through).
- Wrapper-added when `cache_path` given: `cache_path`.
- Wrapper-added from index JSON (when index file ≤ 32 MiB and readable): `extraction_failed_count`, `extraction_failed_examples` (`[{path, error}]`, up to 50 — includes password PDFs, AES failures on non-crypto workers, image-only PDFs), `non_text_files_count`, `non_text_files_examples` (up to 50 relative paths of `readable_text: false` files without extraction error), `path_lists_truncated` (bool). On read error, `node_listing_note` added instead.
- When `overview.binary_documents > 0`: `note` string explaining those files are not text-searchable.

### Guard errors (both sync and background — `isError: true` before spawning)

- `Source root is not a directory: <path>`
- `out must be outside the source root ...` / `cache_path must be outside the source root ...`
- `cache_path must differ from out`
- Exclusion format errors (`exclude_dirs` escaping root, `exclude_extensions` containing slashes/empty).
- Missing worker feature error naming `exclude-filters` or `lock-timeout` when unsupported.

## 3. `mindmap_desktop_job_status`

- Arguments: `job_id` (string, required, pattern `^[A-Za-z0-9_-]{1,64}$` — validated in wrapper code as well; rejects `..`, slashes, or long strings).
- Annotations: read-only (`readOnlyHint: true`, `idempotentHint: true`, `destructiveHint: false`). No worker process spawned.
- Reads persisted job record from jobs folder (shared across wrapper instances and implementations — Node and Python wrappers can query each other's jobs). In 1.2.2 direct mode, if `status` is `running` and no in-process close event is pending and the worker PID is no longer alive, wrapper reconciles terminal status from on-disk worker logs into `complete` (engine `ok` + index file exists) or `failed`/`cancelled`/`timeout` with the real engine error/stderr on disk rather than reporting `running` forever. Legacy supervised jobs without `runner_mode: "direct-worker"` still use supervisor PID liveness.
- Returns:
  - `ok: true`, `job_id`, `status` (`running` | `complete` | `failed` | `timeout` | `cancelled`), `background: true`
  - `root`, `out`, `index_path` (= `out`), `cache_path` (string or `null`), `pid` (worker PID on 1.2.2 direct jobs — equals `worker_pid`; legacy jobs had supervisor PID), `worker_pid` (worker PID or `null`)
  - `started_unix` (float), `finished_unix` (float or `null`), `elapsed_seconds` (number rounded to 0.1 for display)
  - `progress`: `null` when not `running`; while `running` `{ phase, processed, total, percent (1 decimal, or null when total unknown/0 handling), eta_seconds (number or null) }` from tail of `progress.ndjson`
  - `result`: when `complete`, the **enriched build payload** (same shape as sync `background: false` return including `graph_digest`, `overview`, `index`, `extraction_failed_examples`, etc.); otherwise `null`
  - `error` (string or `null`), `returncode` (int or `null`)
  - `index_ready` (`true` only when `status === 'complete'` and `index_path` exists on disk as a file)
  - `hint` (`null`, or helpful message on complete / lock-contention failure)
- Unknown or malformed `job_id` → `isError: true` with `{ok: false, error}`.

## 4. `mindmap_desktop_job_cancel`

- Arguments: `job_id` (string, required — same format validation).
- Annotations: `readOnlyHint: false`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`.
- Behavior:
  - If job already in terminal state (`complete`/`failed`/`timeout`/`cancelled`): returns `{ ok: true, job_id, status: <existing status>, already_finished: true, index_path, note }` — **kills nothing** (never risks killing a reused PID).
  - If `running`: sets `cancel_requested: true` on disk, then terminates process tree:
    - Windows: `taskkill /PID <workerPid> /T /F` on 1.2.2 direct jobs (legacy jobs also handle supervisor PID), then confirm worker PID exited and write `status: "cancelled"`.
    - POSIX (1.2.2 direct jobs): sends `SIGTERM` directly to the worker process group (`-workerPid`; worker spawned with `detached: true` so its group includes PyInstaller bootloader + inner Python child), waits up to ~1.8s grace for worker exit, escalates to group + PID `SIGKILL` if still alive, and writes `status: "cancelled"` (concurrent close events never overwrite terminal status). Legacy supervised jobs keep legacy supervisor signal path.
  - Returns `{ ok: true, job_id, status: "cancelled", already_finished: false, index_path, note }`.
- Never modifies source files. Engine `save_index` writes via temp file + atomic rename, so cancelling mid-build never corrupts an existing `out` index; an unfinished first build may leave `cache_path` checkpoints (safe to resume from on next build) and **no** `out` index.

## Background job storage and lifecycle details

- Jobs root directory (`MINDMAP_MCP_JOBS_DIR` env var overrides if non-empty):
  - Windows: `%LOCALAPPDATA%\MindmapMCP\jobs` (fallback system temp + `\MindmapMCP\jobs`)
  - macOS: `~/Library/Caches/MindmapMCP/jobs`
  - Linux/other POSIX: `$XDG_CACHE_HOME/mindmap-mcp/jobs` (or `~/.cache/mindmap-mcp/jobs`; fallback system temp)
- Per-job directory `<jobsRoot>/<job_id>/` contains `job.json` (atomically updated via temp+rename with retries), `progress.ndjson` (engine progress), `worker-stdout.log` and `worker-stderr.log` (file-backed streaming — wrapper does not buffer unbounded worker stdout in RAM). New 1.2.2 jobs set `runner_mode: "direct-worker"` and `pid == worker_pid` in `job.json`; legacy supervised folders may also contain `supervisor.log`.
- Background workers in 1.2.2 are spawned directly (`mindmap-engine`, `detached: true` on all platforms including Windows so the worker survives immediate parent exit; unref'd) and **excluded** from wrapper shutdown child cleanup (`activeChildren` / `_ACTIVE_PROCS` hold only foreground/sync workers): closing stdin, wrapper EOF, `SIGINT`/`SIGTERM` of the MCP wrapper kills only foreground/sync workers, **not** background workers. Background workers continue until complete, an explicitly passed `timeout_seconds` (timer while wrapper runs + lazy enforcement on `job_status` polls after wrapper restart), or explicit `job_cancel` (POSIX SIGTERM grace ~1.8s then SIGKILL to worker group; Windows `taskkill /T /F`) — intentional so host timeouts/reconnects never lose multi-GB cloud-drive builds. Background jobs never spawn `process.execPath` or `sys.executable`.

## 5. `mindmap_desktop_find`

- Arguments: `index` (required), `text` (required non-empty substring), `limit` (optional int 1–1000, default `50`).
- Wrapper runs worker `find <index> <text>` (timeout 120s) and applies `limit` on `matches` after receiving worker result.
- Returns `{ count, returned, truncated: count > returned, matches }`.
- Each match `{ path, line, text }` plus `page` on PDFs (`line` page-relative). Case-insensitive literal substring per line; live SHA-256 check skips edited/deleted/unreadable files. UTF-8 worker stdout enforced (`PYTHONIOENCODING=utf-8`, `PYTHONUTF8=1` env + hotfix worker stdio reconfigure), so `✓`, bullets, accented text in paths/lines do not crash on Windows cp1252 pipes.

## 6. `mindmap_desktop_overview`

- Arguments: `index` (required). Runs worker `overview <index>` (120s timeout) on saved index JSON (not live re-scan).
- Returns `{ documents, readable_documents, binary_documents, extensions: [{label, documents}], folders: [{label, documents}] }`.

## 7. `mindmap_desktop_exact_fields`

- Arguments: `index` (required), `project_ids` (array of strings, required: 1–100, unique, each `^[A-Za-z0-9_-]{1,128}$`), `field` (optional string default `"REQUIREMENT_CODE"` — only value engine supports).
- Wrapper pre-validates regex and uniqueness (`Invalid project_id ...`, `project_ids must be unique`); engine also validates 1–100, field support (`Unsupported exact field: ...`), IDs. Runs worker `exact-fields <index> <ids...> --field <field>` (120s).
- Returns exact engine `result`:
  - Success: `{ field: "REQUIREMENT_CODE", answer: "<v1|v2 or v1>", values: [...], evidence: [{project_id, path, line, text, page?}], count, fallback: false, fallback_reason: "" }` — **no top-level `ok` key on engine success result**.
  - Abstention: `{ ..., answer: "", values: [], count: 0, fallback: true, fallback_reason: "<id>: ..." }` where suffix is one of `no verified document`, `duplicate verified documents`, `no current REQUIREMENT_CODE`, `conflicting REQUIREMENT_CODE values`. `evidence` retains earlier verified IDs' entries if failure happened after them — always branch on `fallback` first.
  - Hotfix engine also catches live `recover_bytes`/`_text_for_node` errors (`OSError`, `RuntimeError` SHA race, extraction exceptions; `MemoryError`/`RecursionError` still propagate) as clean abstentions instead of aborting the batch.

## 8. `mindmap_desktop_freshness`

- Arguments: `root` (required), `cache_path` (required — build cache written by build), `previous_root` (optional — passed as `--cache-root`), `limit` (optional int 0–1000, default `100`).
- Runs worker `freshness <root> --cache-path <cache_path> --limit <limit> [--cache-root <previous_root>]` (timeout 600s).
- Returns worker result including `status` (`"fresh"`, `"changes-available"`, `"incomplete"`), `exact` (`true` only when no `issues`), `added`, `removed`, `changed` counts, `addedPaths`/`removedPaths`/`changedPaths` (bounded by `limit`), `truncated`, `truncatedFields`, `verifiedFiles`, `cachedFiles`, `issueCount`, `issues` (`[{path, error}]`).
- Cache exclusions (`options.exclude_dirs`, `options.exclude_extensions`) stored by hotfix build are applied automatically on hotfix worker freshness — excluded files do not appear as false `added`/`removed` even if changed. On hotfix worker non-permission `OSError` during hashing lands in `issues` (`status: "incomplete"`, `exact: false`) instead of raising; vanishing files absent from cache reported as `removed`, unindexed vanishing files in `issues` (existing engine behavior).
- Error cases (`isError: true`): missing/unwritten cache (`A completed build cache is required for exact freshness.`), `cache_path` inside `root`, or cache root mismatch without matching `previous_root`.

## 9. `mindmap_desktop_focus`

- Arguments: `index` (required), `task` (required), `out` (required PNG output path — choose outside source folder; wrapper creates parent directories).
- Runs worker `focus <index> <task> --out <out>` using embedded worker Pillow (timeout 300s).
- Returns `{ out, result, note: "Visual focus PNG only; use mindmap_desktop_find for authoritative exact lines." }` (`out` is absolute resolved path; `result` is worker focus result object). PNG visual view only; cite `find` lines as evidence.
