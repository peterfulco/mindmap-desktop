<div align="center">
  <img src="assets/mindmap-icon.png" width="112" alt="Mindmap Desktop icon">

  # Mindmap Desktop

  **Local memory. Verifiable answers.**

  A self-contained workspace for indexing local documents, retrieving exact source evidence, and rendering focused visual maps.

  [Download 0.4.1 prerelease](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.1) · [0.2.0 stable](https://github.com/peterfulco/mindmap-desktop/releases/latest) · [Customer guide](CUSTOMER-GUIDE.md) · [Privacy](PRIVACY.md)

</div>

## Choose your release

| Release | Status | Best for |
| --- | --- | --- |
| **[0.4.1](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.1)** | Validated prerelease | The latest document extraction, structured evidence, scan-job continuity, and visual refinements |
| **[0.2.0](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.2.0)** | Latest stable | The conservative stable download |

### Mindmap Desktop 0.4.1 downloads

| Platform | Architecture | Packages |
| --- | --- | --- |
| **Windows 10/11** | x64 | [Installer](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-win-x64-setup.exe) · [Portable](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-win-x64-portable.exe) |
| **macOS — Apple Silicon** | arm64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-arm64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-arm64.zip) |
| **macOS — Intel** | x64 | [DMG](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-x64.dmg) · [ZIP](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-mac-x64.zip) |
| **Linux** | x64 | [AppImage](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-linux-x86_64.AppImage) · [tar.gz](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/Mindmap-Desktop-0.4.1-linux-x64.tar.gz) |

[Release notes](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.1) · [SHA-256 checksums](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/SHA256SUMS.txt) · [Release manifest](https://github.com/peterfulco/mindmap-desktop/releases/download/v0.4.1/release-manifest.json)

![Mindmap Desktop workspace with map statistics, document composition, exact search, and scan-job navigation](assets/mindmap-workspace.png)

## A local workspace built for evidence

### Local by design

- Offline folder indexing, exact search, focused visual maps, and signed activation
- Self-contained Electron, Python runtime, and native engine worker on every advertised platform
- Source documents remain in their chosen folders; generated indexes stay in the managed workspace
- Default-deny renderer networking with explicit opt-in for compatible-release metadata checks

### Retrieval you can inspect

- Exact source-line search with SHA-256 freshness verification
- Offline PDF and DOCX extraction, including page-relative PDF locators
- Optional `REQUIREMENT_CODE` answers backed by verified evidence, with abstention on missing, duplicate, conflicting, malformed, or deprecated-only evidence
- Focused visual maps that support orientation while exact source lines remain authoritative

### Work that survives interruption

- Genuine per-file progress, elapsed time, and estimated remaining time
- Discovery of completed, paused, interrupted, unavailable, and cache-only jobs
- Same-job resume, recovery into the library, exact freshness checks, and new-snapshot updates that preserve the previous map
- Relocated-source matching across mount paths and operating systems

### A polished desktop experience

- Light, dark, and system appearance settings with readable contrast
- Reduced motion, keyboard controls, and responsive desktop and narrow-screen layouts
- Clear primary actions, explicit job states, and supervised Stop/cancel behavior
- Offline token-savings history with measured and estimated values kept distinct

## Quick start

### Windows

1. Download the installer or portable executable and `SHA256SUMS.txt`.
2. Verify the exact filename with PowerShell:

   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.1-win-x64-setup.exe
   ```

3. Compare the hash with `SHA256SUMS.txt`, then run setup or the portable executable.

The installer creates Start Menu and Desktop shortcuts for the current user; administrator privileges are not required.

### macOS

1. Choose the Apple Silicon or Intel package and download `SHA256SUMS.txt`.
2. Verify the package:

   ```bash
   shasum -a 256 Mindmap-Desktop-0.4.1-mac-arm64.dmg
   ```

3. Compare the result with the exact filename entry, open the DMG, and drag **Mindmap Desktop** into **Applications**.

### Linux

1. Download the AppImage or tar.gz and `SHA256SUMS.txt` into the same folder.
2. Verify the downloaded files:

   ```bash
   sha256sum -c --ignore-missing SHA256SUMS.txt
   ```

3. For the AppImage:

   ```bash
   chmod +x Mindmap-Desktop-0.4.1-linux-x86_64.AppImage
   ./Mindmap-Desktop-0.4.1-linux-x86_64.AppImage
   ```

   For tar.gz, extract it into an empty folder and run `./mindmap-desktop` from the extracted application directory.

**Signing status:** Windows and macOS prerelease packages are currently unsigned. SmartScreen or Gatekeeper can display publisher warnings. Verify the checksum before deciding whether to approve installation.

### Activate

Select the `.mindmap-license` file delivered after purchase or with your trial. Signature verification and activation happen locally and work offline.

## Founding Supporter

- **$10 suggested contribution · $5 minimum**
- Signed Professional license delivered to the checkout email
- Offline activation after delivery

[Become a Founding Supporter](https://profile.stripe.com/@mindmapdonation)

## Verification and supply chain

The 0.4.x release line is validated on native Linux, Windows, Intel macOS, and Apple Silicon runners. Each platform runs unit tests, dependency audit, frozen-engine checks, packaging, compatibility checks, isolated packaged workflows, and Electron fuse verification. Packaged tests complete with zero console errors and zero network requests.

Every release publishes SHA-256 checksums and a manifest recording artifact hashes, dependency-lock identity, engine provenance, native worker hashes, and build identity. Build validation also checks the generated 489-component SBOM on each platform.

Production packages disable Node escape hatches, restrict application loading to ASAR, use default-deny Chromium permissions except sanitized clipboard writes, and enable ASAR integrity validation on supported Windows and macOS targets. Private signing keys are never bundled.

## Documentation and support

- [Customer guide](CUSTOMER-GUIDE.md)
- [Offline enclave deployment](ENCLAVE-DEPLOYMENT.md)
- [Privacy policy](PRIVACY.md)
- [Brand system](BRAND.md)
- [Third-party licenses](THIRD-PARTY-LICENSES.txt)
- [Credits](CREDITS.md)
- [Report an issue](https://github.com/peterfulco/mindmap-desktop/issues)

This public repository contains release documentation, public assets, checksums, and binary releases. Proprietary desktop and fulfillment source is maintained separately. The Apache-2.0 engine license and NOTICE are included in every package.
