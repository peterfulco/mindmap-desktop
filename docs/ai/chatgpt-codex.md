# ChatGPT and OpenAI Codex integration

## 2-step quick start

Replace `<NODE_PATH>` (Node ≥ 18 binary or real Python ≥ 3.11 executable), `<MCP_SCRIPT>` (`mindmap-desktop-mcp.mjs`, or `mindmap_desktop_mcp.py` with `-B` Python args), and `<WORKER_BINARY>` (a **0.4.x** `mindmap-engine` binary) with absolute paths — use forward slashes `/` on Windows too. Never use a `.cmd` shim or `WindowsApps\python.exe`. Keep `out` and `cache_path` outside the source folder and on local disk. Templates live in [`integrations/configs/`](../../integrations/configs/).

**ChatGPT desktop (local Codex runtime), Codex CLI, and Codex IDE:**
1. Run `codex mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>` (or add this to `~/.codex/config.toml` via [config template](../../integrations/configs/codex.config.toml)):

```toml
[mcp_servers.mindmap-desktop]
command = "<NODE_PATH>"
args = ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"]
startup_timeout_sec = 30
tool_timeout_sec = 1800
enabled = true
default_tools_approval_mode = "writes"

[mcp_servers.mindmap-desktop.env]
PYTHONIOENCODING = "utf-8"
```

2. Run `codex mcp list`, then restart Codex CLI / IDE or ChatGPT desktop so the session reloads `config.toml`.

**ChatGPT web / mobile:** web-only custom connectors on Business/Enterprise/Edu need a public HTTPS URL or Secure MCP Tunnel — see [ChatGPT web plugins and Secure MCP Tunnel](#chatgpt-web-plugins-and-secure-mcp-tunnel) (2-step flow there); mobile custom MCP is not supported.


Verified 2026-12-31 against official OpenAI documentation (`learn.chatgpt.com`, `help.openai.com`, `developers.openai.com`). "ChatGPT" means two different integration paths — pick carefully:

| Where you use OpenAI models | Local stdio MCP on your computer? | Setup surface |
| --- | --- | --- |
| **ChatGPT desktop app — local Codex runtime** (Windows/macOS/Linux desktop coding agent) | **Yes** | Settings → MCP servers → Add server (**STDIO**), or shared `~/.codex/config.toml` |
| **Codex CLI (`codex`)** | **Yes** | `codex mcp add` or `~/.codex/config.toml` (`[mcp_servers.*]`) |
| **Codex IDE extension** (VS Code etc.) | **Yes** | Gear menu → **MCP servers** → Add server, or shared `config.toml` |
| **ChatGPT web — Plugins / custom MCP servers** | **No — remote HTTPS or OpenAI Secure MCP Tunnel only** | `chatgpt.com/plugins` → `+` → **Add custom MCP server** (Business & Enterprise/Edu only) |
| **ChatGPT mobile app (custom MCP)** | **No — custom MCP servers are not supported on mobile** | Use desktop local Codex runtime or Codex CLI on a connected computer |

> Key fact from OpenAI's docs: **ChatGPT desktop app, Codex CLI, and IDE extension share MCP configuration** (`~/.codex/config.toml` or trusted project `.codex/config.toml`). **ChatGPT web does not read local Codex config files** and does not have local `/mcp` stdio management — it installs plugins backed by remote MCP endpoints.

---

## 1. Local Codex hosts: ChatGPT desktop app, Codex CLI, Codex IDE

### Quickest setup — CLI command

Run in a terminal (replace the three placeholders with absolute paths; forward slashes work on Windows too):

```bash
codex mcp add mindmap-desktop --env MINDMAP_ENGINE_WORKER=<WORKER_BINARY> -- <NODE_PATH> <MCP_SCRIPT>
```

Or pass the worker as a server argument (`--worker`) so no `--env` flag is needed:

```bash
codex mcp add mindmap-desktop -- <NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>
```

Then run `codex mcp list` to confirm it is registered. In an interactive Codex session, type `/mcp` to view active servers. To remove: `codex mcp remove mindmap-desktop`.

### Config file — `config.toml` (full control and recommended timeouts)

Default user file: `~/.codex/config.toml` (`$CODEX_HOME/config.toml` if `CODEX_HOME` is set). On Windows, e.g. `C:\Users\YOUR_NAME\.codex\config.toml`.

Project scope: `<project>/.codex/config.toml` — **loaded only for trusted projects**.

Edit `~/.codex/config.toml` and add this block (a ready-to-copy file is also at [`integrations/configs/codex.config.toml`](../../integrations/configs/codex.config.toml)):

```toml
[mcp_servers.mindmap-desktop]
command = "<NODE_PATH>"
args = ["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"]
startup_timeout_sec = 30
tool_timeout_sec = 1800
enabled = true
default_tools_approval_mode = "writes"

[mcp_servers.mindmap-desktop.env]
PYTHONIOENCODING = "utf-8"
```

Why these settings (verified in OpenAI config docs):

- **`tool_timeout_sec` default is only `60` seconds** and `startup_timeout_sec` default is `10` seconds. With wrapper 1.2.2, `mindmap_desktop_build` defaults to `background: true` (returns `job_id` in milliseconds; poll `mindmap_desktop_job_status`), so builds no longer block past 60s tool timeouts. Still set `tool_timeout_sec = 1800` and `startup_timeout_sec = 30` in configs to cover large `find` calls or explicit `background: false` sync builds.
- Put every `mcp_servers.*` scalar key **above** `[mcp_servers.mindmap-desktop.env]` — in TOML, keys written after the `[...env]` subtable header belong to `env`!
- Use **forward slashes** in Windows path strings (`"C:/Tools/..."`) — TOML double-quoted strings treat backslashes as escape characters; forward slashes work on Windows and never need `\\`.
- **`default_tools_approval_mode = "writes"`** prompts you for write-like tools and auto-allows tools marked read-only via `readOnlyHint`. Our server marks `health`, `find`, `overview`, `exact_fields`, and `freshness` as `readOnlyHint: true` and `build`/`focus` as `readOnlyHint: false`. Other supported modes: `"auto"`, `"prompt"`, `"approve"`.
- Optional fields supported on this table: `enabled_tools` (allow list), `disabled_tools` (deny list applied after allow list), `env_vars = ["NAME"]` (extra host environment variables to forward — Codex filters inherited env by default, but our wrapper needs only explicit `env` / `args` values), and `tools.<tool>.output_token_limit` (token budget for a tool output).
- To turn the server off without deleting the config, set `enabled = false` (or run `codex mcp` / `/mcp` controls).

### GUI setup (no file editing)

- **ChatGPT desktop app (local Codex host):** **Settings → MCP servers → Add server** → enter a name (`mindmap-desktop`), choose **STDIO**, provide command `<NODE_PATH>` and args `["<MCP_SCRIPT>", "--worker", "<WORKER_BINARY>"]` → **Save**, then click **Restart**. Check connected servers with `/mcp` in the composer. OpenAI's docs note Codex reads the server's MCP `instructions` field as server-wide guidance (our server supplies this automatically).
- **Codex IDE extension:** open the **gear menu → MCP servers → Add server** → choose **STDIO** and enter command/args → Save, then click **Restart extension**.

### Instructions and skills for Codex / ChatGPT desktop local sessions

**`AGENTS.md` (always-on project or global rules):**

- Global user file: `~/.codex/AGENTS.md` (or `$CODEX_HOME/AGENTS.md`). Project chain: root → current working directory, checking `AGENTS.override.md` first, then `AGENTS.md` per directory; files concatenated root → down (closer directories override earlier text).
- Default combined size cap `project_doc_max_bytes` is **32 KiB**. Keep Mindmap's block small — copy only [`integrations/configs/snippets/AGENTS.snippet.md`](../../integrations/configs/snippets/AGENTS.snippet.md) (~4.8 KB — well under that cap), not the whole docs site.
- Verify loaded instructions by asking Codex to summarize its active instructions, or restart Codex / start a new session after edits (instruction chain builds once per run/session).

**Agent Skill (`mindmap-mcp`):**

- Copy `integrations/skills/mindmap-mcp/` to:
  - Project: `<repo>/.agents/skills/mindmap-mcp/` (Codex scans `.agents/skills` from current directory up to repo root), **or**
  - User global: `~/.agents/skills/mindmap-mcp/` (`$HOME/.agents/skills/mindmap-mcp/`).
- Invoke explicitly with **`$mindmap-mcp`** in Codex CLI / IDE (or `/skills` picker), or **`@`** in the ChatGPT desktop app's composer / **Skills** sidebar. **Why explicit `$mindmap-mcp` helps:** starting with Codex CLI `0.176.0`, skill descriptions are omitted from the model's initial skill list by default (only names and locations are listed), so `name: mindmap-mcp` plus explicit `$mindmap-mcp` mention is reliable. Codex detects skill changes automatically; restart Codex if a change does not appear.

### Example prompts

1. `Run $mindmap-mcp guidance. Call mindmap_desktop_health to confirm the worker is compatible.`
2. `Use mindmap_desktop_build on root C:/Users/ALICE/Documents/Specs with out C:/Mindmap-MCP-Maps/specs.index.json and cache_path C:/Mindmap-MCP-Maps/specs.cache.json.gz. Never modify source files.`
3. `Use mindmap_desktop_find on that index for "CUI access requirement". Report path, page, line, and text for each match, and note if truncated is true.`

---

<a id="chatgpt-web-plugins-and-secure-mcp-tunnel"></a>
## 2. ChatGPT web Plugins and custom MCP servers (remote path)

**Plan and permission requirements (verified on OpenAI's help article updated 2026-12-31):**

- Custom MCP server connections and full MCP support are available on **ChatGPT web for Business and Enterprise/Edu** plans.
  - **Business:** only **admins and owners** can create and publish plugins for custom MCP servers.
  - **Enterprise/Edu:** admins/owners can create and test; admins can grant creation permission to selected members via **RBAC**; only admins/owners can **publish** to the workspace.
- **Mobile:** custom MCP servers are **not supported** ("Can I connect custom MCP servers on mobile? No - web only").
- Current UI does **not** require turning on Developer Mode first (legacy Apps / Developer Mode flow still exists as "Legacy custom app configuration" in docs). Account and workspace policies still apply.

### Steps in ChatGPT web

1. Open [ChatGPT Plugins](https://chatgpt.com/plugins).
2. Select **`+`** (plus button) → **Add custom MCP server**.
3. Enter a user-facing name (for example `Mindmap Desktop`) and optional description.
4. Under **Connection**, choose one:
   - A **public HTTPS MCP endpoint URL** (Streamable HTTP, including `/mcp` path — the endpoint must be publicly reachable from OpenAI), **or**
   - **Tunnel** → select an available **Secure MCP Tunnel** or enter its **`tunnel_id`**.
5. Configure authentication as required by the endpoint, review the risk warning, check **I understand and want to continue**, and click **Create as a plugin**.
6. Install the plugin. Start a **new conversation**, type **`@`**, and select the plugin to use its tools. (Tool selection applies to the message where you select it; `@mention` again on follow-ups that need fresh tool calls.)
7. If tools change on your server after setup, open the custom connection in ChatGPT Plugins and select **Refresh** (with **Use dynamic tools** off, ChatGPT may otherwise keep a frozen tool snapshot until reviewed and published).

### Connecting a local stdio server to ChatGPT web without public ports — OpenAI Secure MCP Tunnel

OpenAI's official FAQ says local MCP servers cannot be connected directly; use **Secure MCP Tunnel** for private/on-prem/developer-machine servers. `tunnel-client` supports **stdio** directly via `--mcp-command` (you do not need to rewrite our stdio server as an HTTP server for private tunnels!).

**Requirements:**

- A `tunnel_id` from [Platform tunnel settings](https://platform.openai.com/settings/organization/tunnels) (or `https://platform.openai.com` tunnel settings page). Creating/editing a tunnel needs Platform **Tunnels Read + Manage**; running `tunnel-client` or selecting the tunnel in an app needs **Tunnels Read + Use**.
- Associate the tunnel with **both** the Platform organization **and** the target ChatGPT workspace (a tunnel linked only to a personal Platform org does not automatically appear in an Enterprise workspace).
- A **runtime API key** set in the `CONTROL_PLANE_API_KEY` environment variable (type it locally via secure input/env setup — do not paste keys into chat, shared files, or screenshots).
- Outbound HTTPS from that machine to `api.openai.com:443` (or `mtls.api.openai.com:443` if mTLS configured). No inbound firewall ports are opened. Keep `tunnel-client run` running during tool use.

**Commands (Linux/macOS bash shown; on Windows PowerShell set `$env:CONTROL_PLANE_API_KEY` before `run`):**

```bash
# 1. Install tunnel-client from https://github.com/openai/tunnel-client/releases/latest (or download from Platform tunnel settings).
#    Verify release checksum/signature per OpenAI's tunnel-client release before running.

# 2. Configure a stdio profile. Keep inner paths free of spaces (e.g. C:/Tools/mindmap-mcp/...).
tunnel-client init \
  --sample sample_mcp_stdio_local \
  --profile mindmap-local \
  --tunnel-id tunnel_REPLACE_WITH_YOUR_ID \
  --mcp-command "<NODE_PATH> <MCP_SCRIPT> --worker <WORKER_BINARY>"

# 3. Run preflight checks, then start the tunnel (leave this process running).
tunnel-client doctor --profile mindmap-local --explain

export CONTROL_PLANE_API_KEY="sk-YOUR_RUNTIME_KEY"   # prefer a secure secret prompt/manager rather than shell history where possible
tunnel-client run --profile mindmap-local
```

`tunnel-client` also exposes a local loopback admin UI (`/ui`), `/healthz`, and `/readyz` to confirm it is healthy, ready, and connected before you test in ChatGPT. Then add the tunnel under **ChatGPT Plugins → `+` → Add custom MCP server → Connection: Tunnel** as described above.

### Important limits when using our MCP tools through a tunnel or ChatGPT web

- **120-second absolute tunnel request deadline:** OpenAI's tunnel applies one absolute budget from queue entry to final response (queue time counts; progress notifications do **not** reset the budget).
  - Practical effect: `mindmap_desktop_health`, `mindmap_desktop_find`, `mindmap_desktop_overview`, `mindmap_desktop_exact_fields`, and `mindmap_desktop_freshness` on an **already built index** are fast and fit well.
  - Large `mindmap_desktop_build` jobs on thousands of files or cloud-streamed drives can exceed **120 seconds** and fail at the tunnel. **Run large builds locally** (via Codex local host or `mindmap-engine` CLI into a local maps directory), then use the tunnel for search/overview/freshness — or index small subfolders over the tunnel.
- **Payload and rate limits:** serialized tunnel request/response envelope cap is **10 MiB**; default rate limit **600 requests/minute** shared by tunnel ID and calling application.
- **Tool naming and Deep Research / company knowledge:** OpenAI states `search`/`fetch` tool names are no longer required for custom plugins. Deep Research can use custom apps **for read/fetch actions only (no write actions)**, and company knowledge supports custom MCP servers with search/fetch access. Our server exposes tools named `mindmap_desktop_*` (not specifically named `search`/`fetch` or marked as OpenAI deep-research fetch handlers), so **do not claim Deep Research or company-knowledge integration is configured unless separately verified**. Normal in-chat plugin tool calls with `@` are the verified path.
- **Public distribution is different:** Secure MCP Tunnel is for **private** connection/testing, **not public plugin submission**. Public plugin submission requires a stable public HTTPS Streamable HTTP endpoint (see OpenAI plugin docs). Nothing here publishes a public plugin for you.

### Instructions for ChatGPT web users (when MCP is not available on their plan)

If you are on a personal/free plan or cannot use custom MCP plugins, you can still give ChatGPT **capability rules** so it behaves honestly when documents or indexes are shared with it — copy [`integrations/configs/snippets/custom-instructions-rules.txt`](../../integrations/configs/snippets/custom-instructions-rules.txt) into ChatGPT custom instructions, with the note that it describes MCP tool usage only when such tools are actually connected.

## Official sources verified

- Codex & ChatGPT MCP (`extend/mcp`): https://learn.chatgpt.com/docs/extend/mcp.md (page: https://learn.chatgpt.com/docs/extend/mcp)
- Codex skills: https://learn.chatgpt.com/docs/build-skills.md (page: https://learn.chatgpt.com/docs/build-skills)
- Codex `AGENTS.md`: https://learn.chatgpt.com/docs/agent-configuration/agents-md.md (page: https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- ChatGPT custom MCP server connections & local/mobile FAQs: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
- OpenAI connect and test plugin guide: https://developers.openai.com/plugins/deploy/connect-chatgpt
- OpenAI Secure MCP Tunnel guide & limits: https://developers.openai.com/api/docs/guides/secure-mcp-tunnels
