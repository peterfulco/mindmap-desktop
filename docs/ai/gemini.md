# Google Gemini integration (Antigravity CLI/App/IDE and Gemini CLI)

## 2-step quick start

Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`, or `mindmap_desktop_mcp.py` with `-B` Python args), and `<WORKER_BINARY>` (a **0.4.x** `mindmap-engine` binary) with absolute paths — use forward slashes `/` on Windows too. Never use a `.cmd` shim or `WindowsApps\python.exe`. Keep `out` and `cache_path` outside the source folder and on local disk. Templates live in [`integrations/configs/`](../../integrations/configs/).

**Antigravity CLI (`agy`), App, IDE:**
1. Run `agy mcp add -t stdio -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>` — or merge this into `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": [
        "<MCP_SCRIPT>",
        "--worker",
        "<WORKER_BINARY>"
      ],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>",
        "PYTHONIOENCODING": "utf-8"
      },
      "timeoutSeconds": 1800
    }
  }
}
```

2. Run `agy mcp list` (or `/mcp` in `agy`); in Antigravity App open **Plugins → Installed → MCP Servers → ⋮ → Restart** on `mindmap-desktop`.

**Gemini CLI (`gemini`):**
1. Run `gemini mcp add -s user -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>` — or merge this into `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": [
        "<MCP_SCRIPT>",
        "--worker",
        "<WORKER_BINARY>"
      ],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      },
      "timeout": 1800000,
      "trust": false
    }
  }
}
```

2. Run `gemini mcp list` (or `/mcp` in a new session) and restart Gemini CLI.


Verified 2026-12-31 against official Google Antigravity documentation and the official `google-gemini/gemini-cli` repository docs.

> **Read this first — Google's CLI landscape changed in 2026.** According to the official `google-gemini/gemini-cli` README (status notice):
> - **Antigravity CLI (`agy`)** is where free individual access and **Google AI Pro / Ultra** (Google One) accounts moved on **June 18, 2026**, and it is the recommended CLI for **Gemini 4+** models (for example Gemini 4 Argon) and interactive multi-agent coding.
> - **Gemini CLI (`gemini`, `google-gemini/gemini-cli`)** is maintained primarily for **Gemini Code Assist Standard / Enterprise** and **Code Assist for GitHub** on Google Cloud (plus legacy paid API / Vertex AI keys). It is **not** tuned for Gemini 4+ and not recommended for benchmarking Gemini 4+.
>
> They use **different MCP config files and different remote URL keys**. Check which binary you run: `agy --version` vs `gemini --version`.

## Side-by-side quick reference

| Feature | Antigravity CLI (`agy`), App, IDE | Gemini CLI (`gemini`) |
| --- | --- | --- |
| User-global MCP file | **`~/.gemini/config/mcp_config.json`** | **`~/.gemini/settings.json`** (under `"mcpServers"`) |
| Workspace MCP file | **`.agents/mcp_config.json`** (requires workspace trust in Restricted Mode) | **`.gemini/settings.json`** (under `"mcpServers"`) |
| Root JSON wrapper | `"mcpServers"` | `"mcpServers"` |
| Stdio fields | `command`, `args`, `env`, `cwd`, `timeoutSeconds` (**seconds**) | `command`, `args`, `env`, `cwd`, `timeout` (**milliseconds**), `trust` |
| Remote Streamable HTTP field | **`serverUrl`** (or `url`) | **`httpUrl`** (`url` means legacy **SSE**) |
| Default tool timeout | `timeoutSeconds` default **180s per call**, 300s connect | `timeout` default **600,000 ms (10 min)** tool execution |
| Recommended timeout for builds | `"timeoutSeconds": 1800` | `"timeout": 1800000` |
| Keep user confirmation on | default Ask mode (`trust` not needed) | `"trust": false` (default — **do not set `true`** unless you want all tool calls to skip confirmation) |
| CLI add command | `agy mcp add ...` (writes global `~/.gemini/config/mcp_config.json`) | `gemini mcp add -s user ...` (or `-s project` for `.gemini/settings.json`; default scope is `project`!) |
| Verify command | `agy mcp list` or `/mcp` in CLI | `gemini mcp list` or `/mcp` in CLI |
| Context file loaded by default | **`AGENTS.md` and `GEMINI.md` both loaded natively** (plus `~/.gemini/config/rules/*.md`) | **`GEMINI.md`** (`~/.gemini/GEMINI.md` + workspace hierarchy); set `context.fileName` to use `AGENTS.md` |

---

<a id="antigravity"></a>
## 1. Antigravity CLI (`agy`), Antigravity App, Antigravity IDE

### Option A — CLI command (Antigravity CLI only)

Flags go **before** `<name>` per official `agy mcp` documentation (`-t`/`--type`, `-e`/`--env`, `-H`/`--header`):

```bash
agy mcp add -t stdio -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>
agy mcp list
```

Inside `agy`, run `/mcp` to open the interactive **MCP Manager** (shows connection status, enabled tools, and actions: Restart, Disable/Enable, Authenticate, Sign Out). `agy mcp remove mindmap-desktop` removes it from `~/.gemini/config/mcp_config.json`. `agy mcp` writes to **user-global** `~/.gemini/config/mcp_config.json`; for workspace scope edit `.agents/mcp_config.json` below.

### Option B — JSON file (all Antigravity surfaces: CLI, App, IDE)

- **User global:** `~/.gemini/config/mcp_config.json` (Windows: `%USERPROFILE%\.gemini\config\mcp_config.json`)
- **Workspace:** `<workspace>/.agents/mcp_config.json` (blocked in Restricted Mode until you trust the workspace folders — rules and skills load without trust, MCP servers do not)

Merge this into `"mcpServers"` (file template at [`integrations/configs/antigravity.mcp_config.json`](../../integrations/configs/antigravity.mcp_config.json)):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>",
        "PYTHONIOENCODING": "utf-8"
      },
      "timeoutSeconds": 1800
    }
  }
}
```

Notes:
- `timeoutSeconds` is an **integer in seconds** and replaces **both** the connection/list timeout (default 300s) and per-tool timeout (default **180s**). Setting `1800` avoids a 3-minute tool timeout on large `find` or `background: false` calls (wrapper 1.2.1 background builds return `job_id` immediately and are polled via `job_status`, so default builds do not block the tool call at all). Do not use milliseconds here (writing `180000` seconds would be 50 hours).
- In Antigravity **App** UI: open **Plugins → Installed → MCP Servers**, click **Add MCP Server (+)** for catalog or remote servers. To add/edit a **local stdio** server in JSON, click **Copy Config File Path** in the MCP Servers header and open `~/.gemini/config/mcp_config.json`, then **Restart** the server from its **⋮** menu. If you are using **Knowledge Work** interface layout (which hides MCP Servers), switch **Settings → General → Interface Layout → Software Engineering**, or use `/mcp` in Antigravity CLI.
- Remote entries in `mcp_config.json` use **`serverUrl`** (`"url"` also works) and must be **Streamable HTTP**: **`httpUrl`, `sseUrl`, and legacy HTTP+SSE `/sse` endpoints are not supported** by Antigravity (if an upstream only has SSE, Antigravity docs suggest wrapping with `npx -y mcp-remote <url>`).
- Permission rules use patterns `mcp(server/tool)`, `mcp(server/*)`, `mcp(*)`. Unconfigured MCP tools run in **Ask** mode (approval prompt before running). Keep that default so builds and file writes are reviewed.

### How Antigravity calls MCP tools: lazy loading by default (important for AIs)

Antigravity lazy-loads MCP tool schemas by default to save context tokens:

- Tool schemas are cached to disk under `~/.gemini/antigravity-cli/mcp/<serverName>/` (Antigravity CLI) or `~/.gemini/antigravity/mcp/<serverName>/` (App/IDE), along with optional `instructions.md` from the server's MCP `instructions` (our server provides both instructions and schemas).
- For a lazy tool, Antigravity's agent **reads the cached `<toolName>.json` schema** and invokes the built-in **`call_mcp_tool`** tool with `ServerName`, `ToolName`, and `Arguments` — for example `ServerName: "mindmap-desktop"`, `ToolName: "mindmap_desktop_find"`.
- You can also make frequently used tools **eager** so they register directly as `mcp_<server>_<tool>` (e.g. `mcp_mindmap-desktop_mindmap_desktop_find`). Add a `tools` map to the `mindmap-desktop` entry:

```json
"tools": {
  "mindmap_desktop_health": { "eager": true },
  "mindmap_desktop_find": { "eager": true }
}
```

Unlisted tools stay lazy. If schema files cannot be written to disk, Antigravity automatically falls back to eager loading for all tools on that server. Our MCP server includes standard `instructions` and `readOnlyHint` annotations, so Antigravity's schema cache and instruction handling get full metadata.

### Context files and skills on Antigravity

- **`AGENTS.md` and `GEMINI.md` are both loaded natively** — no `context.fileName` setting needed. Antigravity checks the workspace folder and each parent folder **up to the repository root** (not below workspace folders). Personal global files: `~/.gemini/AGENTS.md` and `~/.gemini/GEMINI.md`, plus rule files `~/.gemini/config/rules/*.md` and `<project>/.agents/rules/*.md`. Rules and skills are re-read before each turn.
  - Copy [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md) into project `AGENTS.md` (or `~/.gemini/AGENTS.md`) and skip duplicating it into both `AGENTS.md` and `GEMINI.md` on the same folder since Antigravity loads both.
- **Skills (`mindmap-mcp`):**
  - Shared across **both Antigravity App and Antigravity CLI** (user global): **`~/.gemini/config/skills/mindmap-mcp/SKILL.md`** — recommended global path because App does **not** scan CLI-only skill folders.
  - Shared also via cross-tool folder: **`~/.agents/skills/mindmap-mcp/SKILL.md`** (scanned globally by Antigravity at slightly lower priority than `~/.gemini/config/skills/`).
  - Workspace project skill (App + CLI): **`<project>/.agents/skills/mindmap-mcp/SKILL.md`** — **use `.agents/skills/`, not `.gemini/skills/`** for workspace skills in Antigravity (official migration guide notes `.gemini/skills/` workspace skills must be moved to `.agents/skills/` for Antigravity to see them).
  - CLI-only personal skill folders `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/` are read by Antigravity CLI (at high priority) but **not** by Antigravity App.
  - Manage in CLI with `/skills` and `/skills reload` (`skills.json` manifests in `.agents/` or `~/.gemini/config/` can point to skills stored elsewhere). Antigravity scans skills **one level deep** directly inside `skills/` (`skills/mindmap-mcp/SKILL.md` is correct; deeper nesting without a `skills.json` manifest is skipped).

---

<a id="gemini-cli"></a>
## 2. Gemini CLI (`gemini`) — Code Assist Standard/Enterprise and legacy API/Vertex users

### Option A — CLI command

Official syntax: `gemini mcp add [options] <name> <command> [args...]` with `-s`/`--scope` (`user` or `project` — **default scope is `project`**, so pass `-s user` explicitly for global), `-e`/`--env KEY=value` before `<name>`:

```bash
gemini mcp add -s user -e MINDMAP_ENGINE_WORKER=<WORKER_BINARY> mindmap-desktop <NODE_PATH> <MCP_SCRIPT>
gemini mcp list
```

Inside a Gemini CLI session, run `/mcp` to view server status (`CONNECTED` / `DISCONNECTED`) and tools (`/mcp list` for detailed diagnostics). Manage without deleting via `gemini mcp enable mindmap-desktop` / `gemini mcp disable mindmap-desktop` and remove with `gemini mcp remove mindmap-desktop -s user`.

### Option B — JSON in `settings.json`

- User global: `~/.gemini/settings.json`
- Project: `<project>/.gemini/settings.json`

Merge into top-level `"mcpServers"` (template at [`integrations/configs/gemini-settings.json`](../../integrations/configs/gemini-settings.json)):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      },
      "timeout": 1800000,
      "trust": false
    }
  }
}
```

Verified Gemini CLI settings details:

- **`timeout` is in milliseconds** (unlike Antigravity's `timeoutSeconds`): default tool execution timeout is `600,000` ms (10 minutes); `1800000` gives 30 minutes for large builds.
- **`trust` defaults to `false`** — leave it `false` so Gemini CLI still asks confirmation before running tools (including `build` which writes index/cache files). Setting `trust: true` bypasses **all** tool confirmation dialogs for that server.
- Remote fields: **`httpUrl`** = Streamable HTTP endpoint, **`url`** = legacy SSE endpoint — opposite naming trap from Antigravity. Env values support `$VAR`, `${VAR}`, and `%VAR%` (Windows only) expansion. Gemini CLI redacts secret-like host environment variables (`*TOKEN*`, `*SECRET*`, `*KEY*`, etc.) from spawned MCP servers unless explicitly set in that server's `env` — our config explicitly lists the non-secret `MINDMAP_ENGINE_WORKER` variable (and uses `--worker` arg too), so it is passed cleanly.
- Gemini CLI names tools internally as `mcp_<serverName>_<toolName>` (FQN `mcp_mindmap-desktop_mindmap_desktop_find`, with middle truncation if a name exceeds 63 characters — `mcp_mindmap-desktop_mindmap_desktop_exact_fields` is 48 chars so all our names fit under 63). Gemini CLI also appends MCP server `instructions` from `initialize` to system instructions, which our server provides.
- Optional `includeTools` / `excludeTools` arrays filter tools (e.g. `"includeTools": ["mindmap_desktop_health", "mindmap_desktop_find", "mindmap_desktop_overview", "mindmap_desktop_exact_fields", "mindmap_desktop_freshness"]` for read-only-only access; `excludeTools` wins over `includeTools`).

### Context and skills on Gemini CLI

- **`GEMINI.md`** is loaded by default: `~/.gemini/GEMINI.md` (global), workspace directory and parent `GEMINI.md` files, plus JIT directory `GEMINI.md` files when files are accessed. Check with `/memory show` and reload with `/memory reload`. To load `AGENTS.md` instead, configure `context.fileName` in `settings.json` (e.g. `{"context": {"fileName": "AGENTS.md"}}`). Do not duplicate the same rules into `GEMINI.md` and a fallback `AGENTS.md` unless intentional.
  - Copy [`integrations/configs/snippets/GEMINI.snippet.md`](../../integrations/configs/snippets/GEMINI.snippet.md) into `GEMINI.md` (or `AGENTS.md` if you set `context.fileName`).
- **Skills (`mindmap-mcp`):** Gemini CLI supports both native and cross-tool folders:
  - User: `~/.gemini/skills/mindmap-mcp/` **or `~/.agents/skills/mindmap-mcp/`** (`.agents/skills` takes precedence over `.gemini/skills` within the same tier).
  - Workspace: `<project>/.gemini/skills/mindmap-mcp/` **or `<project>/.agents/skills/mindmap-mcp/`** (`.agents/skills` preferred for cross-tool sharing).
  - Manage with `/skills list`, `/skills reload` (or `/skills refresh`) in session or `gemini skills list` from terminal. Activation uses `activate_skill` with a user consent prompt showing skill purpose and directory access.

## Official sources verified

- Official `google-gemini/gemini-cli` README status notice (Antigravity transition & supported licenses): https://github.com/google-gemini/gemini-cli
- Gemini CLI MCP servers doc (repo): https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md (site: https://geminicli.com/docs/tools/mcp-server/)
- Gemini CLI Agent Skills doc: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md
- Gemini CLI `GEMINI.md` context doc: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md
- Antigravity product page: https://antigravity.google/product/antigravity-cli
- Antigravity MCP reference: https://antigravity.google/docs/mcp/
- Antigravity migration from Gemini CLI: https://antigravity.google/docs/cli/gcli-migration
- Antigravity customization discovery (skills/rules/MCP locations, depth, trust): https://antigravity.google/docs/customization-discovery/
