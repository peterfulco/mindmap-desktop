"""Mindmap Desktop MCP stdio server backed by the bundled frozen mindmap-engine worker (1.2.2).

Runs pure Python stdlib (Python >= 3.11). PDF/DOCX (plus XLSX/HTML on hotfix worker) extraction, exact search,
freshness, and PNG focus run inside mindmap-engine (which embeds Python, pypdf, cryptography, and Pillow).
"""
from __future__ import annotations

import sys
import tempfile

sys.dont_write_bytecode = True

import argparse
import ctypes
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import signal
import subprocess
import threading
import time

CONTRACT = json.loads("{\"serverName\": \"mindmap-desktop-mcp\", \"version\": \"1.2.2\", \"customerFixFeatures\": [\"unreadable-file-skip\", \"utf8-stdio\", \"exclude-filters\", \"office-web-extraction\", \"lock-timeout\"], \"instructions\": \"Mindmap Desktop local retrieval via engine worker (wrapper 1.2.2). Source files are read-only and never modified. Always keep out (index) and cache_path outside source root and outside cloud-sync folders like Google Drive H: (use local disk such as C:/Mindmap-MCP-Maps or ~/Mindmap-MCP-Maps; cache_path must be outside root). Workflow: 1) call mindmap_desktop_health once (check features_ok for base 0.4.x support and customer_fixes_ok for hotfix features). 2) mindmap_desktop_build runs in BACKGROUND by default (background=true) and returns job_id immediately so hosts with ~60s tool timeouts do not disconnect; poll mindmap_desktop_job_status with job_id until status is 'complete' (pass background=false only for small folders to get result directly). On Google Drive or large folders, pass exclude_extensions such as ['.zip', '.gsheet', '.gdoc'] and exclude_dirs (relative folder paths from root) to skip downloading huge ZIPs or Drive shortcuts; excluded extensions are skipped before opening files. Do not start a second build for the same root+out while one is running: build deduplicates and returns already_running=true with the existing job_id; lock_timeout_seconds queues builds on the same drive lock. Use mindmap_desktop_job_cancel to stop a running job cleanly (POSIX worker group gets SIGTERM grace then SIGKILL escalation; Windows taskkill /T /F; last good index preserved). 3) mindmap_desktop_find on index (= job index_path) does case-insensitive literal substring search per line and skips files whose current SHA-256 differs from build, so edits need a rebuild to be found. Run mindmap_desktop_freshness with root and cache_path to check for changes. No OCR: image-only scanned PDFs and image/drawing files return no text matches. Text-layer PDF and DOCX and (on hotfix worker) .xlsx and .html text are searchable with --extract-documents; AES-encrypted PDFs open only when they have an empty user password and hotfix worker bundles cryptography; non-empty-password PDFs are skipped with a password note. PDF matches give page (1-based physical page) and page-relative line, plus page_label when PDF page labels differ (on updated hotfix worker); DOCX/XLSX/HTML give line only. Unreadable files (for example Google Drive .gsheet shortcuts raising EINVAL) are skipped on hotfix worker instead of aborting the build (check skipped_unreadable_count and extraction_failed_examples). mindmap_desktop_exact_fields supports only REQUIREMENT_CODE (1-100 unique IDs matching [A-Za-z0-9_-]{1,128}) and returns fallback=true on missing, duplicate, or conflicting evidence: treat fallback=true as abstention, never guess. focus PNG is visual only; find lines are authoritative. Background jobs survive MCP client disconnect/restart and have NO default wall-clock timeout (omit timeout_seconds for large or slow-drive builds; poll job_status progress and use job_cancel to stop; pass timeout_seconds only to set an explicit hard cap). This MCP server does not provide Bash output compaction. On cloud-hosted agents or remote HTTP connectors, source files and worker must exist in that remote environment, not on a laptop. On updated hotfix worker PDF extraction repairs fused word spaces on low-space pages when verified safe and flags suspect font glyph encoding in overview.extraction_warning_documents (advisory; OCR advised for those pages, which wrapper itself does not run). overview also adds conditional fields when present: extraction_failed_documents, extraction_warning_documents, skipped_unreadable_files, excluded_dirs, excluded_extensions. binary_documents mixes non-text formats, no-OCR scans, and extraction failures; read those breakdown fields for why.\", \"tools\": {\"mindmap_desktop_health\": {\"description\": \"Verify the Mindmap engine worker connection, worker SHA-256, base 0.4.x compatibility (features_ok), and customer hotfix capabilities (customer_fixes_ok: UTF-8 stdio, EINVAL/unreadable skip, AES/exclusions/xlsx/html/lock-timeout worker features).\", \"properties\": {}, \"required\": [], \"annotations\": {\"title\": \"Check Mindmap worker health\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_build\": {\"description\": \"Build a Mindmap index with text extraction enabled (PDF/DOCX plus XLSX/HTML on hotfix worker). BACKGROUND by default (background=true): returns job_id immediately to avoid ~60s Claude/MCP host timeouts; poll mindmap_desktop_job_status until complete. NO default wall-clock timeout kills long builds; pass timeout_seconds only if you explicitly want a hard time cap. Use background=false only for small folders. Background mode starts mindmap-engine directly without a separate supervisor process. out and cache_path must be outside root and on local disk. Use exclude_extensions (e.g. ['.zip', '.gsheet']) and exclude_dirs (relative folder paths) to avoid downloading big ZIPs or hitting Drive shortcut errors. On updated hotfix worker overview includes excluded_dirs/excluded_extensions and conditional extraction_failed_documents / extraction_warning_documents / skipped_unreadable_files when non-zero. Unreadable non-permission files are skipped on hotfix worker (skipped_unreadable_count in result).\", \"properties\": {\"root\": {\"type\": \"string\", \"description\": \"Source folder to index (read-only; never modified). Pick a specific folder, not a whole drive root containing app caches.\"}, \"out\": {\"type\": \"string\", \"description\": \"Index JSON output file path; MUST be outside source root. Parent folders are created.\"}, \"cache_path\": {\"type\": \"string\", \"description\": \"Optional build cache .json.gz file path; MUST be outside source root. Put on local disk (not H:/cloud sync folder). Required by engine for mindmap_desktop_freshness.\"}, \"background\": {\"type\": \"boolean\", \"description\": \"Run build in background and return job_id immediately (default true; avoids Claude Desktop ~60s MCP timeout). Pass false for synchronous small builds. Background mode starts mindmap-engine directly without a separate supervisor process.\"}, \"exclude_dirs\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"description\": \"Optional relative directory paths from root to skip entirely (e.g. ['BANKING', 'Archive/Old']). Requires exclude-filters worker feature.\"}, \"exclude_extensions\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"description\": \"Optional file extensions to skip BEFORE opening/hashing files (e.g. ['.zip', '.gsheet', '.gdoc'] or ['zip']). Saves cloud-drive download time. Requires exclude-filters worker feature.\"}, \"lock_timeout_seconds\": {\"type\": \"integer\", \"minimum\": 0, \"maximum\": 14400, \"description\": \"Max seconds to wait for another build's filesystem/drive lock (lock wait only, not build runtime cap; default 1800 for background jobs to queue politely on shared drives like H:, 0 for sync builds unless given).\"}, \"timeout_seconds\": {\"type\": \"integer\", \"minimum\": 30, \"description\": \"Optional hard wall-clock cap on build runtime in seconds (graceful SIGTERM then SIGKILL on POSIX). Omit for NO wall-clock timeout (default for long builds on slow drives).\"}}, \"required\": [\"root\", \"out\"], \"annotations\": {\"title\": \"Build Mindmap index (background default, PDF/DOCX/XLSX/HTML enabled)\", \"readOnlyHint\": false, \"destructiveHint\": false, \"openWorldHint\": false}}, \"mindmap_desktop_job_status\": {\"description\": \"Check status and live progress of a background build job from mindmap_desktop_build. Returns status ('running', 'complete', 'failed', 'timeout', 'cancelled'), progress (phase, processed, total, percent, eta_seconds), index_path/index_ready when complete, and error when failed. Jobs survive MCP server restart (persisted in local jobs folder).\", \"properties\": {\"job_id\": {\"type\": \"string\", \"pattern\": \"^[A-Za-z0-9_-]{1,64}$\", \"description\": \"Job ID returned by mindmap_desktop_build (for example job_1735689600123_ab12cd34).\"}}, \"required\": [\"job_id\"], \"annotations\": {\"title\": \"Get background build status and progress\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_job_cancel\": {\"description\": \"Stop a running background build job cleanly. On POSIX sends SIGTERM to worker process group with bounded grace then escalates to SIGKILL; on Windows uses taskkill /PID /T /F. Never modifies source files; atomic index save preserves any previously completed index at out. Idempotent: cancelling an already finished job reports its status without killing anything.\", \"properties\": {\"job_id\": {\"type\": \"string\", \"pattern\": \"^[A-Za-z0-9_-]{1,64}$\", \"description\": \"Job ID returned by mindmap_desktop_build.\"}}, \"required\": [\"job_id\"], \"annotations\": {\"title\": \"Cancel background build job cleanly\", \"readOnlyHint\": false, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_find\": {\"description\": \"Exact text search over a built Mindmap index (case-insensitive literal substring per line; live SHA-256 verified; changed/missing/unreadable/unextractable files skipped). Returns path, line, text, and for PDFs page (1-based physical page) and page-relative line, plus page_label on updated hotfix worker when PDF page labels differ. Rebuild after source edits to find new/changed lines.\", \"properties\": {\"index\": {\"type\": \"string\", \"description\": \"Path to the index JSON produced by mindmap_desktop_build (or job index_path when status is complete).\"}, \"text\": {\"type\": \"string\", \"description\": \"Text substring to find (case-insensitive literal match; Unicode text supported over UTF-8 stdio).\"}, \"limit\": {\"type\": \"integer\", \"minimum\": 1, \"maximum\": 1000, \"description\": \"Maximum matches returned (default 50; count reports total matches).\"}}, \"required\": [\"index\", \"text\"], \"annotations\": {\"title\": \"Find exact text (SHA-256 verified)\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_overview\": {\"description\": \"Summarize total files (documents), text-searchable files (readable_documents), non-text/unreadable files (binary_documents), and extensions (snapshot as built). Also includes when non-zero/present: extraction_failed_documents, extraction_warning_documents (suspect font glyph encoding - OCR advised), skipped_unreadable_files, excluded_dirs, excluded_extensions.\", \"properties\": {\"index\": {\"type\": \"string\"}}, \"required\": [\"index\"], \"annotations\": {\"title\": \"Summarize index overview\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_exact_fields\": {\"description\": \"Return verified REQUIREMENT_CODE answers with source locators; abstains (fallback=true) when an ID maps to missing, duplicate, or conflicting values. Only REQUIREMENT_CODE is supported.\", \"properties\": {\"index\": {\"type\": \"string\"}, \"project_ids\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}, \"minItems\": 1, \"maxItems\": 100, \"description\": \"1 to 100 unique IDs matching ^[A-Za-z0-9_-]{1,128}$\"}, \"field\": {\"type\": \"string\", \"description\": \"Field name. Only \\\"REQUIREMENT_CODE\\\" is supported by the engine (default REQUIREMENT_CODE).\"}}, \"required\": [\"index\", \"project_ids\"], \"annotations\": {\"title\": \"Extract verified REQUIREMENT_CODE values\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_freshness\": {\"description\": \"Exact SHA-256 freshness check comparing current source files against a retained build cache without rebuilding. Requires cache_path from a build that used cache_path; automatically honors the build's exclude_dirs/exclude_extensions and reports unreadable files in issues with status 'incomplete' instead of crashing.\", \"properties\": {\"root\": {\"type\": \"string\"}, \"cache_path\": {\"type\": \"string\", \"description\": \"Cache .json.gz path passed as cache_path during mindmap_desktop_build.\"}, \"previous_root\": {\"type\": \"string\", \"description\": \"Optional prior source path when source moved (passed as --cache-root).\"}, \"limit\": {\"type\": \"integer\", \"minimum\": 0, \"maximum\": 1000}}, \"required\": [\"root\", \"cache_path\"], \"annotations\": {\"title\": \"Check exact SHA-256 freshness\", \"readOnlyHint\": true, \"destructiveHint\": false, \"idempotentHint\": true, \"openWorldHint\": false}}, \"mindmap_desktop_focus\": {\"description\": \"Render a budgeted focus PNG from an index using Pillow embedded in the engine worker (visual view only; exact lines from mindmap_desktop_find are authoritative).\", \"properties\": {\"index\": {\"type\": \"string\"}, \"task\": {\"type\": \"string\"}, \"out\": {\"type\": \"string\", \"description\": \"Output PNG file path outside source folder.\"}}, \"required\": [\"index\", \"task\", \"out\"], \"annotations\": {\"title\": \"Render focus PNG\", \"readOnlyHint\": false, \"destructiveHint\": false, \"openWorldHint\": false}}}}")
_SUPERVISOR_SRC = "import json\nimport os\nimport signal\nimport subprocess\nimport sys\nimport time\n\nsys.dont_write_bytecode = True\n\nCREATE_NO_WINDOW = 0x08000000\nspec = json.loads(sys.argv[1])\njob_dir = spec[\"job_dir\"]\njob_json = spec[\"job_json\"]\nprogress_path = spec[\"progress_path\"]\nstdout_log = os.path.join(job_dir, \"worker-stdout.log\")\nstderr_log = os.path.join(job_dir, \"worker-stderr.log\")\ntimeout_raw = spec.get(\"timeout_seconds\")\ntry:\n    timeout_val = float(timeout_raw) if timeout_raw is not None else 0.0\nexcept (TypeError, ValueError):\n    timeout_val = 0.0\ntimeout_s = timeout_val if timeout_val > 0 else None\nis_win = os.name == \"nt\"\n\nstate = {\"finished\": False, \"cancelling\": False, \"cancelled\": False, \"timed_out\": False, \"proc\": None}\n\n\ndef now_sec():\n    return time.time()\n\n\ndef read_job():\n    try:\n        with open(job_json, \"r\", encoding=\"utf-8\") as f:\n            data = json.load(f)\n            return data if isinstance(data, dict) else {}\n    except Exception:\n        return {}\n\n\ndef write_job_patch(patch):\n    cur = read_job()\n    cur.update(patch)\n    cur[\"updated_unix\"] = now_sec()\n    if cur.get(\"job_id\") is None:\n        cur[\"job_id\"] = spec[\"job_id\"]\n    if cur.get(\"started_unix\") is None:\n        cur[\"started_unix\"] = now_sec()\n    tmp = job_json + \".tmp-\" + str(os.getpid())\n    for _ in range(6):\n        try:\n            with open(tmp, \"w\", encoding=\"utf-8\", newline=\"\\n\") as f:\n                f.write(json.dumps(cur, ensure_ascii=False))\n                f.flush()\n            os.replace(tmp, job_json)\n            return\n        except OSError:\n            time.sleep(0.025)\n    try:\n        os.unlink(tmp)\n    except OSError:\n        pass\n\n\ndef read_tail(path, max_bytes):\n    try:\n        size = os.path.getsize(path)\n        with open(path, \"rb\") as f:\n            f.seek(max(0, size - max_bytes))\n            return f.read(max_bytes).decode(\"utf-8\", errors=\"replace\")\n    except OSError:\n        return \"\"\n\n\ndef kill_proc_tree(proc):\n    if proc is None or proc.pid is None:\n        return\n    if is_win:\n        try:\n            subprocess.run(\n                [\"taskkill\", \"/PID\", str(proc.pid), \"/T\", \"/F\"],\n                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,\n                timeout=15, creationflags=CREATE_NO_WINDOW,\n            )\n        except Exception:\n            pass\n    else:\n        try:\n            os.killpg(proc.pid, signal.SIGKILL)\n        except OSError:\n            pass\n    try:\n        proc.kill()\n    except OSError:\n        pass\n\n\ndef terminate_proc_tree(proc, grace_s=1.8):\n    if proc is None or proc.pid is None:\n        return\n    if is_win:\n        kill_proc_tree(proc)\n        return\n    try:\n        os.killpg(proc.pid, signal.SIGTERM)\n    except OSError:\n        try:\n            proc.terminate()\n        except OSError:\n            pass\n    deadline = time.monotonic() + grace_s\n    while time.monotonic() < deadline:\n        if proc.poll() is not None:\n            time.sleep(0.15)\n            break\n        time.sleep(0.04)\n    kill_proc_tree(proc)\n    try:\n        proc.wait(timeout=5)\n    except Exception:\n        pass\n\n\ndef write_cancelled_terminal():\n    cur = read_job()\n    write_job_patch({\n        \"status\": \"cancelled\",\n        \"finished_unix\": cur.get(\"finished_unix\") or now_sec(),\n        \"error\": \"Cancelled by user via mindmap_desktop_job_cancel\",\n    })\n\n\ndef on_cancel_signal(_signum, _frame):\n    if state[\"finished\"] or state[\"cancelling\"]:\n        return\n    state[\"cancelling\"] = True\n    state[\"cancelled\"] = True\n    terminate_proc_tree(state[\"proc\"])\n    write_cancelled_terminal()\n    os._exit(0)\n\n\nsignal.signal(signal.SIGTERM, on_cancel_signal)\nsignal.signal(signal.SIGINT, on_cancel_signal)\n\nwrite_job_patch({\"status\": \"running\", \"pid\": os.getpid(), \"error\": None})\n\nworker = str(spec[\"worker\"])\nargs = [str(a) for a in spec[\"args\"]] + [\"--progress-file\", progress_path]\nenv = dict(os.environ)\nenv[\"PYTHONIOENCODING\"] = \"utf-8\"\nenv[\"PYTHONUTF8\"] = \"1\"\ncreationflags = CREATE_NO_WINDOW if is_win else 0\n\nproc = None\ntry:\n    with open(stdout_log, \"wb\") as out_f, open(stderr_log, \"wb\") as err_f:\n        proc = subprocess.Popen(\n            [worker] + args,\n            cwd=job_dir if job_dir and os.path.isdir(job_dir) else None,\n            stdin=subprocess.DEVNULL,\n            stdout=out_f,\n            stderr=err_f,\n            env=env,\n            creationflags=creationflags,\n            start_new_session=not is_win,\n        )\n        state[\"proc\"] = proc\n        write_job_patch({\"worker_pid\": proc.pid, \"status\": \"running\"})\n        try:\n            proc.wait(timeout=timeout_s)\n        except subprocess.TimeoutExpired:\n            state[\"cancelling\"] = True\n            state[\"timed_out\"] = True\n            terminate_proc_tree(proc)\n            try:\n                proc.wait(timeout=15)\n            except Exception:\n                pass\nexcept Exception as exc:\n    if proc is None:\n        state[\"finished\"] = True\n        write_job_patch({\n            \"status\": \"failed\",\n            \"finished_unix\": now_sec(),\n            \"error\": \"Failed to spawn worker: \" + str(exc)[:1500],\n        })\n        sys.exit(0)\n    state[\"finished\"] = True\n    write_job_patch({\n        \"status\": \"failed\",\n        \"finished_unix\": now_sec(),\n        \"error\": \"Job runner error: \" + str(exc)[:1500],\n    })\n    sys.exit(0)\n\nstate[\"finished\"] = True\ncur = read_job()\nif state[\"cancelled\"] or cur.get(\"cancel_requested\") or cur.get(\"status\") == \"cancelled\":\n    write_cancelled_terminal()\n    sys.exit(0)\n\nif state[\"timed_out\"]:\n    write_job_patch({\n        \"status\": \"timeout\",\n        \"finished_unix\": now_sec(),\n        \"error\": f\"mindmap-engine timed out after {round(timeout_s if timeout_s is not None else 0)}s and was terminated\",\n        \"returncode\": proc.returncode,\n    })\n    sys.exit(0)\n\nout = read_tail(stdout_log, 4 * 1024 * 1024)\nerr = read_tail(stderr_log, 32768)\nparsed = None\nfor line in reversed(out.splitlines()):\n    s = line.strip()\n    if s.startswith(\"{\"):\n        try:\n            cand = json.loads(s)\n            if isinstance(cand, dict):\n                parsed = cand\n                break\n        except ValueError:\n            pass\n\ncode = proc.returncode\nif parsed and parsed.get(\"ok\") and code == 0:\n    write_job_patch({\"status\": \"complete\", \"result\": parsed.get(\"result\"), \"returncode\": 0, \"finished_unix\": now_sec(), \"error\": None})\nelse:\n    msg = (parsed.get(\"error\") if isinstance(parsed, dict) else None) or err.strip()[-1000:] or f\"mindmap-engine exited with code {code}\"\n    write_job_patch({\"status\": \"failed\", \"finished_unix\": now_sec(), \"error\": str(msg)[:2000], \"returncode\": code})\n"

SERVER_NAME = CONTRACT["serverName"]
SERVER_VERSION = CONTRACT["version"]
SERVER_INSTRUCTIONS = CONTRACT["instructions"]
CUSTOMER_FIX_FEATURES = CONTRACT["customerFixFeatures"]
TOOLS = CONTRACT["tools"]

SUPPORTED_PROTOCOLS = frozenset({"2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"})
DEFAULT_PROTOCOL_VERSION = "2025-06-18"
ENGINE_PROTOCOL_VERSION = 1
CREATE_NO_WINDOW = 0x08000000
CREATE_NEW_PROCESS_GROUP = 0x00000200
MAX_INDEX_BYTES_FOR_NODE_LISTING = 32 * 1024 * 1024
MAX_EXAMPLES = 50

TYPES = {"string": str, "boolean": bool, "integer": int, "number": (int, float), "array": list}
_CLI_WORKER = None
_ACTIVE_PROCS = set()
_PROCS_LOCK = threading.Lock()
_BG_PROCS = {}
_BG_TIMERS = {}


def _read_log_tail(path, max_bytes):
    try:
        size = os.path.getsize(path)
        with open(path, "rb") as f:
            f.seek(max(0, size - max_bytes))
            return f.read(max_bytes).decode("utf-8", errors="replace")
    except OSError:
        return ""


def _parse_last_json_object(text):
    for line in reversed(str(text or "").splitlines()):
        s = line.strip()
        if not s.startswith("{"):
            continue
        try:
            cand = json.loads(s)
            if isinstance(cand, dict):
                return cand
        except ValueError:
            pass
    return None


def _kill_direct_bg_hard(work_pid):
    try:
        p = int(work_pid)
    except (TypeError, ValueError):
        return
    if p <= 0:
        return
    if _is_windows():
        try:
            subprocess.run(
                ["taskkill", "/PID", str(p), "/T", "/F"],
                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=15, creationflags=CREATE_NO_WINDOW,
            )
        except Exception:
            pass
    else:
        try:
            os.killpg(p, signal.SIGKILL)
        except OSError:
            pass
        try:
            os.kill(p, signal.SIGKILL)
        except OSError:
            pass


def _sigterm_direct_bg_group(work_pid):
    try:
        p = int(work_pid)
    except (TypeError, ValueError):
        return
    if p <= 0:
        return
    try:
        os.killpg(p, signal.SIGTERM)
    except OSError:
        try:
            os.kill(p, signal.SIGTERM)
        except OSError:
            pass


def _start_direct_timeout_grace(job_id, work_pid):
    if _is_windows():
        _kill_direct_bg_hard(work_pid)
        return
    _sigterm_direct_bg_group(work_pid)
    def _escalate():
        cur = _read_job_json(str(Path(_jobs_root()) / str(job_id) / "job.json"), 0) or {}
        if cur.get("status") == "running":
            _kill_direct_bg_hard(work_pid)
    t = threading.Timer(1.8, _escalate)
    t.daemon = True
    t.start()


def _on_direct_timeout_timer(job_id, job_json, work_pid):
    try:
        cur = _read_job_json(job_json, 0) or {}
        if cur.get("status") != "running" or cur.get("cancel_requested"):
            return
        _write_job_patch_fs(job_json, {"timeout_requested": True})
    except Exception:
        pass
    _start_direct_timeout_grace(job_id, work_pid)


def _compute_direct_exit_patch(job_json, job_dir, out_path, code, code_known):
    cur = _read_job_json(job_json, 2) or {}
    now_s = time.time()
    if cur.get("cancel_requested") or cur.get("status") == "cancelled":
        return {
            "status": "cancelled",
            "finished_unix": cur.get("finished_unix") or now_s,
            "error": "Cancelled by user via mindmap_desktop_job_cancel",
            "cancel_requested": True,
        }
    if cur.get("timeout_requested"):
        return {
            "status": "timeout",
            "finished_unix": cur.get("finished_unix") or now_s,
            "error": f"mindmap-engine timed out after {round(float(cur.get('timeout_seconds') or 0))}s and was terminated",
            "returncode": code if (code_known and code is not None) else None,
        }
    out_text = _read_log_tail(os.path.join(str(job_dir), "worker-stdout.log"), 4 * 1024 * 1024)
    err_text = _read_log_tail(os.path.join(str(job_dir), "worker-stderr.log"), 32768)
    parsed = _parse_last_json_object(out_text)
    if code_known:
        succeeded = bool(parsed and parsed.get("ok")) and code == 0
    else:
        succeeded = bool(parsed and parsed.get("ok")) and _is_regular_file(out_path)
    if succeeded:
        return {
            "status": "complete",
            "result": parsed.get("result"),
            "returncode": 0 if not code_known else int(code),
            "finished_unix": now_s,
            "error": None,
        }
    fallback = f"mindmap-engine exited with code {code}" if code_known else "mindmap-engine background worker exited without reporting completion (check worker-stderr.log and worker-stdout.log)."
    msg = (parsed.get("error") if isinstance(parsed, dict) else None) or err_text.strip()[-1000:] or fallback
    rc_val = (int(code) if (code_known and code is not None) else (cur.get("returncode") if cur.get("returncode") is not None else None))
    return {"status": "failed", "finished_unix": now_s, "error": str(msg)[:2000], "returncode": rc_val}
_COMPAT_CACHE = {}
_INFLIGHT_SYNC_BUILDS = set()


def tool_schemas():
    return [
        {
            "name": name,
            "description": spec["description"],
            "inputSchema": {
                "type": "object",
                "properties": spec["properties"],
                "required": spec["required"],
                "additionalProperties": False,
            },
            "annotations": spec["annotations"],
        }
        for name, spec in TOOLS.items()
    ]


def validate_arguments(name, arguments):
    spec = TOOLS[name]
    if not isinstance(arguments, dict):
        raise ValueError("arguments must be an object")
    unknown = sorted(set(arguments) - set(spec["properties"]))
    if unknown:
        raise ValueError(f"Unknown arguments: {', '.join(unknown)}")
    missing = [key for key in spec["required"] if key not in arguments]
    if missing:
        raise ValueError(f"Missing arguments: {', '.join(missing)}")
    for key, value in arguments.items():
        schema = spec["properties"][key]
        expected = schema["type"]
        if isinstance(value, bool) and expected in {"integer", "number"}:
            raise ValueError(f"{key} must be {expected}")
        if not isinstance(value, TYPES[expected]):
            raise ValueError(f"{key} must be {expected}")
        if expected == "string" and not value.strip():
            raise ValueError(f"{key} must not be empty")
        if "minimum" in schema and value < schema["minimum"]:
            raise ValueError(f"{key} must be >= {schema['minimum']}")
        if "maximum" in schema and value > schema["maximum"]:
            raise ValueError(f"{key} must be <= {schema['maximum']}")
        if expected == "array":
            if "minItems" in schema and len(value) < schema["minItems"]:
                raise ValueError(f"{key} must have at least {schema['minItems']} item(s)")
            if "maxItems" in schema and len(value) > schema["maxItems"]:
                raise ValueError(f"{key} must have at most {schema['maxItems']} items")
            item_type = schema.get("items", {}).get("type")
            for item in value:
                if item_type == "string" and (not isinstance(item, str) or not item.strip()):
                    raise ValueError(f"{key} items must be non-empty strings")
                elif item_type and item_type != "string" and not isinstance(item, TYPES[item_type]):
                    raise ValueError(f"{key} items must be {item_type}")


def _is_windows(is_windows=None):
    return (os.name == "nt") if is_windows is None else is_windows


def _creationflags(is_windows=None):
    if _is_windows(is_windows):
        return CREATE_NO_WINDOW | CREATE_NEW_PROCESS_GROUP
    return 0


def _worker_env():
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    return env


def _expand_home(value):
    if value == "~":
        return str(Path.home())
    if value.startswith("~/") or value.startswith("~\\"):
        return str(Path.home() / value[2:])
    return value


def _abspath(value):
    return Path(os.path.abspath(_expand_home(str(value))))


def _is_regular_file(path):
    try:
        return Path(path).is_file()
    except OSError:
        return False


def _ensure_exec_bit(path):
    if _is_windows():
        return
    try:
        if not os.access(str(path), os.X_OK):
            os.chmod(str(path), 0o755)
    except OSError:
        pass


def _candidate_worker_paths():
    name = "mindmap-engine.exe" if _is_windows() else "mindmap-engine"
    script_dir = Path(__file__).resolve().parent
    candidates = [script_dir / "engine-worker" / name, script_dir.parent / "engine-worker" / name]
    env = os.environ
    local_app = env.get("LOCALAPPDATA")
    if _is_windows():
        if local_app:
            candidates.append(Path(local_app) / "Programs" / "Mindmap Desktop" / "resources" / "engine-worker" / name)
        for key in ("ProgramFiles", "ProgramFiles(x86)"):
            if env.get(key):
                candidates.append(Path(env[key]) / "Mindmap Desktop" / "resources" / "engine-worker" / name)
        if local_app:
            programs = Path(local_app) / "Programs"
            try:
                for entry in sorted(os.listdir(programs)):
                    candidates.append(programs / entry / "resources" / "engine-worker" / name)
            except OSError:
                pass
    elif sys.platform == "darwin":
        candidates.append(Path("/Applications/Mindmap Desktop.app/Contents/Resources/engine-worker/mindmap-engine"))
        candidates.append(Path.home() / "Applications" / "Mindmap Desktop.app" / "Contents" / "Resources" / "engine-worker" / "mindmap-engine")
    else:
        candidates.append(Path("/opt/Mindmap Desktop/resources/engine-worker/mindmap-engine"))
        candidates.append(Path("/usr/local/bin/mindmap-engine"))
        for d in (env.get("PATH") or "").split(os.pathsep):
            if d:
                candidates.append(Path(d) / name)
    return candidates


def _resolve_worker():
    explicit = _CLI_WORKER or os.environ.get("MINDMAP_ENGINE_WORKER")
    if explicit and explicit.strip():
        p = _abspath(explicit.strip())
        return (p if _is_regular_file(p) else None), [str(p)]
    candidates = _candidate_worker_paths()
    for c in candidates:
        if _is_regular_file(c):
            _ensure_exec_bit(c)
            return c, [str(x) for x in candidates]
    return None, [str(x) for x in candidates]


def resolve_worker():
    return _resolve_worker()


def _sha256_file(path, chunk_size=1024 * 1024):
    h = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for chunk in iter(lambda: stream.read(chunk_size), b""):
            h.update(chunk)
    return h.hexdigest()


def _kill_process_tree(proc, is_windows=None, creationflags=0):
    win = _is_windows(is_windows)
    if win:
        try:
            subprocess.run(
                ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=15, creationflags=creationflags or CREATE_NO_WINDOW,
            )
        except Exception:
            pass
    else:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except OSError:
            pass
    try:
        proc.kill()
    except (ProcessLookupError, OSError):
        pass


def _kill_pid_tree(pid):
    try:
        p = int(pid)
    except (TypeError, ValueError):
        return
    if p <= 0:
        return
    if _is_windows():
        try:
            subprocess.run(
                ["taskkill", "/PID", str(p), "/T", "/F"],
                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                timeout=15, creationflags=CREATE_NO_WINDOW,
            )
        except Exception:
            pass
    else:
        try:
            os.killpg(p, signal.SIGKILL)
        except OSError:
            pass
        try:
            os.kill(p, signal.SIGKILL)
        except OSError:
            pass


def _pid_alive(pid):
    try:
        p = int(pid)
    except (TypeError, ValueError):
        return False
    if p <= 0:
        return False
    if _is_windows():
        kernel32 = ctypes.windll.kernel32
        handle = kernel32.OpenProcess(0x1000, False, p)
        if not handle:
            return False
        try:
            code = ctypes.c_ulong()
            if not kernel32.GetExitCodeProcess(handle, ctypes.byref(code)):
                return False
            return code.value == 259
        finally:
            kernel32.CloseHandle(handle)
    try:
        with open(f"/proc/{p}/stat", "r", encoding="ascii", errors="replace") as f:
            txt = f.read()
        r = txt.rfind(")")
        if r >= 0:
            parts = txt[r + 2:].split()
            if parts and parts[0] in ("Z", "X"):
                return False
    except OSError:
        pass
    try:
        os.kill(p, 0)
    except ProcessLookupError:
        return False
    except PermissionError:
        return True
    except OSError:
        return False
    return True


def _run_worker(args, timeout=120, worker_override=None):
    explicit = worker_override or _CLI_WORKER
    if explicit:
        p = _abspath(explicit)
        worker = p if p.is_file() else None
        checked = [str(p)]
    else:
        worker, checked = _resolve_worker()
    if worker is None:
        raise RuntimeError(
            "mindmap-engine worker not found. Set MINDMAP_ENGINE_WORKER to the full path of "
            "mindmap-engine (or mindmap-engine.exe), or pass --worker. Checked: " + "; ".join(checked[:6])
        )
    _ensure_exec_bit(worker)
    cmd = [str(worker), *[str(a) for a in args]]
    flags = _creationflags()
    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        env=_worker_env(),
        creationflags=flags,
        start_new_session=not _is_windows(),
    )
    with _PROCS_LOCK:
        _ACTIVE_PROCS.add(proc)
    try:
        try:
            out, err = proc.communicate(timeout=timeout)
        except subprocess.TimeoutExpired:
            _kill_process_tree(proc, creationflags=flags)
            try:
                proc.communicate(timeout=15)
            except Exception:
                pass
            raise RuntimeError(f"mindmap-engine timed out after {round(timeout)}s and was terminated") from None
    finally:
        with _PROCS_LOCK:
            _ACTIVE_PROCS.discard(proc)

    if len(out) > 64 * 1024 * 1024:
        raise RuntimeError("mindmap-engine stdout exceeded 64 MiB buffer cap and was terminated")
    out_text = bytes(out).decode("utf-8", errors="replace") if isinstance(out, (bytes, bytearray)) else str(out)
    err_text = bytes(err).decode("utf-8", errors="replace") if isinstance(err, (bytes, bytearray)) else str(err)
    parsed = None
    for line in reversed(out_text.splitlines()):
        if line.strip().startswith("{"):
            try:
                candidate = json.loads(line)
                if isinstance(candidate, dict) and not isinstance(candidate, list):
                    parsed = candidate
                    break
            except json.JSONDecodeError:
                continue
    if parsed is None:
        detail = (err_text.strip() or out_text.strip())[-1500:]
        raise RuntimeError(f"mindmap-engine exited with code {proc.returncode} (signal None) and no JSON result: {detail}")
    if proc.returncode != 0 or not parsed.get("ok"):
        msg = parsed.get("error") or err_text.strip()[-1000:] or ("engine exit " + str(proc.returncode))
        raise RuntimeError(str(msg)[:1500])
    return parsed.get("result")


def _assert_outside_root(child, root, label):
    rc = _abspath(root)
    cc = _abspath(child)
    if cc == rc or cc.is_relative_to(rc):
        raise ValueError(f"{label} must be outside the source root (got {cc} inside {rc}; put indexes and caches in a separate folder such as C:/Mindmap-MCP-Maps or $HOME/Mindmap-MCP-Maps)")
    return cc


def _node_listings(index_path):
    p = Path(index_path)
    if not p.is_file() or p.stat().st_size > MAX_INDEX_BYTES_FOR_NODE_LISTING:
        return {}
    data = json.loads(p.read_text(encoding="utf-8"))
    nodes = [n for n in data.get("nodes", []) if isinstance(n, dict) and n.get("kind") == "document"]
    failed = [{"path": n.get("path"), "error": n.get("extraction_error")} for n in nodes if n.get("extraction_error")]
    non_text = [n.get("path") for n in nodes if not n.get("readable_text") and not n.get("extraction_error")]
    return {
        "extraction_failed_count": len(failed),
        "extraction_failed_examples": failed[:MAX_EXAMPLES],
        "non_text_files_count": len(non_text),
        "non_text_files_examples": non_text[:MAX_EXAMPLES],
        "path_lists_truncated": len(failed) > MAX_EXAMPLES or len(non_text) > MAX_EXAMPLES,
    }


def _jobs_root():
    override = os.environ.get("MINDMAP_MCP_JOBS_DIR")
    if override and override.strip():
        return str(_abspath(override.strip()))
    if _is_windows():
        base = os.environ.get("LOCALAPPDATA") or str(Path(tempfile.gettempdir()))
        return str(Path(base) / "MindmapMCP" / "jobs")
    home = str(Path.home()) if str(Path.home()) else ""
    if sys.platform == "darwin":
        base = Path(home) if home else Path(tempfile.gettempdir())
        return str(base / "Library" / "Caches" / "MindmapMCP" / "jobs")
    base = os.environ.get("XDG_CACHE_HOME") or (str(Path(home) / ".cache") if home else tempfile.gettempdir())
    return str(Path(base) / "mindmap-mcp" / "jobs")




def _validate_job_id(job_id):
    if not isinstance(job_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", job_id):
        raise ValueError("Invalid job_id format: expected 1-64 letters, digits, underscores, or hyphens")
    return job_id


def _job_file_paths(job_id):
    _validate_job_id(job_id)
    root_dir = Path(_jobs_root())
    job_dir = root_dir / job_id
    if job_dir.parent != root_dir:
        raise ValueError("job_id path containment check failed")
    return job_dir, job_dir / "job.json", job_dir / "progress.ndjson"


def _read_job_json(job_json, retries=2):
    for attempt in range(retries + 1):
        try:
            with open(job_json, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict):
                return data
        except (OSError, ValueError):
            pass
        if attempt < retries:
            time.sleep(0.02)
    return None


def _write_job_patch_fs(job_json, patch):
    cur = _read_job_json(job_json, 2) or {}
    cur.update(patch)
    tmp = f"{job_json}.tmp-{os.getpid()}"
    for _ in range(6):
        try:
            with open(tmp, "w", encoding="utf-8", newline="\n") as f:
                f.write(json.dumps(cur, ensure_ascii=False))
            os.replace(tmp, job_json)
            return cur
        except OSError:
            time.sleep(0.025)
    try:
        os.unlink(tmp)
    except OSError:
        pass
    raise RuntimeError("Could not write background job state file atomically: " + str(job_json))


def _read_progress_tail(progress_path):
    try:
        size = os.path.getsize(progress_path)
        with open(progress_path, "rb") as f:
            f.seek(max(0, size - 65536))
            data = f.read(65536).decode("utf-8", errors="replace")
        for line in reversed(data.splitlines()):
            s = line.strip()
            if not s.startswith("{"):
                continue
            try:
                obj = json.loads(s)
            except ValueError:
                continue
            if isinstance(obj, dict) and isinstance(obj.get("phase"), str):
                processed = int(obj.get("processed") or 0)
                total = None if obj.get("total") is None else int(obj["total"])
                percent = (int((100.0 * processed / total) * 10 + 0.5) / 10) if (total is not None and total > 0) else (0 if total == 0 else None)
                return {
                    "phase": obj["phase"],
                    "processed": processed,
                    "total": total,
                    "percent": percent,
                    "eta_seconds": None if obj.get("eta_seconds") is None else float(obj["eta_seconds"]),
                }
    except OSError:
        pass
    return None


def _summarize_job(job, progress_path):
    now_sec = time.time()
    started = float(job.get("started_unix") or now_sec)
    finished = None if job.get("finished_unix") is None else float(job["finished_unix"])
    elapsed_raw = max(0.0, (finished if finished is not None else now_sec) - started)
    elapsed = int(elapsed_raw * 10 + 0.5) / 10
    status = str(job.get("status") or "unknown")
    error = None if job.get("error") is None else str(job["error"])
    hint = None
    if status == "failed" and error and "already running" in error:
        hint = "Another build currently holds the lock for this drive/filesystem. Poll its job_id if known, or retry with a larger lock_timeout_seconds (queued builds wait for the drive lock)."
    elif status == "complete":
        hint = "Index ready. Call mindmap_desktop_find with index set to index_path (and mindmap_desktop_freshness with root and cache_path when cache_path was used)."
    index_path = str(job.get("out") or job.get("index_path") or "")
    pid = None if job.get("pid") is None else int(job["pid"])
    worker_pid = None if job.get("worker_pid") is None else int(job["worker_pid"])
    return {
        "ok": True,
        "job_id": str(job.get("job_id")),
        "status": status,
        "background": True,
        "root": str(job.get("root") or ""),
        "out": index_path,
        "index_path": index_path,
        "cache_path": None if job.get("cache_path") is None else str(job["cache_path"]),
        "pid": pid,
        "worker_pid": worker_pid,
        "started_unix": started,
        "finished_unix": finished,
        "elapsed_seconds": elapsed,
        "progress": _read_progress_tail(progress_path) if status == "running" else None,
        "result": _enrich_build_payload(job["result"], job.get("out"), job.get("cache_path")) if (status == "complete" and job.get("result") is not None) else None,
        "error": error,
        "returncode": None if job.get("returncode") is None else int(job["returncode"]),
        "index_ready": bool(status == "complete" and index_path and _is_regular_file(index_path)),
        "hint": hint,
    }


def _get_job_record_and_paths(job_id):
    job_dir, job_json, progress_path = _job_file_paths(job_id)
    if not _is_regular_file(job_json):
        raise ValueError("Unknown job_id (no background job found with this ID): " + job_id)
    job = _read_job_json(job_json, 3)
    if not isinstance(job, dict):
        raise RuntimeError("Job state file unreadable for job_id: " + job_id)
    if job.get("status") == "running" and job.get("runner_mode") == "direct-worker":
        work_pid = int(job.get("worker_pid") or job.get("pid") or 0)
        age = time.time() - float(job.get("started_unix") or time.time())
        proc = _BG_PROCS.get(job_id)
        rc = proc.poll() if proc is not None else None
        timeout_raw = job.get("timeout_seconds")
        timeout_s = None
        try:
            timeout_s = float(timeout_raw) if timeout_raw is not None else None
        except (TypeError, ValueError):
            timeout_s = None
        alive_now = work_pid > 0 and (rc is None if proc is not None else _pid_alive(work_pid))
        if proc is not None and rc is None and timeout_s is not None and timeout_s > 0 and age >= timeout_s:
            _on_direct_timeout_timer(job_id, job_json, work_pid)
            job = _read_job_json(job_json, 1) or job
        elif proc is None and timeout_s is not None and timeout_s > 0 and age >= timeout_s and alive_now and not job.get("timeout_requested"):
            _on_direct_timeout_timer(job_id, job_json, work_pid)
            job = _read_job_json(job_json, 1) or job
        if job.get("status") == "running":
            if proc is not None and rc is not None:
                timer = _BG_TIMERS.pop(job_id, None)
                if timer is not None:
                    timer.cancel()
                patch = _compute_direct_exit_patch(job_json, job_dir, str(job.get("out") or ""), int(rc), True)
                job = _write_job_patch_fs(job_json, patch)
                _BG_PROCS.pop(job_id, None)
            elif proc is None and not alive_now and work_pid > 0:
                patch = _compute_direct_exit_patch(job_json, job_dir, str(job.get("out") or ""), None, False)
                job = _write_job_patch_fs(job_json, patch)
            elif work_pid <= 0 and age > 10:
                job = _write_job_patch_fs(job_json, {
                    "status": "failed",
                    "finished_unix": time.time(),
                    "error": "Background worker failed to record a worker PID within startup window; worker did not start cleanly. Rerun or use background=false.",
                })
    elif job.get("status") == "running":
        pid = int(job.get("pid") or 0)
        age = time.time() - float(job.get("started_unix") or time.time())
        dead = (pid > 0 and not _pid_alive(pid)) or (pid <= 0 and age > 10)
        if dead:
            job = _write_job_patch_fs(job_json, {
                "status": "failed",
                "finished_unix": time.time(),
                "error": "Background job runner exited before reporting final status (force-killed or crashed). Check whether index_path was saved, or rerun with cache_path to resume from checkpoints.",
            })
    return job, job_dir, job_json, progress_path


def _find_running_job_for_target(root_abs, out_abs):
    root_dir = Path(_jobs_root())
    try:
        names = sorted([n for n in os.listdir(root_dir) if n.startswith("job_")], reverse=True)[:300]
    except OSError:
        return None
    now = time.time()
    for name in names:
        job = _read_job_json(root_dir / name / "job.json", 0)
        if not job or job.get("status") != "running":
            continue
        if job.get("root") != root_abs or job.get("out") != out_abs:
            continue
        pid = int(job.get("pid") or 0)
        age = now - float(job.get("started_unix") or now)
        if (pid > 0 and _pid_alive(pid)) or (pid <= 0 and age <= 10):
            return job
    return None


def _worker_features(worker):
    p = Path(worker)
    st = p.stat()
    key = f"{worker}::{st.st_mtime_ns}:{st.st_size}"
    if key in _COMPAT_CACHE:
        return _COMPAT_CACHE[key]
    compat = _run_worker(["compatibility"], timeout=30, worker_override=str(p))
    features = list(compat.get("features") or []) if isinstance(compat, dict) else []
    _COMPAT_CACHE[key] = features
    return features


def _validate_exclusion_args(arguments):
    dirs = list(arguments.get("exclude_dirs") or [])
    exts = list(arguments.get("exclude_extensions") or [])
    for d in dirs:
        if not isinstance(d, str) or not d.strip():
            raise ValueError("exclude_dirs entries must be non-empty strings")
        norm = d.strip().replace("\\", "/")
        parts = norm.split("/")
        if norm.startswith("/") or re.match(r"^[A-Za-z]:", norm) or ".." in parts:
            raise ValueError("exclude_dirs entries must be relative folder paths inside root (no .., not absolute, not root itself): " + d)
        trimmed = re.sub(r"/+$", "", re.sub(r"^\./", "", norm))
        if not trimmed or trimmed == ".":
            raise ValueError("exclude_dirs cannot exclude the source root itself: " + d)
    for e in exts:
        if not isinstance(e, str) or not e.strip() or "/" in e or "\\" in e:
            raise ValueError("exclude_extensions entries must be extension strings such as \".zip\": " + str(e))
    return dirs, exts


def _build_worker_args(root, out, cache, arguments, background, timeout_seconds):
    dirs, exts = _validate_exclusion_args(arguments)
    explicit_lock = "lock_timeout_seconds" in arguments
    lock_timeout = int(arguments["lock_timeout_seconds"]) if explicit_lock else (1800 if background else 0)
    features = None
    if dirs or exts or lock_timeout > 0 or explicit_lock:
        worker, _ = _resolve_worker()
        features = _worker_features(worker)
    if (dirs or exts) and "exclude-filters" not in (features or []):
        raise RuntimeError('Configured mindmap-engine worker does not support exclude_dirs/exclude_extensions (missing feature "exclude-filters"). Use the customer-fixed 1.2 mindmap-engine worker.')

    cmd = ["build", str(root), "--out", str(out), "--extract-documents"]
    if cache is not None:
        cmd += ["--cache-path", str(cache)]
    for d in dirs:
        cmd += ["--exclude-dir", d]
    for e in exts:
        cmd += ["--exclude-ext", e]
    if lock_timeout > 0:
        if "lock-timeout" in (features or []):
            cmd += ["--lock-timeout", str(lock_timeout)]
        elif explicit_lock:
            raise RuntimeError('Configured mindmap-engine worker does not support lock_timeout_seconds (missing feature "lock-timeout"). Use the customer-fixed 1.2 mindmap-engine worker.')
    elif explicit_lock and "lock-timeout" in (features or []):
        cmd += ["--lock-timeout", "0"]
    return cmd


def _build_background_response(summary, already_running, note):
    return {
        "ok": True,
        "background": True,
        "job_id": summary["job_id"],
        "status": summary["status"],
        "already_running": already_running,
        "root": summary["root"],
        "out": summary["out"],
        "index_path": summary["index_path"],
        "cache_path": summary["cache_path"],
        "poll_tool": "mindmap_desktop_job_status",
        "cancel_tool": "mindmap_desktop_job_cancel",
        "note": note,
    }


def _start_background_build(root, out, cache, cmd, timeout_seconds):
    existing = _find_running_job_for_target(str(root), str(out))
    if existing:
        _, _, progress_path = _job_file_paths(str(existing["job_id"]))
        return _build_background_response(
            _summarize_job(existing, progress_path),
            True,
            "A build for this root and out is already running; returning its existing job_id instead of starting a duplicate build.",
        )

    job_id = f"job_{int(time.time() * 1000):013d}_{secrets.token_hex(4)}"
    job_dir, job_json, progress_path = _job_file_paths(job_id)
    job_dir.mkdir(parents=True, exist_ok=True)
    initial = {
        "job_id": job_id,
        "status": "running",
        "root": str(root),
        "out": str(out),
        "index_path": str(out),
        "cache_path": None if cache is None else str(cache),
        "pid": None,
        "worker_pid": None,
        "started_unix": time.time(),
        "finished_unix": None,
        "result": None,
        "error": None,
        "returncode": None,
        "timeout_seconds": timeout_seconds,
        "cancel_requested": False,
        "runner_mode": "direct-worker",
    }
    with open(job_json, "w", encoding="utf-8") as f:
        f.write(json.dumps(initial, ensure_ascii=False))

    worker, checked = _resolve_worker()
    if not worker:
        err_msg = "mindmap-engine worker not found. Set MINDMAP_ENGINE_WORKER or pass --worker. Checked: " + "; ".join(str(c) for c in (checked or [])[:6])
        _write_job_patch_fs(job_json, {"status": "failed", "finished_unix": time.time(), "error": err_msg})
        job_fail = _read_job_json(job_json, 2) or initial
        return _build_background_response(_summarize_job(job_fail, progress_path), False, "Background worker could not be resolved; poll mindmap_desktop_job_status for error details.")

    args = [str(a) for a in cmd] + ["--progress-file", str(progress_path)]
    try:
        with open(job_dir / "worker-stdout.log", "wb") as out_f, open(job_dir / "worker-stderr.log", "wb") as err_f:
            proc = subprocess.Popen(
                [str(worker)] + args,
                cwd=str(job_dir),
                stdin=subprocess.DEVNULL,
                stdout=out_f,
                stderr=err_f,
                env=_worker_env(),
                creationflags=(CREATE_NO_WINDOW | CREATE_NEW_PROCESS_GROUP) if _is_windows() else 0,
                start_new_session=not _is_windows(),
            )
    except Exception as exc:
        _write_job_patch_fs(job_json, {"status": "failed", "finished_unix": time.time(), "error": "Failed to spawn mindmap-engine worker: " + str(exc)[:1500]})
        job_fail = _read_job_json(job_json, 2) or initial
        return _build_background_response(_summarize_job(job_fail, progress_path), False, "Background worker spawn failed immediately; poll mindmap_desktop_job_status for error details.")

    if proc.pid is None:
        proc.kill()
        _write_job_patch_fs(job_json, {"status": "failed", "finished_unix": time.time(), "error": "Failed to spawn mindmap-engine worker: no process ID returned"})
        job_fail = _read_job_json(job_json, 2) or initial
        return _build_background_response(_summarize_job(job_fail, progress_path), False, "Background worker returned no PID; poll mindmap_desktop_job_status for details.")

    _BG_PROCS[job_id] = proc
    _write_job_patch_fs(job_json, {"status": "running", "pid": proc.pid, "worker_pid": proc.pid, "error": None})

    if timeout_seconds is not None:
        try:
            ts = float(timeout_seconds)
        except (TypeError, ValueError):
            ts = 0.0
        if ts > 0:
            t = threading.Timer(ts, _on_direct_timeout_timer, args=(job_id, str(job_json), int(proc.pid)))
            t.daemon = True
            t.start()
            _BG_TIMERS[job_id] = t

    job = _read_job_json(job_json, 2) or initial
    summary = _summarize_job(job, progress_path)
    return _build_background_response(
        summary,
        False,
        f"Background build started directly on mindmap-engine worker (pid {proc.pid}, no separate supervisor process); poll mindmap_desktop_job_status with job_id until status is complete, then call mindmap_desktop_find with index = index_path.",
    )


def _reap_bg_proc(job_id):
    proc = _BG_PROCS.get(job_id)
    if proc is not None:
        try:
            if proc.poll() is not None:
                proc.wait(timeout=2)
                _BG_PROCS.pop(job_id, None)
        except Exception:
            pass


def _cancel_background_job(job_id):
    job, _job_dir, job_json, _progress_path = _get_job_record_and_paths(job_id)
    if job.get("status") != "running":
        return {
            "ok": True,
            "job_id": job_id,
            "status": str(job.get("status")),
            "already_finished": True,
            "index_path": str(job.get("out") or ""),
            "note": "Job already reached a terminal state; nothing was killed.",
        }

    _write_job_patch_fs(job_json, {"cancel_requested": True})
    timer = _BG_TIMERS.pop(job_id, None)
    if timer is not None:
        timer.cancel()
    work_pid = int(job.get("worker_pid") or job.get("pid") or 0)
    sup_pid = int(job.get("pid") or 0)

    if job.get("runner_mode") == "direct-worker":
        proc = _BG_PROCS.get(job_id)
        if _is_windows():
            if work_pid > 0:
                _kill_direct_bg_hard(work_pid)
            deadline = time.monotonic() + 2.0
            while time.monotonic() < deadline and work_pid > 0 and _pid_alive(work_pid):
                if proc is not None:
                    proc.poll()
                time.sleep(0.05)
        else:
            _sigterm_direct_bg_group(work_pid)
            deadline = time.monotonic() + 1.8
            while time.monotonic() < deadline and work_pid > 0 and _pid_alive(work_pid):
                if proc is not None:
                    proc.poll()
                time.sleep(0.05)
            _kill_direct_bg_hard(work_pid)
        if proc is not None:
            try:
                proc.poll()
            except Exception:
                pass
    elif _is_windows():
        if sup_pid > 0:
            subprocess.run(["taskkill", "/PID", str(sup_pid), "/T", "/F"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15, creationflags=CREATE_NO_WINDOW)
        if int(job.get("worker_pid") or 0) > 0:
            subprocess.run(["taskkill", "/PID", str(job.get("worker_pid")), "/T", "/F"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, timeout=15, creationflags=CREATE_NO_WINDOW)
    else:
        if sup_pid > 0 and _pid_alive(sup_pid):
            try:
                os.kill(sup_pid, signal.SIGTERM)
            except OSError:
                pass
        elif work_pid > 0 and _pid_alive(work_pid):
            _kill_pid_tree(work_pid)
        deadline = time.monotonic() + 3.0
        while time.monotonic() < deadline and sup_pid > 0 and _pid_alive(sup_pid):
            time.sleep(0.05)
        if sup_pid > 0 and _pid_alive(sup_pid):
            _kill_pid_tree(sup_pid)
        if work_pid > 0 and _pid_alive(work_pid):
            _kill_pid_tree(work_pid)

    _write_job_patch_fs(job_json, {
        "status": "cancelled",
        "finished_unix": job.get("finished_unix") or time.time(),
        "error": "Cancelled by user via mindmap_desktop_job_cancel",
        "cancel_requested": True,
    })
    _reap_bg_proc(job_id)
    return {
        "ok": True,
        "job_id": job_id,
        "status": "cancelled",
        "already_finished": False,
        "index_path": str(job.get("out") or ""),
        "note": "Background job process tree terminated; source files and any previously completed index were preserved.",
    }


def _enrich_build_payload(built, out, cache):
    payload = dict(built)
    if cache is not None:
        payload["cache_path"] = str(cache)
    try:
        payload.update(_node_listings(out))
    except (OSError, ValueError) as exc:
        payload["node_listing_note"] = f"Built index successfully; unreadable-file example listing unavailable: {exc}"
    overview = payload.get("overview") or {}
    if overview.get("binary_documents", 0):
        payload["note"] = (
            f"{overview['binary_documents']} of {overview['documents']} files are not text-searchable. "
            "That includes non-text formats, image-only scans (no OCR), and encrypted/unextractable PDFs; "
            "see overview.extraction_failed_documents when present. Only text-bearing files return matches in mindmap_desktop_find."
        )
    return payload


def execute(name, arguments):
    validate_arguments(name, arguments)

    if name == "mindmap_desktop_health":
        worker, checked = _resolve_worker()
        if worker is None:
            return {
                "ok": False,
                "error": "mindmap-engine worker not found; set MINDMAP_ENGINE_WORKER to mindmap-engine (or .exe)",
                "checked_paths": checked,
            }
        compat = _run_worker(["compatibility"], timeout=30)
        features = list(compat.get("features") or []) if isinstance(compat, dict) else []
        required_features = ["build", "find", "overview", "document-extraction", "exact-fields", "freshness"]
        missing_features = [f for f in required_features if f not in features]
        engine_protocol_ok = isinstance(compat, dict) and compat.get("engineProtocolVersion") == ENGINE_PROTOCOL_VERSION
        missing_fix = [f for f in CUSTOMER_FIX_FEATURES if f not in features]
        base_ok = engine_protocol_ok and not missing_features
        if not base_ok:
            recommendation = "Incompatible worker for this MCP server: use a 0.4.x mindmap-engine worker (0.4.1 recommended; 0.2.0 workers lack document-extraction, exact-fields, and freshness)."
        elif missing_fix:
            recommendation = "Base 0.4.x features OK, but customer hotfix features are missing: " + ", ".join(missing_fix) + ". Update mindmap-engine to the customer-fixed worker for Google Drive shortcut resilience, AES PDFs, large drawing streams, xlsx/html, exclusions, and queued lock waits."
        else:
            recommendation = None
        return {
            "ok": base_ok,
            "worker_path": str(worker),
            "worker_sha256": _sha256_file(worker),
            "compatibility": compat,
            "engine_protocol_ok": engine_protocol_ok,
            "required_features": required_features,
            "features_ok": not missing_features,
            "missing_features": missing_features,
            "recommendation": recommendation,
            "customer_fix_features": list(CUSTOMER_FIX_FEATURES),
            "missing_customer_fix_features": missing_fix,
            "customer_fixes_ok": base_ok and not missing_fix,
            "wrapper_version": SERVER_VERSION,
            "background_jobs_supported": True,
            "utf8_worker_env_enforced": True,
        }

    if name == "mindmap_desktop_build":
        root = _abspath(arguments["root"])
        if not root.is_dir():
            raise ValueError(f"Source root is not a directory: {root}")
        out = _assert_outside_root(arguments["out"], root, "out")
        cache = None
        if arguments.get("cache_path"):
            cache = _assert_outside_root(arguments["cache_path"], root, "cache_path")
            if cache == out:
                raise ValueError("cache_path must differ from out")
        timeout_seconds = int(arguments["timeout_seconds"]) if arguments.get("timeout_seconds") is not None else None
        background = True if arguments.get("background") is None else bool(arguments["background"])
        cmd = _build_worker_args(root, out, cache, arguments, background, timeout_seconds)

        if background:
            return _start_background_build(root, out, cache, cmd, timeout_seconds)

        target_key = str(root) + "\n" + str(out)
        running_bg = _find_running_job_for_target(str(root), str(out))
        if running_bg or target_key in _INFLIGHT_SYNC_BUILDS:
            extra = f" (job_id {running_bg['job_id']})" if running_bg else ""
            raise ValueError(f"A build for this root and out is already running{extra}; poll mindmap_desktop_job_status instead of starting a duplicate build.")
        _INFLIGHT_SYNC_BUILDS.add(target_key)
        try:
            built = _run_worker(cmd, timeout=timeout_seconds)
            return _enrich_build_payload(built, out, cache)
        finally:
            _INFLIGHT_SYNC_BUILDS.discard(target_key)

    if name == "mindmap_desktop_job_status":
        job, _, _, progress_path = _get_job_record_and_paths(arguments["job_id"])
        _reap_bg_proc(arguments["job_id"])
        return _summarize_job(job, progress_path)

    if name == "mindmap_desktop_job_cancel":
        return _cancel_background_job(arguments["job_id"])

    if name == "mindmap_desktop_find":
        limit = int(arguments.get("limit", 50))
        found = _run_worker(["find", arguments["index"], arguments["text"]], timeout=120)
        matches = list(found.get("matches") or [])
        total = int(found.get("count", len(matches)))
        shown = matches[:limit]
        return {
            "count": total,
            "returned": len(shown),
            "truncated": total > len(shown),
            "matches": shown,
        }

    if name == "mindmap_desktop_overview":
        return _run_worker(["overview", arguments["index"]], timeout=120)

    if name == "mindmap_desktop_exact_fields":
        ids = list(arguments["project_ids"])
        field = arguments.get("field") or "REQUIREMENT_CODE"
        for pid in ids:
            if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", pid):
                raise ValueError(f"Invalid project_id {json.dumps(pid)}: IDs may contain only letters, digits, underscores, and hyphens (1-128 chars)")
        if len(set(ids)) != len(ids):
            raise ValueError("project_ids must be unique")
        return _run_worker(["exact-fields", arguments["index"], *ids, "--field", field], timeout=120)

    if name == "mindmap_desktop_freshness":
        limit = int(arguments.get("limit", 100))
        cmd = ["freshness", arguments["root"], "--cache-path", arguments["cache_path"], "--limit", str(limit)]
        if arguments.get("previous_root"):
            cmd += ["--cache-root", arguments["previous_root"]]
        return _run_worker(cmd, timeout=600)

    if name == "mindmap_desktop_focus":
        out = _abspath(arguments["out"])
        out.parent.mkdir(parents=True, exist_ok=True)
        result = _run_worker(["focus", arguments["index"], arguments["task"], "--out", str(out)], timeout=300)
        return {"out": str(out), "result": result, "note": "Visual focus PNG only; use mindmap_desktop_find for authoritative exact lines."}

    raise ValueError(f"Unknown tool: {name}")


def _response(identifier, result=None, error=None):
    payload = {"jsonrpc": "2.0", "id": identifier}
    if error is not None:
        payload["error"] = error
    else:
        payload["result"] = result
    return payload


def _tool_result(identifier, payload, is_error=False):
    return _response(identifier, {
        "content": [{"type": "text", "text": json.dumps(payload, ensure_ascii=False, indent=2)}],
        "structuredContent": payload,
        "isError": bool(is_error),
    })


def handle_message(message):
    if not isinstance(message, dict):
        return _response(None, error={"code": -32600, "message": "JSON-RPC request must be an object"})
    identifier = message.get("id")
    if identifier is None:
        return None
    method = message.get("method")
    if not isinstance(method, str):
        return _response(identifier, error={"code": -32600, "message": "Invalid JSON-RPC request"})
    if method == "initialize":
        raw_params = message.get("params")
        params = raw_params if isinstance(raw_params, dict) else {}
        requested = params.get("protocolVersion")
        return _response(identifier, {
            "protocolVersion": requested if isinstance(requested, str) and requested in SUPPORTED_PROTOCOLS else DEFAULT_PROTOCOL_VERSION,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
            "instructions": SERVER_INSTRUCTIONS,
        })
    if method == "ping":
        return _response(identifier, {})
    if method == "tools/list":
        return _response(identifier, {"tools": tool_schemas()})
    if method != "tools/call":
        return _response(identifier, error={"code": -32601, "message": f"Method not found: {method}"})
    raw_params = message.get("params")
    if raw_params is not None and not isinstance(raw_params, dict):
        return _response(identifier, error={"code": -32602, "message": "params must be an object"})
    params = raw_params or {}
    name = params.get("name")
    if not isinstance(name, str) or name not in TOOLS:
        return _response(identifier, error={"code": -32602, "message": f"Unknown tool: {json.dumps(name)}"})
    arguments = params.get("arguments")
    if arguments is None:
        arguments = {}

    try:
        result = execute(name, arguments)
    except Exception as exc:
        return _tool_result(identifier, {"ok": False, "error": str(exc)[:2000] or f"{type(exc).__name__}"}, is_error=True)
    return _tool_result(identifier, result, is_error=False)


def main(argv=None):
    global _CLI_WORKER
    parser = argparse.ArgumentParser(description="Mindmap Desktop MCP stdio server")
    parser.add_argument("--worker", default=None, help="Path to mindmap-engine (or .exe); overrides MINDMAP_ENGINE_WORKER")
    args = parser.parse_args(argv)
    _CLI_WORKER = args.worker
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    def _kill_active_procs():
        with _PROCS_LOCK:
            procs = list(_ACTIVE_PROCS)
        for p in procs:
            try:
                _kill_process_tree(p, creationflags=_creationflags())
            except Exception:
                pass

    def _silence_stdout():
        try:
            devnull = os.open(os.devnull, os.O_WRONLY)
            try:
                os.dup2(devnull, sys.stdout.fileno())
            finally:
                os.close(devnull)
        except Exception:
            pass

    def _on_signal(signum, _frame):
        _kill_active_procs()
        raise SystemExit(130 if signum == signal.SIGINT else 143)

    try:
        signal.signal(signal.SIGTERM, _on_signal)
        signal.signal(signal.SIGINT, _on_signal)
    except (ValueError, OSError):
        pass

    try:
        for line in sys.stdin:
            if not line.strip():
                continue
            try:
                message = json.loads(line)
            except (json.JSONDecodeError, RecursionError) as exc:
                reply = _response(None, error={"code": -32700, "message": str(exc)})
            else:
                try:
                    reply = handle_message(message)
                except Exception as exc:
                    ident = message.get("id") if isinstance(message, dict) else None
                    reply = _response(ident, error={"code": -32603, "message": str(exc)[:2000] or type(exc).__name__})
            if reply is not None:
                try:
                    sys.stdout.write(json.dumps(reply, ensure_ascii=False) + "\n")
                    sys.stdout.flush()
                except BrokenPipeError:
                    _silence_stdout()
                    return 0
    except BrokenPipeError:
        _silence_stdout()
        return 0
    finally:
        _kill_active_procs()
        for job_id in list(_BG_PROCS):
            _reap_bg_proc(job_id)
    return 0


if __name__ == "__main__":
    sys.exit(main())
