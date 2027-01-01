# Other AI clients (Devin/Windsurf, Cline, OpenCode, Aider)

## 2-step quick start

Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`, or `mindmap_desktop_mcp.py` with `-B` Python args), and `<WORKER_BINARY>` (a **0.4.x** `mindmap-engine` binary) with absolute paths — use forward slashes `/` on Windows too. Never use a `.cmd` shim or `WindowsApps\python.exe`. Keep `out` and `cache_path` outside the source folder and on local disk. Templates live in [`integrations/configs/`](../../integrations/configs/).

**Devin Desktop / Devin CLI (formerly Windsurf):**
1. Run `devin mcp add -s user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>` (`-s user` explicit).
2. Run `devin mcp list` and start a fresh Devin session.

**Devin Desktop JSON / Cascade (Windsurf) UI:**
1. Merge into `~/.config/devin/mcp_config.json` (Windows `%APPDATA%\devin\mcp_config.json`) or the file opened by Cascade’s **Open MCP config file** menu action:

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
      }
    }
  }
}
```

2. Save and click **Refresh** in Cascade’s MCP menu (or restart Devin Desktop).

**Cline:**
1. Run `cline mcp add mindmap-desktop --yes -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>` — or merge into Cline’s config via **MCP Servers** icon → **Configure** → **Configure MCP Servers**:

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
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

2. Run `cline config mcp --json` or save JSON and confirm `mindmap-desktop` is enabled in Cline (keep `"autoApprove": []`).

**OpenCode (V2 — `mcp.servers` key, not `mcpServers`):**
1. Run `opencode mcp add mindmap-desktop --global --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` — or save this in project `opencode.json`:

```json
{
  "mcp": {
    "servers": {
      "mindmap-desktop": {
        "type": "local",
        "command": [
          "<NODE_PATH>",
          "<MCP_SCRIPT>",
          "--worker",
          "<WORKER_BINARY>"
        ],
        "environment": {
          "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
        },
        "protocol": "legacy",
        "codemode": false,
        "disabled": false
      }
    }
  }
}
```

2. Run `opencode mcp list` (or `/mcps`) and restart OpenCode.

**Aider (not a stdio MCP client):**
1. Put the `AGENTS.snippet.md` rules into `AGENTS.md` and `read: AGENTS.md` in `.aider.conf.yml` (do not add an `mcpServers` file).
2. Have Aider run `mindmap-engine` CLI with your approval (`build --extract-documents` / `find` with `out` and `cache_path` outside `root`) — exact commands in [Aider section](#4-aider-and-plain-chat-clients-without-stdio-mcp).


Verified 2026-12-31 against official documentation for each project. Main clients (Claude, ChatGPT/Codex, Gemini/Antigravity, Grok, GitHub Copilot) have full pages in [`AI-INTEGRATIONS.md`](../../AI-INTEGRATIONS.md).

For all stdio examples below, replace `<NODE_PATH>`, `<MCP_SCRIPT>`, and `<WORKER_BINARY>` with absolute paths (`<NODE_PATH>` = full path to `node` ≥ 18 or real Python ≥ 3.11 if using `mindmap_desktop_mcp.py` with Python args; `<WORKER_BINARY>` = a **0.4.x** `mindmap-engine` binary). Use forward slashes in JSON strings on Windows.

---

## 1. Devin Desktop (formerly Windsurf) and Devin CLI (`devin`)

**Rebrand note (2026):** Cognition renamed Windsurf to **Devin Desktop** (June 2026), and the local coding agent in Devin Desktop is **Devin Local**, which shares its agent harness and customization formats with **Devin CLI** (`devin`). Legacy **Cascade** also exists in Windsurf/Cascade plugins with its own config discovery.

Official docs: `https://docs.devin.ai/cli/extensibility/mcp/configuration` and `https://docs.devin.ai/desktop/devin-local/customizations`.

### MCP files and format

Dedicated MCP files (since Local `3.6` / `v3000.3`, stored separately from main `config.json`; older `mcpServers` in `config.json` are migrated automatically):

| Scope | Path | Shared? |
| --- | --- | --- |
| **User (global)** | macOS/Linux: `~/.config/devin/mcp_config.json` (or `$XDG_CONFIG_HOME/devin/mcp_config.json`); Windows: `%APPDATA%\devin\mcp_config.json` | No |
| **Project (shared)** | `.devin/mcp_config.json` | Yes (committable) |
| **Local override (personal)** | `.devin/mcp_config.local.json` | No (gitignored) |

Format uses **`mcpServers`** — template [`integrations/configs/devin.mcp_config.json`](../../integrations/configs/devin.mcp_config.json):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      }
    }
  }
}
```

- Stdio fields: `command` (required), `args`, `env`, `disabled` (bool — `disabled: true` skips server entirely). `disabledTools` array is also accepted on stdio servers.
- Environment variable references in `mcp_config.json` use **`${env:VAR}`** (also `${file:/path}` supported in CLI secrets) — do not commit literal secrets to shared `.devin/mcp_config.json`; use `.devin/mcp_config.local.json` for personal values.
- Remote entries use `url` with `transport` `"http"` (Streamable HTTP default; non-auth 4xx fallback to SSE on same URL) or `"sse"` explicitly. Cascade editor configs also document `serverUrl`/`url`.

### Devin CLI commands

```bash
# Default scope for `devin mcp add` is LOCAL (.devin/mcp_config.local.json, gitignored) — pass -s explicitly!
devin mcp add -s user mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>
devin mcp list
devin mcp remove mindmap-desktop
```

- Scopes: `-s user` (`~/.config/devin/mcp_config.json`), `-s project` (`.devin/mcp_config.json` shared), default `local` (`.devin/mcp_config.local.json`).
- Permission rules use **`mcp__server__tool`** (double underscore) patterns under `permissions` in `config.json` — e.g. `"allow": ["mcp__mindmap-desktop__mindmap_desktop_find"]` or `"mcp__mindmap-desktop__*"` for all our tools (default prompts for approval).

### Legacy Cascade / Windsurf MCP files

Official Cascade MCP doc (`https://docs.devin.ai/windsurf/plugins/cascade/mcp`) explains there are two files on some installs:

- Cascade's **Open MCP config file** action opens the Cortex-managed file in the Devin configuration directory (`~/.config/devin/mcp_config.json` on macOS/Linux, `%AppData%/devin/mcp_config.json` on Windows).
- Editor MCP discovery (`chat.mcp.discovery.enabled` source `windsurf`, labeled "Devin configurations") separately uses `~/.codeium/windsurf/mcp_config.json` (stable) or `~/.codeium/windsurf-next/mcp_config.json` (Next).

**Simplest rule:** always click **Open MCP config file** in Cascade's MCP menu (or **Customize → MCPs** → open config in Devin Desktop) so you edit the exact file your installation actually loads, then click **Refresh**. Cascade supports `stdio`, `Streamable HTTP`, and `SSE` and uses `mcpServers` (`serverUrl`/`url` for HTTP with `${env:VAR}` interpolation).

### Rules, skills, and Devin Cloud boundary

- Rules: **`AGENTS.md`** (plain Markdown, root & nested dirs — also `AGENTS.local.md` and `AGENT.md` read as always-on rules in Devin Local), plus `.devin/rules/*.md` (`trigger: always_on|glob|model_decision|manual` frontmatter). Legacy `.windsurfrules` imported by default. Use our [`AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md).
- Skills: `.devin/skills/mindmap-mcp/SKILL.md` — **also `.agents/skills/mindmap-mcp/SKILL.md` and `~/.agents/skills/mindmap-mcp/SKILL.md` are read** by Devin Local (user global also `~/.config/devin/skills/<name>/SKILL.md`). Invoke `/mindmap-mcp` or let model invoke by `description`.
- **Devin Cloud** runs in a cloud sandbox, not on your laptop — syncing local config does not make local laptop binaries available inside cloud VMs; cloud agents need cloud-side setup with Linux worker binaries (`https://docs.devin.ai/work-with-devin/cloud-setup`).

---

## 2. Cline (VS Code / JetBrains extension and Cline CLI)

Official doc: `https://docs.cline.bot/mcp/configuring-mcp-servers`.

### Where to configure

- **CLI settings file:** `~/.cline/data/settings/cline_mcp_settings.json` (override path with env var `CLINE_MCP_SETTINGS_PATH`).
- **IDE extensions:** in the Cline panel click the **MCP Servers** icon (stacked servers icon in top toolbar) → **Configure** tab → **Configure MCP Servers** button near the bottom. That opens the exact JSON settings file the extension uses.

### Config (`mcpServers`) — template `cline_mcp_settings.json`

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

**Important Cline-specific fields:**

- **`autoApprove`:** keep `[]` (empty) by default so tool calls ask for your approval. Only add specific read-only tool names here after you trust the server (do not put `*` or build tools in autoApprove).
- **`disabled`:** boolean (`false` enabled, `true` disabled without deleting entry).
- Remote Streamable HTTP entries require **`"type": "streamableHttp"`** explicitly — **omitting `type` in Cline defaults to legacy `sse`** (`"type": "sse"` also legacy SSE). Not needed for our local stdio config (stdio uses `command`/`args` without `type`).

### CLI commands

```bash
# Non-interactive add (--yes skips wizard prompts):
cline mcp add mindmap-desktop --yes -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>

# List configured MCP servers as JSON:
cline config mcp --json
```

Interactive `cline mcp` opens the wizard to add, edit, enable/disable, authorize OAuth (remote), or delete servers.

### Rules

Paste [`integrations/configs/snippets/custom-instructions-rules.txt`](../../integrations/configs/snippets/custom-instructions-rules.txt) into Cline's **custom instructions** setting (or a workspace rules file configured in your Cline version — see Cline's customization docs at https://docs.cline.bot/ for rule file locations in your build).

---

## 3. OpenCode (V2 config format)

Official doc: `https://opencode.ai/docs/mcp-servers/`.

> **OpenCode V2 has a different JSON shape from Claude/Codex/Gemini:** servers go under **`mcp` → `servers`** (NOT `mcpServers`, and V2 does **not** put server names directly under `mcp`).

### Config — `opencode.json` / `opencode.jsonc` (project root or via config paths)

File template [`integrations/configs/opencode.config.json`](../../integrations/configs/opencode.config.json) (pure JSON — valid both as `.json` and `.jsonc`):

```json
{
  "mcp": {
    "servers": {
      "mindmap-desktop": {
        "type": "local",
        "command": ["<NODE_PATH>", "<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
        "environment": {
          "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
        },
        "protocol": "legacy",
        "codemode": false,
        "disabled": false
      }
    }
  }
}
```

Key OpenCode V2 fields (verified):

- **`"type": "local"`** for stdio (remote uses `"type": "remote"` + `"url"`).
- **`"command"` is ONE array** containing both executable and arguments (`["node", "/path/script.mjs", ...]`), not separate `command` and `args` strings.
- **Environment variables** go in **`"environment"`** (not `"env"`) and substitution syntax is **`{env:NAME}`** — shell `$NAME` is **not** expanded. Literal non-secret paths in `environment` work without substitution.
- **`"protocol": "legacy"`:** OpenCode `auto` mode first probes for protocol `2026-07-28` (`server/discover`) and then falls back to classic `initialize` when unsupported. Our server speaks classic `initialize` (returns `-32601` to `server/discover`), which `auto` falls back on — but OpenCode's docs recommend `protocol: "legacy"` on servers known to predate 2026-07-28 to skip the extra probe process/latency. `"protocol": "legacy"` speaks revisions up to `2025-11-25` (our server negotiates those cleanly).
- **`"codemode": false`:** OpenCode defaults `codemode: true` (tools grouped inside Code Mode by normalized server name). Setting `codemode: false` exposes the 9 tools directly on the model's native tool list — recommended for straightforward tool calling. Tools are named `<normalized-server>_<tool>` with non-alphanumeric characters other than `_`/`-` turned into `_` (so `mindmap-desktop` becomes prefix `mindmap_desktop_` — tell the model to use exact exposed tool names shown in its tool list).
- **`timeout` object:** defaults are generous (`startup` 30s, `catalog` 30s, `execution` **12 hours**, integers in milliseconds) — you can leave it omitted; to cap individual calls at 30 min use `"timeout": { "execution": 1800000 }`. Higher-precedence project config replaces the **entire** same-named server object (fields are not merged), so repeat required fields in overrides.
- OpenCode also reads MCP server **`instructions`** from `initialize` and adds them to system prompt (`<mcp_instructions>`) unless all server tools are permission-denied.

### CLI commands

```bash
# User-global add (CLI flags per official docs; --global applies to every project):
opencode mcp add mindmap-desktop --global --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>

# Check status:
opencode mcp list
```

Inside OpenCode, `/mcps` shows servers and connection states. To disable without removing, set `"disabled": true` in config (`/mcps` disconnects session-side without changing config files). To remove, delete the server entry from `"mcp": { "servers": ... }` in the config file where it was added.

### Instructions

OpenCode reads standard project instructions (`AGENTS.md` — OpenCode supports `AGENTS.md` per its rules/config docs at https://opencode.ai/docs/rules/ and `agents.md` ecosystem support). Add [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md) to `AGENTS.md` in project root or paste `custom-instructions-rules.txt` into agent instructions.

---

## 4. Aider (and plain chat clients without stdio MCP)

- **Aider:** Aider is a coding chat CLI without a first-class stdio MCP client configuration like the hosts above — **do not invent an `mcpServers` file for it**. Give Aider **rules via `AGENTS.md`** using `.aider.conf.yml` (per official [agents.md](https://agents.md/) FAQ):

  ```yaml
  read: AGENTS.md
  ```

  Put [`AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md) into `AGENTS.md` so Aider knows how to interpret Mindmap outputs when you paste them or use shell commands to run `mindmap-engine` CLI (Aider can run shell commands you approve — point it to `mindmap-engine` CLI `build --extract-documents` / `find` with `out` and `cache_path` outside `root` if you want Aider to invoke the CLI directly rather than MCP).

- **Any other MCP-capable host not listed above:** our server speaks standard newline-delimited JSON-RPC 2.0 over **stdio** and supports MCP protocol versions **`2024-11-05`, `2025-03-26`, `2025-06-18`, and `2025-11-25`** (echoing the client's requested version when supported). It implements `initialize` (with `instructions`), `ping`, `tools/list` (with `annotations`), and `tools/call` (`structuredContent` + text JSON content), and ignores notifications (requests without `id` get no response). Any generic MCP client that supports local stdio command servers can launch:

  ```json
  {
    "command": "<NODE_PATH>",
    "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
    "env": { "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>" }
  }
  ```

  If a host expects a specific wrapper key (`mcpServers`, `servers`, `mcp.servers`), wrap that inner object accordingly.
