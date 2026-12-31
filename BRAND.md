# Mindmap Desktop Brand System

## Brand Strategy

### Purpose

Help people turn large document collections into durable local memory without giving up custody of their sources or the ability to verify an answer.

### Vision

A workspace in which personal and professional knowledge remains searchable, portable, and inspectable across devices and operating systems, with local evidence always available.

### Mission

Provide a self-contained desktop application for local indexing, exact source-line retrieval, focused visual maps, structured evidence lookup, and reliable scan-job continuity.

### Values

- **Source custody:** original documents stay in their chosen folders.
- **Evidence before inference:** exact source lines remain authoritative; generated views support orientation.
- **Offline by default:** indexing, retrieval, activation, and structured answers work without a network connection.
- **Measured claims:** publish verification methods, exact counts, and limitations alongside results.
- **Reversible work:** preserve previous maps and make pause, resume, recovery, and freshness explicit.
- **Accessible clarity:** support keyboard navigation, reduced motion, responsive layouts, and readable contrast.

### Personality

Precise, calm, capable, and transparent. Writing favors concrete actions and observed evidence. It avoids hype, fear-based security language, and unsupported certification claims.

### Brand promise

**Your files remain under your control, and every retrieval path leads back to inspectable evidence.**

### Positioning

For researchers, engineers, and compliance-sensitive teams who need durable local retrieval, Mindmap Desktop is a local-first visual knowledge workspace that combines managed indexing, exact evidence, and cross-OS job continuity. It gives cloud-free workflows the same careful attention to interaction quality as general-purpose note tools.

### Brand pillars

1. **Local custody** — self-contained runtime, offline activation, and explicit data boundaries.
2. **Verifiable retrieval** — exact lines, source paths, page metadata, hashes, and mandatory structured-answer abstention.
3. **Durable continuity** — completed, paused, interrupted, relocated, recovered, and cache-only work remains discoverable.
4. **Honest measurement** — measured and estimated values stay distinct, and release claims link to reproducible checks.

## Visual Identity

### Logo

The primary mark is the mint node-and-connection emblem on the dark ink background. It represents connected local sources rather than a cloud or an unrestricted generative system.

- Master asset: `assets/mindmap-icon.png` at 512×512 pixels.
- Clear space: at least half the mark's width on every side.
- Minimum digital size: 24×24 pixels; use the compact lockup below 96 pixels of available width.
- Use the supplied PNG and application icon variants. Do not stretch, rotate, crop, recolor nodes independently, or place the mark on low-contrast imagery.
- The full lockup pairs the mark with uppercase `MINDMAP` and the smaller `DESKTOP` descriptor.

### Color tokens

| Role | Dark theme | Light theme | Use |
| --- | --- | --- | --- |
| Canvas | `#0b0e14` | `#f2f4f1` | Application background |
| Panel | `#111722` | `#ffffff` | Cards, navigation, dialogs |
| Primary text | `#edf1e9` | `#17221f` | Headings and essential values |
| Secondary text | `#93a0b0` | `#53645f` | Explanations and labels |
| Tertiary text | `#7f8b9b` | `#62726c` | Metadata and supporting details |
| Accent | `#70d7b8` | `#167c66` | Primary actions, selection, verified state |
| Secondary accent | `#d5b272` | `#8a6327` | Provenance, caution, estimated state |
| Danger | `#ed8587` | `#a33740` | Errors, removal, deactivation |

Normal text targets at least 4.5:1 contrast against its actual background. Color reinforces state; text and icons also communicate ready, paused, incomplete, unavailable, measured, and estimated states.

### Typography

Use Inter when available, with the operating system's sans-serif stack as fallback. Use system monospace for source paths, hashes, identifiers, and exact evidence. Large editorial headings belong on activation and empty states; active workspaces favor compact, readable headings.

### Spacing and surfaces

Use a four-pixel spacing base, one-pixel borders, four-to-eight-pixel corner radii, and shadows primarily for modal or elevated surfaces. Keep map statistics and source evidence visually ahead of decoration.

### Imagery

Use real application screenshots at documented viewport sizes. Focused map PNGs support navigation and must retain their non-authoritative label; exact source lines remain authoritative.

## Brand Voice

### Tagline

**Local memory. Verifiable answers.**

### Voice by context

- **Product pages:** direct benefit followed by a concrete mechanism.
- **Release notes:** capabilities, platform downloads, verification evidence, then installation status.
- **Application labels:** short action verbs such as Build, Search, Resume, Recover, and Verify.
- **Errors and abstention:** state what happened, which evidence is missing or ambiguous, and the next useful action.
- **Security and enterprise material:** describe implemented controls and customer responsibilities precisely.

Prefer `local`, `exact evidence`, `source lines`, `verified`, `freshness`, `snapshot`, `cached analysis`, and `offline activation`. Avoid `magic`, `revolutionary`, `seamless`, `military-grade`, and unqualified `secure` or `certified` claims.

## Implementation

### Product patterns

- [VS Code accessibility](https://code.visualstudio.com/docs/configure/accessibility/accessibility) supports zoom, keyboard navigation, visible focus, and configurable contrast. Mindmap carries this into readable tokens, keyboard-operable controls, and a persistent textual status bar.
- [Obsidian Graph view](https://help.obsidian.md/plugins/graph) connects visual nodes back to notes and offers a focused local graph. Mindmap keeps focused views subordinate to exact source evidence.
- [GitHub Desktop history](https://docs.github.com/en/desktop/making-changes-in-a-branch/viewing-the-branch-history-in-github-desktop) places selectable work items beside detailed inspection. Mindmap applies this pattern to scan jobs, their state, and their available actions.

### Channel rules

- **Public README:** current prerelease and stable choices, platform downloads, one real screenshot, activation, verification, and support.
- **Release page:** version and status first, downloads second, capabilities third, verification fourth, signing status last.
- **Desktop:** active map and primary action first; dense evidence remains readable at desktop and narrow widths.
- **Commercial checkout:** price, delivery method, offline activation, and support expectations appear before purchase.

### Required assets

The 512-pixel application icon, compact and full lockups, current workspace screenshot, platform download table, release manifest, and SHA-256 checksum file form the standard public asset set.

## Protection

The maintainer owns brand approval and release governance. Public claims must be traceable to source, tests, release manifests, or explicitly identified customer responsibilities. Do not claim NIST, CMMC, ITAR, classified-system, or other formal certification without independent evidence.

Trademark clearance and registration remain a separate legal review. Do not add certification badges or third-party endorsements without documented authorization. Correct inaccurate public claims at the next documentation review and preserve historical release artifacts.

## Measurement

Review each release for:

- Native build and packaged-workflow success on every advertised platform.
- Zero console errors and zero unexpected renderer network requests in offline verification.
- Text contrast, keyboard operation, reduced motion, and narrow-screen checks.
- Download counts and voluntary support themes, without adding advertising trackers or analytics cookies.
- Documentation accuracy, broken-link checks, checksum agreement, and customer-reported activation or recovery issues.

Refresh the system when a verified workflow changes, a brand claim becomes unsupported, accessibility evidence fails, or a new release channel requires a different presentation.
