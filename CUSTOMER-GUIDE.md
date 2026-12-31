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

## Structured field lookup

In **Exact search**, enable **REQUIREMENT_CODE fast path** and enter project IDs separated by commas. The offline fast path returns a verified answer and source locators only when every requested document is unique and contains one unambiguous current field. It abstains on missing, duplicate, conflicting, malformed, or deprecated-only evidence. No model is called. Disable the fast path to return to ordinary literal exact search.

For enclave, CUI, and other controlled-data deployments, follow `ENCLAVE-DEPLOYMENT.md` for host encryption, access control, audit, media handling, and authorization responsibilities.

## Map overview

Select **View overview →** beside a map in the side panel. The overview shows readable/binary composition, common file types, and top-level folders using bounded summary rows. New builds store this summary automatically; maps from older versions generate and cache it on the first open. The overview does not render the full graph or generate an image.

## Build progress and resumability

The build banner shows scanning, indexing, document preparation, relationship, community, and saving phases. Scanning reports files found and elapsed time before a percentage is available. Later phases show exact processed/total counts, a visual progress bar, and a coarse ETA calculated from the current phase.

Desktop builds retain a local analysis cache outside each map's temporary attempt directory. Completed files can be reused after cancellation or failure, and unchanged files can be reused on later builds. Cache checkpoints are atomic; the original source documents are never modified.

## Scan jobs, freshness, and snapshots

Select **Scan jobs** in the side panel to inspect completed, paused, interrupted, active, unavailable, and cache-only jobs. Depending on the job state, you can open a map, pause its build, resume from cached analysis, recover an unregistered completed index, or rebuild a missing index. The view reads small metadata records and does not load or render the full graph.

A durable resume restarts directory walking and SHA-256 verification from the beginning, but reuses valid cached analysis for unchanged files. It does not claim to restart at the previous byte offset. Resumed output is verified against a clean build for byte-for-byte index equivalence.

**Check freshness** compares every available current file's SHA-256 with the retained build cache and reports added, removed, and changed counts. Path lists are bounded; when truncated, the totals still cover the complete check. Timestamp-only comparisons are not treated as exact freshness.

**Update map** creates a new snapshot and preserves the previous map until the replacement completes successfully. **Rebuild from cache** likewise creates a new snapshot when an older index is missing. Choosing an already scanned source opens a checkpoint with options to open or update the latest map, review existing jobs, or deliberately build a new snapshot.

Source identity uses filesystem/volume information and canonical paths. When the same source appears at a new mount path or on another supported operating system, review its matched jobs before resuming or updating so the newly selected path is used. Valid prior cache roots are retained during relocation; unchanged files must still pass SHA-256 and cache-record validation before their analysis is reused.

## Token savings

Select **Token savings** in the side panel to inspect local Mindmap compaction history. Exact byte totals, tokenizer-measured tokens, and byte-derived estimates are shown separately. Measurement runs offline; archived source text is not returned to the renderer or uploaded.

The dashboard's **Since** date is the earliest available local compaction record, which can be later than the installation date. Activity windows are inferred when historical records do not contain a session ID. The optional money equivalent uses your configured price per million tokens and is an illustrative API-cost comparison rather than an invoice, refund, or subscription-saving calculation.

Provider context caching is a separate mechanism from Mindmap compaction. When a provider supports it, stable reference text should keep identical content and ordering before changing questions or tool results; Mindmap's deterministic retrieval output supports that pattern without requiring a particular provider API. Provider cache reads, cache writes, TTLs, and discounts remain provider-specific and are not added to Mindmap's compaction savings. No additional package or provider integration is required.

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
- `ENCLAVE-DEPLOYMENT.md` — controlled-data deployment boundaries and customer controls
- `THIRD-PARTY-LICENSES.txt` — required third-party license texts, including pypdf
- `resources/engine/LICENSE` and `resources/engine/NOTICE` — Apache-2.0 engine terms
- `release-manifest.json`, `SBOM.cdx.json`, and `SHA256SUMS.txt` — release provenance, software bill of materials, and verification values

## Beta feedback

Report reproducible problems at [GitHub Issues](https://github.com/peterfulco/mindmap-desktop/issues). Include the Mindmap version, operating system, CPU architecture, operation being performed, and exact error text. Include map statistics and progress-phase information when relevant. Do not attach private source documents, license files, signing keys, or authentication tokens.
