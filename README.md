# Mindmap Desktop

<p align="center"><img src="assets/mindmap-icon.png" width="128" alt="Mindmap Desktop"></p>

**Local memory. Verifiable answers.** Mindmap Desktop is a commercial local-first workspace for indexing document folders, finding exact source lines, and rendering focused visual maps. Source documents stay in their chosen folders.

[Become a Founding Supporter](https://buy.stripe.com/28EaEXenH8EHeWJ8t65gc01) · [Download Linux 0.1.3](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.1.3/Mindmap-Desktop-0.1.3-linux-x64.tar.gz) · [Customer guide](CUSTOMER-GUIDE.md)

## Founding Supporter

- **$10 suggested contribution**
- **$5 minimum**
- Signed Professional license delivered to the checkout email
- Offline activation after delivery

## Features

- Local document indexing and managed map library
- Exact source-line search with SHA-256 freshness verification
- Focused visual maps with source evidence kept authoritative
- Self-contained Electron, Python runtime, and engine worker
- Light/dark/system appearance and responsive layouts
- Working cancellation and offline signed activation

## Current release

`Mindmap Desktop 0.1.3 — Linux x64`

```text
SHA-256: a6cba9f1bd50886abf5085faa1f2ebb42d77ac8f65e5df4c11d8d4c3480fc0d2
```

Download the archive and `SHA256SUMS.txt` from [GitHub Releases](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.1.3), place them in the same directory, and run:

```bash
sha256sum -c SHA256SUMS.txt
```

Then extract the archive, enter the extracted directory, and run `./mindmap-desktop`. Select the `.mindmap-license` file delivered to your checkout email.

## Source and supply-chain boundaries

This public repository contains release documentation, public assets, checksums, and binary releases. Proprietary desktop and fulfillment source is maintained separately in a private repository. The Apache-2.0 engine license and NOTICE are included in every package.

Production packages disable Node escape hatches, only load application code from ASAR, use default-deny Chromium permissions except sanitized clipboard writes, and enable ASAR integrity validation on supported macOS and Windows targets. Private signing keys are never bundled.

See [LICENSE](LICENSE), [CREDITS.md](CREDITS.md), and [release provenance](release-manifest.json).
