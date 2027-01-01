#!/usr/bin/env python3
"""
Evo (Theory of Evolution / ToE) — Local Pure-Human Dialogue & Rework-Loop Miner.

Zero external dependencies (Python 3.9+ stdlib only). Runs 100% offline.
Scans local AI coding assistant session logs (Claude Code, Codex, Gemini/Antigravity, Pi,
Cursor, Cline, Roo Code) and optional Git rework commit histories (`--git-repos`),
strips machine-dispatched subagent task specs and tool dumps, scrubs secrets/PII/usernames,
and outputs:
  1. quick_start_pack.md (<=30 KB single-file Quick-Start digest for 2-minute Day-0 onboarding)
  2. pure_human_shards/human_shard_XX.txt (<=38 KB & <=740 lines each for full deep mining)
  3. rework_loops.json (multi-turn human correction/tug-of-war slices)
  4. phrase_stats.json & optional git_rework_signals.json
"""

from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import os
import pathlib
import re
import subprocess
from typing import Iterable

MACHINE_NOISE_PREFIXES = (
    "Task:",
    "Mid-run steering",
    "# AGENTS.md instructions",
    "<environment_context>",
    "<permissions instructions>",
    "<INSTRUCTIONS>",
    "<SYSTEM_MESSAGE>",
    "<CONTEXT_SUMMARY>",
    "<ADDITIONAL_METADATA>",
    "<tool_response>",
    "<task-notification>",
    "<command-name>",
    "<local-command-stdout>",
    "<turn_aborted>",
    "The following is a <SYSTEM_MESSAGE>",
    "This session is being continued from a previous conversation",
    "You are a read-only",
    "你是只读",
    "你负责「",
    "[automation]",
    "[cron]",
    "[scheduled]",
    "<automation",
    "<orca-",
    "Message ID:",
    "Dispatch ID:",
    "Task ID:",
    "<system-reminder>",
    "[SYSTEM NOTIFICATION",
    "──── From: ORCA_SESSION_ID:",
    "From: ORCA_SESSION_ID:",
    "The user sent a new message while you were working:",
)

LEADING_METADATA_BLOCK = re.compile(
    r"\A\s*<(environment_details|attached_files|ADDITIONAL_METADATA)>(?:(?!</?\1\b).)*?</\1>\s*",
    re.DOTALL,
)
TRAILING_METADATA_BLOCK = re.compile(
    r"\s*<(environment_details|attached_files|ADDITIONAL_METADATA)>(?:(?!</?\1\b).)*?</\1>\s*\Z",
    re.DOTALL,
)
INTERLEAVED_METADATA_BLOCK = re.compile(
    r"\s*<(environment_context|environment_details|attached_files|ADDITIONAL_METADATA)>(?:(?!</?\1\b).)*?</\1>\s*",
    re.DOTALL,
)

REQUEST_TAG_PRIORITY = ("USER_REQUEST", "user_query", "task", "feedback")
_REQUEST_OPEN_RE = re.compile(r"\s*<(USER_REQUEST|user_query|task|feedback)>")
_USER_REQUEST_BOUNDARY_RE = re.compile(r"</?USER_REQUEST>")
_USER_REQUEST_CONTEXT_RE = re.compile(
    r"\s*(?:(?:Additional[ \t]+)?Context:|<environment_context>)", re.IGNORECASE
)
_PAIRED_REQUEST_EXAMPLE_RE = re.compile(
    r"<(USER_REQUEST|user_query|task|feedback)>(?:(?!</?\1>).)+</\1>",
    re.DOTALL,
)
_ANY_METADATA_TAG_RE = re.compile(
    r"[ \t]*<(environment_details|attached_files|ADDITIONAL_METADATA)>(?:(?!</?\1\b).)*?</\1>[ \t]*",
    re.DOTALL,
)
_REQUEST_CLOSE_RES = {t: re.compile(rf"</{t}>") for t in REQUEST_TAG_PRIORITY}
_CODE_SPAN_OR_FENCE_RE = re.compile(r"(```+).*?\1|(`+)(?!`).*?(?<!`)\2(?!`)", re.DOTALL)


def _code_span_ranges(text: str, start: int = 0) -> list[tuple[int, int]]:
    return [(m.start(), m.end()) for m in _CODE_SPAN_OR_FENCE_RE.finditer(text, start)]


def _in_ranges(pos: int, ranges: list[tuple[int, int]]) -> bool:
    for lo, hi in ranges:
        if lo <= pos < hi:
            return True
        if lo > pos:
            break
    return False


def _skip_metadata_run(txt: str, pos: int) -> tuple[int, int]:
    cnt = 0
    n = len(txt)
    while pos < n:
        mm = INTERLEAVED_METADATA_BLOCK.match(txt, pos)
        if not mm:
            break
        cnt += 1
        pos = mm.end()
    return pos, cnt


def _ordered_close_ends(txt: str, tag: str, content_start: int) -> list[tuple[int, int]]:
    n = len(txt)
    code_ranges = _code_span_ranges(txt, content_start)
    candidates = list(_REQUEST_CLOSE_RES[tag].finditer(txt, content_start))
    ordered = [m for m in candidates if not _in_ranges(m.start(), code_ranges)] + [
        m for m in candidates if _in_ranges(m.start(), code_ranges)
    ]
    out: list[tuple[int, int]] = []
    for m_close in ordered:
        end_pos = m_close.end()
        while end_pos < n and txt[end_pos].isspace():
            end_pos += 1
        out.append((m_close.start(), end_pos))
    return out


def _parse_request_envelope(txt: str) -> tuple[dict[str, list[str]], int, int] | None:
    """Iterative (zero-recursion) top-level request + metadata envelope solver."""
    n = len(txt)
    pos0, lead_meta = _skip_metadata_run(txt, 0)
    if pos0 == n:
        return ({}, 0, lead_meta) if lead_meta > 0 else None
    m0 = _REQUEST_OPEN_RE.match(txt, pos0)
    if not m0:
        return None

    t0 = m0.group(1)
    # Stack frame: [block_pos, tag, content_start, closes_list, idx_in_closes, meta_after_this_block]
    stack: list[list[object]] = [
        [pos0, t0, m0.end(), _ordered_close_ends(txt, t0, m0.end()), 0, 0]
    ]
    dead_positions: set[int] = set()

    while stack:
        frame = stack[-1]
        f_pos = int(frame[0])
        f_tag = str(frame[1])
        f_cstart = int(frame[2])
        f_closes: list[tuple[int, int]] = frame[3]  # type: ignore[assignment]
        f_idx = int(frame[4])

        if f_idx >= len(f_closes):
            dead_positions.add(f_pos)
            stack.pop()
            continue

        close_start, after_close = f_closes[f_idx]
        frame[4] = f_idx + 1
        next_pos, meta_cnt = _skip_metadata_run(txt, after_close)
        frame[5] = meta_cnt

        has_context_tail = f_tag == "USER_REQUEST" and _USER_REQUEST_CONTEXT_RE.match(txt, next_pos)
        if next_pos == n or has_context_tail:
            blocks: dict[str, list[str]] = collections.defaultdict(list)
            req_cnt = len(stack)
            total_meta = lead_meta
            for st_frame in stack:
                st_tag = str(st_frame[1])
                st_cstart = int(st_frame[2])
                st_closes: list[tuple[int, int]] = st_frame[3]  # type: ignore[assignment]
                st_chosen_close = st_closes[int(st_frame[4]) - 1][0]
                total_meta += int(st_frame[5])
                payload = txt[st_cstart:st_chosen_close].strip()
                if payload:
                    blocks[st_tag].append(payload)
            return blocks, req_cnt, total_meta

        if next_pos in dead_positions:
            continue
        m_next = _REQUEST_OPEN_RE.match(txt, next_pos)
        if not m_next:
            dead_positions.add(next_pos)
            continue
        nt = m_next.group(1)
        stack.append([next_pos, nt, m_next.end(), _ordered_close_ends(txt, nt, m_next.end()), 0, 0])

    return None

DISPATCHED_WORKER_PREFIXES = (
    "# 派单",
    "# 定向",
    "# 独立",
    "# 只读",
    "# 二次只读",
    "# 最终收敛",
    "# 返工修复",
    "# Phase ",
    "# Batch ",
    "# 切片",
    "你是 ",
    "你正在对 ",
    "请对当前工作区",
    "请针对上一轮",
    "这是第二轮",
    "这是最终复核",
    "你是本项目的",
    "你是负责",
    "先完整读 ",
    "完整读取 ",
    "请完整阅读 ",
    "请完整读 ",
    "From:",
    "Task ID:",
    "Dispatch ID:",
    "## 任务书",
    "## 硬契约",
)

REJECTION_CUES = re.compile(
    r"(不对|不是这个意思|太复杂|重来|改坏了|没看懂|还是有问题|不要这样|过度工程|过度设计|AI味|漂移|没对齐|先找根因|为什么没|不能卡死|不合理|跑偏了|漏掉了|不是仅剩|都找不到"
    r"|not what i|too complex|over-?engineer|broke|still broken|wrong|revert|don't do|confused|root cause)",
    re.IGNORECASE,
)

SECRET_PATTERNS = [
    (
        re.compile(
            r"-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z0-9 ]*PRIVATE KEY-----|$)"
        ),
        "<redacted-private-key>",
    ),
    (re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b"), "<redacted-aws-key>"),
    (re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b"), "<redacted-slack-token>"),
    (re.compile(r"\bsk-[A-Za-z0-9_-]{14,}\b"), "<redacted-key>"),
    (re.compile(r"\bgh[pousr]_[A-Za-z0-9]{16,}\b"), "<redacted-gh-token>"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{20,}\b"), "<redacted-gcp-key>"),
    (re.compile(r"\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{10,}\b"), "<redacted-jwt>"),
    (re.compile(r"(?i)\bBearer\s+[A-Za-z0-9._~+/=-]{16,}"), "Bearer <redacted-token>"),
    (re.compile(r"(?i)(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['\"]?[^\s'\",;]{6,}"), r"\1=<redacted>"),
    (
        re.compile(r"(密码|口令|密钥|秘钥|私钥|令牌|授权码)\s*(?:是|为|[:：=])\s*['\"「『]?[^\s'\"」』,，。；;]{4,}"),
        r"\1=<redacted>",
    ),
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "<redacted-email>"),
    (re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)"), "<redacted-phone>"),
]


def build_scrubber(home_user: str | None = None):
    user_name = pathlib.Path.home().name if home_user is None else home_user
    # Match username only at non-identifier boundaries so short names like "dev" do not corrupt "device".
    user_re = (
        re.compile(rf"(?<![A-Za-z0-9_]){re.escape(user_name)}(?![A-Za-z0-9_])", re.IGNORECASE)
        if len(user_name) >= 3
        else None
    )

    def scrub(text: str) -> str:
        out = text.replace("\r\n", "\n")
        for pat, repl in SECRET_PATTERNS:
            out = pat.sub(repl, out)
        if user_re:
            out = user_re.sub("<user>", out)
        return out.strip()

    return scrub


def parse_iso_timestamp(val: object, *, naive_as_local: bool = False) -> float | None:
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        try:
            seconds = val / 1000.0 if val > 1e11 else float(val)
            # Reject values the shard date formatter cannot represent.
            dt.datetime.fromtimestamp(seconds)
            return seconds
        except (ValueError, OverflowError, OSError):
            return None
    if not isinstance(val, str) or not val.strip():
        return None
    s = val.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    try:
        parsed = dt.datetime.fromisoformat(s)
        if parsed.tzinfo is None and not naive_as_local:
            parsed = parsed.replace(tzinfo=dt.timezone.utc)
        return parsed.timestamp()
    except (ValueError, OverflowError, OSError):
        return None


def is_pure_human_text(text: str) -> bool:
    t = text.strip()
    if len(t) < 4 or len(t) > 2400:
        return False
    for prefix in MACHINE_NOISE_PREFIXES:
        if t.startswith(prefix):
            return False
    if "<environment_context>" in t[:160] or "<turn_aborted>" in t[:120]:
        return False
    if t.count("\n") > 45 or ("```" in t and len(t) > 900):
        return False
    return True


def is_dispatched_worker_session(turns: list[str]) -> bool:
    if len(turns) != 1:
        return False
    t0 = turns[0].strip()
    if t0.startswith(DISPATCHED_WORKER_PREFIXES):
        return True
    # Only classify long single-turn prompts as dispatched specs when structured like a machine task brief.
    if len(t0) > 900:
        has_markdown_sections = len(re.findall(r"(?m)^#{1,3}\s+", t0)) >= 2
        has_spec_markers = bool(
            re.search(r"(验收标准|硬契约|输出格式|只读|绝对路径|Do NOT|Acceptance Criteria|Hard Contract)", t0)
        )
        if has_markdown_sections or (t0.count("\n") >= 12 and has_spec_markers):
            return True
    return False


def _flatten_content(content: object) -> str | None:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, str) and item:
                parts.append(item)
            elif isinstance(item, dict) and item.get("type") in ("text", "input_text"):
                part = str(item.get("text") or "")
                if part:
                    parts.append(part)
        return "\n".join(parts)
    return None


def _should_strip_meta_block(
    match: re.Match[str], text: str, *, preserve_short_examples: bool
) -> bool:
    if not preserve_short_examples:
        return True
    tag = match.group(1)
    if tag == "ADDITIONAL_METADATA":
        return True
    # Leading or trailing metadata blocks at the edges of a turn are always outer tool envelopes.
    if not text[: match.start()].strip() or not text[match.end() :].strip():
        return True
    raw_block = match.group(0).strip()
    return len(raw_block.splitlines()) >= 8 or len(raw_block) > 400


def _strip_outer_tool_metadata(text: str, *, preserve_short_examples: bool = False) -> str:
    code_ranges = _code_span_ranges(text)
    pieces: list[str] = []
    cursor = 0
    n = len(text)
    for m in _ANY_METADATA_TAG_RE.finditer(text):
        tag_open_offset = m.group(0).find("<")
        tag_pos = m.start() + (tag_open_offset if tag_open_offset >= 0 else 0)
        if _in_ranges(tag_pos, code_ranges):
            continue
        m_start, m_end = m.start(), m.end()
        at_line_start = m_start == 0 or text[m_start - 1] in "\r\n"
        at_line_end = m_end == n or text[m_end] in "\r\n"
        standalone = at_line_start and at_line_end
        if not standalone and not _should_strip_meta_block(m, text, preserve_short_examples=preserve_short_examples):
            continue
        had_hspace = text[m_start] in " \t" or text[m_end - 1] in " \t"
        pieces.append(text[cursor:m_start])
        if standalone and m_end < n:
            m_end += 2 if text.startswith("\r\n", m_end) else 1
        elif (
            m_start > 0
            and m_end < n
            and text[m_start - 1] not in "\r\n"
            and text[m_end] not in "\r\n"
            and had_hspace
        ):
            pieces.append(" ")
        cursor = m_end
    pieces.append(text[cursor:])
    return "".join(pieces).strip()


def extract_user_turn_from_obj(obj: dict) -> tuple[str | None, float | None]:
    if obj.get("isMeta") is True:
        return None, None

    ts = None
    for field in ("created_at", "timestamp", "ts"):
        ts = parse_iso_timestamp(obj.get(field))
        if ts is not None:
            break
    typ = obj.get("type")
    txt: str | None = None

    # 1. Antigravity transcript.jsonl (`type == "USER_INPUT"`)
    if typ == "USER_INPUT":
        txt = _flatten_content(obj.get("content"))
    # 2. Codex rollout jsonl (`event_msg` user_message or `response_item` user message)
    elif typ == "event_msg" and isinstance(obj.get("payload"), dict):
        payload = obj["payload"]
        if payload.get("type") == "user_message":
            txt = _flatten_content(payload.get("message"))
    elif typ == "response_item" and isinstance(obj.get("payload"), dict):
        payload = obj["payload"]
        if payload.get("role") == "user":
            txt = _flatten_content(payload.get("content"))
    # 3. Claude Code / Pi / Cursor / Cline / Roo Code (`role` or `message.role` or `type`)
    else:
        role = obj.get("role") or (obj.get("message") or {}).get("role") or typ
        if role not in ("user", "human"):
            return None, ts
        content = obj.get("content")
        if content is None and isinstance(obj.get("message"), dict):
            content = obj["message"].get("content")
        txt = _flatten_content(content)

    if not txt:
        return None, ts
    raw_stripped = txt.lstrip()
    if any(
        raw_stripped.startswith(p)
        for p in MACHINE_NOISE_PREFIXES
        if p not in ("<ADDITIONAL_METADATA>", "<environment_context>")
    ):
        return None, ts

    # 1. Check first if the entire message is a pure request+metadata envelope (leading, interleaved, or trailing).
    env_parsed = _parse_request_envelope(txt)
    if raw_stripped.startswith("<environment_context>") and not (env_parsed and env_parsed[0].get("USER_REQUEST")):
        return None, ts
    chosen: str | None = None
    if env_parsed is not None and (env_parsed[1] > 0 or env_parsed[2] > 0):
        envelope_blocks = env_parsed[0]
        for prio_tag in REQUEST_TAG_PRIORITY:
            for raw_inner in envelope_blocks.get(prio_tag, ()):
                cand = _strip_outer_tool_metadata(raw_inner, preserve_short_examples=False)
                if cand and not cand.lstrip().startswith(MACHINE_NOISE_PREFIXES):
                    chosen = cand
                    break
            if chosen:
                break
        if not chosen:
            return None, ts
    else:
        stripped_candidate = _strip_outer_tool_metadata(txt, preserve_short_examples=False)
        # A context trailer can follow a request with plain text before its opening tag.
        if env_parsed is None and "<USER_REQUEST>" in stripped_candidate:
            code_ranges = _code_span_ranges(stripped_candidate)
            request_start = None
            for boundary in _USER_REQUEST_BOUNDARY_RE.finditer(stripped_candidate):
                if _in_ranges(boundary.start(), code_ranges):
                    continue
                if boundary.group() == "<USER_REQUEST>":
                    if request_start is None:
                        request_start = boundary.end()
                elif request_start is not None:
                    if typ == "USER_INPUT" or _USER_REQUEST_CONTEXT_RE.match(stripped_candidate, boundary.end()):
                        chosen = stripped_candidate[request_start:boundary.start()].strip()
                        break
                    request_start = None
        if chosen is None:
            if _PAIRED_REQUEST_EXAMPLE_RE.search(stripped_candidate):
                # A paired request example can accompany short inline metadata examples.
                chosen = _strip_outer_tool_metadata(txt, preserve_short_examples=True)
            else:
                chosen = stripped_candidate

    if not chosen or chosen.lstrip().startswith(MACHINE_NOISE_PREFIXES):
        return None, ts
    return chosen, ts


def iter_default_roots() -> list[tuple[str, pathlib.Path]]:
    home = pathlib.Path.home()
    candidates: list[tuple[str, pathlib.Path]] = [
        ("claude", home / ".claude/projects"),
        ("codex", home / ".codex/sessions"),
        ("agy", home / ".gemini/antigravity/brain"),
        ("agy-cli", home / ".gemini/antigravity-cli/brain"),
        ("orca-agy", home / "Library/Application Support/orca/agy-sessions"),
        ("orca-agy", home / ".config/orca/agy-sessions"),
        ("orca-agy", home / ".local/share/orca/agy-sessions"),
        ("pi", home / ".pi/agent/sessions"),
        ("cursor", home / ".cursor/projects"),
    ]
    appdata = pathlib.Path(os.environ["APPDATA"]) if os.environ.get("APPDATA") else None
    if appdata:
        candidates.append(("orca-agy", appdata / "orca/agy-sessions"))
    gs_bases = [
        home / "Library/Application Support/Code/User/globalStorage",
        home / "Library/Application Support/Cursor/User/globalStorage",
        home / ".config/Code/User/globalStorage",
        home / ".config/Cursor/User/globalStorage",
    ]
    if appdata:
        gs_bases.extend([appdata / "Code/User/globalStorage", appdata / "Cursor/User/globalStorage"])
    for gs in gs_bases:
        candidates.append(("cline", gs / "saoudrizwan.claude-dev/tasks"))
        candidates.append(("roo-code", gs / "rooveterinaryinc.roo-cline/tasks"))
    return [(agent, p) for agent, p in candidates if p.exists()]


def iter_session_files(
    roots: Iterable[tuple[str, pathlib.Path]],
    since_ts: float | None,
    exclude_ids: set[str],
):
    seen_files: set[pathlib.Path] = set()
    for agent, root in roots:
        if agent in ("agy", "agy-cli", "orca-agy"):
            # Prefer transcript.jsonl; fall back to transcript_full.jsonl only if transcript.jsonl is absent in that dir.
            dirs_with_primary: set[pathlib.Path] = set()
            for fp in root.rglob("transcript.jsonl"):
                if fp in seen_files or "subagents" in fp.parts:
                    continue
                if exclude_ids and any(ex in fp.parts or ex in fp.name for ex in exclude_ids):
                    continue
                seen_files.add(fp)
                dirs_with_primary.add(fp.parent)
                try:
                    st = fp.stat()
                except OSError:
                    continue
                if since_ts and st.st_mtime < since_ts:
                    continue
                yield agent, fp, st.st_mtime
            for fp in root.rglob("transcript_full.jsonl"):
                if fp in seen_files or fp.parent in dirs_with_primary or "subagents" in fp.parts:
                    continue
                if exclude_ids and any(ex in fp.parts or ex in fp.name for ex in exclude_ids):
                    continue
                seen_files.add(fp)
                try:
                    st = fp.stat()
                except OSError:
                    continue
                if since_ts and st.st_mtime < since_ts:
                    continue
                yield agent, fp, st.st_mtime
            continue

        patterns = ("*.jsonl", "api_conversation_history.json", "ui_messages.json")
        for pat in patterns:
            for fp in root.rglob(pat):
                if fp in seen_files or "transcript_full.jsonl" in fp.name or "subagents" in fp.parts:
                    continue
                if exclude_ids and any(ex in fp.parts or ex in fp.name for ex in exclude_ids):
                    continue
                seen_files.add(fp)
                try:
                    st = fp.stat()
                except OSError:
                    continue
                if since_ts and st.st_mtime < since_ts:
                    continue
                yield agent, fp, st.st_mtime


def read_objects_from_session_file(fp: pathlib.Path) -> Iterable[dict]:
    if fp.suffix == ".json":
        try:
            data = json.loads(fp.read_text(encoding="utf-8-sig", errors="ignore"))
        except (OSError, json.JSONDecodeError):
            return
        if isinstance(data, list):
            for item in data:
                if isinstance(item, dict):
                    if "text" in item and item.get("say") == "user_feedback":
                        yield {"role": "user", "content": str(item["text"]), "ts": item.get("ts")}
                    else:
                        yield item
        return

    try:
        with fp.open("r", encoding="utf-8-sig", errors="ignore") as f:
            for line in f:
                if len(line) > 524288:
                    continue
                line = line.strip()
                if not line.startswith("{"):
                    continue
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if isinstance(obj, dict):
                    yield obj
    except OSError:
        return


def discover_git_repos(paths: Iterable[str], max_depth: int = 3) -> list[pathlib.Path]:
    repos: list[pathlib.Path] = []
    seen: set[pathlib.Path] = set()

    def walk(cur: pathlib.Path, depth: int) -> None:
        if depth > max_depth or not cur.is_dir():
            return
        if (cur / ".git").exists():
            real = cur.resolve()
            if real not in seen:
                seen.add(real)
                repos.append(real)
            return
        if depth == max_depth:
            return
        try:
            for child in cur.iterdir():
                if child.is_dir() and not child.name.startswith(".") and child.name != "node_modules":
                    walk(child, depth + 1)
        except OSError:
            return

    for raw in paths:
        p = pathlib.Path(raw).expanduser()
        if p.exists():
            walk(p, 0)
    return repos


def mine_git_rework(repo_roots: list[pathlib.Path], since: str | None, scrub) -> list[dict]:
    rework_re = re.compile(r"\b(fix|revert|hotfix|bug|broken|regression|race|leak|drift)\b|(修复|回滚|修补|漏|错|崩|死锁|漂移)", re.I)
    signals: list[dict] = []
    for repo in repo_roots:
        cmd = [
            "git", "-C", str(repo), "log", "-n", "300", "--no-merges",
            "--encoding=UTF-8", "--date=short", "--pretty=format:__COMMIT__%ad|%s", "--name-only",
        ]
        if since:
            cmd.append(f"--since={since}")
        try:
            res = subprocess.run(cmd, capture_output=True, encoding="utf-8", errors="replace", timeout=15)
        except (OSError, subprocess.TimeoutExpired):
            continue
        if res.returncode != 0 or not res.stdout.strip():
            continue
        file_churn: collections.Counter[str] = collections.Counter()
        fix_commits: list[str] = []
        in_fix = False
        for ln in res.stdout.splitlines():
            if ln.startswith("__COMMIT__"):
                meta = ln[len("__COMMIT__") :]
                date_part, _, subj = meta.partition("|")
                clean_subj = scrub(subj)
                in_fix = bool(rework_re.search(clean_subj))
                if in_fix and len(fix_commits) < 25:
                    fix_commits.append(f"({date_part}) {clean_subj}")
            elif in_fix and ln.strip():
                file_churn[scrub(ln.strip())] += 1
        if fix_commits:
            signals.append(
                {
                    "repo": scrub(repo.name),
                    "rework_commit_samples": fix_commits[:15],
                    "high_churn_files": file_churn.most_common(10),
                }
            )
    return signals


def parse_since_arg(raw: str) -> float:
    s = raw.strip()
    if len(s) == 10:
        return dt.datetime.strptime(s, "%Y-%m-%d").timestamp()
    ts = parse_iso_timestamp(s, naive_as_local=True)
    if ts is not None:
        return ts
    return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").timestamp()


def resolve_since_arg(raw: str | None, out_dir: pathlib.Path) -> tuple[float | None, str | None, str | None]:
    """Return (since_ts, git_since_str, display_label)."""
    if not raw:
        return None, None, None
    s = raw.strip()
    if s.lower() == "auto":
        wm_path = out_dir / "last_mine.json"
        if not wm_path.exists():
            return None, None, "auto (initial full scan)"
        try:
            wm = json.loads(wm_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return None, None, "auto (unreadable watermark; full scan)"
        ts_val = wm.get("last_run_ts")
        iso_val = wm.get("last_run_utc")
        if isinstance(ts_val, (int, float)) and not isinstance(ts_val, bool):
            label = str(iso_val) if isinstance(iso_val, str) and iso_val else dt.datetime.fromtimestamp(
                float(ts_val), tz=dt.timezone.utc
            ).isoformat()
            return float(ts_val), label, f"auto ({label})"
        if isinstance(iso_val, str) and iso_val.strip():
            ts = parse_since_arg(iso_val)
            return ts, iso_val.strip(), f"auto ({iso_val.strip()})"
        return None, None, "auto (empty watermark; full scan)"
    ts = parse_since_arg(s)
    return ts, s, s


def write_watermark(
    out_dir: pathlib.Path,
    *,
    run_dir: pathlib.Path,
    since_label: str | None,
    session_count: int,
    prompt_count: int,
) -> None:
    wm_path = out_dir / "last_mine.json"
    prev_ts = None
    prev_utc = None
    if wm_path.exists():
        try:
            prev = json.loads(wm_path.read_text(encoding="utf-8"))
            prev_ts = prev.get("last_run_ts")
            prev_utc = prev.get("last_run_utc")
        except (OSError, json.JSONDecodeError):
            pass
    now_utc = dt.datetime.now(dt.timezone.utc)
    payload = {
        "last_run_utc": now_utc.isoformat(),
        "last_run_ts": now_utc.timestamp(),
        "last_run_dir": str(run_dir),
        "since_used": since_label,
        "previous_run_utc": prev_utc,
        "previous_run_ts": prev_ts,
        "scanned_session_files": session_count,
        "unique_pure_human_prompts": prompt_count,
    }
    tmp_path = out_dir / f"last_mine.{os.getpid()}.tmp"
    tmp_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp_path, wm_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Mine pure human prompts & rework loops from local AI sessions.")
    parser.add_argument("--out", required=True, help="Output directory for sanitized shards and stats.")
    parser.add_argument(
        "--since",
        default=None,
        help="Only include messages on/after YYYY-MM-DD, ISO-8601 timestamp, or 'auto' (reads <out>/last_mine.json watermark).",
    )
    parser.add_argument("--root", action="append", default=[], help="Optional extra session root directory to scan.")
    parser.add_argument(
        "--no-default-roots",
        action="store_true",
        help="Scan only directories passed via --root instead of auto-detecting default AI tool roots.",
    )
    parser.add_argument(
        "--exclude-session",
        action="append",
        default=[],
        help="Session/conversation ID fragment to skip (repeatable; also honors ANTIGRAVITY_CONVERSATION_ID).",
    )
    parser.add_argument(
        "--include-dispatched",
        action="store_true",
        help="Keep single-turn machine-dispatched worker prompts instead of filtering them out of human shards.",
    )
    parser.add_argument(
        "--git-repos",
        action="append",
        default=[],
        help="Optional code directory/repo (repeatable) to mine Git fix/revert rework history when chat logs are sparse.",
    )
    parser.add_argument("--no-watermark", action="store_true", help="Do not update <out>/last_mine.json after mining.")
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Allow overwriting existing root-level shards when running a full (non---since) mine.",
    )
    parser.add_argument("--max-shard-bytes", type=int, default=38000)
    parser.add_argument("--max-shard-lines", type=int, default=740)
    args = parser.parse_args()

    out_dir = pathlib.Path(args.out).expanduser().resolve()
    since_ts, git_since_str, since_label = resolve_since_arg(args.since, out_dir)
    is_incremental = bool(args.since) and since_ts is not None
    root_shards_dir = out_dir / "pure_human_shards"
    has_existing_root_shards = root_shards_dir.exists() and any(root_shards_dir.glob("human_shard_*.txt"))

    if is_incremental:
        run_stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M%S")
        run_dir = out_dir / "runs" / f"inc_{run_stamp}"
    elif has_existing_root_shards and not args.overwrite:
        raise SystemExit(
            f"Refusing to overwrite existing full-mine shards under {root_shards_dir}. "
            "Use --since auto for a non-destructive incremental run, or pass --overwrite to replace the root shards."
        )
    else:
        run_dir = out_dir

    exclude_ids = {x.strip() for x in args.exclude_session if x.strip()}
    if os.environ.get("ANTIGRAVITY_CONVERSATION_ID"):
        exclude_ids.add(os.environ["ANTIGRAVITY_CONVERSATION_ID"].strip())

    roots = [] if args.no_default_roots else iter_default_roots()
    for extra in args.root:
        p = pathlib.Path(extra).expanduser().resolve()
        if p.exists():
            posix = p.as_posix()
            if "agy-sessions" in posix:
                label = "orca-agy"
            elif "antigravity-cli" in posix:
                label = "agy-cli"
            elif "antigravity" in posix:
                label = "agy"
            else:
                label = "custom"
            roots.append((label, p))

    scrub = build_scrubber()

    seen_hashes: set[str] = set()
    prompts: list[dict] = []
    rework_loops: list[dict] = []
    session_count = 0
    sessions_by_agent: collections.Counter[str] = collections.Counter()
    prompts_by_agent: collections.Counter[str] = collections.Counter()
    dispatched_skipped = 0

    for agent, fp, mtime in iter_session_files(roots, since_ts, exclude_ids):
        session_count += 1
        fallback_date = dt.datetime.fromtimestamp(mtime).strftime("%Y-%m-%d")
        session_entries: list[tuple[str, str]] = []
        session_seen: set[str] = set()

        for obj in read_objects_from_session_file(fp):
            raw_txt, msg_ts = extract_user_turn_from_obj(obj)
            if since_ts is not None and msg_ts is not None and msg_ts < since_ts:
                continue
            if not raw_txt or not is_pure_human_text(raw_txt):
                continue
            clean_txt = scrub(raw_txt)
            if not is_pure_human_text(clean_txt):
                continue
            local_key = re.sub(r"\s+", "", clean_txt)
            if local_key in session_seen:
                continue
            session_seen.add(local_key)
            d_str = dt.datetime.fromtimestamp(msg_ts).strftime("%Y-%m-%d") if msg_ts is not None else fallback_date
            session_entries.append((d_str, clean_txt))

        if not session_entries:
            continue

        session_turns = [txt for _, txt in session_entries]
        if not args.include_dispatched and is_dispatched_worker_session(session_turns):
            dispatched_skipped += 1
            continue

        sessions_by_agent[agent] += 1
        for d_str, clean_txt in session_entries:
            norm_key = re.sub(r"\s+", "", clean_txt)
            if norm_key not in seen_hashes:
                seen_hashes.add(norm_key)
                prompts.append({"date": d_str, "agent": agent, "text": clean_txt})
                prompts_by_agent[agent] += 1

        rejection_hits = [t for t in session_turns if REJECTION_CUES.search(t)]
        if len(session_turns) >= 3 and len(rejection_hits) >= 2:
            rework_loops.append(
                {
                    "date": session_entries[-1][0],
                    "agent": agent,
                    "turn_count": len(session_turns),
                    "rejection_count": len(rejection_hits),
                    "human_sequence": session_turns[:12],
                }
            )

    prompts.sort(key=lambda x: x["date"])
    rework_loops.sort(key=lambda x: (x["rejection_count"], x["turn_count"]), reverse=True)

    shard_dir = run_dir / "pure_human_shards"
    shard_dir.mkdir(parents=True, exist_ok=True)
    for old in shard_dir.glob("human_shard_*.txt"):
        old.unlink()

    shards: list[str] = []
    cur_buf: list[str] = []
    cur_bytes = 0
    cur_lines = 0
    for idx, p in enumerate(prompts, 1):
        block = f"### [{idx}] ({p['date']} | {p['agent']})\n{p['text']}\n\n"
        b = len(block.encode("utf-8"))
        ln = block.count("\n")
        if cur_buf and (cur_bytes + b > args.max_shard_bytes or cur_lines + ln > args.max_shard_lines):
            shards.append("".join(cur_buf))
            cur_buf = [block]
            cur_bytes = b
            cur_lines = ln
        else:
            cur_buf.append(block)
            cur_bytes += b
            cur_lines += ln
    if cur_buf:
        shards.append("".join(cur_buf))

    for s_idx, content in enumerate(shards, 1):
        (shard_dir / f"human_shard_{s_idx:02d}.txt").write_text(content, encoding="utf-8")

    ngram_counter: collections.Counter[str] = collections.Counter()
    en_counter: collections.Counter[str] = collections.Counter()
    for p in prompts:
        for seg in re.findall(r"[\u4e00-\u9fff]{4,8}", p["text"]):
            ngram_counter[seg[:4]] += 1
        words = re.findall(r"[a-zA-Z]{3,}", p["text"].lower())
        for idx_w in range(len(words) - 1):
            en_counter[f"{words[idx_w]} {words[idx_w + 1]}"] += 1

    git_repos = discover_git_repos(args.git_repos) if args.git_repos else []
    git_signals = mine_git_rework(git_repos, git_since_str, scrub) if git_repos else []
    if git_signals:
        (run_dir / "git_rework_signals.json").write_text(
            json.dumps(git_signals, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

    # Build <=28 KB single-file Quick-Start digest for 2-minute Day-0 distillation
    qs_lines = [
        "# Evo Day-0 Quick-Start Mining Pack",
        "",
        f"- Scanned sessions: {session_count} | Human sessions: {sum(sessions_by_agent.values())} ({dict(sessions_by_agent)}) | Unique human prompts: {len(prompts)} | High-pain rework loops: {len(rework_loops)} | Dispatched skipped: {dispatched_skipped} | Git repos mined: {len(git_signals)}",
        "- Usage: Read this single file first during `$evo init` to distill the user's top 20-35 high-pain Canonical Terms in 2-3 minutes. Use `pure_human_shards/` only when running `$evo mine --full`.",
        "",
        "## 1. High-Frequency Human Command Cues",
    ]
    top_cues = [f"{k} ({v})" for k, v in ngram_counter.most_common(30)] + [
        f"{k} ({v})" for k, v in en_counter.most_common(20) if v >= 3
    ]
    qs_lines.append(", ".join(top_cues) if top_cues else "(sparse prompt history)")
    qs_lines.append("")
    qs_lines.append("## 2. Top Multi-Turn Rework & Rejection Loops")
    qs_budget = 26000
    cur_qs_bytes = len("\n".join(qs_lines).encode("utf-8"))
    for l_idx, loop in enumerate(rework_loops[:35], 1):
        turns_preview = "\n".join(f"  - Turn {i + 1}: {t[:280]}" for i, t in enumerate(loop["human_sequence"][:8]))
        entry = f"\n### Loop {l_idx} ({loop['date']} | {loop['agent']} | rejections={loop['rejection_count']})\n{turns_preview}\n"
        eb = len(entry.encode("utf-8"))
        if cur_qs_bytes + eb > qs_budget:
            break
        qs_lines.append(entry)
        cur_qs_bytes += eb

    if git_signals:
        qs_lines.append("\n## 3. Git Fix/Revert Rework Signals")
        for gs in git_signals[:12]:
            commits_txt = "; ".join(gs["rework_commit_samples"][:8])
            files_txt = ", ".join(f"{fn}({cnt})" for fn, cnt in gs["high_churn_files"][:5])
            g_entry = f"- **{gs['repo']}**: hotspot files=[{files_txt}] | fixes: {commits_txt}"
            if cur_qs_bytes + len(g_entry.encode("utf-8")) > 29500:
                break
            qs_lines.append(g_entry)
            cur_qs_bytes += len(g_entry.encode("utf-8"))

    (run_dir / "quick_start_pack.md").write_text("\n".join(qs_lines) + "\n", encoding="utf-8")

    stats = {
        "scanned_session_files": session_count,
        "human_sessions_by_agent": dict(sessions_by_agent),
        "unique_prompts_by_agent": dict(prompts_by_agent),
        "dispatched_worker_sessions_skipped": dispatched_skipped,
        "unique_pure_human_prompts": len(prompts),
        "rework_loop_sessions": len(rework_loops),
        "git_repos_mined": len(git_signals),
        "output_dir": str(run_dir),
        "incremental": is_incremental,
        "quick_start_pack": str(run_dir / "quick_start_pack.md"),
        "shard_count": len(shards),
        "since": args.since,
        "since_resolved": since_label,
        "top_4char_cues": ngram_counter.most_common(60),
    }
    (run_dir / "phrase_stats.json").write_text(json.dumps(stats, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (run_dir / "rework_loops.json").write_text(
        json.dumps(rework_loops[:200], ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    out_dir.mkdir(parents=True, exist_ok=True)
    if not args.no_watermark and (not is_incremental or len(prompts) > 0):
        write_watermark(
            out_dir,
            run_dir=run_dir,
            since_label=since_label,
            session_count=session_count,
            prompt_count=len(prompts),
        )
    print(json.dumps({k: v for k, v in stats.items() if k != "top_4char_cues"}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
