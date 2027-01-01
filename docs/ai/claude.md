# Claude integration (Claude Desktop, Claude Code, claude.ai remote connectors)

## 2-step quick start

Replace placeholders with full paths (see [shared rules](sources.md) or the placeholder note in [AI-INTEGRATIONS.md](../../AI-INTEGRATIONS.md)); use Python ≥ 3.11 with `["-B", "<PY_SCRIPT>", "--worker", "<WORKER_BINARY>"]` if using `mindmap_desktop_mcp.py` instead of Node.

**Claude Desktop on Windows or macOS (`.mcpb` — recommended):**
1. Download your OS `.mcpb` from the [MCP release bundles](https://github.com/peterfulco/mindmap-desktop/releases/tag/mcp-1.2.2) and open it with Claude Desktop (or **Settings → Desktop app → Extensions → Manage → Advanced settings → Install Extension…**); confirm SHA-256 against `MCP-SHA256SUMS.txt`.
2. Click **Install** (bundles are unsigned — confirm after hash check), fully quit and reopen Claude Desktop, and ask it to call `mindmap_desktop_health`.

**Claude Desktop (manual JSON):**
1. Merge the `"mindmap-desktop"` entry below into `"mcpServers"` in `claude_desktop_config.json`:

```json
{
  "command": "<NODE_PATH>",
  "args": [
    "<MCP_SCRIPT>",
    "--worker",
    "<WORKER_BINARY>"
  ],
  "env": {
    "PYTHONIOENCODING": "utf-8"
  }
}
```

2. Save and fully quit & reopen Claude Desktop, then call `mindmap_desktop_health`.

**Claude Code (CLI / IDE):**
1. Run `claude mcp add --transport stdio --scope user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>`.
2. Run `claude mcp list` and open a new session (or restart an open one and type `/mcp`).

**claude.ai web / cloud / Advanced Research:** local laptop stdio cannot run in Anthropic cloud — see [Remote Claude connectors](#remote-claude-connectors) for the 2-step HTTPS connector flow.


Verified 2026-12-31 against official Anthropic / Claude documentation (links at bottom). Each Claude surface is different — pick the exact one you use.

## Which Claude are you using?

| Product | Local stdio MCP on your computer? | Fastest setup |
| --- | --- | --- |
| **Claude Desktop** (Windows / macOS app) | **Yes** | **Option A:** one-click `.mcpb` bundle (uses Claude's built-in Node; no Python/Node install needed). **Option B:** edit `claude_desktop_config.json`. |
| **Claude Code** (terminal CLI, VS Code / JetBrains extension, desktop Claude Code) | **Yes** | `claude mcp add` or project `.mcp.json`, plus the `mindmap-mcp` skill or `CLAUDE.md` rules |
| **claude.ai web, cloud Cowork, Claude Remote Connectors** | **No — connects from Anthropic's cloud servers** | Needs a remote HTTPS Streamable HTTP MCP endpoint (port 443) or an Anthropic MCP tunnel; local stdio config does not apply |
| **Claude Research (Advanced research)** | **Cannot call local MCP servers** | Anthropic documents that Research cannot invoke tools from local MCP servers; for remote connectors Anthropic recommends disabling write tools |

---

## 1. Claude Desktop (local app on Windows or macOS)

### Option A — One-click `.mcpb` desktop extension (simplest, Claude Desktop on Windows or macOS)

An `.mcpb` bundle contains the MCP server script, the engine worker, `manifest.json`, and icon. Claude Desktop runs `type: "node"` bundles with its **own built-in Node.js**, so users do **not** install Node.js, Python, `pypdf`, or Pillow.

**Get or build a `.mcpb`:**

- Use a `.mcpb` attached to a Mindmap release when one is published (pick `win32-x64`, `darwin-arm64` for Apple Silicon Macs, or `darwin-x64` for Intel Macs), **or** build it yourself from this repo with Node ≥ 18 (zero npm install):

  ```bash
  # Point --worker at a 0.4.x mindmap-engine binary (see CAPABILITIES.md §1 for locations and official hashes).
  # On Windows use the installed 0.4.x worker path (avoid running portable EXE paths).
  node integrations/mcp/build-mcpb.mjs --worker "C:/path/to/mindmap-engine.exe" --out Mindmap-Desktop-MCP-win32-x64.mcpb

  # macOS Apple Silicon example (worker inside unpacked official 0.4.x macOS app):
  node integrations/mcp/build-mcpb.mjs --platform darwin --worker "/path/to/Mindmap Desktop.app/Contents/Resources/engine-worker/mindmap-engine" --name mindmap-desktop-mcp-darwin-arm64 --display-name "Mindmap Desktop (macOS Apple Silicon)" --out Mindmap-Desktop-MCP-darwin-arm64.mcpb
  ```

  The script defaults `--icon` to `assets/mindmap-icon.png` and defaults license files to sibling `integrations/mcp/LICENSE-APACHE-2.0.txt`, `integrations/mcp/NOTICE`, and repo `THIRD-PARTY-LICENSES.txt` (override with `--icon` / `--license` / `--notice` / `--third-party` if needed). Our builder output is deterministic and can be checked against [`integrations/mcp/mcpb-manifest-v0.3.schema.json`](../../integrations/mcp/mcpb-manifest-v0.3.schema.json). `--name` and `--display-name` keep per-architecture bundles distinct in Claude Desktop's extension list.

**Install in Claude Desktop:**

1. Open the `.mcpb` file with Claude Desktop (double-click / **Open With**), **or** in Claude Desktop go to **Settings → Desktop app** (older layout: **Settings**) → find **Extensions** and click **Manage** (older layout: **Settings → Extensions**) → **Advanced settings** → **Install Extension…**.
2. Select the `.mcpb` file and complete the install dialog. Bundles published here are **unsigned** — Claude Desktop shows a confirmation prompt for unsigned local extensions; verify the file's SHA-256 against the release's `MCP-SHA256SUMS.txt` file first. On Windows, if `1.2.1` background builds failed for you, the ready kit [`Mindmap-BG-Fix-1.2.2-Windows.zip`](https://github.com/peterfulco/mindmap-desktop/releases/download/mcp-1.2.2/Mindmap-BG-Fix-1.2.2-Windows.zip) includes the `.mcpb`, loose drop-in scripts, and plain-text steps.
3. Open a chat, click **`+`** at the bottom of the chat box, then **Connectors**, and confirm `mindmap-desktop` tools appear (`mindmap_desktop_health`, `mindmap_desktop_build`, `mindmap_desktop_find`, etc.).

Notes:
- The default bundled layout places the worker at `engine-worker/mindmap-engine.exe` (Windows) or `engine-worker/mindmap-engine` (macOS/Linux) and sets `MINDMAP_ENGINE_WORKER` via `${__dirname}` in the manifest, so no path fields are asked during install.
- Organization policies or desktop extension allowlists (Team/Enterprise) can restrict custom extensions. Local `claude_desktop_config.json` servers can also be disabled by organization policy ("Allow local MCP servers").

### Avoiding Claude Desktop timeouts on big or Google Drive folders (wrapper 1.2.2)

Claude Desktop's MCP request timeout is **not** configurable in `claude_desktop_config.json` — long synchronous tool calls time out around ~60s and disconnect while an engine build may still be running in the background, which then holds the drive's build lock (`H:` volume lock). Wrapper 1.2.2 solves this at the protocol level:

1. `mindmap_desktop_build` defaults to **`background: true`** — returns `job_id` immediately instead of blocking past Claude's timeout.
2. Ask Claude to poll **`mindmap_desktop_job_status`** with that `job_id` until `status` is `"complete"` (or `"failed"`/`"timeout"`), then search with `mindmap_desktop_find` using `index` = `index_path` from job status. If a previous call already started a build on the same folder and `out`, `build` returns `already_running: true` with the same `job_id` — never start duplicates.
3. Use **`mindmap_desktop_job_cancel`** to stop a runaway build cleanly (kills its process tree via `taskkill /T /F`, leaves source files and prior index untouched).
4. On Google Drive `H:`:
   - Keep `out` and `cache_path` on **local disk outside `H:` and outside `root`** (for example `C:/Mindmap-MCP-Maps/customers.json` and `C:/Mindmap-MCP-Maps/customers.cache.json.gz`).
   - If `health.customer_fixes_ok` is `true` (hotfix worker), pass `exclude_extensions: [".zip", ".gsheet", ".gdoc"]` so `.zip` archives are never downloaded from Drive to hash and `.gsheet` shortcuts are never opened. Hotfix workers also skip non-permission `Errno 22` (`EINVAL`) shortcut reads and report `skipped_unreadable_count` even without exclusions.
   - If `customer_fixes_ok` is `false` (official `0.4.1` worker), omit `exclude_extensions` (wrapper rejects it cleanly naming missing `exclude-filters`), exclude problematic folders by indexing smaller specific subfolders one at a time, and use background builds + polling so timeouts don't kill progress. (Wrapper 1.2.2 still fixes the `✓` `charmap` search crash on official 0.4.1 workers via UTF-8 worker environment.)
5. A ready prompt to paste to Claude Desktop:
   > First call `mindmap_desktop_health` and confirm `wrapper_version` is `"1.2.2"` and `customer_fixes_ok` is `true`. Then index `<folder path>` with `mindmap_desktop_build` (leave `background` at its default `true`): put `out` and `cache_path` under `C:/Mindmap-MCP-Maps/` on local C: outside the source root and outside `H:`, and pass `exclude_dirs` `["BANKING"]` plus `exclude_extensions` `[".zip", ".gsheet", ".gdoc"]` (omit `BANKING` from `exclude_dirs` if indexing a folder that does not contain it). Poll `mindmap_desktop_job_status` with the returned `job_id` every 15–30 seconds until `status` is `"complete"` (or `"failed"`/`"timeout"`/`"cancelled"` — do not start duplicate builds). From `job_status.result` tell me `documents`, `overview.readable_documents`, `overview.binary_documents`, `skipped_unreadable_count`, `excluded_dirs`, `excluded_extensions`, and top `extraction_failed_examples`, and run `mindmap_desktop_find` for `<known term>` on `index_path` to verify search. Never write anything inside `H:`.

### Option B — Manual `claude_desktop_config.json` (Windows, macOS, Linux)

Config file location (back up the file first if it already exists):

- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json` (press `Win+R`, type `%APPDATA%\Claude`, Enter)
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux:** `$XDG_CONFIG_HOME/Claude/claude_desktop_config.json` (or `~/.config/Claude/claude_desktop_config.json` when `XDG_CONFIG_HOME` is unset)

Before pasting, find your real Node executable (never use a `.cmd` shim for `command`):

- Windows PowerShell: `where.exe node` → e.g. `C:\Program Files\nodejs\node.exe` → write in JSON with forward slashes: `C:/Program Files/nodejs/node.exe`
- macOS/Linux: `which node` → e.g. `/usr/local/bin/node` or `/opt/homebrew/bin/node`

Merge this into `claude_desktop_config.json` under `"mcpServers"` (**keep any other servers already in the file** — add just the `"mindmap-desktop"` inner entry and commas):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "PYTHONIOENCODING": "utf-8"
      }
    }
  }
}
```

Replace placeholders with forward-slash absolute paths (`<MCP_SCRIPT>` = path to `integrations/mcp/mindmap-desktop-mcp.mjs` on disk). Or copy the matching file [`integrations/configs/claude-desktop.mcp.json`](../../integrations/configs/claude-desktop.mcp.json). Then:

1. **Fully quit Claude Desktop** (Windows: right-click tray icon → **Quit**; macOS: **Claude → Quit Claude** / `Cmd+Q`, not just closing the window) and reopen it.
2. Click **`+`** at the bottom-left of the chat input → **Connectors** to verify connected tools. Also check **Settings → Desktop app → Manage** next to Extensions (**Local MCP servers** section), or **Settings → Developer → This computer** in older layouts.
3. If it does not connect, check logs:
   - Windows: `%LOCALAPPDATA%\Claude\logs\mcp.log` and `mcp-server-mindmap-desktop.log`
   - macOS: `~/Library/Logs/Claude`

To remove or disable: remove only the `"mindmap-desktop"` entry from `mcpServers` (or toggle it off in the Connectors/extensions UI) and fully quit and reopen Claude Desktop.

> Do not paste literal secrets into shared JSON. Our local server needs only non-secret paths. If your client complains about tool calls on huge queries, lower `limit` on `mindmap_desktop_find` (default 50).

### First prompt to test

> Use `mindmap_desktop_health` to confirm the Mindmap engine worker is connected, then index `C:/Users/ME/Documents/MyNotes` into `C:/Mindmap-MCP-Maps/notes.index.json` with `cache_path` `C:/Mindmap-MCP-Maps/notes.cache.json.gz` using `mindmap_desktop_build`. Keep both output paths outside the source folder.

---

## 2. Claude Code (CLI and IDE extensions)

### Add MCP (three scopes — precedence matters)

Claude Code scope precedence when names collide (highest first, whole entry used — fields are **not** merged across scopes):

1. **Local scope** (default; current project only, private) — stored in `~/.claude.json` under that project's path.
2. **Project scope** (current project only, shared via git) — stored in **`.mcp.json`** at project root (`"mcpServers"` wrapper). Claude Code prompts for approval in interactive sessions before using project `.mcp.json` servers. (In `claude -p` non-interactive sessions outside project threads, Claude Code can load project `.mcp.json` without showing that approval prompt — only put trusted commands in committed `.mcp.json` files.)
3. **User scope** (all your projects on this machine, private) — stored in `~/.claude.json` under `mcpServers`.

**Recommended user-scope command (works in bash, zsh, PowerShell — uses `--worker` arg instead of `--env` to avoid `--env` argument-ordering quirks):**

```bash
claude mcp add --transport stdio --scope user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>
```

`--` separates Claude's own flags from the server command and its arguments. Example with realistic Windows values:

```powershell
claude mcp add --transport stdio --scope user mindmap-desktop -- "C:/Program Files/nodejs/node.exe" "C:/Tools/mindmap-mcp/mindmap-desktop-mcp.mjs" --worker "C:/Users/ALICE/AppData/Local/Programs/Mindmap Desktop/resources/engine-worker/mindmap-engine.exe"
```

**Add via JSON (`add-json` takes the inner server object, not the `mcpServers` wrapper):**

```bash
claude mcp add-json mindmap-desktop '{"type":"stdio","command":"<NODE_PATH>","args":["<MCP_SCRIPT>"],"env":{"MINDMAP_ENGINE_WORKER":"<WORKER_BINARY>"}}' --scope user
```

(On Windows PowerShell, use the `claude mcp add -- ...` form above to avoid shell single-quote escaping differences.)

**Project `.mcp.json` (commit-safe — contains only local paths, no secrets):**

Copy [`integrations/configs/claude-code.mcp.json`](../../integrations/configs/claude-code.mcp.json) into `.mcp.json` at the repository root and substitute `<NODE_PATH>`, `<MCP_SCRIPT>`, `<WORKER_BINARY>`. Claude Code supports `${VAR}` and `${VAR:-default}` expansion in `.mcp.json` `command`, `args`, `env`, `url`, `headers` (use `${CLAUDE_PROJECT_DIR:-.}` with a default if referencing `CLAUDE_PROJECT_DIR` from `.mcp.json` fields).

**Verify and manage in Claude Code:**

- `claude mcp list` or `claude mcp get mindmap-desktop` — check status (`Added ...` line prints on add).
- Inside a session: `/mcp` to view connected servers and tools.
- To remove: remove the server from the scope where it was added (`claude mcp remove mindmap-desktop` from the matching scope, or delete its entry from `.mcp.json` / `~/.claude.json`).

**Timeouts and output limits (why our defaults fit Claude Code well):**

- Claude Code per-server `timeout` (milliseconds, min `1000`) caps a whole tool call; when unset, default `MCP_TOOL_TIMEOUT` is about 28 hours, and default **idle timeout on stdio is 30 minutes**. Our `build` runs in the background by default and returns `job_id` immediately, with no default wall-clock cutoff on the build itself, so polling `job_status` with quick calls avoids idle timeouts even on multi-hour drives. You do not need extra timeout fields in normal use.
- Claude Code warns above 10,000 tokens of output, default token limit `MAX_MCP_OUTPUT_TOKENS` = 25,000, and saves foreground text results over **50,000 characters** to a session file and gives Claude a file reference instead. Our `mindmap_desktop_find` defaults to `limit: 50` and reports `count` / `returned` / `truncated` so typical searches stay compact and never silently pretend truncated results are complete.

### Instructions (`CLAUDE.md`, `AGENTS.md`) and skills in Claude Code

**Important `AGENTS.md` rule (Claude Code v2.1.277+):** Claude Code reads `AGENTS.md` natively **only when there is no `CLAUDE.md`, `.claude/CLAUDE.md`, or `CLAUDE.local.md` in the working directory or above it** (`~/.claude/CLAUDE.md` and managed policy files do not count against `AGENTS.md`). If you already have a `CLAUDE.md`, either:

- Put `@AGENTS.md` in `CLAUDE.md` to import a shared `AGENTS.md` block, or
- Run `/config` → **Project instructions** and set it to read both (`claude-md-and-agents-md`), or
- Put [`integrations/configs/snippets/CLAUDE.snippet.md`](../../integrations/configs/snippets/CLAUDE.snippet.md) directly into `CLAUDE.md` or user-global `~/.claude/CLAUDE.md`.

`AGENTS.local.md` and `AGENTS.override.md` are not read by Claude Code. `~/.claude/CLAUDE.md` applies across your projects.

**Skills:** copy the cross-AI skill folder [`integrations/skills/mindmap-mcp/`](../../integrations/skills/mindmap-mcp/):

- Personal (all your local Claude Code projects): `~/.claude/skills/mindmap-mcp/SKILL.md`
- Project (committable): `<project>/.claude/skills/mindmap-mcp/SKILL.md`

Invoke explicitly with **`/mindmap-mcp`** or let Claude select it from its `description`. The skill uses only standard Agent Skills frontmatter keys, and avoids Claude-only dynamic shell injection so its body works portably. Project skills in `.claude/skills/` require repository trust like other Claude Code project settings.

---

<a id="remote-claude-connectors"></a>
## 3. Remote Claude connectors (claude.ai web, cloud Cowork, Claude Desktop remote connectors)

Read this before trying to paste a local command into a remote connector URL box:

- **Connections originate from Anthropic's cloud infrastructure**, not from your laptop — this is true for claude.ai, Cowork, mobile apps, and remote connectors in Claude Desktop.
- Local servers configured in `claude_desktop_config.json` use your local network/machine and **are not available on claude.ai or cloud Cowork**. (A Cowork session running **locally on your device** can use them.)
- Remote connector servers must be reachable from Anthropic over **public HTTPS on port 443 only** (a URL with another port, like `:8443`, fails), **unless** your organization uses an **Anthropic MCP tunnel** (Enterprise plans; contact Anthropic account team — tunnels not available to HIPAA-ready orgs). Private/VPN-only URLs will not connect without an allowlist of Anthropic IPs or a tunnel.
- **Claude Research / Advanced research cannot invoke tools from local MCP servers** (and Anthropic advises disabling write tools when using custom connectors with Research).

### How to add a remote custom connector (when you have a Streamable HTTP endpoint)

1. Go to [claude.ai/customize/connectors](https://claude.ai/customize/connectors):
   - Pro/Max plans: **`+ Add` → `Add custom connector`**.
   - Team/Enterprise: an **Owner / Primary Owner** (or Enterprise custom role with library manage permission) first adds it under [Organization settings → Connectors](https://claude.ai/admin-settings/connectors) (`Add` → hover `Custom` → `Web`); members then click **Connect** on the connectors page. (Free plan limited to 1 custom connector.)
2. Enter the full remote MCP URL **including its path** (typically ending in `/mcp`).
3. Choose sign-in method: **OAuth**, **API key**, or **No sign-in** as your endpoint provides. For a custom OAuth client, register redirect URI **`https://claude.ai/api/mcp/auth_callback`**.
4. In any chat, click **`+` → Connectors** and toggle the connector on.

**Transport boundary:** our `mindmap-desktop-mcp.mjs` is a **stdio** server (stdin/stdout), not an HTTP server. For remote Claude connectors you must put it behind a Streamable HTTP transport host/bridge or an MCP tunnel that supports stdio forwarding, and keep only **read-only tools** (`health`, `find`, `overview`, `exact_fields`, `freshness`) enabled on shared connectors where appropriate. Do not try to paste `command`/`args` into a remote connector URL field.

### Skills on claude.ai (for Cowork / cloud sessions / synced account skills)

Claude skill uploads to a claude.ai account (`Skills` settings / Cowork) run with **strict frontmatter validation**: only `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools` are allowed. Any other frontmatter key fails with `Unexpected key(s) in SKILL.md frontmatter`. Our `integrations/skills/mindmap-mcp/SKILL.md` uses only spec keys and no Claude-only body syntax (`!`command``) so it passes those constraints — but remember an account skill only supplies instructions; the MCP tools it references must come from a **remote connector** connected to that Claude environment.

## Official sources verified

- Claude Code MCP: https://code.claude.com/docs/en/mcp
- Claude Code memory (`CLAUDE.md` / `AGENTS.md`): https://code.claude.com/docs/en/memory
- Claude Code skills: https://code.claude.com/docs/en/skills
- Agent Skills specification: https://agentskills.io/specification
- Claude Desktop local MCP & `.mcpb`: https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop
- Claude remote custom connectors & Research/local limits: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- MCPB manifest & bundle format: https://github.com/anthropics/mcpb
