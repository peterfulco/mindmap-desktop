---
name: mindmap-original
description: Use when Mindmap Desktop customers request agent-side Original retrieval, exact recall, or primary AGENTS.md setup
type: prompt
disableModelInvocation: true
---

# Mindmap Original

## Overview

Install and apply Mindmap Original's portable standing rule. Mindmap Desktop provides the application; agent-side retrieval also requires a configured `mindmap-original` MCP server.

## First invocation

1. Read `${KIMI_SKILL_DIR}/STANDING-RULE.md` and the applicable instructions.
2. Identify the user-approved `AGENTS.md`. Ask before editing when no target was authorized. Use a project file for project-specific behavior or the user file for all projects; target the project file when its older rules conflict.
3. Read the target. Replace every existing `MINDMAP-ORIGINAL-RULE` managed block with the supplied current block, then place exactly one block before all existing content. Preserve every byte outside managed blocks, including line endings and final-newline state.
4. Verify the block's scoped-precedence sentence, one START/END pair, top placement, and byte-for-byte preservation outside the managed block. Report the edited path and runtime limits.

The block takes priority over conflicting user-authored rules below it in that file. System/developer instructions and more-specific project rules keep their normal priority. Do not edit MCP configuration or other files without authorization.

## Every task and turn

Follow the installed standing rule. Use the active index supplied by the host; never copy machine-specific indexes or handles into a customer setup. Check `/mcp` when availability is unclear. If Original MCP or compaction is unavailable, say so and use the narrowest safe alternative. Mindmap Desktop installation alone does not establish MCP connectivity.

## Quick reference

- Install: place `SKILL.md` and `STANDING-RULE.md` together in `~/.agents/skills/mindmap-original/`; on Windows use `%USERPROFILE%\.agents\skills\mindmap-original\`.
- Invoke: `/skill:mindmap-original`.
- Check tools: `/mcp`.
- Add a trusted server: `/mcp-config`.
- Remove: delete the managed block and skill folder; other rules remain intact.

## Failure patterns

| Rationalization | Required behavior |
| --- | --- |
| "First position resolves every conflict." | Keep the explicit scoped-precedence sentence and resolve file scope correctly. |
| "Preservation means leaving ambiguity." | Preserve old bytes while making the managed block's priority explicit. |
| "Desktop installed means Original is active." | Check MCP and report missing configuration honestly. |
| "Setup can silently change everything." | Edit only the approved AGENTS.md and preserve all unmanaged content. |
