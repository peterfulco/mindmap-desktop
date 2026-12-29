# Mindmap Desktop

Mindmap Desktop is a commercial local-first workspace for indexing document folders, finding exact source lines, and rendering focused visual maps. Source documents remain in their chosen folders.

## Quick start by platform

### Windows

1. Verify the `.exe` with `Get-FileHash <file> -Algorithm SHA256` against `SHA256SUMS.txt`.
2. Run `Mindmap-Desktop-<version>-win-x64-setup.exe` for a per-user installation with Start Menu and Desktop shortcuts, or run the portable executable directly.
3. After verifying the checksum, choose **More info → Run anyway** if SmartScreen appears (builds are currently unsigned).

### macOS (Apple Silicon or Intel)

1. Download the `mac-arm64` build for Apple Silicon or the `mac-x64` build for Intel Macs.
2. Verify with `shasum -a 256 <downloaded-file>` against `SHA256SUMS.txt`.
3. Open the DMG and drag **Mindmap Desktop** to Applications, or extract the ZIP.
4. Control-click **Mindmap Desktop** and choose **Open** on first launch (unsigned build).

### Linux

1. Verify the download with `sha256sum -c SHA256SUMS.txt` beside the downloaded file.
2. AppImage: `chmod +x Mindmap-Desktop-<version>-linux-x86_64.AppImage` and run it.
3. tar.gz: extract into an empty folder, enter it, and run `./mindmap-desktop`.

All packages include the Electron application, native Python runtime, and Mindmap engine worker for that OS/architecture. A separate Python installation is not required on any platform.

## Activate and build a map

1. On the activation screen, select the `.mindmap-license` file delivered with your purchase or trial.
2. Choose **Build a new map** and select a document folder.
3. Watch genuine per-file progress (percent, files processed/total, elapsed, and estimated remaining time). **Stop build** cancels safely.
4. Use **Exact search** for literal source lines or **Focused view** for a visual map.

## Verify a download

Checksums for every platform are in `SHA256SUMS.txt` on the release page. Use `Get-FileHash` on Windows, `shasum -a 256` on macOS, or `sha256sum` on Linux, and compare the value for your exact filename.

## Activation and privacy

Activation verifies the license signature locally. Customer documents are not uploaded to a licensing service. The installation ID shown during activation is used only when a device-bound license is issued.

Settings, activated license data, and generated map indexes are stored in the application's per-user data directory. Removing a map from Mindmap removes its generated index; the original source folder is not deleted.

## Included documents

- `LICENSE` — commercial application terms
- `CREDITS.md` — open components and provenance
- `resources/engine/LICENSE` and `resources/engine/NOTICE` — Apache-2.0 engine terms
