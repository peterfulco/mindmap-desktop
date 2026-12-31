# Enclave and controlled-data deployment guide

## Scope

Mindmap Desktop is a local-first indexing and exact source-location application for offline document collections, including controlled technical manuals and contract packages. It can support customer-managed NIST SP 800-171, CMMC, and ITAR deployment controls. Product installation alone does not establish compliance, certification, accreditation, export authorization, or approval for a classified system.

A system owner and authorizing official remain responsible for the system security plan (SSP), assessment, POA&M, enclave authorization, personnel access, export review, and handling decisions.

## Product controls that support an offline deployment

- **Offline by default:** automatic update checks require explicit opt-in. Renderer HTTP, HTTPS, and WebSocket connections are blocked; only development loopback is allowed, and packaged builds block loopback too. The content security policy is `connect-src 'self'`.
- **Local activation:** Ed25519 license signatures are verified locally with no licensing phone-home requirement. Permission requests are denied by default, and Electron fuses restrict Node escape hatches and application loading.
- **Local evidence:** exact search returns source paths and line numbers, with page and page-relative line numbers for searchable PDFs. Structured `REQUIREMENT_CODE` lookup returns only unambiguous verified values and abstains on missing, duplicate, conflicting, malformed, or deprecated-only evidence.
- **Self-contained packages:** supported Windows, macOS, and Linux packages include the Electron application, Python runtime, Mindmap worker, public activation key, and customer documents. The accompanying release directory supplies `release-manifest.json`, `SBOM.cdx.json`, and `SHA256SUMS.txt`. A separate Python installation is not required.
- **Local state protections:** analysis caches and manifests use atomic writes, source identity is checked before cache reuse, freshness uses exact SHA-256 comparisons, and update operations preserve the last good map until replacement completes.
- **Reviewable provenance:** `release-manifest.json`, `SHA256SUMS.txt`, `SBOM.cdx.json`, `CREDITS.md`, and `THIRD-PARTY-LICENSES.txt` provide build, dependency, checksum, and license evidence.

These controls reduce unnecessary network exposure and make local verification possible. They are one part of a larger accredited system design.

## Data-protection boundaries

Mindmap does **not** encrypt source documents, extracted text, indexes, caches, licenses, or other CUI at rest. License signatures establish license authenticity; they are not CUI encryption. Use operating-system full-disk encryption, protected directories, and any validated cryptographic modules required by the deployment's assessment.

Generated indexes, extracted document text, analysis caches, focused images, and logs can contain the same sensitive information as the source documents. Include them in CUI scoping, backups, access control, media sanitization, and incident-response procedures. Removing a map deletes its generated index only; it does not erase the original source folder or every derived copy.

## Controlled installation and updates

1. In a review zone, obtain the target-platform package, `SHA256SUMS.txt`, `release-manifest.json`, `SBOM.cdx.json`, `CUSTOMER-GUIDE.md`, `ENCLAVE-DEPLOYMENT.md`, `CREDITS.md`, and `THIRD-PARTY-LICENSES.txt` from the approved release source.
2. Review the SBOM, license terms, publisher/build provenance, and vulnerability status. Do not disable endpoint protection or add scan exclusions for staged content.
3. Verify each artifact against its exact filename entry in `SHA256SUMS.txt`, then verify the manifest's platform, architecture, version, engine commit, dependency lock hash, and worker hash before transferring media into the enclave.
4. Repeat the checksum verification inside the enclave using an independently obtained copy of the expected values. Resolve every mismatch before installation.
5. Install into an access-controlled per-user or managed application directory. Apply host least-privilege, MFA, audit, full-disk-encryption, physical-access, and removable-media controls required by the SSP.
6. Activate with an approved offline `.mindmap-license` file. Signature verification and document indexing require no network service.
7. For updates, repeat the review and verification process in the review zone. Preserve a verified rollback package and confirm application/version compatibility before replacing the prior installation.

## Customer control mapping

| Deployment need | Mindmap evidence or feature | Customer-managed control |
| --- | --- | --- |
| Access control and least privilege | Local activation and per-user local state | OS accounts, MFA, role-based permissions, session controls, periodic access review |
| Audit and accountability | Build metadata, source identities, exact freshness results, release provenance | Central audit collection, protected logs, review cadence, time synchronization, retention |
| Configuration and change management | Pinned packages, SHA-256, SBOM, dependency lock identity, opt-in updates | Approved baselines, change authorization, vulnerability remediation, POA&M |
| Media and information protection | Offline indexing and atomic local caches | Full-disk encryption, CUI scoping, backups, sanitization, controlled media transfer |
| Incident response and continuity | Local operation and preserved last-good maps | Tested incident plans, backup restoration, recovery exercises, continuity procedures |
| Physical and enclave protection | No required cloud indexing or licensing service | Controlled facilities, device access, network segmentation, boundary review |
| ITAR/export control | Offline processing and exact source locators | Export classification, nationality/role access review, license/authorization, marking and transfer controls |

Use this mapping as implementation evidence in an SSP where applicable; it is not a declaration that a control is fully satisfied by the application.

## Searchable-format and resource limits

- DOCX text is extracted from bounded WordprocessingML. The document XML limit is **64 MiB**.
- PDF text is extracted offline with bundled `pypdf`. The limits are **512 MiB input**, **100,000 pages**, **20 MiB extracted text per page**, and **200 MiB extracted text total**. Memory and recursion failures propagate rather than being silently converted into successful indexing results.
- Corrupt or unsupported files retain binary identity and explicit extraction limitations. Password-protected PDFs require an appropriate decrypted source; encrypted-password extraction is not provided.
- Image-only/scanned PDFs have no embedded text to search. OCR is not included, so those pages require an approved external OCR and review workflow before indexing.
- Exact-field lookup currently supports only `REQUIREMENT_CODE` and uses literal field lines. It is an offline structured retrieval fast path, not a generated-answer or general-reasoning feature.

Validate a representative, properly marked document set in the target environment before production use. Include malformed, encrypted, image-only, oversized, changed, removed, duplicate, and conflicting documents in acceptance testing.

## Authoritative control references

- NIST SP 800-171 Rev. 3: https://csrc.nist.gov/pubs/sp/800/171/r3/final
- NIST SP 800-171A Rev. 3 assessment procedures: https://csrc.nist.gov/pubs/sp/800/171/a/r3/final
- CMMC, 32 CFR Part 170: https://www.ecfr.gov/current/title-32/subtitle-A/chapter-I/subchapter-G/part-170
- DoD CMMC program: https://www.acq.osd.mil/asda/dpc/cp/cyber/cmmc.html
- ITAR, 22 CFR Chapter I Subchapter M: https://www.ecfr.gov/current/title-22/chapter-I/subchapter-M
