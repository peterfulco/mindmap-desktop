# Mindmap Desktop

Mindmap Desktop is a commercial local-first workspace for indexing document folders, finding exact source lines, and rendering focused visual maps. Source documents remain in their chosen folders.

## Windows x64 quick start

1. Download the NSIS setup executable for a per-user installation or the portable executable, together with `SHA256SUMS.txt`.
2. Verify the downloaded executable in PowerShell and compare the result with its exact filename entry in `SHA256SUMS.txt`:

   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-VERSION-win-x64-setup.exe
   ```

3. Run the setup executable, or run the portable executable directly.
4. On the activation screen, select your `.mindmap-license` file, then choose **Build a new map**.

## macOS quick start

1. Download the `mac-arm64` DMG for Apple Silicon or `mac-x64` DMG for Intel, together with `SHA256SUMS.txt`.
2. Verify the DMG and compare it with its exact filename entry:

   ```bash
   shasum -a 256 Mindmap-Desktop-VERSION-mac-arm64.dmg
   ```

3. Open the DMG and drag **Mindmap Desktop** into **Applications**.
4. Open the app, select your `.mindmap-license` file, and choose **Build a new map**.

Current 0.x packages are unsigned beta builds. Windows SmartScreen and macOS Gatekeeper can display publisher warnings; verify the checksum before deciding whether to approve installation.

## Linux x64 quick start

1. Verify the downloaded archive using `SHA256SUMS.txt`.
2. Extract `Mindmap-Desktop-<version>-linux-x64.tar.gz` into a new, empty folder.
3. Open the extracted `Mindmap-Desktop-<version>-linux-x64` directory and run `mindmap-desktop`:

   ```bash
   cd Mindmap-Desktop-<version>-linux-x64
   ./mindmap-desktop
   ```

4. On the activation screen, select the `.mindmap-license` file delivered with your purchase or trial.
5. Choose **Build a new map** and select a document folder.

The archive includes the Electron application, Python runtime, and Mindmap engine worker. A separate Python installation is not required.

## Map overview

Select **View overview →** beside a map in the side panel. The overview shows readable/binary composition, common file types, and top-level folders using bounded summary rows. New builds store this summary automatically; maps from older versions generate and cache it on the first open. The overview does not render the full graph or generate an image.

## Build progress and resumability

The build banner shows scanning, indexing, document preparation, relationship, community, and saving phases. Scanning reports files found and elapsed time before a percentage is available. Later phases show exact processed/total counts, a visual progress bar, and a coarse ETA calculated from the current phase.

Desktop builds retain a local analysis cache outside each map's temporary attempt directory. Completed files can be reused after cancellation or failure, and unchanged files can be reused on later builds. Cache checkpoints are atomic; the original source documents are never modified.

## Token savings

Select **Token savings** in the side panel to inspect local Mindmap compaction history. Exact byte totals, tokenizer-measured tokens, and byte-derived estimates are shown separately. Measurement runs offline; archived source text is not returned to the renderer or uploaded.

The dashboard's **Since** date is the earliest available local compaction record, which can be later than the installation date. Activity windows are inferred when historical records do not contain a session ID. The optional money equivalent uses your configured price per million tokens and is an illustrative API-cost comparison rather than an invoice, refund, or subscription-saving calculation.

## Verify a download

Place the archive and `SHA256SUMS.txt` in the same folder, then run:

```bash
sha256sum -c --ignore-missing SHA256SUMS.txt
```

The result must report `OK` for the downloaded archive.

## Activation and privacy

Activation verifies the license signature locally. Customer documents are not uploaded to a licensing service. The installation ID shown during activation is used only when a device-bound license is issued.

Settings, activated license data, and generated map indexes are stored in the application's per-user data directory. Removing a map from Mindmap removes its generated index; the original source folder is not deleted.

## Included documents

- `LICENSE` — commercial application terms
- `CREDITS.md` — open components and provenance
- `resources/engine/LICENSE` and `resources/engine/NOTICE` — Apache-2.0 engine terms

## Beta feedback

Report reproducible problems at [GitHub Issues](https://github.com/peterfulco/mindmap-desktop/issues). Include the Mindmap version, operating system, CPU architecture, operation being performed, and exact error text. Include map statistics and progress-phase information when relevant. Do not attach private source documents, license files, signing keys, or authentication tokens.
