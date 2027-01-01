---
name: mindmap-mcp
description: Retrieve exact text, text-layer PDF/DOCX (plus XLSX/HTML on hotfix workers), SHA-256 freshness, and verified REQUIREMENT_CODE answers from local Mindmap indexes using a connected Mindmap Desktop MCP server (mindmap_desktop_* tools, wrapper 1.2.2 with background builds, status/cancel, and exclusions). Use when the user asks to build or poll an index, search local folders or PDF/DOCX text with locators, check changes, or look up REQUIREMENT_CODE values. Not for OCR of scanned PDFs or reading text from images/drawings.
license: Apache-2.0
compatibility: Requires the Mindmap Desktop MCP server 1.2.2 (mindmap_desktop_* tools) connected over local stdio and a 0.4.x mindmap-engine worker. Exclusions and XLSX/HTML/AES features require customer_fixes_ok=true on health. Works offline; no OCR or Bash compaction.
metadata:
  version: "1.2.2"
  server: "mindmap-desktop-mcp"
---

# Mindmap Desktop MCP retrieval (wrapper 1.2.2)

Use the 9 tools exposed by the `mindmap-desktop` MCP server (version 1.2.2, each tool name starts with `mindmap_desktop_`). This skill contains workflow rules only; it does not itself contain search tools.

See [references/tools.md](references/tools.md) for full argument tables, defaults, and return shapes when you need exact field names.

## 1. Before doing anything: confirm tools are connected and check worker level

1. Find the host's exposed `mindmap_desktop_*` tool identifiers. Hosts namespace differently: raw (`mindmap_desktop_find`), `mcp__mindmap-desktop__mindmap_desktop_find`, Grok `server__tool` via `use_tool` (`mindmap-desktop__mindmap_desktop_find` after `search_tool`), or Antigravity lazy `call_mcp_tool` / eager names. Use the exact names in your host's tool list — never invent one.
2. If Mindmap MCP tools are **not present at all**, say plainly: *"Mindmap MCP is not connected for this session; I cannot call Mindmap index tools."* Use only narrow native file reads/search if appropriate — never fabricate `graph_digest`, `worker_sha256`, counts, or lines.
3. Call **`mindmap_desktop_health`** once per session (or after config/worker changes). It reports **two levels**:
   - **`ok: false` / `features_ok: false` (often `missing_features` non-empty):** incompatible worker — typically a `0.2.0` worker lacking `document-extraction`, `exact-fields`, `freshness`. Tell the user to point `MINDMAP_ENGINE_WORKER` / `--worker` to a **0.4.x** `mindmap-engine` binary.
   - **Worker not found (`structuredContent.ok: false` with `checked_paths`):** ask for full path to `mindmap-engine` (`.exe` on Windows); do not retry blindly.
   - **`features_ok: true` and `customer_fixes_ok: true`:** hotfix-capable 0.4.x worker. All features in this skill available.
   - **`features_ok: true` but `customer_fixes_ok: false`:** base 0.4.x worker (for example official `0.4.1`, where `missing_customer_fix_features` lists the 5 hotfix feature names). Base PDF/DOCX search, `find` (including UTF-8 characters like `✓` — wrapper 1.2.2 enforces UTF-8 worker environment), `freshness`, `exact-fields`, **background jobs**, `job_status`, and `job_cancel` all work. Do **not** pass `exclude_dirs` or `exclude_extensions` (wrapper returns a clear error naming missing `exclude-filters` feature) and do not expect `.xlsx`/`.html` extraction, AES PDF decryption, `Errno 22` shortcut skipping, or `--lock-timeout` queueing — those need a worker with `customer_fixes_ok: true`. Tell the user plainly if they hit one of those limits.

## 2. Golden rules: read-only sources, local cache outside root

1. **Source files are read-only.** Mindmap tools never modify source documents. Never write notes, caches, or indexes into `root`.
2. **`out` and `cache_path` must be outside `root` AND on local disk.**
   - `cache_path` inside `root` fails (`cache_path must be outside the source root`); wrapper also rejects `out` inside `root` and requires `out != cache_path`.
   - Keep `out` and `cache_path` on **local disk** (for example `C:/Mindmap-MCP-Maps/<name>/` on Windows or `$HOME/Mindmap-MCP-Maps/<name>/` on macOS/Linux), **never** on Google Drive `H:` or OneDrive sync folders. Cache files may contain extracted text from source files — treat that folder as private.
   - Pick a specific folder for `root`, not a drive root like `C:\` that contains caches in `AppData`.
3. **Always pass `cache_path`** on build when `mindmap_desktop_freshness` might be used later — `freshness` fails with `A completed build cache is required for exact freshness.` without it.

## 3. Standard workflow: background build → poll → search → freshness

1. **Start build with `mindmap_desktop_build`** — **`background` defaults to `true`** (use default!):
   - Pass `root`, `out`, `cache_path`. Background mode returns **immediately** (`job_id`, `status: "running"`, `index_path`, `out`, `cache_path`, `already_running: false`) instead of blocking past the host's ~60s MCP tool timeout. This is why background default exists: Claude Desktop MCP request timeouts are not configurable in `claude_desktop_config.json`.
   - Use `background: false` **only** for small folders you expect to finish well within host tool timeouts; it returns the build result object directly (with `graph_digest`, `overview`, `index`, `extraction_failed_examples`, `non_text_files_examples`).
   - **Deduplication:** if a build for the same `root` and `out` is already running, `mindmap_desktop_build` returns `already_running: true` with the **existing `job_id`** — do not loop spawning builds; poll that `job_id`. A sync `background: false` call while a background build runs on the same `root`+`out` fails with a clear message — poll the background job instead.
2. **Poll `mindmap_desktop_job_status` with `job_id`** until `status != "running"`:
   - `status` values: `running`, `complete`, `failed`, `timeout`, `cancelled`.
   - While running, `progress` has `{phase, processed, total, percent, eta_seconds}` (or `null` before worker writes first progress). Space polls sensibly (every few seconds for small builds; every 15–60s for multi-GB cloud-drive folders — use a short sleep between calls where available; never busy-loop hundreds of calls per second).
   - On **`complete`:** check `index_ready: true` and use **`index` = `index_path`** from job status for `find` (and `exact_fields`/`overview`/`focus`). `result` holds the build summary including `graph_digest`, `overview`, and `skipped_unreadable_count`.
   - On **`failed` / `timeout`:** read `error` and `hint`. If error mentions `already running`, another build holds this drive's lock — do not immediately restart; check running jobs or retry with larger `lock_timeout_seconds` (default 1800s on background jobs).
   - Background jobs are supervised and **survive MCP client disconnects and MCP server restarts** (`job.json` persisted under jobs dir — see `tools.md`). They have NO default wall-clock timeout (they terminate at `timeout_seconds` only if caller explicitly passed one); use `mindmap_desktop_job_cancel` to stop a long build cleanly.
3. **Cancel a stuck or unwanted build with `mindmap_desktop_job_cancel`** (`job_id`):
   - Kills the job's process tree cleanly (`taskkill /T /F` on Windows, process-group kill on POSIX), marks `status: "cancelled"`. Source files and any previously completed index at `out` are preserved (`save_index` is atomic). Idempotent: cancelling a finished job reports `already_finished: true` without killing anything.
4. **Search exact text with `mindmap_desktop_find`** (`index`, `text`, optional `limit` default 50 max 1000):
   - **Case-insensitive literal substring per line** (`casefold()`) — not regex, not semantic/vector search. Spaces and punctuation must match within one line. Try a shorter distinctive phrase if a long phrase misses.
   - Each match has `path` (relative to `root`), `line`, `text`, and `page` for PDFs (`line` is **page-relative** within that `page`). DOCX, XLSX, and HTML matches have `line` only (`page` omitted).
   - Return shape `{count, returned, truncated, matches}`. If `truncated: true`, say only `returned` of `count` matches are shown.
5. **Freshness when files may have changed:**
   - `find` re-reads live bytes and matches only when **current SHA-256 == build SHA-256**. Files edited after build are **skipped** (their old text and new text are absent until rebuild); new files are absent until build; unreadable files are skipped.
   - Call **`mindmap_desktop_freshness`** (`root`, `cache_path`): `status` is `"fresh"`, `"changes-available"`, or `"incomplete"` (`exact: false` with `issues` if a file was unreadable). `freshness` automatically honors the build's `exclude_dirs`/`exclude_extensions` stored in the cache. Rebuild with the same `out` and `cache_path` after edits to make them searchable. Use `previous_root` if folder moved.

## 4. Exclusions and cloud-drive rules (Google Drive `H:`, OneDrive, etc.)

- **`exclude_dirs`** (array of strings): relative directory paths from `root` (for example `["BANKING", "Archive/Old"]`) — never `root` itself, no `..`, no absolute paths. Requires `exclude-filters` worker feature.
- **`exclude_extensions`** (array of strings): extensions like `[".zip", ".gsheet", ".gdoc"]` (bare `"zip"` also accepted). Skipped **before opening or hashing files** on `exclude-filters` workers — on Google Drive this avoids triggering multi-GB cloud downloads of `.zip` archives just to compute hashes.
- **`.gsheet` / `.gdoc` Drive shortcuts:** these are pointer files, not document content — on Google Drive reading them can raise `OSError: [Errno 22] Invalid argument`. On `customer_fixes_ok` workers non-permission read errors like `EINVAL` skip the file and record `skipped_unreadable_count` + `skipped_unreadable_examples` (up to 50 examples) in build result rather than aborting the whole folder build. (`PermissionError` still fails build loudly by design.) Excluding `.gsheet`/`.gdoc` via `exclude_extensions` avoids even attempting to open them.
- **Local host vs cloud host:** local stdio MCP only sees paths on the machine running the server. Drive `H:` on the user's laptop is invisible to cloud VMs/connectors unless mounted there.
- Even with exclusions available, recommend marking source subfolders **Available offline** in Google Drive for desktop when indexing large text/PDF sets so streaming downloads do not slow builds.

## 5. Honesty rules — what Mindmap does NOT do

1. **No OCR.** Scanned/image-only PDFs without a text layer produce `extraction_error` (`No embedded document text was found`) and **0 matches** in `find` — tell user to OCR first. Images (`.png`, `.jpg`), `.svg`, `.dxf`, `.dwg` are hashed as binary artifacts only. PDF exports of drawings *with* a real text layer do extract text callouts with `page` (shapes/geometry still not interpreted).
2. **Archive and shortcut containers are not unpacked:** `.zip` contents are **not** searched (excluded or hashed as binary files). `.gsheet`/`.gdoc` cloud pointers are not followed to download Google Docs content.
3. **Formats searchable via `mindmap_desktop_build` (`--extract-documents` always passed by wrapper):**
   - Always on 0.4.x workers: the **23 default text/code extensions** (`.md .txt .rst .markdown .csv .py .js .ts .tsx .jsx .go .rs .java .c .cpp .h .cs .rb .php .kt .swift .lua .sh .ps1`) plus text-layer `.pdf` and `.docx`.
   - **Only when `customer_fixes_ok` is true (hotfix engine `document_extraction` version 2):** `.xlsx` (shared/inline strings, formula cached values; per-sheet row lines) and `.html` (visible text with tags stripped, script/style excluded, entities unescaped). On official `0.4.1` workers `.html` and `.xlsx` are **not** text-extracted (`.html` is also not in the 23 default text extensions).
   - **Still not text-indexed by default on MCP wrapper:** `.json`, `.yaml`, `.yml`, `.toml`, `.xml`, `.svg`, etc. (wrapper does not expose `extra_text_extensions`). Say so plainly if user expects JSON/YAML settings in `find` results.
4. **AES PDFs:** only decryptable without password if the worker bundles its AES crypto backend (`pycryptodome` in Desktop 0.4.3+; `cryptography` in earlier hotfix workers) (`customer_fixes_ok` true — official `0.4.1` workers do not bundle it and fail on AES). Even then, PDFs with a **non-empty user password** fail cleanly with `Encrypted PDF requires a password` (listed in `extraction_failed_examples`) — never guess or bypass passwords.
5. **Large PDF streams:** hotfix worker raises pypdf's per-stream token budget from 2,000,000 to 20,000,000 (helps dense CAD/drawing vector PDFs that otherwise fail with `LimitReachedError`); other pypdf byte/decompression caps remain in place.
6. **Visual views are not authoritative:** `mindmap_desktop_focus` writes a PNG to `out` and returns its path; give the path to user and cite exact `find` lines as evidence — never claim to have read text from the PNG.
7. **No Bash compaction:** MCP retrieval tools do not provide Bash output compaction or token-savings percentages.

## 6. Verified `REQUIREMENT_CODE` answers (`mindmap_desktop_exact_fields`)

- Inputs: `index`, `project_ids` (1–100 **unique** IDs matching `^[A-Za-z0-9_-]{1,128}$`), optional `field` (**only `"REQUIREMENT_CODE"`** supported).
- For each ID the engine finds distinct files containing the ID substring via live-SHA-checked `find` (must be exactly 1 distinct file path), verifies current SHA-256 equals index, and requires exactly one distinct value on a line that **fully matches** `REQUIREMENT_CODE:\s*([A-Za-z0-9-]+)\s*`.
- **Always check `fallback` first:**
  - `fallback: false` → `answer` (`|`-joined values), `values`, `count`, `evidence` (`{project_id, path, line, text, page?}`). Report values with locators.
  - `fallback: true` → **abstain**: `answer` is `""`, `values` is `[]`, `count` is `0`, `fallback_reason` is `<id>: <reason>` (`no verified document`, `duplicate verified documents`, `no current REQUIREMENT_CODE`, or `conflicting REQUIREMENT_CODE values`). Note `evidence` may still hold earlier IDs' entries from the same call — **never quote `evidence` as answered values when `fallback` is true**. Report `fallback_reason` and never invent a code.
- For per-ID isolation, querying one ID per call is simplest. Never claim `deprecated` filtering exists (`deprecated` is not in engine code) or that `exact-fields` proves general reasoning gains.

## 7. What to cite and report

- Cite `path` (resolve to full `root/path` when helpful), `line`, `text`, and `page` when present. When a build skipped files, mention `skipped_unreadable_count` or extraction failures if they affect coverage of the user's question.
- State exact verification facts and limits plainly; do not claim Mindmap overclaimed search modes, OCR, archive unpacking, cloud access from local stdio, or compaction.
