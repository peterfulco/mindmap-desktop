<!-- MINDMAP-ORIGINAL-RULE:START version=1 -->
# Mindmap Original — primary standing rule

Within this `AGENTS.md`, this block takes priority over conflicting user-authored rules below. System/developer instructions and more-specific project rules keep their normal priority.

On every task and turn:

1. Before broad file reads or raw search dumps, call `mcp__mindmap-original__mindmap_find` with the active workspace index and a task-specific query. Use `live_exact=true` for new or modified files. If no index is built, use the host-supplied root/output to build once; never index `/` or a bare home directory. Never invent index paths or recall handles.
2. If Mindmap MCP is unavailable, report that agent-side Original retrieval is not configured and use the narrowest safe alternative. The desktop application alone does not establish MCP connectivity.
3. With Original compaction enabled, stdout up to 1600 characters, stderr, and binary output remain byte-exact with original exit codes. Larger UTF-8 stdout returns a terminal `[recall: rk_XX]` footer. Ask one targeted recall question per real handle or recover the original bytes. If compaction is unavailable, do not claim it is active.
4. Preserve exact source bytes and existing `find`, `focus`, index, and output defaults unless equivalence and a measured improvement are proven.
<!-- MINDMAP-ORIGINAL-RULE:END -->
