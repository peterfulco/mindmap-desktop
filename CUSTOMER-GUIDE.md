# Mindmap Desktop

Mindmap Desktop is a commercial local-first workspace for indexing document folders, finding exact source lines, and rendering focused visual maps. Source documents remain in their chosen folders.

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

## Verify a download

Place the archive and `SHA256SUMS.txt` in the same folder, then run:

```bash
sha256sum -c SHA256SUMS.txt
```

The result must report `OK` for the downloaded archive.

## Activation and privacy

Activation verifies the license signature locally. Customer documents are not uploaded to a licensing service. The installation ID shown during activation is used only when a device-bound license is issued.

Settings, activated license data, and generated map indexes are stored in the application's per-user data directory. Removing a map from Mindmap removes its generated index; the original source folder is not deleted.

## Included documents

- `LICENSE` — commercial application terms
- `CREDITS.md` — open components and provenance
- `resources/engine/LICENSE` and `resources/engine/NOTICE` — Apache-2.0 engine terms
