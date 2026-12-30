# Mindmap Desktop

<p align="center"><img src="assets/mindmap-icon.png" width="128" alt="Mindmap Desktop"></p>

**Local memory. Verifiable answers.** Mindmap Desktop is a commercial local-first workspace for indexing document folders, finding exact source lines, and rendering focused visual maps. Source documents stay in their chosen folders.

[Become a Founding Supporter](https://profile.stripe.com/@mindmapdonation) · [Download for Windows, macOS, and Linux](https://github.com/peterfulco/mindmap-desktop/releases/latest) · [Customer guide](CUSTOMER-GUIDE.md)

## Founding Supporter

- **$10 suggested contribution**
- **$5 minimum**
- Signed Professional license delivered to the checkout email
- Offline activation after delivery

## Features

- Local document indexing and managed map library
- Exact source-line search with SHA-256 freshness verification
- Focused visual maps with source evidence kept authoritative
- Genuine per-file build progress with elapsed time and estimated remaining time
- Atomic resume checkpoints and unchanged-file analysis reuse
- Bounded-memory hashing, ExactStore caches, and index serialization
- Supervised process-tree cancellation and cross-process source-device locks
- Offline token-savings history with measured and estimated values clearly separated
- Self-contained Electron, Python runtime, and native engine worker on every OS
- Light/dark/system appearance and responsive layouts
- Offline signed activation

## Current release: 0.2.0 (Windows, macOS, Linux)

| Platform | Downloads |
| --- | --- |
| **Windows 10/11 x64** | [NSIS installer](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-win-x64-setup.exe) · [Portable executable](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-win-x64-portable.exe) |
| **macOS Apple Silicon (M1/M2/M3/M4)** | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-mac-arm64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-mac-arm64.zip) |
| **macOS Intel (x64)** | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-mac-x64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-mac-x64.zip) |
| **Linux x64** | [AppImage](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-linux-x86_64.AppImage) · [tar.gz](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.2.0/Mindmap-Desktop-0.2.0-linux-x64.tar.gz) |

[All builds and release notes](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.2.0) · [SHA256SUMS.txt](https://github.com/peterfulco/mindmap-desktop/releases/latest/download/SHA256SUMS.txt)

### Windows

1. Verify the installer or portable executable with PowerShell: `Get-FileHash .\Mindmap-Desktop-0.2.0-win-x64-setup.exe -Algorithm SHA256` and compare it with `SHA256SUMS.txt`.
2. Run the NSIS setup for a per-user installation with Start Menu and Desktop shortcuts (no administrator required), or run the portable executable directly.
3. Windows and macOS builds are currently unsigned. If SmartScreen appears after you have verified the checksum, choose **More info → Run anyway**.

### macOS

1. Choose the **Apple Silicon** build for M-series Macs or the **Intel** build for x64 Macs.
2. Verify with `shasum -a 256 Mindmap-Desktop-0.2.0-mac-arm64.dmg` (or the Intel filename) against `SHA256SUMS.txt`.
3. Open the DMG and drag **Mindmap Desktop** into Applications, or extract the ZIP.
4. Because the app is unsigned, Control-click **Mindmap Desktop** and choose **Open** the first time after verifying the checksum.

### Linux

1. Place the AppImage or tar.gz beside `SHA256SUMS.txt` and run `sha256sum -c --ignore-missing SHA256SUMS.txt` (check the line for your downloaded file).
2. AppImage: `chmod +x Mindmap-Desktop-0.2.0-linux-x86_64.AppImage && ./Mindmap-Desktop-0.2.0-linux-x86_64.AppImage`.
3. tar.gz: extract into an empty folder, enter it, and run `./mindmap-desktop`.

### Activate

Select the `.mindmap-license` file delivered to your checkout email. Activation is verified locally and works offline.

## Source and supply-chain boundaries

This public repository contains release documentation, public assets, checksums, and binary releases. Proprietary desktop and fulfillment source is maintained separately in a private repository. The Apache-2.0 engine license and NOTICE are included in every package.

Production packages disable Node escape hatches, only load application code from ASAR, use default-deny Chromium permissions except sanitized clipboard writes, and enable ASAR integrity validation on supported macOS and Windows targets. Private signing keys are never bundled. Native Windows, macOS, and Linux artifacts are built on native CI runners with platform-specific engine workers and verified Electron fuses.

See [LICENSE](LICENSE), [CREDITS.md](CREDITS.md), and [release provenance](release-manifest.json).
