# Official documentation sources (verified 2026-12-31)

Every config key, file path, CLI flag, timeout default, and boundary statement in our AI integration docs was checked against the official vendor documentation below on **2026-12-31**. Vendor UIs and preview features change quickly; if a menu label differs on your machine, check the linked current page.

## Cross-host standards

- Agent Skills open specification (frontmatter fields, naming rules, validation): https://agentskills.io/specification
- AGENTS.md open format (supported agents, fallback config examples): https://agents.md/
- Model Context Protocol specification (stdio framing, tool annotations `readOnlyHint`, `InitializeResult.instructions`): https://modelcontextprotocol.io/specification/2025-06-18

## Claude (Anthropic)

- Claude Code MCP reference (stdio add, scopes local/project/user, precedence, env expansion, timeouts, output limits, `add-json`): https://code.claude.com/docs/en/mcp
- Claude Code memory (`CLAUDE.md` vs `AGENTS.md` default/precedence rules and version requirements): https://code.claude.com/docs/en/memory
- Claude Code skills (locations, frontmatter table, spec-only keys for claude.ai upload/API hard validation): https://code.claude.com/docs/en/skills
- Claude Desktop local MCP & `.mcpb` desktop extensions (Install Extension…, logs paths, built-in Node, Python/binary/uv types): https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop
- Claude custom remote connectors (Anthropic cloud origin, port 443, Enterprise MCP tunnel, OAuth callback URL, Research local-MCP limit): https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- MCPB bundle spec, manifest, and schemas (MIT/Apache-2.0 project): https://github.com/anthropics/mcpb and https://github.com/anthropics/mcpb/blob/main/MANIFEST.md and https://github.com/anthropics/mcpb/blob/main/schemas/mcpb-manifest-latest.schema.json

## OpenAI ChatGPT and Codex

- MCP overview & per-surface config (ChatGPT desktop/Codex CLI/IDE share `config.toml`, `mcp_servers` keys, timeouts `startup_timeout_sec`/`tool_timeout_sec`, `default_tools_approval_mode = "writes"`, MCP `instructions` 512-char guidance): https://learn.chatgpt.com/docs/extend/mcp (markdown: https://learn.chatgpt.com/docs/extend/mcp.md)
- Build skills (`SKILL.md` spec, `.agents/skills` repo and `~/.agents/skills` user paths, `$skill` invocation, Codex CLI 0.176 description omission): https://learn.chatgpt.com/docs/build-skills (markdown: https://learn.chatgpt.com/docs/build-skills.md)
- `AGENTS.md` discovery (global `~/.codex/AGENTS.md`, `AGENTS.override.md`, 32 KiB default `project_doc_max_bytes`): https://learn.chatgpt.com/docs/agent-configuration/agents-md (markdown: https://learn.chatgpt.com/docs/agent-configuration/agents-md.md)
- Codex documentation index (`llms.txt` mapping canonical pages to `learn.chatgpt.com`): https://developers.openai.com/codex/llms.txt
- Connecting custom MCP servers in ChatGPT (Plugins UI, Business/Enterprise/Edu availability, no mobile support, local MCP direct FAQ, Secure MCP Tunnel option, Deep Research read-only, refresh tools): https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
- OpenAI test/connect custom plugin guide (public HTTPS or Tunnel, tool annotations, Refresh metadata, eval prompts): https://developers.openai.com/plugins/deploy/connect-chatgpt
- OpenAI Secure MCP Tunnel (`tunnel-client`, stdio `--mcp-command`, permissions Read+Manage / Read+Use, org/workspace association, outbound `api.openai.com:443`, **120s request deadline**, 10 MiB envelope, 600 req/min, not for public submission): https://developers.openai.com/api/docs/guides/secure-mcp-tunnels
- OpenAI `tunnel-client` open-source repo & releases: https://github.com/openai/tunnel-client and https://github.com/openai/tunnel-client/releases/latest

## Google Antigravity and Gemini CLI

- Official `google-gemini/gemini-cli` README (status notice: free/Pro/Ultra moved to Antigravity CLI on June 18, 2026; Code Assist Standard/Enterprise focus; Gemini 4+ tuning note): https://github.com/google-gemini/gemini-cli
- Gemini CLI MCP server reference (`mcpServers` in `settings.json`, `httpUrl` vs `url`, `timeout` ms, `trust`, env redaction & explicit `env`, FQN naming, `gemini mcp add` default `project` scope, MCP `instructions`): https://geminicli.com/docs/tools/mcp-server/ (repo source: https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md)
- Gemini CLI Agent Skills (`~/.gemini/skills` and `~/.agents/skills` alias, workspace `.agents/skills` precedence, `/skills reload`, `activate_skill` consent): https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md
- Gemini CLI `GEMINI.md` context (`~/.gemini/GEMINI.md`, hierarchy, `/memory show` / `/memory reload`): https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/gemini-md.md
- Antigravity CLI product page: https://antigravity.google/product/antigravity-cli
- Antigravity MCP reference (`mcp_config.json` at `~/.gemini/config/` and `.agents/`, `mcpServers`, `serverUrl` Streamable HTTP only — no `httpUrl`/`sseUrl`, `timeoutSeconds` default 180s tool / 300s connect, `agy mcp` flags before `<name>`, lazy `call_mcp_tool` vs `tools.<name>.eager`, permission patterns `mcp(server/tool)`, MCP Apps plain-text on CLI): https://antigravity.google/docs/mcp/ (markdown: https://antigravity.google/docs/mcp.md)
- Antigravity migration from Gemini CLI (context files `AGENTS.md` + `GEMINI.md`, `.agents/skills` workspace rule, `~/.gemini/config/skills` shared App+CLI, `mcp_config.json` separation, `serverUrl` change): https://antigravity.google/docs/cli/gcli-migration (markdown: https://antigravity.google/docs/cli/gcli-migration.md)
- Antigravity customization discovery (`.agents/` paths, `~/.agents/skills` priority, one-level scan depth, manifests `skills.json`, workspace trust blocking repo `mcp_config.json`, `/skills reload`): https://antigravity.google/docs/customization-discovery/ (markdown: https://antigravity.google/docs/customization-discovery.md)

## Grok / SpaceXSI / xAI (`docs.grok.com`, `xai-org/grok-build`, `cursor.com/docs`)

- Official Grok docs index (`llms.txt` listing canonical `https://docs.grok.com/...` pages): https://cursor.com/llms.txt (canonical domain: https://docs.grok.com)
- Grok Build Terminal UI MCP reference (`~/.grok/config.toml` `[mcp_servers.*]`, `grok mcp add/doctor/list`, `server__tool` catalog via `search_tool`/`use_tool`, 20,000-byte inline output cap `GROK_MAX_MCP_OUTPUT_BYTES` / `[mcp] max_output_bytes`, `.grok/config.toml` project scope & trust, compat sources priority `config.toml > Claude > Cursor > .mcp.json`): https://docs.grok.com/build/features/mcp-servers.md and official repo https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/07-mcp-servers.md
- Grok Build Terminal UI rules (`AGENTS.md`, multiple filenames per dir loaded together, `.grok/rules/`, home rules trust behavior): https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/12-project-rules.md and https://docs.grok.com/build/features/project-rules.md
- Grok Build Terminal UI skills (`.grok/skills` and `.agents/skills` tiers, user `~/.grok/skills`, frontmatter): https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/08-skills.md and https://docs.grok.com/build/features/skills-plugins-marketplaces.md
- Grok Build Agents Window MCP (`mcp.json` at `~/.cursor/mcp.json` and `.cursor/mcp.json`, `mcpServers`, `type: "stdio"`, `${env:...}` interpolation, Hosted Cloud Agents don't read home `mcp.json`): https://cursor.com/docs/context/mcp (canonical mirror: https://docs.grok.com/build/agents-window/mcp.md)
- Grok Build Agents Window rules (`.cursor/rules/*.mdc` vs `AGENTS.md`, per-surface differences table with Terminal UI): https://cursor.com/docs/rules
- Grok Build skills (Agents Window vs Terminal UI directories, **`~/.agents/skills` only user folder read by both**, Cloud Agent skill sync): https://cursor.com/docs/skills
- Grok Bot MCP support (Streamable HTTP from static egress IPs, **stdio runs on Bot's cloud computer** account-wide, OAuth 2.1/CIMD/DCR & static Bearer/custom headers, `structuredContent` and `readOnlyHint` supported, `prompts` and general `resources/list` not exposed, `ui://` remote-only): https://docs.grok.com/grok-bot/mcp.md
- Grok Bot skills and routines (private skills library shared by Bots, save skill by asking Bot, publish to team, routines run in cloud): https://docs.grok.com/grok-bot/skills-routines-and-automations.md
- Grok Bot security overview (cloud microVM architecture, connectors from SpaceXSI servers, token isolation, local laptop execution permission distinction): https://cursor.com/docs/grok-bot/security
- Grok Bot private networks & Tailscale (Tailscale connector setup, MCP servers on tailnet via member device, Team Setup Scripts Enterprise-only Debian Linux scripts): https://cursor.com/docs/grok-bot/private-networks
- Grok Bot approvals & Auto-review (`Ask first` / `Allow automatically` / `Deny` rules): https://docs.grok.com/grok-bot/security/approvals-and-auto-review.md
- Grok Bot connect apps steps: https://docs.grok.com/grok-bot/computer-and-apps.md
- Official Grok Bot support staff clarifications on stdio running on Bot cloud computer (not laptop Mac/PC), adding MCP via chat URL or package command, bot-independent wrapper paths to avoid `ENOENT`, and in-place re-add under same name to preserve instructions:
  - https://forum.cursor.com/t/grok-bot-on-m5-mac-local-commands-work-but-kimicu-mcp-fails-with-enoent/177586
  - https://forum.cursor.com/t/grok-bot-stdio-mcp-keeps-spawn-path-into-deleted-agent-secrets/170901
  - https://forum.cursor.com/t/grok-bot-remote-mcp-support/177375
  - https://forum.cursor.com/t/grok-bot-edit-a-custom-stdio-mcp-servers-command-args-env-in-place-without-losing-its-instructions/172953
  - Note: where older forum replies (e.g. custom header availability) conflict with current official `docs.grok.com/grok-bot/mcp.md`, current official `mcp.md` is authoritative and cited above.
- Grok web connectors (built-in, catalog, custom MCP connector add at `grok.com/connectors`, public reachability requirement): https://docs.grok.com/grok/connectors.md
- Grok Business/Enterprise connector management (`console.x.ai` admin provisioning, Team Read-Write): https://docs.grok.com/grok/connector-management.md
- Grok web custom MCP tunneling (ngrok and Cloudflare Tunnel, Cloudflare quick tunnels no SSE, temporary URLs): https://docs.grok.com/grok/connectors/custom-mcp-tunneling.md

## GitHub Copilot and Visual Studio Code

- GitHub Copilot CLI MCP (user `~/.copilot/mcp-config.json` / `$COPILOT_HOME`, `.mcp.json` and `.github/mcp.json` project files, precedence, folder trust & `GITHUB_COPILOT_PROMPT_MODE_WORKSPACE_MCP`, `copilot mcp add`, `type` values, `.vscode/mcp.json` `servers` incompatibility): https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers
- Configure repository MCP servers for Copilot cloud agent / code review (`mcpServers`, required `type` and `tools`, autonomous tool use warning, `COPILOT_MCP_` env/secret prefix, tools only no resources/prompts, no remote OAuth, **`annotations.readOnlyHint` required by code review**, setup steps): https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers
- Copilot customization cheat sheet (instruction files, skill folders `.github/skills`, `.claude/skills`, `.agents/skills` and home equivalents, MCP locations per surface): https://docs.github.com/en/copilot/reference/customization-cheat-sheet
- Repository custom instructions (`.github/copilot-instructions.md`): https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/customize-copilot/configure-custom-instructions/add-repository-instructions-in-your-ide
- Copilot CLI custom instructions (`AGENTS.md`): https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions
- VS Code MCP getting started (Copilot harness, guided destinations): https://code.visualstudio.com/docs/agent-customization/mcp-servers (redirect/same content as https://code.visualstudio.com/docs/copilot/chat/mcp-servers)
- VS Code MCP configuration reference (native portable `mcpServers` in `~/.copilot/mcp-config.json` or workspace-root `.mcp.json`, `${VAR}` braced syntax, legacy Local harness `servers` format & **February 2027 deprecation** date, forwarding rules, discovery paths for Claude Desktop/Cursor/Windsurf): https://code.visualstudio.com/docs/agents/reference/mcp-configuration

## Other clients

- Devin CLI MCP configuration (dedicated `mcp_config.json` paths since Local 3.6 / v3000.3, scopes user/project/local with default `local`, `devin mcp add`, `disabledTools`, `permissions` `mcp__server__tool` patterns, `${env:VAR}`): https://docs.devin.ai/cli/extensibility/mcp/configuration (markdown: https://docs.devin.ai/cli/extensibility/mcp/configuration.md)
- Devin Local customizations in Devin Desktop (`AGENTS.md` always-on, `.devin/rules`, skills `.devin/skills` / `.agents/skills` / `~/.agents/skills`, MCP scope table, Restricted Mode hook/MCP trust): https://docs.devin.ai/desktop/devin-local/customizations (markdown: https://docs.devin.ai/desktop/devin-local/customizations.md)
- Cascade / Windsurf legacy MCP (`mcp_config.json`, Cortex-managed `~/.config/devin/mcp_config.json` vs `~/.codeium/windsurf/mcp_config.json` discovery file, `serverUrl`/`url` HTTP, `${env:VAR}`): https://docs.devin.ai/windsurf/plugins/cascade/mcp
- Cline MCP configuration (CLI `~/.cline/data/settings/cline_mcp_settings.json` and `CLINE_MCP_SETTINGS_PATH`, IDE Configure MCP Servers UI, `mcpServers` stdio fields `autoApprove`/`disabled`, `type: "streamableHttp"` vs default SSE, `cline mcp` wizard & `cline mcp add ... --yes -- ...`, `cline config mcp --json`): https://docs.cline.bot/mcp/configuring-mcp-servers
- OpenCode MCP servers V2 (`mcp.servers` wrapper, `type: "local"`, single-array `command`, `environment` with `{env:VAR}`, `disabled`, `codemode`, `timeout` defaults startup 30s/catalog 30s/execution 12h, `protocol` `auto`/`legacy`/`2026-07-28` and `server/discover` probe, `<server>_<tool>` naming, MCP `instructions` injection): https://opencode.ai/docs/mcp-servers/
