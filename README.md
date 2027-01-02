<div align="center">
  <img src="assets/mindmap-icon.png" width="112" alt="Mindmap Desktop icon">

  # Mindmap Desktop

  **Local memory. Verifiable answers.**

  A self-contained workspace for indexing local documents, retrieving exact source evidence, and rendering focused visual maps.

  [Download 0.4.3 prerelease](https://github.com/MindmapPF/mindmap-desktop/releases/tag/v0.4.3) · [0.2.0 stable](https://github.com/MindmapPF/mindmap-desktop/releases/latest) · [Customer guide](CUSTOMER-GUIDE.md) · [Privacy](PRIVACY.md)

</div>

## Choose your release

| Release | Status | Best for |
| --- | --- | --- |
| **[0.4.3](https://github.com/MindmapPF/mindmap-desktop/releases/tag/v0.4.3)** | Validated prerelease | Bundled cross-AI MCP server (`1.2.1`) with Connect AI 2-step setup, hotfix extraction/AES/exclusion/unreadable-skip worker, and ExactStore optimization |
| **[0.4.1](https://github.com/MindmapPF/mindmap-desktop/releases/tag/v0.4.1)** | Earlier prerelease | Previous native worker without bundled MCP server or hotfix worker features |
| **[0.2.0](https://github.com/MindmapPF/mindmap-desktop/releases/tag/v0.2.0)** | Latest stable | The conservative stable download |

### Mindmap Desktop 0.4.3 downloads

| Platform | Architecture | Packages |
| --- | --- | --- |
| **Windows 10/11** | x64 | [Installer](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-win-x64-setup.exe) · [Portable](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-win-x64-portable.exe) |
| **macOS — Apple Silicon** | arm64 | [DMG](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-arm64.dmg) · [ZIP](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-arm64.zip) |
| **macOS — Intel** | x64 | [DMG](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-x64.dmg) · [ZIP](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-mac-x64.zip) |
| **Linux** | x64 | [AppImage](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-linux-x86_64.AppImage) · [tar.gz](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/Mindmap-Desktop-0.4.3-linux-x64.tar.gz) |

[Release notes](https://github.com/MindmapPF/mindmap-desktop/releases/tag/v0.4.3) · [SHA-256 checksums](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/SHA256SUMS.txt) · [Release manifest](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/release-manifest.json) · [Standalone MCP bundles `mcp-1.2.2` (wrapper 1.2.2, official 0.4.3 hotfix workers, background runner fix)](https://github.com/MindmapPF/mindmap-desktop/releases/tag/mcp-1.2.2)

![Mindmap Desktop workspace with map statistics, document composition, exact search, and scan-job navigation](assets/mindmap-workspace.png)

## A local workspace built for evidence

### Local by design

- Offline folder indexing, exact search, focused visual maps, and signed activation
- **0.4.3 bundles the cross-AI MCP server and Connect AI:** wrapper `1.2.1` (9 tools) staged inside the app, live stdio self-test, on-demand Claude `.mcpb` generation into app data, and pre-tested config merge with byte-exact backup and rollback
- Self-contained Electron, Python runtime, and native engine worker on every advertised platform
- Source documents remain in their chosen folders; generated indexes stay in the managed workspace
- Default-deny renderer networking with explicit opt-in for compatible-release metadata checks

### Retrieval you can inspect

- Exact literal source-line search (case-insensitive substring per line) with live SHA-256 verification — files modified since build are skipped rather than returned stale
- Offline text-layer PDF extraction (with page and page-relative line locators) and DOCX paragraph extraction — **no OCR**: image-only scanned PDFs and images/drawings are SHA-256 hashed as artifacts but do not return text matches ([full capability matrix](CAPABILITIES.md))
- **0.4.3 hotfix worker document formats:** `.xlsx` and `.html` text extraction (under document extraction), empty-user-password AES-256/RC4 PDF decryption via bundled `pycryptodome` (non-empty passwords abstain — never guessed), exclusion filters, and `Errno 22` unreadable-file skipping — still **no OCR** and literal line `find`
- Verified `REQUIREMENT_CODE` lookup with source locators and abstention (`fallback: true` with reason) when a project ID does not resolve to exactly one verified document and one unambiguous value — not a general-purpose field reasoner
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

## Start in four steps

1. **Download** your platform package above, together with `SHA256SUMS.txt`.
2. **Verify it** against the exact filename in `SHA256SUMS.txt`:

   Windows PowerShell:
   ```powershell
   Get-FileHash -Algorithm SHA256 .\Mindmap-Desktop-0.4.3-win-x64-setup.exe
   ```
   macOS:
   ```bash
   shasum -a 256 Mindmap-Desktop-0.4.3-mac-arm64.dmg
   ```
   Linux:
   ```bash
   sha256sum -c --ignore-missing SHA256SUMS.txt
   ```
3. **Open and activate.** Start the app, select your `.mindmap-license` file, then choose **Build a new map** and select a document folder.
4. **Set up the required agent skill** using **Required: Mindmap Desktop for your agent** below.

On Windows, run setup or the portable executable. On macOS, open the DMG and drag **Mindmap Desktop** into **Applications**; use the Intel filename when needed. On Linux, make the AppImage executable and run it, or extract the tar.gz into an empty folder and run `./mindmap-desktop` from the extracted directory.

Windows and macOS prerelease packages are unsigned. SmartScreen or Gatekeeper may warn; verify the checksum before approving installation. Activation verifies the license locally and works offline.

## Connect other AI tools (Claude, ChatGPT, Gemini, Grok, Copilot, and more)

Every non-Kimi AI client below connects in **1 or 2 steps** using the local `mindmap-desktop` MCP server (wrapper `1.2.1`, 9 tools). **Where your AI runs matters:** local desktop/CLI hosts on your computer can launch local stdio MCP servers; cloud/web connectors (claude.ai web, chatgpt.com web, grok.com, Grok Bot's cloud computer, GitHub Copilot cloud agents) run in vendor clouds and need a public HTTPS endpoint or in-VM install — never a laptop path.

**Desktop 0.4.3+ (easiest — paths filled automatically):** open **Connect AI** in the Mindmap Desktop sidebar — the installer already bundles wrapper `1.2.1` and the hotfix engine worker, fills your real absolute paths, and shows 2 steps per client on screen (or generates a Claude `.mcpb` on demand). **Standalone cross-AI MCP `mcp-1.2.2` (recommended for Claude Desktop and standalone setups):** the `mcp-1.2.2` prerelease ships wrapper `1.2.2` with the direct background worker fix (`pid == worker_pid`, survives wrapper restart, no `process.execPath` supervisor) and bundles **official `0.4.3` hotfix engine workers** (`customer_fixes_ok: true`) inside every `.mcpb` — ready `.mcpb` bundles are self-contained with `engine-worker/mindmap-engine` (or `mindmap-engine.exe`) included. Use `Mindmap-BG-Fix-1.2.2-Windows.zip` if Windows `1.2.1` background jobs failed with `pid: null` (drop-in `1.2.2` scripts for an existing wrapper setup plus the `.mcpb` and step-by-step prompts). Non-`.mcpb` clients can download `mindmap-desktop-mcp-cross-platform.zip` (wrapper scripts, skills, and config templates) and point it at a `mindmap-engine` worker binary (`0.4.3` worker from a `0.4.3` release/.mcpb gives hotfix features; official `0.4.1` worker gives base features). In the manual templates below replace `<NODE_PATH>` / `<MCP_SCRIPT>` / `<WORKER_BINARY>` with absolute paths (Desktop `0.4.3` Connect AI fills these for you):
| AI client / surface | Step 1 | Step 2 (restart & verify) | Full guide |
| --- | --- | --- | --- |
| **Claude Desktop (Windows / macOS) — `.mcpb` easiest** | Download your OS `.mcpb` above and open it with Claude Desktop (or **Settings → Desktop app → Extensions → Manage → Advanced settings → Install Extension…**). Unsigned bundle: approve only after checking SHA-256. | Click **Install**, then **fully quit and reopen Claude Desktop**. In a new chat ask it to call `mindmap_desktop_health`. | [claude.md](docs/ai/claude.md) |
| **Claude Desktop — manual JSON** | Merge the `mcpServers` entry from `claude-desktop.mcp.json` into `claude_desktop_config.json` (`%APPDATA%\Claude\` on Windows, `~/Library/Application Support/Claude/` on macOS), keeping other servers. | Save and **fully quit & reopen Claude Desktop**; call `mindmap_desktop_health` to confirm. | [claude.md](docs/ai/claude.md) |
| **Claude Code (CLI / IDE)** | Run `claude mcp add --transport stdio --scope user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>` in a terminal. | Run `claude mcp list` and open a new session (or `/mcp` in an already-open session after restarting it). | [claude.md](docs/ai/claude.md) |
| **ChatGPT desktop (local Codex) / Codex CLI / IDE** | Run `codex mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` (or paste `codex.config.toml` into `~/.codex/config.toml`). | Run `codex mcp list`, then restart Codex CLI/IDE or ChatGPT desktop so the session reloads `config.toml`. | [chatgpt-codex.md](docs/ai/chatgpt-codex.md) |
| **Gemini CLI (`gemini`)** | Run `gemini mcp add -s user -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>` (`-s user` explicit; default scope is project). | Run `gemini mcp list` or `/mcp` in a new session to verify connection. | [gemini.md](docs/ai/gemini.md) |
| **Google Antigravity (`agy` CLI / App / IDE)** | Run `agy mcp add -t stdio -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>` (writes `~/.gemini/config/mcp_config.json`). | Run `agy mcp list` or `/mcp`. In Antigravity App: **Plugins → Installed → MCP Servers → ⋮ → Restart** on `mindmap-desktop`. | [gemini.md](docs/ai/gemini.md) |
| **Grok Build CLI (`grok`)** | Run `grok mcp add mindmap-desktop -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` (`-e` stays before `--`). | Run `grok mcp doctor mindmap-desktop` (built-in server check), then start a new `grok` session. | [grok.md](docs/ai/grok.md) |
| **Grok Build desktop / Agents Window / Cursor `mcp.json`** | Merge the `mcpServers` entry from `cursor-mcp.json` (`"type": "stdio"`) into `~/.cursor/mcp.json` (user global). | Save and in **Customize** → MCP toggle `mindmap-desktop` off/on, or restart the app. | [grok.md](docs/ai/grok.md#grok-build-desktop--agents-window) |
| **GitHub Copilot CLI + VS Code (new Copilot harness)** | Run `copilot mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` — writes shared `~/.copilot/mcp-config.json` (`mcpServers`) read by both. | Run `copilot mcp list`. In VS Code select the **Copilot** harness and run **MCP: List Servers** (or start a new agent chat) and approve trust. | [github-copilot.md](docs/ai/github-copilot.md) |
| **Devin Desktop (formerly Windsurf) / Devin CLI / Cascade** | Run `devin mcp add -s user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>` (`-s user` explicit). For Cascade: click **Open MCP config file** in its MCP menu and merge `mcpServers` from `devin.mcp_config.json`. | Run `devin mcp list` (or click **Refresh** in Cascade) and start a fresh session. | [other-clients.md](docs/ai/other-clients.md) |
| **Cline (CLI or IDE)** | CLI: run `cline mcp add mindmap-desktop --yes -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>`. IDE: click Cline **MCP Servers** icon → **Configure** → **Configure MCP Servers** and merge `cline_mcp_settings.json` (`"autoApprove": []`). | Run `cline config mcp --json` (CLI) or save JSON and confirm `mindmap-desktop` shows enabled in Cline’s MCP list. | [other-clients.md](docs/ai/other-clients.md) |
| **OpenCode (V2)** | Run `opencode mcp add mindmap-desktop --global --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>`. | Run `opencode mcp list` or `/mcps` in OpenCode and restart the session. | [other-clients.md](docs/ai/other-clients.md) |
| **Any other local stdio MCP client** | Copy `{ "command": "<NODE_PATH>", "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"], "env": { "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>" } }` into your client’s server map (`mcpServers` on most clients). | Fully restart the client and call `mindmap_desktop_health`. | [AI-INTEGRATIONS.md](AI-INTEGRATIONS.md) |
| **claude.ai web / ChatGPT web / Grok web / Grok Bot / Copilot cloud (cloud only)** | Open your service’s custom connector / MCP settings (claude.ai **Connectors → Add custom connector**; chatgpt.com **Plugins → Add custom MCP server**; `grok.com/connectors`; GitHub repo **Settings → Copilot → MCP servers**) and enter a **public HTTPS Streamable HTTP URL** or tunnel URL — or on Grok Bot install Linux worker + wrapper inside its cloud VM. | Complete OAuth/authorization, enable the connector (for GitHub Copilot review allowlist only the 5 read-only tools), and test with `mindmap_desktop_health`. Local laptop paths do **not** work here. | [AI-INTEGRATIONS.md](AI-INTEGRATIONS.md) |

**MCP downloads (`mcp-1.2.2` prerelease — wrapper `1.2.2`, official `0.4.3` hotfix workers inside `.mcpb`):**
- Claude Desktop / `.mcpb` hosts (self-contained — official `0.4.3` hotfix worker included inside each `.mcpb`): [Windows x64](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-Desktop-MCP-win32-x64.mcpb) · [macOS Apple Silicon](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-Desktop-MCP-darwin-arm64.mcpb) · [macOS Intel](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-Desktop-MCP-darwin-x64.mcpb) · [Linux x64](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-Desktop-MCP-linux-x64.mcpb)
- Non-`.mcpb` wrapper + config templates zip (pair with a worker binary): [mindmap-desktop-mcp-cross-platform.zip](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/mindmap-desktop-mcp-cross-platform.zip) · [MCP-SHA256SUMS.txt](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/MCP-SHA256SUMS.txt) · [Release page & full notes](https://github.com/MindmapPF/mindmap-desktop/releases/tag/mcp-1.2.2)
- Windows `1.2.1` background-job crash fix (`pid: null` → direct worker `1.2.2`): [Mindmap-BG-Fix-1.2.2-Windows.zip](https://github.com/MindmapPF/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-BG-Fix-1.2.2-Windows.zip) · [Older `mcp-1.2.1` (legacy wrapper 1.2.1, official 0.4.1 workers)](https://github.com/MindmapPF/mindmap-desktop/releases/tag/mcp-1.2.1)
Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable — use Python `["-B", "<PY_SCRIPT>", "--worker", "<WORKER>"]` args for the Python wrapper), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`), and `<WORKER_BINARY>` (a `0.4.x` `mindmap-engine` binary) with absolute paths — forward slashes `/` work in JSON/TOML on Windows too. Full verified templates are in [`integrations/configs/`](integrations/configs/). Windows `Errno 22` / `spawn EINVAL` trap to avoid: never put a `.cmd` file or `...\WindowsApps\python.exe` Store alias in `command`.

Capability and safety rules (also read [CAPABILITIES.md](CAPABILITIES.md)):
- **No OCR:** scanned image-only PDFs and images/drawings are hashed only, not text-searched. Text-layer PDF and DOCX extract on all `0.4.x` workers; `.xlsx`/`.html`, AES PDFs, exclusions, and `Errno 22` skip need a hotfix worker (`health.customer_fixes_ok: true` — official `0.4.1` workers report `customer_fixes_ok: false` while `features_ok: true`).
- `find` is case-insensitive literal line substring with live SHA-256 checks (edited files skipped until rebuild). `exact_fields` supports only `REQUIREMENT_CODE` and abstains (`fallback: true`) on ambiguity. MCP tools do not provide Bash output compaction.
- Master guide with all surfaces, timeout units, and skill locations: **[AI-INTEGRATIONS.md](AI-INTEGRATIONS.md)**. Per-client details below are linked in each row.

## Required: Mindmap Desktop for your agent

The bundled `mindmap-desktop` skill below is specifically for **Kimi Code** (it uses Kimi's `/skill:mindmap-desktop` and `/mcp-config` commands). For other AI hosts, use the `mindmap-mcp` skill and per-client guides above.

Install the [Kimi Code skill](skills/mindmap-desktop/SKILL.md) to put the Mindmap Desktop standing rule first in an approved `AGENTS.md` while preserving your existing rules:

1. Create `~/.agents/skills/mindmap-desktop/` on macOS/Linux or `%USERPROFILE%\.agents\skills\mindmap-desktop\` on Windows.
2. Download [SKILL.md](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/SKILL.md) and [STANDING-RULE.md](https://github.com/MindmapPF/mindmap-desktop/releases/download/v0.4.3/STANDING-RULE.md) into that folder.
3. Run `/skill:mindmap-desktop` and approve the target `AGENTS.md`.

The managed block takes priority over conflicting older user-authored rules in that file; system/developer instructions and more-specific project rules retain normal priority. Agent-side retrieval requires a configured `Mindmap Desktop` MCP server. Check `/mcp`; the skill reports missing MCP or compaction support instead of claiming it is active.

## Licensing and supporter downloads

- **1 license — $20** · **5-license deal — $50 ($10 per license)**
- Paid storefront licenses are machine-bound to one computer, activate online once with your License Key (or from a device-bound `.mindmap-license` file), and then work offline. Releasing an online seat from your purchase portal or the app frees a slot for another computer.
- Paid packages are downloaded from your purchase portal through short-lived signed links. Public installers for `0.4.3` and `0.2.0` also remain listed above.

[Storefront and paid download portal](https://mindmap-supporter-fulfillment.mindmap-fulfillment.workers.dev) · [Buy 1 license — $20](https://buy.stripe.com/6oU5kD93ng794i59xa5gc02) · [Buy 5 licenses — $50](https://buy.stripe.com/28E28r7Zj9IL5m9cJm5gc03) · [Stripe profile](https://profile.stripe.com/@mindmapdonation)

## Verification and supply chain

The 0.4.x release line is validated on native Linux, Windows, Intel macOS, and Apple Silicon runners. Each platform runs unit tests, dependency audit, frozen-engine checks, packaging, compatibility checks, isolated packaged workflows, and Electron fuse verification. Packaged tests complete with zero console errors and zero network requests.

Every release publishes SHA-256 checksums and a manifest recording artifact hashes, dependency-lock identity, engine provenance, native worker hashes, and build identity. Build validation also checks the generated 489-component SBOM on each platform.

Production packages disable Node escape hatches, restrict application loading to ASAR, use default-deny Chromium permissions except sanitized clipboard writes, and enable ASAR integrity validation on supported Windows and macOS targets. Private signing keys are never bundled.

## Documentation and support

- [Capabilities (verified reference)](CAPABILITIES.md)
- [AI integrations (Claude, ChatGPT, Gemini, Grok, Copilot, etc.)](AI-INTEGRATIONS.md)
- [Customer guide](CUSTOMER-GUIDE.md) (pinned byte-identical to published v0.4.3 `SHA256SUMS.txt`; [CAPABILITIES.md](CAPABILITIES.md) is the authoritative reference for exact format, locator, and abstention rules)
- [Offline enclave deployment](ENCLAVE-DEPLOYMENT.md)
- [Privacy policy](PRIVACY.md)
- [Brand system](BRAND.md)
- [Third-party licenses](THIRD-PARTY-LICENSES.txt)
- [Credits](CREDITS.md)
- [Report an issue](https://github.com/MindmapPF/mindmap-desktop/issues)

This public repository contains release documentation, public assets, checksums, and binary releases. Proprietary desktop and fulfillment source is maintained separately. The Apache-2.0 engine license and NOTICE are included in every package.
