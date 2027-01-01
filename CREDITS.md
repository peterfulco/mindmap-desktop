# Credits and component provenance

## Commercial desktop

Mindmap Desktop's Electron shell, signed offline activation, map library, interface, and commercial packaging are proprietary to peterfulco.

## Open engine

The included `mindmap_original` engine is Apache-2.0 licensed. Its LICENSE and NOTICE files are packaged under `resources/engine/` in distribution builds. Engine behavior is accessed through the local worker without changing source documents.

## Application dependencies

- Electron 45.8.2 — MIT
- React and React DOM 19.2.0 — MIT
- Vite 7.3.8 — MIT
- TypeScript 5.9.3 — Apache-2.0
- Electron Builder 26.18.0 — MIT
- Electron Fuses 1.8.0 — MIT
- Wrangler 4.177.0 — MIT or Apache-2.0
- Playwright 1.56.1 — Apache-2.0
- Vitest 4.1.12 — MIT

## Frozen worker

Native workers are built with PyInstaller 6.22.3, Pillow 13.0.0, pypdf 7.4.2 (BSD-3-Clause), and pycryptodome 4.8.1 (BSD-2-Clause / Unlicense / MIT) from the SHA-256 hash-locked `engine/requirements-engine.lock.txt` (`--require-hashes --no-deps`, covering every Python 3.14 wheel across Linux x64, Windows x64, macOS arm64, and macOS Intel x64 Rosetta targets). Wheels are hash-verified before installation and OSV-checked (see `engine/dependency-provenance.json`). PDF extraction (including AES-256 and RC4-128 PDFs that open with an empty user password via bundled pycryptodome through pypdf’s native `_pycryptodome` provider, non-empty user-password abstention, and a higher bounded content-stream token budget for large vector drawings) and DOCX, XLSX, and HTML text extraction run entirely inside the bundled runtime. `pycryptodome` (all wheel license files) and `pypdf` license texts are included verbatim in `THIRD-PARTY-LICENSES.txt`. Structured `exact-fields` lookup is deterministic and uses only SHA-verified local documents. UPX excludes native `Crypto` binaries (`--upx-exclude "*Crypto*"`) so UPX compression never touches native crypto libraries.

OSV checks found no findings for the pinned `pycryptodome`, `pypdf`, PyInstaller, hooks, packaging, setuptools, and altgraph versions (OSV IDs recorded in `engine/dependency-provenance.json`). Pillow has [GHSA-rr9w-vmjp-9cg9](https://api.osv.dev/v1/vulns/GHSA-rr9w-vmjp-9cg9), a moderate ImageMath divide/modulo issue with no fixed release at build time. Mindmap does not call ImageMath, and `PIL.ImageMath` is explicitly excluded from the frozen worker (verified absent from the frozen archive at build time). Focus rendering and exact search are tested after exclusion.

No private signing key is included in the application or its packages.
