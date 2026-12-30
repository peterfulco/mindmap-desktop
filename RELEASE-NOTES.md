# Mindmap Desktop 0.2.0 — Stable Local Workspace

Mindmap Desktop 0.2.0 is the validated multi-platform local-first workspace for document indexing, exact source-line retrieval, focused visual maps, signed offline activation, and transparent token-savings metering.

## Included

- Managed local maps with bounded content-composition overviews
- Exact source-line search with SHA-256 verification
- Focused PNG rendering with authoritative source references
- Real per-stage build progress and persistent, atomic analysis-cache checkpoints
- Byte-equivalent cancel/resume indexing and unchanged-file cache reuse
- Signed offline Professional and trial activation, including optional installation binding
- Seller authority helpers and provider-neutral fulfillment options
- Token-savings history with exact bytes, tokenizer measurements, estimates, and optional user-configured price equivalents kept distinct
- Light, dark, and system appearance settings, reduced motion, and responsive layouts
- Self-contained Electron, Python runtime, and engine worker for Linux x64, Windows x64, Intel macOS, and Apple Silicon

Source documents stay in their original folders. Removing a map removes its generated index, not the source folder.

## Verification

- Native CI run `52693422623`: Linux x64, Windows x64, Intel macOS, and Apple Silicon passed.
- Engine: 173 tests passed with 12 platform-specific skips; self-check, version, and strict public audits passed.
- Desktop: 271 tests passed in the final pre-lifecycle full local suite, including packaged quit coverage.
- Public Linux archive: checksum-verified before extraction; packaged activation, build, overview, exact search, focused rendering, settings, and deactivation passed.
- Dependency audit: 0 vulnerabilities.
- Real `/mnt/d` build completed successfully with an empty error log:
  - 886,417 documents: 686,159 readable and 200,258 binary
  - 1,472,771 nodes
  - 11,489,035 relationships
  - 204,464 clusters
  - 2,400,433,138-byte index
  - 406,026,849-byte persistent analysis cache
  - Final save progress at 24,440.8 seconds
- Independent index SHA-256 and returned graph digest both equal `30243d38aa27d6900fd8881d1c35f0d655a6265f0997757505c4ae754817e834`.
- Full-index overview reload returned the identical aggregate summary in 28.338 seconds.
- Full-drive exact search for the absent-query control `commercial evidence` completed with `ok: true`, zero matches, and a 52-byte result in 119m7.282s. Positive exact-match behavior and source-line text were verified in the real packaged build/search workflows on both source and frozen engines.
- Full-drive focused rendering for `Mindmap` completed with `ok: true` in 122m22.508s. The 1,152×374 PNG contains seven selected source regions and five explicitly marked gaps; image SHA-256 is `a918939dc8dd9298dddcb96928f9bd6f725f9dde66c63244efbe194e100199e5`, and sidecar SHA-256 is `0e40ad75b95144bbe3d46acb786dca964554b440d768195115c6d31a8ba1546a`. The image was visually inspected and the sidecar marks it non-authoritative, with exact source lines retained as authoritative evidence.
- Real 0.3.0 UI registration smoke check confirmed the completed `d` map, cached overview, job metadata, and settings.

## Release protection

- RunAsNode, Node environment options, and Node CLI inspection disabled.
- Application loading restricted to ASAR; Electron fuses verified.
- Default-deny Chromium permissions with a sanitized clipboard-write exception.
- ASAR integrity validation configured for supported macOS and Windows builds.
- Public verification key only; private signing keys and customer licenses are excluded from packages.
- `PIL.ImageMath` is excluded from frozen workers. Pillow 13.0.0 remains pinned because the checked ImageMath advisory had no patched release; focused rendering and exact search were tested with the exclusion.

## Downloads and verification

Download the artifact for your platform together with `SHA256SUMS.txt` and `release-manifest.json`. Verify the exact filename and SHA-256 before installation. The manifest records every platform artifact, dependency lock, engine commit, worker hash, and build provenance.

The 0.2.0 packages are unsigned. Windows SmartScreen and macOS Gatekeeper can display publisher warnings. Production Windows signing and Apple signing/notarization credentials remain external release infrastructure tasks. External customer beta feedback also remains a separate validation activity.
