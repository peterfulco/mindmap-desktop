# Mindmap Desktop 0.1.2 — Founding Supporter Release

First commercial Linux x64 release of the local-first Mindmap Desktop workspace.

## Included

- Managed local document maps
- Exact source-line search with SHA-256 freshness checks
- Focused PNG map rendering
- Signed offline Professional activation
- Light, dark, and system appearance settings
- Responsive desktop and narrow-screen layouts
- Self-contained Electron, Python runtime, and engine worker
- Customer guide, commercial license, component credits, and build provenance

## Release protection

- RunAsNode, Node environment options, and Node CLI inspection disabled
- Application loading restricted to ASAR
- Cookie encryption enabled
- Default-deny Chromium permissions with a sanitized clipboard-write exception
- ASAR integrity validation configured for supported macOS and Windows builds
- Public verification key only; no private signing keys or customer licenses in the archive

## Verification

- 45 unit and integration tests passed
- Production renderer checks passed with zero console errors
- Extracted-package activation, indexing, exact search, focus, settings, and deactivation passed
- Stripe signature, paid-session threshold, D1 replay, Gmail attachment, and desktop license verification passed in the real local Cloudflare runtime
- Dependency audit: 0 vulnerabilities
- Engine worker SHA-256: `4abfee74c0668b47112fea7d0c8a81dbf2ba45b40aa8cd1685f9615d3c7e7a35`
- Startup comparison: 202.5 ms baseline median versus 210.3 ms hardened median; engine worker and renderer bundle code remained byte-identical

## Download verification

```text
d703d1c108e7f457a43b6a942a9929681cc8cc11c92bdc3485a64b4716ea0c56  Mindmap-Desktop-0.1.2-linux-x64.tar.gz
```

Place `SHA256SUMS.txt` beside the archive and run `sha256sum -c SHA256SUMS.txt`.

Linux x64 is the verified target in this release. Windows packaging configuration is present but has not been executed on Windows.
