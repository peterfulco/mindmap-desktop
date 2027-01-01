# Mindmap Desktop 0.4.3 — Customer Guide

Mindmap Desktop indexes your local folders, finds exact source lines, and builds focused visual maps. Your source documents stay where they are.

## Start in four steps

1. **Download** your package and `SHA256SUMS.txt` from the [0.4.3 release](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.3) (for the conservative stable build, [0.2.0 remains Latest stable](https://github.com/peterfulco/mindmap-desktop/releases/latest)). Choose Windows x64, macOS Apple Silicon (`arm64`) or Intel (`x64`), or Linux x64.
2. **Verify the download.** Compare the result with the exact filename in `SHA256SUMS.txt`.

   Windows PowerShell:
   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.3-win-x64-setup.exe
   ```
   macOS:
   ```bash
   shasum -a 256 Mindmap-Desktop-0.4.3-mac-arm64.dmg
   ```
   Linux:
   ```bash
   sha256sum -c --ignore-missing SHA256SUMS.txt
   ```
3. **Open and activate.** Start the app, select your `.mindmap-license` file, then choose **Build a new map** and select a document folder.
4. **Connect your AI or set up Kimi skill.** For non-Kimi AI clients, follow **Connect AI: 2 steps for non-Kimi clients** below — Mindmap 0.4.3 already bundles the MCP server and engine worker. For **Kimi Code**, set up the required skill under **Required: Mindmap Desktop for your agent** below.

Installation notes:

- **Windows:** run the setup executable or the portable executable. Setup creates current-user shortcuts without administrator privileges.
- **macOS:** open the DMG and drag **Mindmap Desktop** into **Applications**. Use the Intel filename instead of the example above when needed.
- **Linux:** make the AppImage executable and run it, or extract the tar.gz into an empty folder and run `./mindmap-desktop` from the extracted application directory.

Windows and macOS prerelease packages are unsigned, so SmartScreen or Gatekeeper may warn. Verify the checksum before approving installation. Every package includes the app, Python runtime, Mindmap engine, and (in 0.4.3) the cross-AI MCP wrapper scripts; a separate Python installation is required only if you choose Python wrapper mode and have no Node runtime.

## Connect AI: 2 steps for non-Kimi clients

Works for local clients on this computer: Claude Desktop, Claude Code, ChatGPT desktop / Codex, Gemini CLI, Antigravity, Grok CLI, Grok / Cursor, GitHub Copilot, Devin / Windsurf, Cline, OpenCode, and generic stdio MCP hosts. Cloud/web-only surfaces (claude.ai web, ChatGPT web, Grok web, Grok Bot cloud computer, Copilot cloud agents) cannot read files on your laptop via local stdio; Connect AI labels them clearly and explains remote HTTPS/tunnel options instead.

1. Open **Connect AI** in the Mindmap Desktop sidebar and select your client. Optional but recommended: click **Test connection** at the top to verify the bundled MCP server (`1.2.1`, 9 tools) answers over live stdio. Then do **Step 1** shown for that client: `Open .mcpb bundle` (Claude Desktop — generated on demand from the exact bundled worker into your app data folder, no Node install needed), `Copy command` for a CLI command, or `Add to <Client> config` for supported global JSON configs. Automatic config writing tests the server first, saves a timestamped byte-exact backup if the file exists, changes only the `mindmap-desktop` server entry, and refuses files with comments/invalid JSON without modifying them.
2. Do **Step 2** shown for that client — usually fully quit and reopen your AI client (closing a window alone may leave it running), then ask it to call `mindmap_desktop_health` and report whether the worker is healthy and how many tools it sees (expected: **9 tools**, wrapper `1.2.1`). Extra manual copy-paste blocks, rules snippets, and an offline guide are under **Manual copy-paste, merge helpers, and important limits** on each client panel.

## Use your map and formats

- **Search:** enter literal text in **Exact search** to retrieve source lines with freshness verification. Matching is case-insensitive literal substring per line, checked against current file SHA-256 — files edited since build are skipped until you rebuild, and newly added files appear after rebuild. This is not semantic/vector search.
- **Structured answers:** enable **REQUIREMENT_CODE fast path** and enter comma-separated project IDs. It answers only unambiguous verified `REQUIREMENT_CODE` fields and abstains on missing, duplicate, conflicting, or malformed evidence (never guesses). It is not a general-purpose field reasoner.
- **Overview:** select **View overview →** beside a map for document and folder statistics.
- **Extracted formats in 0.4.3:** text-layer PDF (page and page-relative line locators, plus `page_label` when a PDF page label differs from its physical page number) and DOCX (`line` only, no `page`), plus `.xlsx` spreadsheet rows and visible `.html` text (`script`/`style` skipped) — each given `line` only. PDFs encrypted with an **empty user password** (owner-password/signed permission PDFs) decrypt via bundled `pycryptodome`; PDFs with a **non-empty user password** are skipped with a password error and never guessed or bypassed. Password-protected shortcuts `.gsheet`/`.gdoc` are links, not sheet contents: non-permission unreadable files (such as `.gsheet` `Errno 22`) are skipped and listed in skipped counts/examples instead of crashing the build. To search a Google Sheet, export it as `.xlsx` into the folder.
- **No OCR:** image-only scanned PDFs and PNG/JPG images or drawings are hashed for identity but return **no text matches**. A font-encoding warning on a document is advisory (OCR advised); draw-on checkmarks on scans generally are not transcribed — search adjacent words or codes on scans instead.
- **Privacy of exclusions:** AI/MCP builds can pass `exclude_dirs` and `exclude_extensions` so excluded folders and large `.zip` or Drive shortcut files are skipped before opening or downloading. Exclusions are remembered in the build cache and honored by freshness checks.
- **Pause or stop:** use the build controls. Completed analysis is cached for later resume; source documents are never modified.

## Resume, check, update, or delete

Open **Scan jobs** to find completed, paused, interrupted, active, unavailable, and cache-only work. Depending on the job, you can open, resume, recover, rebuild, or delete it.

- **Check freshness** is read-only. It compares current source files with the retained cache using SHA-256 and reports added, removed, and changed files (and reports unreadable files as incomplete issues instead of crashing). It does not change the map or make new content searchable.
- **Update map** builds a new snapshot from the current source files. Valid cached analysis is reused for unchanged files, and the previous map is preserved until the replacement succeeds. The new snapshot contains the reported changes. Use **Check freshness** to decide whether an update is needed; use **Update map** when you want those changes in search and visual views.
- **Delete job** removes the selected job record, generated map directory, and managed cache that is not shared with another job. Shared cache and cache outside the managed workspace are preserved. Source documents are preserved. Pause an active job and wait for operations to finish before deleting.

When a source moved or changed operating systems, review the matched job before resuming so the new path is used.

## Token savings

Open **Token savings** for local compaction history. Exact bytes, tokenizer measurements, and estimates are displayed separately. Provider cache activity and illustrative API-cost equivalents are not counted as Mindmap compaction savings. The MCP server itself does not provide Bash output compaction.

## Required: Mindmap Desktop for your agent

Install this required skill so Kimi Code follows the Mindmap Desktop standing rule on every task. Non-Kimi AI hosts use the Connect AI setup above (and can use the bundled cross-AI `mindmap-mcp` skill folder from Connect AI’s manual section).

1. Create this folder:
   - Windows: `%USERPROFILE%\.agents\skills\mindmap-desktop\`
   - macOS/Linux: `~/.agents/skills/mindmap-desktop/`
2. Download [SKILL.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/SKILL.md) and [STANDING-RULE.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.3/STANDING-RULE.md) into that folder. Verify them with `SHA256SUMS.txt` alongside your package. Kimi detects skill changes automatically.
3. Run `/skill:mindmap-desktop` and approve the `AGENTS.md` you want to update.

The skill places one managed Desktop block above your existing rules and preserves all other content byte-for-byte. The block has explicit priority over conflicting older user-authored rules in that file. System/developer instructions and more-specific project rules retain their normal priority.

Agent-side retrieval requires a configured `Mindmap Desktop` MCP server. Run `/mcp` to check and `/mcp-config` to add a trusted server (on 0.4.3 you can copy ready configs from Connect AI). The skill reports missing MCP or compaction support instead of claiming it is active. To remove the integration, delete the managed block and skill folder; your other rules remain intact.

## Privacy, extracted cache, and support

Activation verifies your license locally. Generated indexes, settings, and any on-demand `.mcpb` bundles stay in the application's per-user data directory. Keep extracted map folders and generated indexes private (local extracted text is stored under the app’s workspace, e.g. `~/Mindmap-MCP-Maps` or `%USERPROFILE%\Mindmap-MCP-Maps` when an AI uses suggested defaults — keep them private on shared machines). Controlled-data deployments should also follow `ENCLAVE-DEPLOYMENT.md`.

Release documents: `LICENSE`, `CREDITS.md`, `ENCLAVE-DEPLOYMENT.md`, `THIRD-PARTY-LICENSES.txt`, `SKILL.md`, `STANDING-RULE.md`, engine `LICENSE`/`NOTICE`, and release provenance files (`release-manifest.json`, `SHA256SUMS.txt`; `SBOM.cdx.json` is produced per platform in CI build provenance).

Report reproducible problems at [GitHub Issues](https://github.com/peterfulco/mindmap-desktop/issues). Include your version, OS, CPU architecture, operation, and exact error text. Do not attach private documents, license files, signing keys, or authentication tokens.
