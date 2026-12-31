# Mindmap Desktop 0.4.1

**Local memory. Verifiable answers.**

Mindmap Desktop 0.4.1 is a visual-refinement prerelease built on the native document, structured-evidence, and scan-job capabilities introduced in 0.4.0. It includes self-contained Windows, macOS, and Linux packages with offline activation, the Python runtime, and the Mindmap engine.

## Downloads

| Platform | Architecture | Packages |
| --- | --- | --- |
| Windows 10/11 | x64 | [Installer](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-win-x64-setup.exe) · [Portable](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-win-x64-portable.exe) |
| macOS — Apple Silicon | arm64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-arm64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-arm64.zip) |
| macOS — Intel | x64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-x64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-x64.zip) |
| Linux | x64 | [AppImage](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-linux-x86_64.AppImage) · [tar.gz](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-linux-x64.tar.gz) |

[Release manifest](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/release-manifest.json) · [SHA-256 checksums](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/SHA256SUMS.txt) · [Customer guide](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/CUSTOMER-GUIDE.md)

## Refined in 0.4.1

- **Readable metadata:** tertiary text now targets at least 4.5:1 contrast against its actual background in both light and dark themes.
- **Clear action hierarchy:** existing-source dialogs emphasize Open latest map when available, or Review scan jobs when only resumable work exists.
- **Consistent narrow-screen actions:** dialog actions and the full-width Cancel control remain aligned at mobile widths.
- **Visible errors:** workspace error banners remain visible when results are scrolled.
- **Expanded visual verification:** 15 renderer checks cover contrast, keyboard focus, disabled builds, desktop and narrow layouts, source dialogs, search errors, empty and loading states, settings, and activation.

## Established capabilities

- Exact source-line search with SHA-256 freshness verification and offline PDF/DOCX extraction.
- Optional `REQUIREMENT_CODE` answers backed by verified evidence and mandatory abstention on ambiguous or missing evidence.
- Completed, paused, interrupted, unavailable, and cache-only job discovery, with resume, recovery, freshness, and new-snapshot workflows.
- Relocated-source matching and verified cache reuse across mount paths and operating systems.
- Focused visual maps, supervised cancellation, offline token-savings history, and signed offline activation.

## Verification completed

- Linux x64, Windows x64, Intel macOS, and Apple Silicon native CI jobs passed.
- Every platform passed unit tests, dependency audit, frozen-engine checks, packaging, compatibility checks, isolated packaged runtime verification, Electron fuse verification, and artifact upload.
- Local Desktop suite: **316 passed, 1 skipped**. Dependency audit: **0 vulnerabilities**.
- All **15 renderer finish checks** passed at desktop and 390-pixel widths with zero console errors.
- The final packaged Linux workflow passed with **0 console errors and 0 network requests** and left the original package byte-identical after isolated verification.
- All four builds use clean engine commit `3f64f5766213514fd054a2d1001beb74555cf595` and share one dependency-lock and engine compatibility contract.

## Start in four steps

1. Download your package and `SHA256SUMS.txt` into the same folder.
2. Verify the exact filename:

   **Linux:**
   ```bash
   sha256sum -c --ignore-missing SHA256SUMS.txt
   ```
   **macOS:**
   ```bash
   shasum -a 256 Mindmap-Desktop-0.4.1-mac-arm64.dmg
   ```
   **Windows PowerShell:**
   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.1-win-x64-setup.exe
   ```
3. Open the app, select your `.mindmap-license` file, then choose **Build a new map** and select a document folder.
4. Set up the required agent skill using **Required: Mindmap Desktop for your agent** below.

Use the Intel macOS filename when appropriate. Compare every hash with the exact filename entry before installation.

## Required: Mindmap Desktop for your agent

1. Create `~/.agents/skills/mindmap-desktop/` on macOS/Linux or `%USERPROFILE%\.agents\skills\mindmap-desktop\` on Windows.
2. Download [SKILL.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/SKILL.md) and [STANDING-RULE.md](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/STANDING-RULE.md) into that folder.
3. Run `/skill:mindmap-desktop` and approve the `AGENTS.md` you want to update.

The skill places one managed Desktop block above your existing rules and preserves all other content byte-for-byte. It has explicit priority over conflicting older user-authored rules in that file; system/developer instructions and more-specific project rules retain normal priority. Agent-side retrieval requires a configured `Mindmap Desktop` MCP server. Check `/mcp`; the skill reports missing MCP or compaction support instead of claiming it is active.

## Installation status

Windows and macOS packages in this prerelease are unsigned. SmartScreen or Gatekeeper can display publisher warnings until production signing and notarization are configured. Verify the checksum before deciding whether to approve installation.

[Mindmap Desktop 0.2.0 remains the latest stable release](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.2.0). [Version 0.4.0 remains available](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.0) for customers who need that earlier prerelease.
