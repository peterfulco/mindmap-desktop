# Mindmap Desktop 0.4.3

**Local memory. Verifiable answers.** Prerelease — [**0.2.0 remains Latest stable**](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.2.0).

Mindmap Desktop 0.4.3 bundles the cross-AI `mindmap-desktop` MCP server (wrapper `1.2.1`, 9 tools) inside the app, adds a **Connect AI** workspace with strict 2-step setup for non-Kimi AI tools, and ships a hotfix engine worker (`features_ok: true`, `customer_fixes_ok: true`) with the ExactStore cache optimization.

## Downloads

| Platform | Architecture | Packages |
| --- | --- | --- |
| Windows 10/11 | x64 | [Installer](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-win-x64-setup.exe) · [Portable](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-win-x64-portable.exe) |
| macOS — Apple Silicon | arm64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-arm64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-arm64.zip) |
| macOS — Intel | x64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-x64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-x64.zip) |
| Linux | x64 | [AppImage](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-linux-x86_64.AppImage) · [tar.gz](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-linux-x64.tar.gz) |

[Release manifest](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/release-manifest.json) · [SHA-256 checksums](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/SHA256SUMS.txt) · [Customer guide](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/CUSTOMER-GUIDE.md) (corrected for 0.4.3 links and Connect AI).

Standalone `.mcpb` bundles and the cross-platform wrapper zip (packaging official `0.4.1` workers) are on [`mcp-1.2.1`](https://github.com/peterfulco/mindmap-desktop/releases/tag/mcp-1.2.1). Those official `0.4.1` workers report `features_ok: true` and `customer_fixes_ok: false` (no XLSX/HTML extraction, AES PDF backend, exclusions, or `Errno 22` skip on those workers).

## What is new in 0.4.3

### Bundled MCP server and Connect AI

- **Bundled MCP server:** `resources/mcp-server/` inside every installer has wrapper `1.2.1` (`mindmap-desktop-mcp.mjs` for Node ≥ 18 and `mindmap_desktop_mcp.py` for Python ≥ 3.11, Apache-2.0, 9 tools), `.mcpb` builder, v0.3 manifest schema, licenses, cross-AI `mindmap-mcp` skill, snippets, and an offline guide. Installers do **not** ship a second `.mcpb` worker copy — Claude `.mcpb` bundles are generated **on demand** from the exact bundled wrapper and worker into per-user app data `mcp-bundles/` (hash-verified cache reused on later clicks; runs on Claude Desktop's built-in Node).
- **Connect AI sidebar view:** 19 client/surface entries grouped as local stdio, cloud/web-only, and rules/CLI-only — each with **strictly 2 steps** on screen: Claude Desktop (`.mcpb` default or JSON), Claude Code, ChatGPT / Codex, Gemini CLI, Antigravity, Grok CLI, Grok Build / Cursor `mcp.json`, GitHub Copilot (Copilot Global `mcpServers`; legacy Local `servers` isolated and labeled with Feb 2027 removal), Devin/Windsurf, Cline (approval prompts stay on), OpenCode V2 (`mcp.servers`, `codemode: false`), generic stdio, cloud/web surfaces (explicitly labeled Cloud, never given fake laptop-stdio instructions), Aider (rules + CLI), and Kimi Code reference.
- **Live connection self-test:** **Test connection** runs a real stdio JSON-RPC session (`initialize`, `ping`, `tools/list` = 9 tools, `mindmap_desktop_health`) with `Auto` / `Node` / `Python` runtime choice, verifies the exact bundled worker SHA-256 and reports `features_ok` / `customer_fixes_ok`, and cleans up process trees (`groupCleaned` verified on POSIX and Windows).
- **Safe config helper:** global strict-JSON configs only — live self-test first, exclusive-create byte-exact timestamped `.bak-mindmap-...` backup, merges only `mindmap-desktop`, atomic replace, post-write deep-equality verification with automatic rollback to exact prior bytes (or removal of a newly created file) on verification failure and backup-path error reporting if rollback itself fails. Never returns other servers' secrets; refuses JSONC/comments without writing. Switching client, mode, or runtime clears stale `Copied` badges and feedback.

### Hotfix engine worker (bundled in every 0.4.3 installer)

Engine commit `899e4a50547ef134750d0f3e17ebbd4764262330` (`engineSourceDirty: false`), combining the `E3` hotfix chain, `b3044c08` `ExactStore` cache optimization, and crypto-provider test-guard update. AES/RC4 backend is **`pycryptodome` 4.8.1** via pypdf's native `_pycryptodome` provider (0 OSV findings, wheels on all four target platforms).

- `.xlsx` and `.html` text extraction under `--extract-documents` (HTML skips `script`/`style`). Default non-extraction 23 text extensions unchanged.
- AES-256 / RC4 PDF decryption with **empty user password**; non-empty user-password PDFs abstain with `Encrypted PDF requires a password` (never guessed).
- 20M token PDF content-stream budget; non-permission `OSError` (`Errno 22` on `.gsheet` etc.) skipped per file with counts/examples while `PermissionError`/`EACCES`/`EPERM` still fail loudly; `freshness` reports unreadable files as `incomplete` instead of crashing.
- `exclude_dirs` / `exclude_extensions` (skipped before hashing/opening, remembered in cache for freshness) and `--lock-timeout` lock queueing (background jobs still have no default wall-clock runtime cutoff).
- UTF-8 `✓` output even under `PYTHONIOENCODING=cp1252` environment, adaptive PDF space repair, `page_label` when different from physical page, advisory font-glyph-suspect warnings in `overview.extraction_warning_documents`.

### Polish, docs, and Kimi skill

- Duplicate `+` button removed; `ENGINE` label `Ready`; remove-map confirmation preserves source files and wraps cleanly; single narrow-screen scroll root; sticky action-needed error footer instead of contradictory green status; activation decorative arc clear of step `03`; measured Connect AI contrast ≥ 4.5:1 in light and dark themes.
- **`CUSTOMER-GUIDE.md` corrected to `0.4.3`** (verified `v0.4.3` download links and filenames, Connect AI 2-step setup, exact format limits and no-OCR notes — no dead `v0.4.2` links).
- Kimi `SKILL.md` and `STANDING-RULE.md` release assets remain **byte-identical to `0.4.1`** and match their entries in `SHA256SUMS.txt`. License public key unchanged — existing `.mindmap-license` files stay valid.

## Verification completed

- **Four-platform native release CI** on exact release commit `90615c2f36000385a74bec88477689aeba74ff05` (private `native-release` workflow run `53144923683`, conclusion `success`):
- `build (macos-latest, mac-arm64, release/mac-arm64/Mindmap Desktop.app/Contents/MacOS/Mindmap Desk...` → **success** on native GitHub runner: unit tests, dependency `npm audit`, SHA-256 hash-locked Python packaging dependencies, 24 frozen worker self-checks, packaging, release compatibility + SBOM verification, isolated disposable-key packaged E2E (including Connect AI live self-test and `.mcpb` build), Electron fuses verification, and artifact upload.
- `build (windows-latest, win-x64, release/win-unpacked/Mindmap Desktop.exe, win32)` → **success** on native GitHub runner: unit tests, dependency `npm audit`, SHA-256 hash-locked Python packaging dependencies, 24 frozen worker self-checks, packaging, release compatibility + SBOM verification, isolated disposable-key packaged E2E (including Connect AI live self-test and `.mcpb` build), Electron fuses verification, and artifact upload.
- `build (macos-latest, mac-x64, release/mac/Mindmap Desktop.app/Contents/MacOS/Mindmap Desktop, dar...` → **success** on native GitHub runner: unit tests, dependency `npm audit`, SHA-256 hash-locked Python packaging dependencies, 24 frozen worker self-checks, packaging, release compatibility + SBOM verification, isolated disposable-key packaged E2E (including Connect AI live self-test and `.mcpb` build), Electron fuses verification, and artifact upload.
- `build (ubuntu-24.04, linux-x64, release/linux-unpacked/mindmap-desktop, linux)` → **success** on native GitHub runner: unit tests, dependency `npm audit`, SHA-256 hash-locked Python packaging dependencies, 24 frozen worker self-checks, packaging, release compatibility + SBOM verification, isolated disposable-key packaged E2E (including Connect AI live self-test and `.mcpb` build), Electron fuses verification, and artifact upload.
- **Local clean 12-stage Linux verification:** compatibility check, `tsc -b`, worker build (24 self-checks), Vitest **356 passed | 1 skipped, 0 failed**, `dist` packaging, release compatibility and worker hash parity, release `SHA256SUMS.txt`, **28** renderer checks (0 console errors, Connect AI contrast minimum light 4.58:1 / dark 5.19:1), **22** packaged isolated E2E checks (0 console errors, 0 network requests, original package byte-identical), packaged `self-test.mjs`, staged `.mcpb` build → live MCP build/find with clean EOF exit 0, and `verify-operation-focus.mjs` all passed.
- Engine pytest parity on `pycryptodome`: `232 passed, 11 skipped` with `pycryptodome` only and identical `232 passed, 11 skipped` with `cryptography` reference (zero extra skips). Python lock hashes verified against PyPI to cover every pip-compatible Python 3.14 wheel on all 4 CI targets and installed via `--require-hashes` on all 4 runners.

## Capability and verification boundaries

- **No OCR:** image-only scanned PDFs and images are hashed only and return **no text matches**; font warnings are advisory.
- `find` is **case-insensitive literal substring per line** with live SHA-256 equality (edited files skipped until rebuild, new files absent until rebuild). `exact-fields` supports **only `REQUIREMENT_CODE`** with strict full-line matching and abstains on missing/duplicate/conflicting/malformed evidence. MCP tools do not provide Bash output compaction. `.json`/`.yaml`/`.toml` are not in default text formats via worker/MCP; `.zip` is not unpacked.
- Real Claude Desktop GUI `.mcpb` install clicks and real third-party GUI apps loading merged configs are not automated here (configs and their stdio MCP servers were spawned and verified live; packaged Electron E2E passed on all 4 native CI runners). Real customer Google Drive `H:` mount is external. Windows/macOS packages are **unsigned** (SmartScreen/Gatekeeper prompts possible — verify `SHA256SUMS.txt` first).

## Verify your download

Download your package and `SHA256SUMS.txt` into the same folder.

- **Linux:** `sha256sum -c --ignore-missing SHA256SUMS.txt`
- **macOS:** `shasum -a 256 Mindmap-Desktop-0.4.3-mac-arm64.dmg` (or your `mac-x64` / `.zip` filename) and compare to its exact entry in `SHA256SUMS.txt`.
- **Windows PowerShell:** `Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.3-win-x64-setup.exe` and compare to its exact entry in `SHA256SUMS.txt`.
