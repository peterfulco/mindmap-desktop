# Mindmap Desktop Capabilities (verified reference)

Last verified: 2027-01-01 against engine source, frozen worker binaries, and official release manifests. Written for users **and** AI agents: every statement below maps to implemented behavior. Where a capability is absent (for example OCR), it is stated explicitly so agents do not overpromise.

## 1. Release and worker version facts

| Release | Status on GitHub | Engine commit in release manifest | Worker `engineProtocolVersion` and features | MCP server compatibility |
| --- | --- | --- | --- | --- |
| **0.4.3** | Latest published prerelease | `899e4a50547ef134750d0f3e17ebbd4764262330` (`engineSourceDirty: false`) | Protocol `1`; base features plus all 5 hotfix flags (`unreadable-file-skip`, `utf8-stdio`, `exclude-filters`, `office-web-extraction`, `lock-timeout`) | **Bundled inside installer** at `resources/mcp-server/` (wrapper 1.2.1, 9 tools) plus Connect AI UI; MCP stdio reports `features_ok: true` and `customer_fixes_ok: true` |
| **0.4.1** | Published prerelease | `3f64f5766213514fd054a2d1001beb74555cf595` (`engineSourceDirty: false`) | Protocol `1`; features `build, find, focus, atlas, overview, freshness, document-extraction, exact-fields` | **Supported** by wrapper 1.2.2 (`9` tools): `features_ok: true`; `customer_fixes_ok: false` (no hotfix worker features) |
| **0.4.0** | Published prerelease | `3f64f5766213514fd054a2d1001beb74555cf595` (same engine as 0.4.1) | Same as 0.4.1 | **Supported** for base features (same worker CLI as 0.4.1; `customer_fixes_ok: false`) |
| **0.2.0** | Latest stable on GitHub | `1648ef947057380a49fb8b53c0e4c4146922ed76` | Protocol `1`, but features are only `build, find, focus, atlas, overview` | **Not supported** by `mindmap-desktop` MCP: `features_ok: false` (lacks `--extract-documents`, `freshness`, and `exact-fields`) |

Notes on releases:

- **0.4.3 vs 0.4.1:** 0.4.3 bundles the cross-AI MCP server (`resources/mcp-server/`, wrapper `1.2.1` byte-identical to `mcp-1.2.1`) and adds the Connect AI view with on-demand `.mcpb` generation into per-user app data. Its worker merges the `E3` hotfix chain (`document_extraction` version `3` in cache `options`), the `b3044c08` `ExactStore` cache optimization, and uses `pycryptodome` 4.8.1 as its AES/RC4 provider. CI run `53144923683` passed all four native platform runners on commit `90615c2f36000385a74bec88477689aeba74ff05`.
- **Standalone MCP wrapper `1.2.2` (`mcp-1.2.2` release):** supersedes `mcp-1.2.1` for cross-AI bundles. Fixes wrapper `1.2.1` background jobs failing with `"Background job runner exited before reporting final status"` and `pid: null` when spawning a supervisor via `process.execPath` failed in Electron/restricted hosts: `1.2.2` spawns `mindmap-engine` directly with no separate supervisor process. `mcp-1.2.2` `.mcpb` bundles wrap **official `0.4.3` hotfix workers** (`features_ok: true`, `customer_fixes_ok: true`, `pycryptodome` AES, no OCR) verified byte-identical to `v0.4.3` `release-manifest.json` `workerSha256` values; wrapper also works with official `0.4.1` workers (`customer_fixes_ok: false`). `0.4.3` GUI installers themselves still bundle wrapper `1.2.1` internally — replace `resources/mcp-server/` or install `mcp-1.2.2` `.mcpb` to get `1.2.2`.
- **0.4.1 vs 0.4.0:** both bundle the same engine commit (`3f64f57`). 0.4.1 refines UI contrast, dialog action hierarchy, narrow-screen controls, and error banners, expands renderer checks, and adds `SKILL.md` and `STANDING-RULE.md` to the release assets (17 assets vs 15).
- **Unreleased versions:** do not assume a release exists just because a doc or script mentions a version number. Check [GitHub Releases](https://github.com/peterfulco/mindmap-desktop/releases). Release `0.4.2` was never published and is superseded by `0.4.3` — never link to `v0.4.2` downloads.
- **Official 0.4.3 worker SHA-256 values** (from published `v0.4.3` `release-manifest.json`; Linux x64 worker inside downloaded published `tar.gz` verified to match):
  - Windows x64: `8da45fb8fd73d26c1dfeac53f634f6368fbf2ae1d93755a693653df2d37eec10`
  - Linux x64: `8c2231e5e9c0006f68a56e39a6137e480e0cd71743d1d9c4fd3dd729be9144bb`
  - macOS arm64 (Apple Silicon): `f9d4fc82912ae385a4a20047d49db755f3695c817e191b82e700669dcbf78655`
  - macOS x64 (Intel): `ed9cc9db7b1679d00cc0056dcac2b622c962036e687c0cb16e6af48759b0cf68`
- **Official 0.4.1 worker SHA-256 values** (from official `release-manifest.json`; packaged worker bytes verified to match):
  - Windows x64: `b29136917e9e0f3857f6cda461c59eb7b055d3383c2da4874c83764d1a411011`
  - Linux x64: `ac9120d950fa24aecd53d01d8f3420163e4d2062499d48f5d366a918d9d02287`
  - macOS arm64 (Apple Silicon): `24b4d84074bfed1fb71713b66d6e125d84e89989bc71f5b185ccec63fa60b377`
  - macOS x64 (Intel): `34f493ec03ce17803bb4b24b6ffa42264223259a507fa780e31cac18863b7428`

### Using a 0.4.1 worker without changing your GUI version

`mindmap-engine` is a single self-contained binary per platform (PyInstaller `--onefile`) embedding Python, `pypdf` 7.4.2, and Pillow (hotfix workers also bundle an AES/RC4 provider — `pycryptodome` 4.8.1 on official `0.4.3`, `cryptography` on standalone hotfix kit builds). It runs from any folder and needs no Python or `pip` install on the machine.

- **Windows:** install (or open) the 0.4.1 setup package; the worker is at `<install-folder>\resources\engine-worker\mindmap-engine.exe` (default per-user install: `%LOCALAPPDATA%\Programs\Mindmap Desktop\resources\engine-worker\mindmap-engine.exe`). Avoid pointing MCP config at a portable EXE's temporary extraction folder under `%TEMP%`, because that path changes between runs.
- **macOS:** extract `Mindmap-Desktop-0.4.1-mac-arm64.zip` (Apple Silicon) or `Mindmap-Desktop-0.4.1-mac-x64.zip` (Intel) and use `<folder>/Mindmap Desktop.app/Contents/Resources/engine-worker/mindmap-engine`. This path is inside the `.app` bundle, so it is already the exact bundle-relative path.
- **Linux x64:** extract `Mindmap-Desktop-0.4.1-linux-x64.tar.gz` and use `<extract-dir>/Mindmap-Desktop-0.4.1-linux-x64/resources/engine-worker/mindmap-engine` (verified archive member path; executable mode `0o755`).

Always verify downloaded packages with the release's `SHA256SUMS.txt` before use.

### Official 0.4.x worker vs customer-hotfix worker (`customer_fixes_ok`)

Wrapper `1.2.2` works with official `0.4.1` workers **and** hotfix `mindmap-engine` builds (isolated engine hotfix based on `3f64f57`). `mindmap_desktop_health` separates the two clearly:

| Capability / worker feature flag | Official `0.4.1` / `0.4.0` worker (`customer_fixes_ok: false`, `features_ok: true`) | Customer-hotfix worker (`customer_fixes_ok: true`, advertises the 5 hotfix feature flags) |
| --- | --- | --- |
| `engineProtocolVersion` / base features | Protocol `1`; `features_ok: true` (`build`, `find`, `overview`, `document-extraction`, `exact-fields`, `freshness`) | Same protocol `1` and base features (`features_ok: true`) |
| Text formats with `--extract-documents` | `.pdf` (text layer) and `.docx` only (`document_extraction` metadata version `1`) | `.pdf`, `.docx`, **plus `.xlsx` and `.html`** (`DOCUMENT_EXTENSIONS` includes them; `document_extraction` metadata version `3` on official `0.4.3`, `2` on earlier standalone hotfix builds) |
| AES-encrypted PDFs | **Fails** (`cryptography` not bundled in official 0.4.1 worker — CI only installs `pyinstaller`, `pillow`, `pypdf`) | **AES backend bundled** — official `0.4.3` worker bundles **`pycryptodome` 4.8.1** (`pypdf` `_pycryptodome` provider; standalone hotfix kit builds bundle `cryptography` 51.0.1 + `cffi`/`pycparser`): decrypts PDFs whose **user password is empty** (owner-password/permission-protected signed PDFs). Non-empty user-password PDFs still fail cleanly (`Encrypted PDF requires a password`). |
| Dense vector drawing PDF streams | pypdf default `stream_parsing_work_maximum_count` = **2,000,000** tokens per stream (`LimitReachedError` above that) | Scoped `apply_configuration(stream_parsing_work_maximum_count=20_000_000)` (**20M** tokens) around PDF read/extract; page/total text and stream byte caps unchanged |
| `.gsheet` / unreadable `OSError` during build | Generic `OSError` such as `EINVAL` (`Errno 22`) **aborts build** (only `FileNotFoundError`/`NotADirectoryError`/`IsADirectoryError` skipped at loop level) | Non-permission `OSError` skipped per file into `skipped_unreadable_count` + `skipped_unreadable_examples` (≤50) and `limitations`; stale cache entry evicted. `PermissionError` / `EACCES` / `EPERM` still fails build loudly. |
| `freshness` on unreadable `OSError` | Generic `OSError` (e.g. `EINVAL`) raises and fails `freshness` call | Per-file `OSError` recorded in `issues` → `status: "incomplete"`, `exact: false` (vanishing files handled as before) |
| `exclude_dirs` / `exclude_extensions` on MCP build | Wrapper rejects with clear `isError` naming missing `exclude-filters` worker feature (does not pass unknown flags to worker) | Supported (`--exclude-dir` / `--exclude-ext` repeatable CLI flags); stored in cache `options` and applied automatically by `freshness` |
| `--lock-timeout` queueing | Wrapper passes no `--lock-timeout` on default background jobs (explicit `lock_timeout_seconds` returns clear missing-feature error) | `--lock-timeout` supported: queued `BuildDeviceLock(timeout_s=...)` wait |
| Unicode (`✓`, `•`, accents) in `find` JSON stdout | Worker alone crashes on Windows `cp1252` pipes (`charmap` encode error) — **wrapper 1.2.2 fixes this even on official 0.4.1 workers** by setting `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1` in worker subprocess env | Both engine (`stdout`/`stderr`/`stdin` `reconfigure(encoding="utf-8")` at CLI start) and wrapper env enforce UTF-8 |
| Background jobs, `job_status`, `job_cancel`, dedup | **Supported** (wrapper-level features; official 0.4.1 worker supports `--progress-file`) | **Supported** |

## 2. What Mindmap indexes

### Text and source-code formats (always text-searchable)

Default text extensions (23): `.md`, `.txt`, `.rst`, `.markdown`, `.csv`, `.py`, `.js`, `.ts`, `.tsx`, `.jsx`, `.go`, `.rs`, `.java`, `.c`, `.cpp`, `.h`, `.cs`, `.rb`, `.php`, `.kt`, `.swift`, `.lua`, `.sh`, `.ps1`.

- Text files are read as UTF-8 (`errors="replace"` for invalid byte sequences).
- In default **non-extraction** mode, files with other extensions are **not** text-indexed — notably `.json`, `.yaml`, `.yml`, `.toml`, `.ini`, `.html`, `.xml`, `.svg`, and `.dxf`. They are still found on disk, SHA-256 hashed, and counted in `overview`, but their text does not appear in `find` results unless enabled via the Python-only `extra_text_extensions` option (allowed extras: `.json`, `.toml`, `.yaml`, `.yml`, `.ini`, `.cfg`, `.conf`, `.properties`, `.html`, `.xml`, `.lock`). The worker CLI and the `mindmap_desktop_*` MCP tools do **not** expose `extra_text_extensions`. Note `.html` is in the `extra_text_extensions` Python allowlist **and** on hotfix workers is extracted as tag-stripped text under `--extract-documents` (the `document_extraction` branch runs first).

### Extracted document formats (when document extraction is enabled)

Desktop GUI builds and `mindmap_desktop_build` (always passes `--extract-documents`) enable document extraction. `.xlsx` and `.html` extraction applies **only on hotfix workers** (`office-web-extraction` feature; `DOCUMENT_EXTRACTION_VERSION = 3` on official `0.4.3`, `2` on earlier standalone hotfix builds); official `0.4.1` workers have version `1` (`DOCUMENT_EXTENSIONS = {".docx", ".pdf"}`) and hash `.xlsx`/`.html` as non-text binary files even with `--extract-documents`. Because extraction version changed `1 → 2`, old cached document records are re-extracted once on hotfix worker while plain-text cache records still reuse (per-file SHA-256 check unchanged). Default non-extraction builds (`document_extraction=False`) are **byte-for-byte unchanged** on legacy-format corpora (verified by pre/post `to_dict()` and `graph_digest` golden comparison).

| Format | Extracted | Locator fields returned by `find` | Limits, encryption, and errors |
| --- | --- | --- | --- |
| **Text-layer PDF** (all 0.4.x workers) | Embedded text via `pypdf` 7.4.2 (no OCR) | `path` (relative to source root), `page` (1-based PDF page), `line` (1-based **page-relative** line within that page's extracted text), `text` (trimmed line) | File ≤ 512 MiB; ≤ 100,000 pages; ≤ 20 MiB text per page; ≤ 200 MiB text total. Stream token budget: 2M default on official 0.4.1, 20M on hotfix worker. |
| **Encrypted PDF** | `reader.decrypt("")` attempted (empty user password) | Same PDF locators when unlocked | **Hotfix worker** (official `0.4.3` bundles `pycryptodome` 4.8.1; standalone hotfix kit bundles `cryptography` 51.0.1): decrypts AES-256/RC4 PDFs with empty user password (owner-password/signed permission-only PDFs). Non-empty user password returns `Encrypted PDF requires a password` on both official and hotfix workers (listed in `extraction_failed_examples`, never guessed). Official 0.4.1 worker fails AES PDFs with a `cryptography` dependency error recorded as extraction failure. |
| **DOCX** (all 0.4.x workers) | Paragraph text, tabs, and line breaks from `word/document.xml` (`<w:t>`, `<w:tab>`, `<w:br>`, `<w:cr>`) | `path`, `line` (1-based document line), `text` — **no `page` field** | ZIP entry `word/document.xml` must exist; XML ≤ 64 MiB; file ≤ 512 MiB. Images/drawings inside DOCX are not OCR'd. |
| **XLSX** (hotfix worker only) | Stdlib ZIP/XML: shared strings (`<si>` runs joined), inline strings, formula cached `<v>` values, numeric values; error cells `t="e"` skipped; one line per non-empty row prefixed `<SheetName>: value1 | value2` | `path`, `line` (1-based extracted non-empty row line), `text` — **no `page` field** | Per XML part ≤ 64 MiB uncompressed, total XML ≤ 256 MiB; worksheet relationship targets must resolve safely inside archive (`..`/missing parts become per-file `extraction_error`); zip path traversal never extracted to disk (in-memory XML only). Cell whitespace collapsed to single spaces so line counts match 1:1. |
| **HTML** (hotfix worker only) | Stdlib `HTMLParser`: visible text, tags stripped, `script`/`style`/`noscript`/`template` content skipped, entities unescaped, whitespace normalized per line | `path`, `line` (1-based non-empty text line), `text` — **no `page` field** | UTF-8 (`utf-8-sig`) decode with cp1252 fallback; total text ≤ 200 MiB. File ≤ 512 MiB (all document formats). No OCR of images inside HTML. |

### Scanned PDFs, images, and drawings — not OCR'd

- **Scanned / image-only PDFs:** **not text-searchable** without prior OCR. Mindmap includes **no OCR engine**. Running an OCR tool that writes a searchable text layer into the PDF first makes the OCR'd text searchable with page locators.
- **Images and raster drawings (`.png`, `.jpg`, etc.) and vector/CAD drawings (`.svg`, `.dxf`, `.dwg`):** **not text- or geometry-readable**. They are SHA-256 hashed as artifacts and counted in `binary_documents`, but `find` returns no text matches from them.
- **PDF exports of drawings that contain a real text layer:** `pypdf` extracts the embedded text strings (with page numbers), so text callouts can be found. Mindmap does not interpret geometry, scale, dimensions, or shapes.

### Directories and file selection

- Folder traversal always skips these built-in directory names: `.git`, `.index-dirty`, `.venv`, `venv`, `node_modules`, `__pycache__`, `graphify-out`. On `exclude-filters` (hotfix) workers, build also honors `exclude_dirs` (relative folder paths inside `root`, pruned during `os.walk` so subtrees are never descended) and `exclude_extensions` (skipped **before** `is_file()`/hash/open — no hashing or cloud download for excluded files). Invalid exclusions (absolute paths, `..`, or excluding `.`/root itself) raise `ValueError`. When exclusions are used they are recorded in `metadata.exclude_dirs` / `metadata.exclude_extensions` and in build result `excluded_dirs` / `excluded_extensions`.
- Symlinked subdirectories are not descended (`os.walk` without following links). Other directories — including dot-directories such as `.github` — are walked unless in the skip list.
- On hotfix workers, files that raise a non-permission `OSError` (e.g. `Errno 22` `EINVAL` on Google Drive `.gsheet` reparse files) while hashing or reading are **skipped and listed** in `metadata.skipped_unreadable_count` and `metadata.skipped_unreadable_examples` (`{path, errno, error}`, up to 50) plus `limitations`, and removed from cache — the rest of the build finishes and `out` index is saved. (`PermissionError` / `EACCES` / `EPERM` still aborts build by design; vanishing-file errors `FileNotFoundError`/`NotADirectoryError`/`IsADirectoryError` still skip silently as before. On official 0.4.1 workers generic `OSError` such as `EINVAL` aborts build.)
- Every visited non-skipped file gets a node and SHA-256 artifact identity; `overview.documents` counts **all** visited file nodes (not only text-readable ones):
  - `readable_documents`: files with `readable_text: true` (searchable via `find`).
  - `binary_documents`: `documents - readable_documents` (non-text formats plus PDF/DOCX/XLSX/HTML files that failed text extraction).
  - `extensions` and `folders` summaries are capped (top 8 extensions and top 6 folders, with an `Other` bucket when larger).

## 3. Search, freshness, and caching semantics

### How `find` works (verified in engine code)

- **Matching:** case-insensitive literal substring search (`casefold()`) on individual text lines. It is **not** regex and **not** semantic/vector search. Case differences in the query do not matter, but punctuation and spacing must match within a line (the query must fit inside one line to match that line).
- **Live SHA-256 verification:** every `find` re-reads live file bytes from the source root and returns a match only when the file's **current SHA-256 equals the SHA-256 recorded at build time**. If current bytes cannot be read (`OSError` caught) or text extraction fails on the current file, that file is skipped.
- **Unicode on Windows:** `find` JSON contains raw UTF-8 text (`ensure_ascii=False`). Wrapper 1.2.2 sets `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1` on worker subprocess env and hotfix workers reconfigure stdio to UTF-8 — preventing `'charmap' codec can't encode character '\u2713'` (`✓`) crashes on `cp1252` Windows pipes.
- **Consequence for edits and new files (important for AI agents):**
  - Files edited after the build are **skipped** — no stale lines are returned, and new edited text is **not** returned yet.
  - Files added after the build are **not** in the index yet and do not appear.
  - To make new or edited content searchable: run `mindmap_desktop_freshness` (or **Check freshness** in the GUI) to see changes, then **rebuild** (`mindmap_desktop_build` / **Update map** or **Build a new map**).

### Build cache and `freshness`

- Passing `cache_path` on build writes a compressed build cache file and enables incremental analysis reuse on later builds with unchanged files.
- **`freshness` requires a completed build cache file.** If `cache_path` was omitted during `mindmap_desktop_build`, `freshness` fails with `A completed build cache is required for exact freshness.` Agents should always pass a `cache_path` when `freshness` may be called later.
- `cache_path` **must be outside** the source root — the engine raises `ValueError: cache_path must be outside the source root` otherwise. The MCP wrapper also requires `out` (the index JSON path) to be outside the source root, and requires `cache_path` and `out` to differ.
- `freshness` is read-only on source files: it compares SHA-256 identities and reports added, removed, and changed files (change list bounded by `limit`, 0–1000, default 100). It checks that cache root matches `root` (or an explicit `previous_root` / `--cache-root` when a folder was relocated). On hotfix workers `freshness` automatically reads `exclude_dirs` and `exclude_extensions` from the build cache `options` so excluded files never show up as false `added`/`changed`; per-file `OSError` is reported in `issues` with `status: "incomplete"` and `exact: false` instead of crashing. Exact JSON result from wrapper has `status`, `exact`, `added`, `removed`, `changed`, path lists, `verifiedFiles`, `cachedFiles`, `issueCount`, `issues` — no `ok` key on engine success payload.
- `overview` (`overview` on the built index or the summary returned by `mindmap_desktop_build`) reflects the index at build time, not live changes since then.

### Cross-process build lock and ExactStore

- CLI worker `build` acquires a cross-process advisory device lock before building. Lock files are stored on **local** user storage (`%LOCALAPPDATA%\MindmapOriginal\build-locks` on Windows, keyed by source drive letter such as `h:`), **never on a network or cloud-sync source drive**. Default `BuildDeviceLock` is nonblocking (`timeout_s=0` → `BuildLockAlreadyHeldError` if another build holds the same drive lock). On `lock-timeout` hotfix workers `--lock-timeout <sec>` enables queued waiting; wrapper background builds default `lock_timeout_seconds` to `1800` (sync default `0` unless passed).
- **ExactStore** (SQLite exact store optimizations) is **not compatible with document-extraction indexes**: loading a `document_extraction` index with an explicit `exact_store_path` raises `ValueError: ExactStore is not currently compatible with document extraction`. Our `mindmap-desktop` MCP wrapper uses the standard verified `find` path and does not enable ExactStore on document indexes.

### Background builds, job persistence, deduplication, and timeouts (wrapper 1.2.2)

- **Wrapper `1.2.2` exposes 9 MCP tools** (Node `.mjs` and Python `.py` emit byte-identical `tools/list` and `instructions`): the 7 original tools (`health`, `build`, `find`, `overview`, `exact_fields`, `freshness`, `focus` — names all `mindmap_desktop_*`) plus `mindmap_desktop_job_status` and `mindmap_desktop_job_cancel` (placed right after `build` in `tools/list`).
- **`mindmap_desktop_build` defaults to `background: true`:** spawns `mindmap-engine` **directly** (`detached: true`, `unref()`, stdio to `worker-stdout.log` / `worker-stderr.log` files, `--progress-file progress.ndjson`) with **no separate supervisor process** and **never spawning `process.execPath` or `sys.executable`**. It writes the real worker PID into both `job.pid` and `job.worker_pid` immediately (`runner_mode: "direct-worker"` in `job.json`) and returns `job_id` immediately. `background: false` runs the same worker args synchronously and returns the enriched build result directly. Legacy `1.2.1` jobs without `runner_mode` keep legacy supervisor status/cancel handling.
- **Direct jobs survive wrapper exit / MCP restart:** background workers are excluded from wrapper shutdown cleanup (`activeChildren` / `_ACTIVE_PROCS` hold only sync workers). Jobs have **no default wall-clock timeout** (`timeout_seconds: null` when omitted). Explicit `timeout_seconds` is enforced via a timer while the wrapper runs and checked/enforced on `job_status` polls after wrapper restart. Terminal status (`complete`, `failed`, `timeout`, `cancelled`) is written to `job.json` from worker close/exit events (in-process) or reconciled on `job_status` from worker PID liveness, `worker-stdout.log` last JSON result, and `worker-stderr.log` tail. `job_status` reads `progress.ndjson` tail (≤64 KiB) while running (no worker spawned for polling) and works across fresh wrapper processes and across Node↔Python wrappers.
- **Job storage:** override root with `MINDMAP_MCP_JOBS_DIR` env; defaults: Windows `%LOCALAPPDATA%\MindmapMCP\jobs`, macOS `~/Library/Caches/MindmapMCP/jobs`, Linux `$XDG_CACHE_HOME/mindmap-mcp/jobs` or `~/.cache/mindmap-mcp/jobs`. `job_id` is strictly validated `^[A-Za-z0-9_-]{1,64}$` before path construction.
- **Deduplication and process-tree cancel:** repeat background `build` for the same resolved `root` and `out` while worker is alive returns existing `job_id` with `already_running: true`. `job_cancel` sets `cancel_requested` first and kills the direct worker tree (`taskkill /PID <workerPid> /T /F` Windows; POSIX SIGTERM to worker process group with ~1.8s grace then SIGKILL to group/PID — worker spawned in its own process group so PyInstaller bootloader + inner Python child both die) and leaves `status: "cancelled"`. Cancelling terminal jobs kills nothing (`already_finished: true`). Source files are never modified and atomic `save_index` preserves prior `out` index.
- **`exact-fields` wrapper behavior:** returns engine `result` (`field`, `answer`, `values`, `evidence`, `count`, `fallback`, `fallback_reason` — no `ok` key on success). On partial failure `answer=""`, `values=[]`, `count=0` while earlier IDs' `evidence` may remain — check `fallback` first. Hotfix engine wraps `recover_bytes`/`_text_for_node` errors into abstention except `MemoryError`/`RecursionError`.

## 4. Verified `REQUIREMENT_CODE` answers (`exact-fields`)

This is a deliberately narrow, verifiable extractor — **not general structured reasoning**.

- **Only field supported:** `REQUIREMENT_CODE`. Passing any other `field` raises `Unsupported exact field: <field>`.
- **Input rules:** 1–100 `project_ids` per call; each ID must be unique and match `^[A-Za-z0-9_-]{1,128}$`.
- **Evidence rules:**
  - For each requested ID, the engine searches the index for the ID string, keeps distinct matching **file paths**, and requires **exactly one** distinct file path for that ID.
  - It then recovers that file's bytes and verifies **current SHA-256 equals indexed SHA-256** (raises on mismatch) and re-extracts text.
  - Within that text, a line counts only if it **fully matches** the regex `REQUIREMENT_CODE:\s*([A-Za-z0-9-]+)\s*` (the whole line is `REQUIREMENT_CODE: <value>` with only letters, digits, and hyphens in the value, ignoring surrounding whitespace). The document must contain **exactly one** distinct value.
- **Return shape:**
  - Success: `fallback: false`, `answer` (values for the requested IDs joined by `|`), `values` (array of values in input order), `count` (number of project IDs answered), `evidence` (array of `{project_id, path, line, text, page?}` with SHA-verified locators), `fallback_reason: ""`.
  - Abstention (`fallback: true`, `answer: ""`, `values: []`, `count: 0`, `fallback_reason` non-empty):
    - `<id>: no verified document` — ID matched zero files.
    - `<id>: duplicate verified documents` — ID matched more than one distinct file path.
    - `<id>: no current REQUIREMENT_CODE` — matched file had zero full-line matches (also covers malformed lines).
    - `<id>: conflicting REQUIREMENT_CODE values` — matched file had more than one distinct value.
    (Each `fallback_reason` is prefixed with the failing `<project_id>: `. On partial failure after earlier IDs succeeded, `answer` is `""`, `values` is `[]`, and `count` is `0`, while `evidence` still holds the earlier successful IDs' entries — check `fallback` first.)
- **Agent rule:** when `fallback` is `true`, report `fallback_reason` and abstain. Never guess a code from surrounding text. `exact-fields` is **not** proof of general reasoning gains.
- **Code-verified scope note:** `deprecated` does not appear in engine code — there is no separate "deprecated-only" filter branch. Abstention happens only for the four `fallback_reason` values above. Current `CUSTOMER-GUIDE.md` also describes abstention on missing, duplicate, conflicting, or malformed evidence and is synced byte-identical to published `v0.4.3` release assets (pinned in root `SHA256SUMS.txt`); this document is the authoritative capability reference.

## 5. Visual maps, token savings, and desktop integration

- **Focus and atlas PNGs:** rendered with Pillow (embedded in the frozen worker). They are visual views for orientation — **not authoritative evidence** (the generated sidecar marks images non-authoritative). Always cite exact source lines from `find` as evidence. `mindmap_desktop_focus` writes a PNG file and returns its path in JSON (text result works on hosts that do not display images from tools).
- **Desktop GUI vs CLI/MCP:**
  - Desktop GUI builds use `--extract-documents` by default and store maps, jobs, and caches in its per-user application data workspace (on Windows: `%APPDATA%\mindmap-desktop\workspace`). Generated indexes in GUI mode stay in the managed workspace, separate from source folders.
  - Selecting a whole drive root (`C:\`) or whole user profile (`C:\Users\<name>`) in the GUI fails with `cache_path must be outside the source root` because the app's cache directory sits inside `AppData` under that profile. Choose a specific subfolder such as `Documents` (or a child folder).
  - Desktop GUI requires offline `.mindmap-license` activation. The standalone `mindmap-engine` CLI binary has no license check itself; activation is enforced in the Desktop Electron app. The MCP wrapper scripts, `mindmap-mcp` skill, and `mindmap-engine` engine are Apache-2.0 (see `integrations/mcp/LICENSE-APACHE-2.0.txt` and `integrations/mcp/NOTICE`; root `THIRD-PARTY-LICENSES.txt` carries `pypdf` BSD-3-Clause and `pycryptodome` license texts on `0.4.3`). The proprietary Electron GUI shell is separately licensed under root `LICENSE` and is neither bundled in nor required by the MCP server.
  - Desktop's Windows/macOS prerelease packages are **unsigned** (SmartScreen/Gatekeeper prompts possible). Verify `SHA256SUMS.txt` before running. `PIL.ImageMath` is excluded from frozen workers.
- **MCP integration is separate from the GUI:**
  - Desktop `0.4.3`+ installers **do bundle** the cross-AI MCP server at `resources/mcp-server/` and provide the **Connect AI** view with on-demand `.mcpb` generation into app data (installers themselves carry no `.mcpb` copy). `0.4.1`, `0.4.0`, and `0.2.0` installers do **not** include an MCP server program — download standalone bundles from [`mcp-1.2.2`](https://github.com/peterfulco/mindmap-desktop/releases/tag/mcp-1.2.2) or see [AI-INTEGRATIONS.md](AI-INTEGRATIONS.md) and `integrations/mcp/`.
  - Two different MCP servers exist in Mindmap contexts; do not confuse them:
    1. **`mindmap-desktop` MCP server** (`integrations/mcp/mindmap-desktop-mcp.mjs` or Python `mindmap_desktop_mcp.py`, version `1.2.2`): wraps a 0.4.x `mindmap-engine` worker with `--extract-documents` — **9 tools**: `mindmap_desktop_health`, `mindmap_desktop_build`, `mindmap_desktop_job_status`, `mindmap_desktop_job_cancel`, `mindmap_desktop_find`, `mindmap_desktop_overview`, `mindmap_desktop_exact_fields`, `mindmap_desktop_freshness`, `mindmap_desktop_focus`. Passes `--extract-documents` and enforces UTF-8 worker env; background jobs and tool schemas available with any supported 0.4.x worker; exclusions/XLSX/HTML/AES/unreadable-skip/lock-queue depend on worker features reported by `health.customer_fixes_ok`.
    2. **Engine source MCP server** (`mindmap_original.mcp`, `python -m mindmap_original.mcp`): 6 tools (`mindmap_build`, `mindmap_find`, `mindmap_focus`, `mindmap_atlas`, `mindmap_path`, `mindmap_artifact`). Requires a `mindmap_original` Python source checkout (Python ≥ 3.11; Pillow for PNG renders). Its `mindmap_build` **does not enable `document_extraction`** — PDF and DOCX files are hashed but their text is **not** extracted or searchable through `mindmap_build`. It supports `extra_text_extensions`, `live_exact`, `exact_store_path`, and graph path queries (`mindmap_path`) for text/code indexes.
- **Bash output compaction is not part of MCP retrieval tools:** host hook integrations (such as the Kimi Code `PreToolUse` hook compaction setup) are separate from stdio MCP servers. Never claim automatic Bash compaction or token-savings percentages from MCP tool calls unless a host hook is separately configured and verified. Token-savings history in the Desktop GUI keeps exact bytes, tokenizer measurements, and estimates distinct and does not count provider cache or illustrative API-cost equivalents as Mindmap compaction savings.
