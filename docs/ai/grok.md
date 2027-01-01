# Grok integration (Grok Build CLI, Agents Window, Grok Bot, and Grok web)

## 2-step quick start

Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`, or `mindmap_desktop_mcp.py` with `-B` Python args), and `<WORKER_BINARY>` (a **0.4.x** `mindmap-engine` binary) with absolute paths — use forward slashes `/` on Windows too. Never use a `.cmd` shim or `WindowsApps\python.exe`. Keep `out` and `cache_path` outside the source folder and on local disk. Templates live in [`integrations/configs/`](../../integrations/configs/).

**Grok Build Terminal UI (`grok` CLI):**
1. Run `grok mcp add mindmap-desktop -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>`.
2. Run `grok mcp doctor mindmap-desktop` and then start a new `grok` session. (File template: [`grok.config.toml`](../../integrations/configs/grok.config.toml) in `~/.grok/config.toml`.)

**Grok Build desktop / Agents Window (and Cursor `mcp.json`):**
1. Merge into `~/.cursor/mcp.json` under `"mcpServers"`:

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "type": "stdio",
      "command": "<NODE_PATH>",
      "args": [
        "<MCP_SCRIPT>",
        "--worker",
        "<WORKER_BINARY>"
      ],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      }
    }
  }
}
```

2. Save and toggle the server off/on in **Customize** → MCP (or restart the app).

**Grok Bot (cloud computer) and Grok web:** stdio runs on Grok Bot’s cloud Linux microVM, not your laptop, and Grok web needs a public HTTPS URL — use the 2-step steps in the linked sections below ([Grok Bot](#grok-bot-cloud-computer), [Grok web](#grok-web-custom-mcp-connectors)).


Verified 2026-12-31 against official `docs.grok.com` documentation, the official `xai-org/grok-build` repository user guide, and `cursor.com/docs` / `docs.grok.com/grok-bot` pages.

> **"Grok" and "Grokbot" name four different products with different MCP rules.** Pick the exact row below — putting a Windows laptop config into Grok Bot or Grok web is the #1 setup mistake because those run in the cloud.

| Product | Where MCP servers actually run | Config or add method |
| --- | --- | --- |
| **Grok Build Terminal UI (`grok` CLI)** | Your local computer (unless calling a remote URL) | `~/.grok/config.toml` `[mcp_servers.*]` or `grok mcp add` |
| **Grok Build desktop / Agents Window** | Local surfaces on your machine; **Hosted Cloud Agents** run in Grok Build cloud VMs | `~/.cursor/mcp.json` or `.cursor/mcp.json` (`mcpServers`) locally; web/team MCP settings for hosted Cloud Agents |
| **Grok Bot ("Grokbot" — teammate with a cloud computer)** | **stdio runs on the Bot's cloud Linux microVM**; remote URL connectors are called from SpaceXSI servers — **not on your laptop** | **Connect apps** or tell the Bot in chat to add an MCP server (URL or command) |
| **Grok web (`grok.com` / X connectors)** | Grok's servers call a public Streamable HTTP URL | `grok.com/connectors` → New Connector → Custom (Business/Enterprise admin via `console.x.ai`) |

---

<a id="grok-build-terminal-ui"></a>
## 1. Grok Build Terminal UI (`grok` CLI)

### Option A — CLI command (easiest)

```bash
grok mcp add mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>
grok mcp doctor mindmap-desktop
grok mcp list
```

Everything after `--` is the server command and its arguments, passed through untouched to the server (so `--worker` reaches our script, not Grok).

- By default `grok mcp add` writes to **user scope** `~/.grok/config.toml`. Pass `--scope project` to write to `.grok/config.toml` in the current directory (committable, but only loaded once the folder is trusted).
- Repeatable env flag form (`-e` takes **one** `KEY=value` per flag): `grok mcp add mindmap-desktop -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>`.
- Server names may contain only letters, digits, hyphens, and underscores (`mindmap-desktop` is valid).
- To remove: `grok mcp remove mindmap-desktop` (if defined in **both** user and project scope, pass `--scope` explicitly or `remove` exits 1 without removing).
- Inspect loaded sources: `grok inspect` or `grok inspect --json`.

### Option B — `config.toml` file

- **User global:** `~/.grok/config.toml` (or `$GROK_HOME/config.toml`)
- **Project:** `<project>/.grok/config.toml` (loaded from cwd up to git root; deepest file wins per server name — same-name project server **replaces** user entry entirely rather than merging fields; requires folder trust)

Add (template at [`integrations/configs/grok.config.toml`](../../integrations/configs/grok.config.toml)):

```toml
[mcp_servers.mindmap-desktop]
command = "<NODE_PATH>"
args = ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"]
enabled = true
startup_timeout_sec = 30
tool_timeout_sec = 1800

[mcp_servers.mindmap-desktop.env]
PYTHONIOENCODING = "utf-8"
```

- Defaults are `startup_timeout_sec = 30`, `tool_timeout_sec = 6000` — generous for local builds. TOML scalar keys must go **above** `[mcp_servers.mindmap-desktop.env]`. Use forward slashes in Windows paths inside TOML strings.
- Per-tool timeout overrides: `tool_timeouts = { mindmap_desktop_build = 3600 }` if desired.
- **Live refresh:** after editing `config.toml`, press `r` inside the `/mcps` modal (or restart session). Other CLI controls: `grok mcp enable/disable mindmap-desktop`, `/mcps` modal (Space toggles, `i` OAuth, `r` refresh).

### Grok-specific MCP behavior you must know (also tell the AI in rules)

1. **Tool naming and calling via `search_tool` / `use_tool`:** Grok namespaces MCP tools as **`server__tool`** (two underscores) — server `mindmap-desktop` + tool `mindmap_desktop_find` → catalog key **`mindmap-desktop__mindmap_desktop_find`**. The model discovers them with built-in **`search_tool`** and invokes them with built-in **`use_tool`**, passing that qualified key in `tool_name` (e.g. `{"tool_name": "mindmap-desktop__mindmap_desktop_find", "tool_input": {"index": "...", "text": "..."}}`), not by calling raw `mindmap_desktop_find` directly.
   - Server name must start with a letter or underscore (`mindmap-desktop` starts with `m` — OK), must not end with `_`, and must not contain `__` (which would make `___` and cause the catalog to skip tools). Catalog keys can be up to 256 characters (our longest `mindmap-desktop__mindmap_desktop_exact_fields` is well under).
2. **Inline result size cap is 20,000 bytes by default:** larger MCP results are truncated inline and the full payload spilled to a file under the session `mcp/` folder. Keep `limit` modest on `mindmap_desktop_find` (default 50) or raise inline budget via `GROK_MAX_MCP_OUTPUT_BYTES` env or `[mcp] max_output_bytes = 40000` in `~/.grok/config.toml` / repo `.grok/config.toml`.
3. **Compatibility config sources:** Grok Terminal UI also merges MCP definitions from `~/.claude.json` (`mcpServers`), `.cursor/mcp.json` (`~/.cursor/mcp.json` and project `.cursor/mcp.json`), and project-root **`.mcp.json`** (`mcpServers` standard wrapper). Priority: native Grok TOML (`config.toml`) > Claude config > Cursor `mcp.json` > `.mcp.json`. So a shared `.mcp.json` project file works, but avoid defining `mindmap-desktop` in multiple scopes with different paths unless intentional.

### Rules and skills in Grok Terminal UI

- **Rules:** `AGENTS.md` in project root/directories is read natively (requires folder trust at startup: interactive grant or `--trust`). Home rules in `~/.grok/rules/*.md` load in every project regardless of folder trust. Grok also reads `CLAUDE.md` and `.claude/rules/*.md` for compatibility — **if a folder has both `AGENTS.md` and `CLAUDE.md`, Grok loads both**, so keep only one copy of the Mindmap block (use [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md)).
- **Skills:** `~/.grok/skills/mindmap-mcp/SKILL.md` (user) or `<repo>/.agents/skills/mindmap-mcp/SKILL.md` / `~/.agents/skills/mindmap-mcp/SKILL.md` (`.agents/skills` is scanned alongside `.grok/skills` at each tier). Project skills in untrusted folders are skipped at startup. Our `mindmap-mcp` skill uses standard `name` + `description` frontmatter that Grok loads natively.

---

<a id="grok-build-desktop--agents-window"></a>
## 2. Grok Build desktop / Agents Window (editor & Agents Window surface)

Official `cursor.com/docs` / `docs.grok.com/build` pages distinguish the desktop **Agents Window** from the **Terminal UI**; do not mix their rule file extensions.

### MCP config (`mcp.json`)

- **Global user file:** `~/.cursor/mcp.json` (also read by Terminal UI for compatibility).
- **Project file:** `<project>/.cursor/mcp.json` (also read by Terminal UI; priority `config.toml` > Claude > `.cursor/mcp.json` > `.mcp.json` in Terminal UI).

Add (template at [`integrations/configs/cursor-mcp.json`](../../integrations/configs/cursor-mcp.json)):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "type": "stdio",
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      }
    }
  }
}
```

- Supported fields for STDIO in Agents Window: `type` (`"stdio"`), `command`, `args`, `env`, `envFile`. Variable interpolation `${env:VAR}`, `${userHome}`, `${workspaceFolder}`, `${pathSeparator}` / `${/}` works in `command`, `args`, `env`, `url`, `headers` (prefer `${env:NAME}` over `$NAME` here).
- Manage in the UI under **Customize** (sidebar) → **MCP** (enable/disable toggle per server). Tools require approval by default (follows Run Modes; Auto-review routes non-allowlisted tools through a classifier).
- Debug logs: **Output** panel (`Ctrl+Shift+U` / `Cmd+Shift+U`) → dropdown → **MCP Logs**.
- **Hosted Cloud Agents do not read your laptop's `~/.cursor/mcp.json`.** They use servers configured in the Grok Build web app and team servers. Self-hosted workers also read `~/.cursor/mcp.json` on the worker machine. If a Cloud Agent must use `mindmap-engine`, the **Linux** worker and script must exist inside that Cloud Agent VM or be served via remote HTTP MCP — Windows paths from your laptop do not exist there.

### Rules and skills in Agents Window

- **Rules:** `.cursor/rules/*.mdc` files with frontmatter (`description`, `globs`, `alwaysApply`) — a plain `.md` file directly in `.cursor/rules` is **ignored by Agents Window** (though Terminal UI reads `.md` there!). Simplest cross-surface rule: **`AGENTS.md`** in project root (and nested subdirectories — Agents Window supports nested `AGENTS.md` too). Use [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md).
- **Skills:** Agents Window reads project `.agents/skills/` and `.cursor/skills/`, and user **`~/.agents/skills/`** and `~/.cursor/skills/`. According to official docs, **`~/.agents/skills/` is the only user skill folder both Agents Window and Terminal UI read** — so `~/.agents/skills/mindmap-mcp/SKILL.md` is the cleanest personal install for Grok Build desktop + terminal users. Invoke with `/mindmap-mcp` in Agent chat (or set as a Custom Mode with `Option+Enter` / `Alt+Enter`). Local `~/.agents/skills` skills are not copied to Cloud Agents unless synced or bundled via plugins/repo `.cursor/skills`.

---

<a id="grok-bot-cloud-computer"></a>
## 3. Grok Bot ("Grokbot" — teammate with a cloud computer)

This is the section to read twice if you are trying to connect Grok Bot on your Mac/Windows laptop to local Mindmap.

### Architecture facts (from official `docs.grok.com/grok-bot` pages)

- Each Grok Bot works on a **cloud computer**: one dedicated Firecracker Linux microVM per user (in the US), shared by all your Bots, with a browser, filesystem, and terminal that persist across tasks. The agent harness runs on SpaceXSI servers. On-prem / custom images are not supported. Your Bots can also run approved shell commands on your laptop as a separate feature, **but stdio MCP connectors do not run on your laptop**.
- **MCP transports supported in Grok Bot (official `mcp.md`):**
  - **stdio (local command): runs on the Bot's cloud Linux computer** and is available account-wide to every Bot on your account.
  - **Streamable HTTP (remote, default)** with HTTP+SSE legacy fallback: reached from SpaceXSI's connector backend / published static egress IPs. A `localhost` URL pointing at your laptop will **not** be reachable.
- **Authentication:** OAuth 2.1 + PKCE + refresh tokens (DCR, CIMD, and pre-registered client ID/secret), plus **static Bearer tokens and custom HTTP headers** (configured via custom connector headers or plugin `${VAR}` variables). OAuth tokens stay on the connector backend and never reach the Bot's computer.
- **MCP primitives:** `tools/list` and `tools/call` supported — including **`structuredContent`** and **`readOnlyHint` tool annotations**. **`prompts` are not exposed in Grok Bot** ("Package reusable instructions as plugin skills instead"), general `resources/list` is not exposed as a model tool (only `ui://` documents for MCP Apps), and sampling is not supported. Our `mindmap-desktop` MCP server is **tools-only** and returns both `structuredContent` and text JSON, so it matches Grok Bot's model. (Interactive `ui://` card UIs require a remote HTTP server — our `focus` returns plain text JSON with the PNG path, which works in text mode.)

### How to connect Mindmap to Grok Bot — Path A: stdio on the Bot's cloud computer (simplest without hosting HTTP)

Because stdio runs on the Bot's cloud **Linux** microVM, you need a **Linux** `mindmap-engine` binary (from the official `v0.4.1` Linux `tar.gz`, verified path `Mindmap-Desktop-0.4.1-linux-x64/resources/engine-worker/mindmap-engine` in [CAPABILITIES.md §1](../../CAPABILITIES.md#1-release-and-worker-version-facts)) and our `mindmap-desktop-mcp.mjs` script — **not** `mindmap-engine.exe`.

1. In Grok Bot desktop or chat, ask your Bot (paste this and replace `DOWNLOAD_URL` with your verified 0.4.1 Linux tar.gz URL or a file you upload to the Bot):

   > Help me install Mindmap's local MCP server on your cloud computer (not on my laptop). Check `echo $HOME` and `node --version` on your cloud computer and show me the outputs. Put the files in a bot-independent folder in your home directory (for example `$HOME/mindmap-mcp/`, not inside any `agents/<agentId>/secrets/` folder) so the files survive across different bots on the same account and are not tied to one bot's lifecycle. Download the official Mindmap 0.4.1 Linux tar.gz over HTTPS from its GitHub release URL, verify its SHA-256 against the official release `SHA256SUMS.txt` before extracting, and extract only `resources/engine-worker/mindmap-engine`. Place `mindmap-desktop-mcp.mjs` (from the official `peterfulco/mindmap-desktop` GitHub repository `integrations/mcp/` path) beside it. Run `node <script path> --worker <worker path>` with a quick MCP initialize/tools-list test or confirm both file paths exist and `chmod +x` the worker.

   - Why a **bot-independent home folder**? Official support staff on the Grok Bot forum warned that per-bot `agents/<agentId>/` folders (and symlinks into `secrets/`) are deleted with a bot, leaving account-wide MCP commands pointing at missing `ENOENT` paths. Keep wrappers/binaries in a shared home folder (staff examples reference `/home/box/...`, **verify actual home with `echo $HOME`**). Note also that computer rebuilds/image updates or VM recreation can require re-checking paths — official `mcp.md` notes wrapper paths on recreated computers can break if pointing to deleted folders, and staff advise **re-adding the server under the exact same server name** to update command/args in place **without uninstalling** (uninstalling clears saved custom MCP instructions).

2. Then give the Bot the server command in chat (Grok Bot support staff's documented way to add custom MCP — or via **Connect apps** custom connector UI):

   > Add this MCP server to my account: name `mindmap-desktop`, transport stdio, command `<NODE_PATH_ON_BOT_VM>` (the node binary path on your cloud computer, check with `command -v node`), args `["<ABS_PATH_ON_BOT_VM>/mindmap-desktop-mcp.mjs", "--worker", "<ABS_PATH_ON_BOT_VM>/mindmap-engine"]`, env `{"MINDMAP_ENGINE_WORKER": "<ABS_PATH_ON_BOT_VM>/mindmap-engine"}`. Confirm the discovered tools before finishing.

3. Verify in the Bot chat: ask `Run mindmap_desktop_health and tell me worker_sha256 and features_ok.`

### How to connect Mindmap to Grok Bot — Path B: remote Streamable HTTP URL

- Add via **Connect apps** in the sidebar (or in chat: *"Add this MCP server: https://YOUR_HOST/mcp"* with required auth/header). Grok Bot calls remote MCP endpoints from SpaceXSI servers over public internet or a reachable private path:
  - **Public HTTPS:** host a Streamable HTTP MCP endpoint (or bridge stdio via an MCP Streamable HTTP transport wrapper) reachable on the internet.
  - **Tailscale private reach (officially documented on `private-networks`):** Grok Bot supports **Tailscale** integration (admin enabled in `https://grok.com/dashboard/integrations`); official docs state that once connected, **Bots' MCP servers on the tailnet connect through that member's device** using full MagicDNS names (short names and raw Tailscale IPs do not reach from the computer — use full MagicDNS hostname). Enterprise teams can also use **Team Setup Scripts** (Enterprise only) to install networking clients on Bot computers.
- You can restrict which tools Bots may use via connector policies (admins can limit connectors to read-only tools) and Auto-review / **Ask first** / **Allow automatically** / **Deny** approval rules. Debug with **Developer mode** in desktop settings → **View logs** to inspect MCP calls and redacted connector logs.

### Giving Grok Bot the Mindmap skill/rules (different from Claude/Codex!)

Grok Bot **does not** load `~/.claude/skills` or `SKILL.md` files from your laptop. Skills in Grok Bot are saved inside Grok Bot itself (shared private skill library across your Bots, publishable to team).

Paste this prompt into Grok Bot to create a private skill (adapted from official Grok Bot skill guidance):

> Save a private skill called "Mindmap Retrieval". Use these instructions:
> 1) Use it when retrieving exact text, PDF/DOCX lines, freshness, or REQUIREMENT_CODE values from a connected Mindmap Desktop MCP server (tools named mindmap_desktop_*). If those tools are not connected or not visible for this Bot, say Mindmap MCP is unavailable for this Bot and do not pretend to search.
> 2) Call mindmap_desktop_health first on first use. Never pass C:\ or my laptop paths; all paths must exist on the environment where mindmap-engine runs (my Bot cloud Linux computer, or remote host).
> 3) For mindmap_desktop_build, require out and cache_path outside root in a local maps directory (e.g. $HOME/Mindmap-MCP-Maps on Linux), always pass cache_path so freshness works, and never modify source files.
> 4) mindmap_desktop_find is case-insensitive literal substring and skips files changed after build; run mindmap_desktop_freshness then rebuild with mindmap_desktop_build after edits before searching new content.
> 5) Never claim OCR: image-only scanned PDFs and images/drawings return no text matches; report extraction_failed_examples / non_text_files_examples and suggest OCR for scanned PDFs.
> 6) Only REQUIREMENT_CODE is supported by mindmap_desktop_exact_fields (1–100 unique IDs [A-Za-z0-9_-]{1,128}); when fallback is true report fallback_reason and abstain. Cite path, line, page (page-relative line when page is present), and note when find truncated is true. Focus PNGs are visual only. Never claim Bash compaction from MCP.

Invoke it later by asking the Bot for skill **`Mindmap Retrieval`** by name (check it is enabled for the Bot under **Connect apps → Private skills** if not found).

---

<a id="grok-web-custom-mcp-connectors"></a>
## 4. Grok web (`grok.com`) custom MCP connectors

Grok web connectors are different from both Grok Bot and Grok Build CLI.

- **How to add (individual accounts):**
  1. Go to [grok.com/connectors](https://grok.com/connectors).
  2. Click **New Connector**, then select **Custom**.
  3. Enter the **MCP server URL** and complete required authentication. Grok discovers the tools and makes them available in conversations.
- **Business / Enterprise plans:** a **team admin** must first provision the connector in the cloud console ([console.x.ai](https://console.x.ai)) under **Grok Business → Connectors** → **`+ Add Connector`** → **Other** (or Custom) → enter MCP server URL → complete auth. Members then connect their own accounts on [grok.com/connectors](https://grok.com/connectors) (connector management requires Team Read-Write permission).
- **Transport / network boundary:**
  - Grok's servers connect over **public internet Streamable HTTP** to the URL. Grok **rejects `localhost` and private network URLs** (`127.0.0.1`, `10.x.x.x`, `172.16.x.x`, `192.168.x.x`).
  - If you run a local server on your PC, Grok's official tunneling doc shows **ngrok** (`ngrok http <port>`) or **Cloudflare Tunnel** (`cloudflared tunnel --url http://localhost:<port>`). Note the doc's caveat: **Cloudflare quick tunnels do not support SSE** — use Streamable HTTP (or ngrok if SSE needed); free tunnel URLs change on restart and you must update the connector URL if tunnel restarts, and the local server and tunnel must stay running.
  - **Our server here is a `stdio` server (no TCP port by itself).** Do not point ngrok or a Grok URL field at a `stdio` script directly. Grok web needs a **Streamable HTTP** MCP endpoint (hosted remote MCP server wrapping the engine, or a local stdio-to-Streamable-HTTP MCP bridge listening on `localhost:<port>` plus a tunnel). Use Grok Build Terminal UI on your laptop instead if you simply want local stdio on your own files.

### Custom instructions / Grok rules (works even without MCP)

Paste [`integrations/configs/snippets/custom-instructions-rules.txt`](../../integrations/configs/snippets/custom-instructions-rules.txt) into Grok's custom instructions (or first message of a chat). The block tells Grok to use `mindmap_desktop_*` tools **only when they are actually provided by a connected MCP server** and never to claim OCR or fabrication when tools are absent.

## Official sources verified

- Grok Build Terminal UI MCP (`docs.grok.com`): https://docs.grok.com/build/features/mcp-servers.md (and official repo guide https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/07-mcp-servers.md)
- Grok Build Terminal UI rules (`AGENTS.md`): https://docs.grok.com/build/features/project-rules.md (and user-guide `12-project-rules.md`)
- Grok Build Terminal UI skills: official user-guide `08-skills.md` in `xai-org/grok-build` and https://docs.grok.com/build/features/skills-plugins-marketplaces.md
- Grok Build Agents Window MCP (`mcp.json`): https://cursor.com/docs/context/mcp (canonical mirror https://docs.grok.com/build/agents-window/mcp.md)
- Grok Build Agents Window rules (`.mdc` vs `AGENTS.md`): https://cursor.com/docs/rules (https://docs.grok.com/build/features/project-rules.md for terminal comparison)
- Grok Build skills (shared `~/.agents/skills` note, Cloud Agent sync): https://cursor.com/docs/skills
- Grok Bot MCP support (transports, auth, tools/annotations, prompts/resources not exposed): https://docs.grok.com/grok-bot/mcp.md
- Grok Bot skills and routines (private skills library, saving/sharing skills): https://docs.grok.com/grok-bot/skills-routines-and-automations.md
- Grok Bot how it works & security (cloud microVM, connector model): https://docs.grok.com/grok-bot/how-grok-bot-works.md and https://cursor.com/docs/grok-bot/security
- Grok Bot private networks & Tailscale (MCP on tailnet, Team Setup Scripts): https://cursor.com/docs/grok-bot/private-networks (https://docs.grok.com/grok-bot/private-networks.md)
- Grok web connectors (custom MCP add steps, Business/Enterprise console): https://docs.grok.com/grok/connectors.md and https://docs.grok.com/grok/connector-management.md
- Grok web custom MCP tunneling (ngrok / Cloudflare, SSE caveat): https://docs.grok.com/grok/connectors/custom-mcp-tunneling.md
- Official Grok Bot staff clarifications on cloud stdio execution and persistent wrapper locations: https://forum.cursor.com/t/177586 (staff Community Support Engineer reply), https://forum.cursor.com/t/170901 (staff reply on bot-independent wrapper folders), https://forum.cursor.com/t/177375 (staff reply on adding remote URL vs Bot-computer package via chat). Where older forum answers conflicted with current docs (such as custom HTTP headers), **current official `mcp.md` is treated as authoritative**.
