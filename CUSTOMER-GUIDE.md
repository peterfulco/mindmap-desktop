# Mindmap Desktop 0.4.1 — Customer Guide

Mindmap Desktop indexes your local folders, finds exact source lines, and builds focused visual maps. Your source documents stay where they are.

## Start in four steps

1. **Download** your package and `SHA256SUMS.txt` from the [0.4.1 release](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.1). Choose Windows x64, macOS Apple Silicon (`arm64`) or Intel (`x64`), or Linux x64.
2. **Verify the download.** Compare the result with the exact filename in `SHA256SUMS.txt`.

   Windows PowerShell:
   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.1-win-x64-setup.exe
   ```
   macOS:
   ```bash
   shasum -a 256 Mindmap-Desktop-0.4.1-mac-arm64.dmg
   ```
   Linux:
   ```bash
   sha256sum -c --ignore-missing SHA256SUMS.txt
   ```
3. **Open and activate.** Start the app, select your `.mindmap-license` file, then choose **Build a new map** and select a document folder.
4. **Set up the required agent skill** using **Required: Mindmap Desktop for your agent** below.

Installation notes:

- **Windows:** run the setup executable or the portable executable. Setup creates current-user shortcuts without administrator privileges.
- **macOS:** open the DMG and drag **Mindmap Desktop** into **Applications**. Use the Intel filename instead of the example above when needed.
- **Linux:** make the AppImage executable and run it, or extract the tar.gz into an empty folder and run `./mindmap-desktop` from the extracted application directory.

Windows and macOS prerelease packages are unsigned, so SmartScreen or Gatekeeper may warn. Verify the checksum before approving installation. Every package includes the app, Python runtime, and Mindmap engine; a separate Python installation is not required.

## Use your map

- **Search:** enter literal text in **Exact search** to retrieve source lines with freshness verification.
- **Structured answers:** enable **REQUIREMENT_CODE fast path** and enter comma-separated project IDs. It answers only unambiguous verified fields and abstains on missing, duplicate, conflicting, malformed, or deprecated-only evidence.
- **Overview:** select **View overview →** beside a map for document and folder statistics.
- **Pause or stop:** use the build controls. Completed analysis is cached for later resume; source documents are never modified.

## Resume, check, or update

Open **Scan jobs** to find completed, paused, interrupted, active, unavailable, and cache-only work. Depending on the job, you can open, resume, recover, or rebuild it.

- **Check freshness** is read-only. It compares current source files with the retained cache using SHA-256 and reports added, removed, and changed files. It does not change the map or make new content searchable.
- **Update map** builds a new snapshot from current source files. Valid cached analysis is reused for unchanged files, and the previous map is preserved until the replacement succeeds. The new snapshot contains the reported changes. Use **Check freshness** to decide whether an update is needed; use **Update map** when you want those changes in search and visual views.

When a source moved or changed operating systems, review the matched job before resuming so the new path is used.

## Token savings

Open **Token savings** for local compaction history. Exact bytes, tokenizer measurements, and estimates are displayed separately. Provider cache activity and illustrative API-cost equivalents are not counted as Mindmap compaction savings.

## Required: Mindmap Desktop for your agent

Install this required skill so Kimi Code follows the Mindmap Desktop standing rule on every task.

1. Create this folder:
   - Windows: `%USERPROFILE%\.agents\skills\mindmap-desktop\`
   - macOS/Linux: `~/.agents/skills/mindmap-desktop/`
2. Download [SKILL.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/SKILL.md) and [STANDING-RULE.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/STANDING-RULE.md) into that folder. Verify them with `SHA256SUMS.txt` alongside your package. Kimi detects skill changes automatically.
3. Run `/skill:mindmap-desktop` and approve the `AGENTS.md` you want to update.

The skill places one managed Desktop block above your existing rules and preserves all other content byte-for-byte. The block has explicit priority over conflicting older user-authored rules in that file. System/developer instructions and more-specific project rules retain their normal priority.

Agent-side retrieval requires a configured `Mindmap Desktop` MCP server. Run `/mcp` to check and `/mcp-config` to add a trusted server. The skill reports missing MCP or compaction support instead of claiming it is active. To remove the integration, delete the managed block and skill folder; your other rules remain intact.

## Privacy and support

Activation verifies your license locally. Generated indexes and settings stay in the application's per-user data directory. Controlled-data deployments should also follow `ENCLAVE-DEPLOYMENT.md`.

Release documents: `LICENSE`, `CREDITS.md`, `ENCLAVE-DEPLOYMENT.md`, `THIRD-PARTY-LICENSES.txt`, `SKILL.md`, `STANDING-RULE.md`, engine `LICENSE`/`NOTICE`, and release provenance files.

Report reproducible problems at [GitHub Issues](https://github.com/peterfulco/mindmap-desktop/issues). Include your version, OS, CPU architecture, operation, and exact error text. Do not attach private documents, license files, signing keys, or authentication tokens.
