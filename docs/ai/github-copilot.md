# GitHub Copilot and VS Code integration

## 2-step quick start

Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`, or `mindmap_desktop_mcp.py` with `-B` Python args), and `<WORKER_BINARY>` (a **0.4.x** `mindmap-engine` binary) with absolute paths — use forward slashes `/` on Windows too. Never use a `.cmd` shim or `WindowsApps\python.exe`. Keep `out` and `cache_path` outside the source folder and on local disk. Templates live in [`integrations/configs/`](../../integrations/configs/).

**Copilot CLI:**
1. Run `copilot mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` (writes `~/.copilot/mcp-config.json`).
2. Run `copilot mcp list` (or `/mcp` in an interactive session) and start a new session.

**VS Code (new Copilot harness — shares Copilot Global with Copilot CLI):**
1. Run the `copilot mcp add` command above, or merge into `~/.copilot/mcp-config.json` under `"mcpServers"` (set `COPILOT_HOME` respected automatically if set):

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
      },
      "tools": [
        "*"
      ]
    }
  }
}
```

2. In VS Code select the **Copilot** harness and run **MCP: List Servers** (or open a new Copilot agent chat) and approve trust; verify with `copilot mcp list`.

**Legacy `.vscode/mcp.json` (deprecated Local harness — VS Code removal February 2027) and GitHub repository cloud settings:**
```json
{
  "servers": {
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

For GitHub Copilot cloud agent / code review (`mcpServers` with required `type` and `tools` for read-only tools only), follow the 2 steps in [GitHub repository MCP settings](#github-repository-mcp-settings-cloud-agent-and-code-review) — cloud runners cannot see laptop paths.


Verified 2026-12-31 against official GitHub Docs and Visual Studio Code Docs (both updated for the current Copilot harness). Copilot has **three distinct places** to configure MCP — they do not all use the same keys.

| Surface | Where it runs | MCP config | Top-level key |
| --- | --- | --- | --- |
| **GitHub Copilot CLI** (and **VS Code's new Copilot harness**, which shares native config) | **Your computer** (local) | `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`), `.mcp.json` (Copilot CLI & VS Code root `.mcp.json`), or `.github/mcp.json` (Copilot CLI) | **`"mcpServers"`** |
| **GitHub repository MCP settings** (Copilot cloud agent, Automations, Copilot code review) | **GitHub cloud / cloud sandbox / GitHub Actions environment — NOT your laptop** | GitHub.com repo **Settings → Copilot → MCP servers** | **`"mcpServers"`** plus **required `type` and `tools`** per entry |
| **Legacy VS Code `.vscode/mcp.json` / profile `mcp.json`** (deprecated **Local harness**) | Local editor-managed client | `.vscode/mcp.json` or user profile `mcp.json` | **`"servers"`** (NOT `mcpServers`) |

> **Do not mix `servers` and `mcpServers`.** GitHub Copilot CLI explicitly does **not** read `.vscode/mcp.json` because it uses `servers`. Microsoft also states the legacy Local harness is deprecated and scheduled for removal in **February 2027** — prefer the portable `mcpServers` configuration for new setups.

---

## 1. GitHub Copilot CLI (local)

### Option A — CLI command

```bash
copilot mcp add mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>
```

More options (`--env` repeatable, `--tools` list, `--timeout` ms):

```bash
copilot mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> --tools mindmap_desktop_health,mindmap_desktop_find,mindmap_desktop_overview,mindmap_desktop_exact_fields,mindmap_desktop_freshness -- <NODE_PATH> <MCP_SCRIPT>
```

- `copilot mcp add` writes to **user config `~/.copilot/mcp-config.json`** by default (`$COPILOT_HOME/mcp-config.json` when `COPILOT_HOME` set).
- Manage: `copilot mcp list` (add `--json` for machine output), `copilot mcp get mindmap-desktop`, `copilot mcp remove mindmap-desktop`, `copilot mcp enable/disable mindmap-desktop`. In interactive CLI, `/mcp` opens the MCP dashboard (`/mcp get <name>`, `/mcp list`).

### Option B — user or project JSON

- **User:** `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`). Also read by **VS Code's Copilot harness** as **Copilot Global** — one file configures both Copilot CLI and new VS Code Copilot sessions on the same machine.
- **Project (Copilot CLI):** `.mcp.json` (in any directory from cwd up to repo root; `.mcp.json` wins over `.github/mcp.json` in the same directory, and files closer to cwd win on server name conflicts) **or** `.github/mcp.json` (recommended committed location).

Copy [`integrations/configs/copilot-user-mcp-config.json`](../../integrations/configs/copilot-user-mcp-config.json) and replace placeholders:

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "type": "stdio",
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      },
      "tools": ["*"]
    }
  }
}
```

Portable Copilot notes (verified in official Copilot configuration reference):

- `type` for stdio can be `"stdio"` (portable reference examples) or `"local"` (Copilot CLI docs examples) — both work. Keep `"type": "stdio"` in portable files.
- `tools` is an allowlist of tool names (`["*"]` enables all 9 tools; an explicit array limits to only those names). Setting `tools` limits which tools are offered — it does not bypass the host's normal tool approval prompts.
- Environment-variable references in portable files use **`${NAME}` or `${NAME:-default}`** — always use the **braced `${...}`** form because the VS Code client treats bare `$NAME` as literal text. Do not put `${workspaceFolder}` in a **user-global** config (it is not a workspace-scoped file) — use absolute literal paths in user-global config. Do not copy editor-only fields `inputs` or `envFile` into portable files.
- **Folder trust:** Copilot CLI loads project-level MCP servers **only after you confirm folder trust** on first launch. In `copilot -p` (non-interactive prompt mode), untrusted workspace MCP configs are skipped by default; to load them in an already-trusted folder context non-interactively, set `GITHUB_COPILOT_PROMPT_MODE_WORKSPACE_MCP=true` per official docs (prefer trusting the folder interactively first).
- If you also use Claude Code or Grok Build Terminal UI in the same repository, a root **`.mcp.json`** with plain `mcpServers` stdio entries works for Claude Code, Grok Terminal UI, and Copilot CLI — just note that Copilot-specific `"tools"` and `"type"` keys may not belong in other clients' entries (Claude Code ignores unknown top-level fields? Do not rely on that — keep shared `.mcp.json` minimal with only `command`, `args`, `env` so Claude Code/Grok/Copilot all accept it, and put Copilot `"tools"` allowlists in `.github/mcp.json` or user config instead).

### Instructions and skills for Copilot CLI

- Custom instructions: `.github/copilot-instructions.md` (repo-wide) or `AGENTS.md` (Copilot CLI discovers `AGENTS.md` in standard locations per official Copilot CLI docs). Copy [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md) into `AGENTS.md` or [`integrations/configs/snippets/copilot-instructions.snippet.md`](../../integrations/configs/snippets/copilot-instructions.snippet.md) into `.github/copilot-instructions.md` — do not duplicate both in the same folder if Copilot loads both.
- Skills: `.agents/skills/mindmap-mcp/SKILL.md` (or `.github/skills/mindmap-mcp/SKILL.md`) in the project, or `~/.agents/skills/mindmap-mcp/` (or `~/.copilot/skills/mindmap-mcp/`) personally — per official Copilot customization cheat sheet.

---

<a id="vs-code-and-portable-copilot-config"></a>
## 2. VS Code and portable Copilot configuration

For current VS Code with the **Copilot harness** (selected via **Copilot** in the Session Target dropdown — local project folder required):

1. Use guided setup: open **Chat: Open Customizations** from Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) → **MCP Servers → Add Server (`+`)** → choose **Command (stdio)** (or use **MCP: Add Server**) → choose destination:
   - **Global → Copilot Global** (native user file `~/.copilot/mcp-config.json`) — shared across workspaces and Copilot CLI on the same host, or
   - **Workspace-root `.mcp.json`** (shared via git — offered in guided flow when experimental `chat.mcp.workspaceRootConfig.enabled` is on; existing `.mcp.json` files remain read by the Copilot runtime either way).
2. Format is **`mcpServers`** (the `copilot-user-mcp-config.json` example above works as workspace `.mcp.json` too).
   - Note from official VS Code reference: the workspace-root `.mcp.json` configuration form has no working-directory field and rejects `${...}` environment expressions *in the form dialog* — edit `.mcp.json` directly as source if you use `${NAME}` references (and prefer literal non-secret paths in shared `.mcp.json` files).
3. Verify with a low-impact prompt naming the server: *"Using the mindmap-desktop MCP server, run `mindmap_desktop_health` and report `worker_path`, `worker_sha256`, and `features_ok`. Do not modify files."* Expand the tool call in chat and confirm it really called the tool (not a plausible-looking answer without a tool call).
4. **Sandbox note:** VS Code setting `chat.agent.sandbox.mcpServers` controls whether MCP servers run inside the Copilot harness sandbox. Ensure Node, the wrapper script, the worker binary, and your source folders are accessible inside the sandbox; build writes go only to `out` and `cache_path` outside the source root, so allow writes to your maps folder (e.g. `C:/Mindmap-MCP-Maps`) if sandboxed.

### Legacy `.vscode/mcp.json` (`servers` format) — only for existing Local harness setups

If you are intentionally still on VS Code's deprecated **Local harness** (slated for removal in February 2027 per official docs), the file is `.vscode/mcp.json` (workspace) or profile `mcp.json` with **`"servers"`** and `"type": "stdio"`. See [`integrations/configs/vscode-local-harness-mcp.json`](../../integrations/configs/vscode-local-harness-mcp.json):

```json
{
  "servers": {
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

- VS Code variable syntax here can be `${workspaceFolder}` and `${env:NAME}` (editor-managed syntax differs from portable `${env:NAME}` — official migration table shows editor format uses `${env:NAME}` / `${input:...}`).
- Eligible `.vscode/mcp.json` entries can be **forwarded** to new Copilot sessions by the editor, **but** definitions containing `${input:...}` or `${command:...}` are rejected from forwarding. For a clean setup, use native `mcpServers` instead. Note `.vscode/mcp.json` is **never** read by Copilot CLI.

---

<a id="github-repository-mcp-settings-cloud-agent-and-code-review"></a>
## 3. GitHub repository MCP settings (Copilot cloud agent, Automations, code review)

This runs **in GitHub's cloud / cloud sandbox or GitHub Actions environment**, not on your laptop. Only add this if the engine worker and script exist **inside that Linux execution environment** (or use a remote HTTPS MCP server instead).

### Where to enter it

1. Repository on GitHub → **Settings**.
2. Sidebar under "Code, planning, and automation" → **Copilot → MCP servers**.
3. Enter JSON in **MCP configuration** and click **Save MCP configuration** (GitHub validates syntax).

### JSON format and hard requirements

- Top-level **`"mcpServers"`** object.
- **Required per-entry keys:**
  - **`type`**: `"local"` or `"stdio"` for command servers (GitHub examples use `"local"`; reference also lists `"stdio"`, `"http"`, `"sse"`).
  - **`tools`**: array of enabled tool names, or `["*"]`. GitHub strongly recommends allowlisting specific read-only tools because **the agent uses these MCP tools autonomously without asking user approval**.

Read-only allowlist example (file [`integrations/configs/copilot-repository-mcp.json`](../../integrations/configs/copilot-repository-mcp.json)):

```json
{
  "mcpServers": {
    "mindmap-desktop": {
      "type": "local",
      "command": "<NODE_PATH>",
      "args": ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"],
      "env": {
        "MINDMAP_ENGINE_WORKER": "<WORKER_BINARY>"
      },
      "tools": [
        "mindmap_desktop_health",
        "mindmap_desktop_find",
        "mindmap_desktop_overview",
        "mindmap_desktop_exact_fields",
        "mindmap_desktop_freshness"
      ]
    }
  }
}
```

Replace `<NODE_PATH>`, `<MCP_SCRIPT>`, and `<WORKER_BINARY>` with paths that exist **inside** the Linux agent environment (for `<NODE_PATH>`, `"node"` if Node is on PATH in the runner or `"/usr/bin/node"` — verify in setup logs). Our recommended read-only allowlist excludes `build` and `focus` from cloud runs unless you deliberately add them and ensure source/corpus folders are present and write destinations are configured.

Important constraints from official GitHub docs:

- **Secrets/variables:** only Agents secrets and variables named with prefix **`COPILOT_MCP_`** are available for substitution (`$COPILOT_MCP_NAME` or `${COPILOT_MCP_NAME}`, also `${VAR:-default}`). Never commit literal tokens.
- **Tools only:** Copilot cloud agent and Copilot code review support **MCP tools only** — **not** MCP resources or prompts. Our server advertises tools only (`capabilities: {"tools": ...}`), so it fits.
- **No remote OAuth in repository settings/custom agent profiles:** remote MCP entries there do not support OAuth — use `headers` with token/env substitution or no auth (local stdio on runner has no HTTP auth issue).
- **Copilot code review tool filter:** Copilot code review **only enables tools whose `tools/list` entry sets `annotations.readOnlyHint` to `true`**. Tools without that annotation are excluded from code review. Our MCP server explicitly sets `readOnlyHint: true` on the five read-only tools (`health`, `find`, `overview`, `exact_fields`, `freshness`) and `readOnlyHint: false` on `build` and `focus` — so code review can use exactly the five read-only tools and ignores writers automatically.
- **Code review MCP toggle:** controlled under repo **Settings → Copilot → Code review** ("Allow Copilot to use MCP tools when reviewing pull requests") — MCP use for code review is on by default when repo MCP is configured.
- **Cloud runner environment setup:** if your runner does not already have Node and the Linux `mindmap-engine` binary on disk, provide them via repository setup (official guide: `.github/workflows/copilot-setup-steps.yml` for GitHub Actions sessions, or custom agent environment docs). Keep downloads pinned to official Mindmap release URLs with SHA-256 verified against `SHA256SUMS.txt` **before** extraction (never disable Defender/AV or pipe unverified scripts to shells), and remember the 0.4.x Linux worker (`engineProtocolVersion` 1 plus `document-extraction`, `exact-fields`, `freshness` features) is required — **not** 0.2.0's worker. Also note cloud agent source repositories in GitHub cloud are **GitHub repo checkouts**, not your local laptop folders or Google Drive `H:` — index the checked-out repo path inside that environment (and `cache_path`/`out` on a local runner path outside `root`).

### Validating on GitHub

- Cloud agent session: assign an issue to Copilot (or start a cloud task), open the created PR/session logs, expand **Copilot → Start MCP Servers** — `mindmap-desktop` tools should be listed there.
- Code review: request a Copilot review on a PR and check session logs (**Setting up environment**) for the server and its five read-only tools. Remember code review only enables `readOnlyHint: true` tools.

## Official sources verified

- Copilot CLI MCP (paths, `copilot mcp add`, project files, trust, `.vscode/mcp.json` note): https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers
- Repository MCP settings (`mcpServers`, `type`, `tools`, `COPILOT_MCP_`, tools-only, OAuth and `readOnlyHint` rules): https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers
- Copilot customization cheat sheet (instructions & skill folder locations): https://docs.github.com/en/copilot/reference/customization-cheat-sheet
- Adding custom instructions (`.github/copilot-instructions.md`): https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/customize-copilot/configure-custom-instructions/add-repository-instructions-in-your-ide
- Copilot CLI custom instructions (`AGENTS.md`): https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions
- VS Code add MCP servers (Copilot harness): https://code.visualstudio.com/docs/copilot/chat/mcp-servers (current canonical path linked there: https://code.visualstudio.com/docs/agent-customization/mcp-servers)
- VS Code MCP configuration reference (`mcpServers` vs `servers`, `Local harness` deprecation Feb 2027, env refs, discovery): https://code.visualstudio.com/docs/agents/reference/mcp-configuration
