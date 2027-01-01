# Connect Mindmap to AI assistants (Claude, ChatGPT, Gemini, Grok, Copilot, and more)

Last verified: 2026-12-31 against official vendor documentation. This guide is provider-neutral: Mindmap's local engine is the same, and each AI host connects through its own supported MCP and instruction formats.

**New here? Every client takes 1 or 2 steps:**
1. Pick your client in the **2-step quick setup table** right below (local stdio vs cloud-only is explicit in each row).
2. Do Step 1 (open `.mcpb`, run one `mcp add` command, or merge one config block) and Step 2 (restart client / run its check command). Keep `out` and `cache_path` outside the source folder and read [CAPABILITIES.md](CAPABILITIES.md) once so you and your AI know there is **no OCR** (official `0.4.3` hotfix workers in `mcp-1.2.2` report `customer_fixes_ok: true`; official `0.4.1` workers report `customer_fixes_ok: false`).
---


### 2-step quick setup table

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

> Templates for the JSON/TOML options referenced above: `claude-desktop.mcp.json`, `codex.config.toml`, `gemini-settings.json`, `antigravity.mcp_config.json`, `grok.config.toml`, `cursor-mcp.json`, `copilot-user-mcp-config.json`, `devin.mcp_config.json`, `cline_mcp_settings.json`, `opencode.config.json` in [`integrations/configs/`](integrations/configs/). `claude-code.mcp.json`, `vscode-local-harness-mcp.json` (legacy), and `copilot-repository-mcp.json` are also in that folder.

## 1. 30-second chooser

**The most important question is not which model you use — it is where the agent runs.**

- **Runs on your computer (local stdio MCP):** can launch a local process (`node .../mindmap-desktop-mcp.mjs`) and read folders on your machine.
- **Runs in a vendor cloud (remote MCP / cloud sandbox):** cannot see `C:\...` or `~/...` on your laptop. It needs a remotely reachable Streamable HTTP MCP endpoint, a vendor-supported tunnel, or installation of the worker and files **inside** its own cloud VM/container.

| AI product or surface | Local stdio MCP on your PC? | Where config lives / how to add | Instructions file / skill location | Guide |
| --- | --- | --- | --- | --- |
| **Claude Desktop** (Windows/macOS app) | **Yes** — or one-click `.mcpb` (built-in Node) | `.mcpb` via Extensions → Install Extension…, or `claude_desktop_config.json` (`mcpServers`) | Personal skills via claude.ai upload (spec-only frontmatter); local rules via `CLAUDE.md` or prompt | [claude.md](docs/ai/claude.md) |
| **Claude Code** (CLI / IDE extension) | **Yes** | `claude mcp add` (`~/.claude.json`), project `.mcp.json` (`mcpServers`) | `CLAUDE.md` or `AGENTS.md` (see precedence rules); `.claude/skills/mindmap-mcp/SKILL.md` | [claude.md](docs/ai/claude.md) |
| **claude.ai / Cowork cloud / Claude Research** (remote connectors) | **No** — Anthropic cloud reaches remote servers, not laptop stdio | claude.ai → Customize → Connectors → `+ Add` → `Add custom connector` (public HTTPS port 443 or Enterprise MCP tunnel) | Account skill upload / connector tools; **Advanced Research cannot call local MCP** | [claude.md](docs/ai/claude.md#remote-claude-connectors) |
| **ChatGPT desktop app** (local Codex runtime) | **Yes** (shared with Codex) | Settings → MCP servers → Add server (STDIO), or `~/.codex/config.toml` `[mcp_servers.*]` | `AGENTS.md` (`~/.codex/AGENTS.md` or project root), skill `.agents/skills/mindmap-mcp/` (`$mindmap-mcp`) | [chatgpt-codex.md](docs/ai/chatgpt-codex.md) |
| **Codex CLI / Codex IDE extension** | **Yes** | `codex mcp add`, `~/.codex/config.toml` or trusted `.codex/config.toml` | `AGENTS.md`, `.agents/skills/` (`~/.agents/skills` also read) | [chatgpt-codex.md](docs/ai/chatgpt-codex.md) |
| **ChatGPT web / mobile** (Plugins / custom MCP) | **Web: remote only (Business & Enterprise/Edu); Mobile: custom MCP not supported** | `chatgpt.com/plugins` → `+` → Add custom MCP server → public HTTPS URL or OpenAI **Secure MCP Tunnel** | Plugin `@mention` / plugin skills / prompt rules | [chatgpt-codex.md](docs/ai/chatgpt-codex.md#chatgpt-web-plugins-and-secure-mcp-tunnel) |
| **Google Antigravity CLI (`agy`), App, IDE** | **Yes** (local surfaces; workspace files must be trusted) | `~/.gemini/config/mcp_config.json` or `.agents/mcp_config.json` (`mcpServers`); `agy mcp add` | `AGENTS.md` and `GEMINI.md` both loaded natively; `.agents/skills/` or `~/.gemini/config/skills/` | [gemini.md](docs/ai/gemini.md) |
| **Gemini CLI (`gemini`)** — Code Assist Standard/Enterprise etc. | **Yes** | `~/.gemini/settings.json` or `.gemini/settings.json` (`mcpServers`); `gemini mcp add` | `GEMINI.md` (`~/.gemini/GEMINI.md` / workspace; `context.fileName` optional); `.agents/skills/` or `.gemini/skills/` | [gemini.md](docs/ai/gemini.md#gemini-cli) |
| **Grok Build Terminal UI (`grok` CLI)** | **Yes** (local machine; project config needs folder trust) | `~/.grok/config.toml` `[mcp_servers.*]` or `grok mcp add`; project `.grok/config.toml` or `.mcp.json` | `AGENTS.md` (or `.grok/rules/*.md`); skills `.grok/skills/` or `.agents/skills/` | [grok.md](docs/ai/grok.md#grok-build-terminal-ui) |
| **Grok Build desktop / Agents Window** | **Yes** (local surfaces; hosted Cloud Agents separate) | `~/.cursor/mcp.json` or `.cursor/mcp.json` (`mcpServers`, `"type": "stdio"`) | `AGENTS.md` or `.cursor/rules/*.mdc`; skills `~/.agents/skills/` (shared with Terminal UI) or `.agents/skills/` | [grok.md](docs/ai/grok.md#grok-build-desktop--agents-window) |
| **Grok Bot** (teammate with a cloud computer) | **Runs on Bot's cloud Linux microVM, not on your laptop** | **Connect apps** or tell Bot in chat to add a remote Streamable HTTP URL or a stdio command (runs on Bot cloud computer) | Grok Bot **private skills saved in-app by asking the Bot** (not `~/.claude/skills` on your laptop) | [grok.md](docs/ai/grok.md#grok-bot-cloud-computer) |
| **Grok web (`grok.com` / X connectors)** | **Remote URL only** (localhost/private IPs rejected) | `grok.com/connectors` → New Connector → Custom → public Streamable HTTP URL or tunnel (Business/Enterprise: admin via `console.x.ai`) | Custom instructions / prompt rules | [grok.md](docs/ai/grok.md#grok-web-custom-mcp-connectors) |
| **GitHub Copilot CLI** | **Yes** (local; project config needs folder trust) | `~/.copilot/mcp-config.json`, `.github/mcp.json`, or `.mcp.json` (`mcpServers`); `copilot mcp add` | `.github/copilot-instructions.md` or `AGENTS.md`; `.agents/skills/` / `~/.agents/skills` | [github-copilot.md](docs/ai/github-copilot.md) |
| **VS Code Copilot (new Copilot harness)** | **Yes** (local) | `~/.copilot/mcp-config.json` (**Copilot Global**) or workspace-root `.mcp.json` (portable `mcpServers`) — legacy `.vscode/mcp.json` uses `servers` | `.github/copilot-instructions.md` / `AGENTS.md`; `.agents/skills` / `.github/skills` | [github-copilot.md](docs/ai/github-copilot.md#vs-code-and-portable-copilot-config) |
| **GitHub repo MCP settings** (Copilot cloud agent, code review, automations) | **No** — runs in GitHub cloud sandbox (Linux) | Repo **Settings → Copilot → MCP servers** JSON (`mcpServers` + required `type` and `tools`; read-only tool allowlist recommended) | `.github/copilot-instructions.md`; allowlisted read-only tools only; our server sets `readOnlyHint` annotations | [github-copilot.md](docs/ai/github-copilot.md#github-repository-mcp-settings-cloud-agent-and-code-review) |
| **Others:** Devin Desktop (formerly Windsurf) / Devin CLI, Cline, OpenCode, legacy Cursor-style setups | **Yes** (local) | Verified per-client files and schemas in linked guide | Verified per-client locations in linked guide | [other-clients.md](docs/ai/other-clients.md) |

---

## 2. One MCP server to use: `mindmap-desktop` (worker-backed)

This repository includes a small, dependency-free MCP server:

- **Primary script:** [`integrations/mcp/mindmap-desktop-mcp.mjs`](integrations/mcp/mindmap-desktop-mcp.mjs) — **Node.js ≥ 18, zero npm packages**. Runs on Windows, macOS, and Linux.
- **Equivalent Python option:** [`integrations/mcp/mindmap_desktop_mcp.py`](integrations/mcp/mindmap_desktop_mcp.py) — **Python ≥ 3.11, standard library only** (useful when Node is not on the machine; `.mcpb` one-click bundles use Node because Claude Desktop ships built-in Node).

It launches a **0.4.x `mindmap-engine` worker binary** (single self-contained binary that already embeds Python, `pypdf` 7.4.2, and Pillow). Neither wrapper requires `pip install` or `npm install`.

### Prerequisites (just three files/runtimes)

1. **A runtime to run the tiny wrapper script:** Node.js ≥ 18 (`node`) — or use the Python script with Python ≥ 3.11 instead.
2. **The server script on disk:** download `mindmap-desktop-mcp.mjs` from `integrations/mcp/` in this repo (or clone this repo). Save it to a stable path such as:
   - Windows: `C:\Tools\mindmap-mcp\mindmap-desktop-mcp.mjs`
   - macOS/Linux: `~/mindmap-mcp/mindmap-desktop-mcp.mjs` (use full absolute path in configs)
3. **A 0.4.x `mindmap-engine` worker binary** (do **not** use a `0.2.0` worker — it lacks PDF/DOCX extraction, `freshness`, and `exact-fields`; `mindmap_desktop_health` checks this and reports `features_ok: false` on 0.2.0 workers). Also read `customer_fixes_ok` on health: official `0.4.1` workers give `features_ok: true` and `customer_fixes_ok: false` (base search works, wrapper UTF-8 env fixes Unicode `find` crashes, and background jobs/dedup/cancel work); exclusions, `.xlsx`/`.html` extraction, AES PDF decryption, and non-permission `Errno 22` shortcut skipping need a worker with `customer_fixes_ok: true` (see [CAPABILITIES.md](CAPABILITIES.md)).
   - From an `mcp-1.2.2` `.mcpb` bundle for your OS (download from [mcp-1.2.2](https://github.com/peterfulco/mindmap-desktop/releases/tag/mcp-1.2.2) and unzip — official `0.4.3` hotfix workers at `engine-worker/mindmap-engine[.exe]` with `customer_fixes_ok: true`), **or**
   - From an installed Desktop **0.4.x** app (`resources/engine-worker/mindmap-engine.exe` on Windows; `Contents/Resources/engine-worker/mindmap-engine` inside `.app` on macOS), **or**
   - From an unpacked official [0.4.3](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.3) (hotfix, `customer_fixes_ok: true`) or [0.4.1](https://github.com/peterfulco/mindmap-desktop/releases/tag/v0.4.1) (base, `customer_fixes_ok: false`) package (exact unpack paths and official worker SHA-256s are in [CAPABILITIES.md §1](CAPABILITIES.md#1-release-and-worker-version-facts)).

### How the server finds the worker

Pass the worker path **explicitly** in config — it is the clearest and most reliable method across hosts:

- Environment variable **`MINDMAP_ENGINE_WORKER`** = full absolute path to `mindmap-engine` / `mindmap-engine.exe`, **or**
- Command-line argument **`--worker <path>`** after the script path in `args`.

If neither is set, the script checks `engine-worker/<binary>` beside itself (or one directory up, which is how `.mcpb` bundles are laid out) and standard Desktop install locations. Still, explicit `MINDMAP_ENGINE_WORKER` is recommended so you always know which binary and hash you are running.

### Three path placeholders used in every example

In [`integrations/configs/`](integrations/configs/), examples use only three obvious string placeholders. Replace them with absolute paths (use **forward slashes `/`** in JSON and TOML on Windows too — both Node, Python, and Windows accept them cleanly and avoid escaping bugs):

| Placeholder | Replace with | Example |
| --- | --- | --- |
| `<NODE_PATH>` | Absolute path to `node` executable (Windows: find via `where.exe node`; never use a `.cmd` shim as `command`) | `C:/Program Files/nodejs/node.exe` |
| `<MCP_SCRIPT>` | Absolute path to `mindmap-desktop-mcp.mjs` | `C:/Tools/mindmap-mcp/mindmap-desktop-mcp.mjs` |
| `<WORKER_BINARY>` | Absolute path to a **0.4.x** `mindmap-engine` binary | `C:/Users/ALICE/AppData/Local/Programs/Mindmap Desktop/resources/engine-worker/mindmap-engine.exe` |

If using the Python wrapper instead, use your real Python ≥ 3.11 interpreter path in place of `<NODE_PATH>` (on Windows, run `py -3 -c "import sys; print(sys.executable)"` and never use `...\WindowsApps\python.exe`). For `args`, pass `["-B", "<path-to-mindmap_desktop_mcp.py>"]` (or `["-B", "<path>", "--worker", "<WORKER_BINARY>"]`) instead of Node's `["<path-to-mindmap-desktop-mcp.mjs>", "--worker", "<WORKER_BINARY>"]` — `-B` is a Python flag and must not be passed to Node.

> **Windows `Errno 22` / `EINVAL` note:** GUI apps (Claude Desktop, Codex desktop, etc.) can fail with `spawn EINVAL` (`Errno 22`) if they are told to launch a `.cmd`/`.bat` file directly without `cmd.exe`, or if `command` points at the Microsoft Store alias `...\AppData\Local\Microsoft\WindowsApps\python.exe`. Our configs call **`node` (or full `node.exe` / real `python.exe`) directly** with a `.mjs` or `.py` script argument — no batch shim involved.

### The 9 tools at a glance (wrapper 1.2.2)

| Tool | Writes files? | Purpose | Key arguments |
| --- | --- | --- | --- |
| `mindmap_desktop_health` | No | Checks worker runs, worker SHA-256, protocol; reports `features_ok` (base 0.4.x) and `customer_fixes_ok` (hotfix worker features) | none |
| `mindmap_desktop_build` | Writes index/cache at `out` / `cache_path` (outside source); background writes job state under local jobs folder | Indexes a folder with `--extract-documents`. **Background by default (`background: true`)**: returns `job_id` immediately to avoid ~60s host MCP timeouts; poll `job_status` | `root` (req), `out` (req, outside `root`), `cache_path` (outside `root`, pass for freshness), `background` (default `true`), `exclude_dirs`, `exclude_extensions`, `lock_timeout_seconds`, `timeout_seconds` |
| `mindmap_desktop_job_status` | No (reads local job state/progress; updates state only if runner died stale) | Reports `status` (`running`/`complete`/`failed`/`timeout`/`cancelled`), live `progress` (`phase`, `processed`, `total`, `percent`, `eta_seconds`), `index_path`/`index_ready`, enriched build `result` when complete | `job_id` (req) |
| `mindmap_desktop_job_cancel` | Kills running job process tree (never touches source files) | Stops a background build cleanly and marks `cancelled`; preserves any prior completed index at `out`. Idempotent on finished jobs | `job_id` (req) |
| `mindmap_desktop_find` | No | Case-insensitive literal line search on live SHA-verified files; skips files modified since build; UTF-8 safe (`✓`, accents) | `index` (req), `text` (req), `limit` (default 50, max 1000) |
| `mindmap_desktop_overview` | No | Overview counts for a built index (`documents`, `readable_documents`, `binary_documents`) | `index` (req) |
| `mindmap_desktop_exact_fields` | No | Verified `REQUIREMENT_CODE` lookup with source locators; abstains (`fallback: true`) on ambiguous/missing | `index` (req), `project_ids` (1–100 unique, `[A-Za-z0-9_-]{1,128}`), `field` (only `REQUIREMENT_CODE`) |
| `mindmap_desktop_freshness` | No (read-only SHA-256 comparison) | Compares current source files with build cache; reports added/removed/changed (honors cached exclusions; unreadable files in `issues`) | `root` (req), `cache_path` (req — from build), `previous_root` (optional), `limit` (0–1000) |
| `mindmap_desktop_focus` | Writes PNG at `out` | Renders a focus PNG using worker Pillow; returns file path in JSON (visual view only) | `index` (req), `task` (req), `out` (req) |

- All tools include standard MCP `annotations`: `readOnlyHint: true` on the six read-only tools (`health`, `job_status`, `find`, `overview`, `exact_fields`, `freshness`); `readOnlyHint: false` on `build`, `job_cancel`, and `focus` (`job_cancel` has `idempotentHint: true`). GitHub Copilot code review and Codex's `default_tools_approval_mode = "writes"` use these annotations.
- All tools return both `content` (JSON text) and `structuredContent`. This server declares **tools only** (no `resources` or `prompts` capabilities), which matches Copilot cloud/review and Grok Bot constraints.
- `initialize` responses include an MCP `instructions` field with server-wide workflow and honesty rules (used automatically by Codex, Gemini CLI, Antigravity, and OpenCode).

### Background builds, exclusions, and cloud-drive timeouts (wrapper 1.2.2)

These rules matter on hosts with fixed ~60s tool timeouts (Claude Desktop's MCP timeout is not set in `claude_desktop_config.json`) and on Google Drive / OneDrive folders:

1. **Let `mindmap_desktop_build` run in background (default `background: true`).** It returns `job_id` immediately. Poll `mindmap_desktop_job_status` until `status` is `"complete"`, then call `mindmap_desktop_find` with `index` = `index_path` from job status. Use `background: false` only for small folders.
2. **Do not start duplicate builds.** Calling `mindmap_desktop_build` again for the same `root` + `out` while running returns the **same `job_id`** with `already_running: true`. Background jobs queue on the same drive's build lock via `lock_timeout_seconds` (default 1800s on `lock-timeout` workers; omitted gracefully on workers without it).
3. **Jobs survive MCP server disconnects/restarts** and have NO default wall-clock timeout (they terminate at `timeout_seconds` only when explicitly passed, or on `mindmap_desktop_job_cancel` which stops the worker group with POSIX SIGTERM grace then SIGKILL, never touching source files). Jobs are stored locally (override location with `MINDMAP_MCP_JOBS_DIR` env; defaults in `tools.md`).
4. **Skip heavy or problematic files before opening them** (requires `health.customer_fixes_ok: true` — i.e. `exclude-filters` worker feature): pass `exclude_extensions` such as `[".zip", ".gsheet", ".gdoc"]` and `exclude_dirs` as relative folder paths from `root` (for example `["BANKING"]`). Skipping `.zip` prevents Google Drive from downloading gigabytes of archives just to hash them; excluding `.gsheet`/`.gdoc` avoids opening Drive reparse shortcuts. On hotfix workers without explicit exclusion, non-permission read errors (`EINVAL` on `.gsheet`) are skipped and counted in `skipped_unreadable_count` instead of failing the build.
5. **Keep `out` and `cache_path` on local disk outside `root`** (e.g. `C:/Mindmap-MCP-Maps/...`), never on `H:` or inside `root`. `freshness` automatically honors the exclusions stored in the build cache.
6. **`.zip` contents are still not unpacked**, and **there is still no OCR**.

---

---

## 3. Ready-to-install cross-AI skill and rule snippets

We provide a portable [`mindmap-mcp`](integrations/skills/mindmap-mcp/SKILL.md) Agent Skill that follows the [Agent Skills open specification](https://agentskills.io/specification) **strictly** (only spec frontmatter fields — so it passes Claude's `SKILL.md` upload/`package_skill.py` validation instead of failing on host-specific keys).

> Note: this skill is named `mindmap-mcp` so it never collides with the Kimi Code `mindmap-desktop` skill (`skills/mindmap-desktop/`), which is separate, Kimi-specific, and kept byte-identical to the 0.4.1 release asset.

Where it loads without editing:

| Host | Copy `integrations/skills/mindmap-mcp/` folder to |
| --- | --- |
| **Claude Code** | `~/.claude/skills/mindmap-mcp/` (user) or `<project>/.claude/skills/mindmap-mcp/` (project); invoke `/mindmap-mcp` |
| **Codex (CLI / IDE / ChatGPT desktop local)** | `<repo>/.agents/skills/mindmap-mcp/` or `~/.agents/skills/mindmap-mcp/`; invoke `$mindmap-mcp` (explicit invocation recommended — Codex CLI ≥ 0.176 omits descriptions in the initial list) |
| **Antigravity (App + CLI + IDE)** | `<project>/.agents/skills/mindmap-mcp/` or `~/.gemini/config/skills/mindmap-mcp/` (shared across App and CLI) |
| **Gemini CLI** | `<project>/.agents/skills/mindmap-mcp/` or `~/.agents/skills/mindmap-mcp/` (also `.gemini/skills`); run `/skills reload` |
| **Grok Build (Agents Window + Terminal UI)** | `~/.agents/skills/mindmap-mcp/` works for **both** user scopes; project `.agents/skills/mindmap-mcp/` also works (Terminal UI also reads `.grok/skills/`) |
| **GitHub Copilot** | `<repo>/.agents/skills/mindmap-mcp/` (or `.github/skills/mindmap-mcp/`) or `~/.agents/skills/mindmap-mcp/` |
| **Devin Local / Devin CLI** | `<project>/.agents/skills/mindmap-mcp/` or `~/.agents/skills/mindmap-mcp/` |
| **claude.ai account (for Cowork / cloud / synced Claude Code sessions)** | Upload `SKILL.md` (and `references/` support files per Claude packaging) via Claude's skill upload UI — spec-only frontmatter passes hard key validation. Cloud sessions only get MCP tools from **remote connectors**, not local stdio servers on your laptop. |
| **Grok Bot** | Grok Bot does **not** load `SKILL.md` files from laptop skill folders — ask the Bot to **save a private skill** with our prompt text (see [grok.md](docs/ai/grok.md#grok-bot-cloud-computer)). |

If your host reads plain rule files instead of skills, copy a short block from [`integrations/configs/snippets/`](integrations/configs/snippets/) into `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or `.github/copilot-instructions.md` — or paste `custom-instructions-rules.txt` into any AI's custom instructions or first message.

---

## 4. Rules every connected AI should follow (summary)

1. **Never pretend MCP is connected.** Check for the `mindmap_desktop_*` tools first (or run `mindmap_desktop_health`). If tools are missing, tell the user agent-side Mindmap MCP is not configured and use the narrowest safe local file search instead.
2. **Keep outputs outside the source folder.** Both `out` and `cache_path` go in a separate local folder such as `C:/Mindmap-MCP-Maps` or `~/Mindmap-MCP-Maps` — never inside `root`, and never on a cloud-sync drive (`H:`) where a sync client may upload or lock cache files. This avoids `cache_path must be outside the source root` and self-indexing.
3. **Pass `cache_path` on build if you will check freshness.** `freshness` needs a completed build cache file from `build`.
4. **Rebuild after source edits to search new content.** `find` skips files modified since build (SHA-256 verified against live disk) and does not contain new files until rebuilt. Workflow: `freshness` → rebuild with `mindmap_desktop_build` → `find`.
5. **No OCR — say so plainly.** Scanned PDFs without a text layer and images/drawings return no text matches. Point to `extraction_failed_examples` / `non_text_files_examples` and suggest OCR for scanned PDFs. Never transcribe or invent text for them.
6. **Honor abstention and truncation flags.** For `mindmap_desktop_exact_fields`, `fallback: true` means abstain (report `fallback_reason`). For `find`, when `truncated: true`, tell the user only `returned` of `count` matches are shown.
7. **Cite source locators, not images.** Cite `path`, `line` (page-relative when `page` is present), and `page` from `find` or `evidence` from `exact-fields`. `focus` PNGs are visual aids for humans, not authoritative text.
8. **Never claim OCR, drawing reading, or Bash compaction from MCP.** These stdio servers do not compact Bash output. Token-savings claims require a separately verified host integration.

## 5. Official documentation references

Every host-specific page links the exact official vendor documentation it was verified against. A consolidated list with verification dates is also in [`docs/ai/sources.md`](docs/ai/sources.md).
