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
import socket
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
)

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
)

REJECTION_CUES = re.compile(
    r"(不对|不是这个意思|太复杂|重来|改坏了|没看懂|还是有问题|不要这样|过度工程|卡片太大|AI味|漂移|没对齐|先找根因|为什么没|不能卡死|不合理|有病吧|脱了裤子|不是仅剩|都找不到"
    r"|not what i|too complex|over-?engineer|broke|still broken|wrong|revert|don't do|confused|root cause)",
    re.IGNORECASE,
)

SECRET_PATTERNS = [
    (re.compile(r"\bsk-[A-Za-z0-9_-]{14,}\b"), "<redacted-key>"),
    (re.compile(r"\bgh[pousr]_[A-Za-z0-9]{16,}\b"), "<redacted-gh-token>"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{20,}\b"), "<redacted-gcp-key>"),
    (re.compile(r"\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{10,}\b"), "<redacted-jwt>"),
    (re.compile(r"(?i)(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['\"]?[^\s'\",;]{8,}"), r"\1=<redacted>"),
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "<redacted-email>"),
    (re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)"), "<redacted-phone>"),
]


def build_scrubber():
    home_user = pathlib.Path.home().name
    user_re = re.compile(re.escape(home_user), re.IGNORECASE) if len(home_user) >= 3 else None

    def scrub(text: str) -> str:
        out = text.replace("\r\n", "\n")
        for pat, repl in SECRET_PATTERNS:
            out = pat.sub(repl, out)
        if user_re:
            out = user_re.sub("<user>", out)
        return out.strip()

    return scrub


def parse_iso_timestamp(val: object) -> float | None:
    if not isinstance(val, str) or not val.strip():
        return None
    s = val.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    try:
        parsed = dt.datetime.fromisoformat(s)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=dt.timezone.utc)
        return parsed.timestamp()
    except ValueError:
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
    if len(t0) > 900:
        return True
    return t0.startswith(DISPATCHED_WORKER_PREFIXES)


def _flatten_content(content: object) -> str | None:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, dict) and item.get("type") in ("text", "input_text"):
                parts.append(str(item.get("text") or ""))
        return "\n".join(p for p in parts if p)
    return None


def extract_user_turn_from_obj(obj: dict) -> tuple[str | None, float | None]:
    if obj.get("isMeta") is True:
        return None, None

    ts = parse_iso_timestamp(obj.get("created_at") or obj.get("timestamp"))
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
    m = re.search(r"<USER_REQUEST>\s*([\s\S]*?)\s*</USER_REQUEST>", txt)
    if m:
        txt = m.group(1)
    return txt.strip(), ts


def iter_default_roots() -> list[tuple[str, pathlib.Path]]:
    home = pathlib.Path.home()
    candidates: list[tuple[str, pathlib.Path]] = [
        ("claude", home / ".claude/projects"),
        ("codex", home / ".codex/sessions"),
        ("agy", home / ".gemini/antigravity/brain"),
        ("pi", home / ".pi/agent/sessions"),
        ("cursor", home / ".cursor/projects"),
    ]
    appdata = pathlib.Path(os.environ["APPDATA"]) if os.environ.get("APPDATA") else None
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
        patterns = ("transcript.jsonl",) if agent == "agy" else ("*.jsonl", "api_conversation_history.json", "ui_messages.json")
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
            data = json.loads(fp.read_text(encoding="utf-8", errors="ignore"))
        except (OSError, json.JSONDecodeError):
            return
        if isinstance(data, list):
            for item in data:
                if isinstance(item, dict):
                    if "text" in item and item.get("say") == "user_feedback":
                        yield {"role": "user", "content": str(item["text"])}
                    else:
                        yield item
        return

    try:
        with fp.open("r", encoding="utf-8", errors="ignore") as f:
            for line in f:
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
        cmd = ["git", "-C", str(repo), "log", "-n", "300", "--no-merges", "--date=short", "--pretty=format:__COMMIT__%ad|%s", "--name-only"]
        if since:
            cmd.insert(5, f"--since={since}")
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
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
    ts = parse_iso_timestamp(s)
    if ts is not None:
        return ts
    return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").timestamp()


def main() -> None:
    parser = argparse.ArgumentParser(description="Mine pure human prompts & rework loops from local AI sessions.")
    parser.add_argument("--out", required=True, help="Output directory for sanitized shards and stats.")
    parser.add_argument(
        "--since",
        default=None,
        help="Only include messages on/after YYYY-MM-DD or ISO-8601 timestamp (filters both file mtime and per-message timestamp).",
    )
    parser.add_argument("--root", action="append", default=[], help="Optional extra session root directory to scan.")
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
    parser.add_argument("--max-shard-bytes", type=int, default=38000)
    parser.add_argument("--max-shard-lines", type=int, default=740)
    args = parser.parse_args()

    since_ts = parse_since_arg(args.since) if args.since else None
    exclude_ids = {x.strip() for x in args.exclude_session if x.strip()}
    if os.environ.get("ANTIGRAVITY_CONVERSATION_ID"):
        exclude_ids.add(os.environ["ANTIGRAVITY_CONVERSATION_ID"].strip())

    roots = iter_default_roots()
    for extra in args.root:
        p = pathlib.Path(extra).expanduser().resolve()
        if p.exists():
            roots.append(("custom", p))

    scrub = build_scrubber()
    host_tag = scrub(socket.gethostname().split(".")[0])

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
                prompts.append({"date": d_str, "agent": agent, "host": host_tag, "text": clean_txt})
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

    out_dir = pathlib.Path(args.out).expanduser().resolve()
    shard_dir = out_dir / "pure_human_shards"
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
    git_signals = mine_git_rework(git_repos, args.since, scrub) if git_repos else []
    if git_signals:
        (out_dir / "git_rework_signals.json").write_text(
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

    (out_dir / "quick_start_pack.md").write_text("\n".join(qs_lines) + "\n", encoding="utf-8")

    stats = {
        "scanned_session_files": session_count,
        "human_sessions_by_agent": dict(sessions_by_agent),
        "unique_prompts_by_agent": dict(prompts_by_agent),
        "dispatched_worker_sessions_skipped": dispatched_skipped,
        "unique_pure_human_prompts": len(prompts),
        "rework_loop_sessions": len(rework_loops),
        "git_repos_mined": len(git_signals),
        "quick_start_pack": str(out_dir / "quick_start_pack.md"),
        "shard_count": len(shards),
        "since": args.since,
        "top_4char_cues": ngram_counter.most_common(60),
    }
    (out_dir / "phrase_stats.json").write_text(json.dumps(stats, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out_dir / "rework_loops.json").write_text(
        json.dumps(rework_loops[:200], ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({k: v for k, v in stats.items() if k != "top_4char_cues"}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
