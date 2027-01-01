# Ready-to-use MCP config examples

Each file in this folder is **strict, valid JSON** (or TOML for `.toml`) with exactly three string placeholders so there is nothing ambiguous to replace:

| Placeholder | Replace with (absolute path, forward slashes `/` recommended on all OSes) |
| --- | --- |
| `<NODE_PATH>` | Path to `node` ≥ 18 executable (`where.exe node` on Windows → `C:/Program Files/nodejs/node.exe`; `which node` on macOS/Linux). Never use a `.cmd` or `.bat` path here. |
| `<MCP_SCRIPT>` | Absolute path to `mindmap-desktop-mcp.mjs` on disk (from `../mcp/mindmap-desktop-mcp.mjs` in this repo). |
| `<WORKER_BINARY>` | Absolute path to a **0.4.x** `mindmap-engine` binary (Windows `mindmap-engine.exe`; macOS/Linux `mindmap-engine`). Not a `0.2.0` worker. |

Example paths in Windows configs can be written like `"C:/Program Files/nodejs/node.exe"`, `"C:/Tools/mindmap-mcp/mindmap-desktop-mcp.mjs"`, and `"C:/Users/ALICE/AppData/Local/Programs/Mindmap Desktop/resources/engine-worker/mindmap-engine.exe"`. Forward slashes work on Windows and need no backslash escaping in JSON or TOML.

**Merge rule for every JSON file:** do **not** overwrite a config file that already has servers in it. Open your existing config, find its server map (`mcpServers`, or `servers` only for the legacy VS Code file, or `mcp.servers` for OpenCode), and copy only the `"mindmap-desktop": { ... }` inner object into it (adding a comma after the previous entry). Always back up existing config files first.

## Which file belongs where

| File | Destination / how to use | Notes |
| --- | --- | --- |
| `claude-desktop.mcp.json` | Merge into `claude_desktop_config.json` (`%APPDATA%\Claude\` on Windows, `~/Library/Application Support/Claude/` on macOS) | Claude Desktop local stdio. Quit Claude via tray/`Cmd+Q` and reopen. Or use the `.mcpb` bundle for zero-config install. |
| `claude-code.mcp.json` | Project-root `.mcp.json` (project scope — approval prompt) — or pass inner entry via `claude mcp add-json mindmap-desktop '<inner json>' --scope user` | `mcpServers` format shared by Claude Code. |
| `codex.config.toml` | Merge TOML block into `~/.codex/config.toml` (or trusted project `.codex/config.toml`) | Shared by ChatGPT desktop local Codex host, Codex CLI, Codex IDE. Sets `tool_timeout_sec = 1800` and `default_tools_approval_mode = "writes"`. |
| `gemini-settings.json` | Merge into `~/.gemini/settings.json` or `.gemini/settings.json` under `mcpServers` | Gemini CLI. `timeout` in **ms** (`1800000` = 30 min); `trust: false` keeps confirmations. |
| `antigravity.mcp_config.json` | Merge into `~/.gemini/config/mcp_config.json` or `<workspace>/.agents/mcp_config.json` | Antigravity CLI/App/IDE. `timeoutSeconds` in **seconds**. Workspace file needs workspace trust. |
| `grok.config.toml` | Merge into `~/.grok/config.toml` or trusted project `.grok/config.toml` | Grok Build Terminal UI. Tools called via `server__tool` keys (`mindmap-desktop__mindmap_desktop_find`) with `search_tool`/`use_tool`. |
| `cursor-mcp.json` | `~/.cursor/mcp.json` or `.cursor/mcp.json` | Grok Build Agents Window (and Terminal UI compat). |
| `copilot-user-mcp-config.json` | `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`), or workspace-root `.mcp.json` | Portable `mcpServers` with `type: "stdio"` and `tools: ["*"]`. Shared by Copilot CLI and new VS Code Copilot harness. |
| `copilot-repository-mcp.json` | GitHub.com repo **Settings → Copilot → MCP servers** JSON box | **Read-only `tools` allowlist** (no `build`/`focus`), `type: "local"`. Paths must exist **inside GitHub's Linux execution environment**, NOT on your laptop — replace placeholders with paths inside that Linux runner (for example `command` = `"node"` or `"/usr/bin/node"` if Node installed by setup steps). Code review uses only tools marked `readOnlyHint: true` (this allowlist lists 5 read-only search/health tools; `job_status` is also read-only on server; `build`, `job_cancel`, and `focus` are omitted). |
| `vscode-local-harness-mcp.json` | Legacy `.vscode/mcp.json` **only** if intentionally on deprecated Local harness | Uses `"servers"` (not `mcpServers`). Local harness is deprecated for removal in Feb 2027 — prefer `mcpServers`. Never put `servers` files where CLI expects `mcpServers`. |
| `devin.mcp_config.json` | `~/.config/devin/mcp_config.json` (Windows `%APPDATA%\devin\mcp_config.json`) or `.devin/mcp_config.json` | Devin Local (in Devin Desktop, formerly Windsurf) and Devin CLI. For personal overrides prefer `.devin/mcp_config.local.json`. |
| `cline_mcp_settings.json` | CLI `~/.cline/data/settings/cline_mcp_settings.json` or IDE Cline → MCP Servers → Configure → Configure MCP Servers | `autoApprove: []` keeps tool confirmations on. |
| `opencode.config.json` | Merge `"mcp"` block into `opencode.json` or `opencode.jsonc` | OpenCode V2 format: `mcp.servers`, single-array `command`, `environment` (not `env`), `protocol: "legacy"`, `codemode: false` (direct native tools). |

## Instruction snippets (`snippets/`)

Copy one snippet matching your target instruction file (keep one copy per folder so hosts that read multiple filenames don't double-load identical rules):

- `AGENTS.snippet.md` → `AGENTS.md` (Codex global `~/.codex/AGENTS.md` or project root; also Antigravity `AGENTS.md` / `GEMINI.md` — pick one file per folder, Devin `AGENTS.md`, Grok Build `AGENTS.md`, Copilot `AGENTS.md`). Compact (~4.9 KB, well under the 32 KiB default cap) to respect Codex's 32 KiB combined instructions cap.
- `CLAUDE.snippet.md` → `CLAUDE.md` (`./CLAUDE.md` or `~/.claude/CLAUDE.md` in Claude Code). If you have both `CLAUDE.md` and `AGENTS.md` and want Claude to read both, use `/config` → Project instructions setting or `@AGENTS.md` import instead of duplicating text.
- `GEMINI.snippet.md` → `GEMINI.md` (`~/.gemini/GEMINI.md` or workspace `GEMINI.md` in Gemini CLI / Antigravity — Antigravity reads `AGENTS.md` natively too, so use only one of them for the same text).
- `copilot-instructions.snippet.md` → `.github/copilot-instructions.md`.
- `custom-instructions-rules.txt` → paste into any AI's custom-instructions setting or first message (works for ChatGPT/Grok custom instructions and as prompt text when MCP is not connected — instructs AI to state MCP is unavailable instead of faking results).

## Skills (`../skills/mindmap-mcp/`)

The `mindmap-mcp` skill folder next to `configs/` follows the Agent Skills specification and can be copied directly into skill directories (e.g. `.agents/skills/mindmap-mcp/` or `~/.agents/skills/mindmap-mcp/`, or `.claude/skills/mindmap-mcp/` for Claude Code). See [AI-INTEGRATIONS.md §3](../../AI-INTEGRATIONS.md#3-ready-to-install-cross-ai-skill-and-rule-snippets) for per-host locations.
