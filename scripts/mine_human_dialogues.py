#!/usr/bin/env python3
"""
Evo (Theory of Evolution / ToE) — Local Pure-Human Dialogue & Rework-Loop Miner.

Zero external dependencies (Python 3.9+ stdlib only). Runs 100% offline.
Scans local AI coding assistant session logs (Claude Code, Codex, Gemini/Antigravity, Pi),
strips machine-dispatched subagent task specs and tool dumps, scrubs secrets/PII/usernames,
and outputs:
  1. pure_human_shards/human_shard_XX.txt (<=38 KB & <=740 lines each for zero-truncation LLM reads)
  2. rework_loops.json (multi-turn human correction/tug-of-war slices)
  3. phrase_stats.json (high-frequency human command & pain-point statistics)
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
from typing import Iterable

MACHINE_NOISE_PREFIXES = (
    "Task:",
    "Mid-run steering",
    "<SYSTEM_MESSAGE>",
    "<CONTEXT_SUMMARY>",
    "<ADDITIONAL_METADATA>",
    "<tool_response>",
    "The following is a <SYSTEM_MESSAGE>",
    "You are a read-only",
    "你是只读",
    "你负责「",
)

REJECTION_CUES = re.compile(
    r"(不对|不是这个意思|太复杂|重来|改坏了|没看懂|还是有问题|不要这样|过度工程|卡片太大|AI味|漂移|没对齐|先找根因|为什么没|不能卡死)"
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


def is_pure_human_text(text: str) -> bool:
    t = text.strip()
    if len(t) < 4 or len(t) > 2400:
        return False
    for prefix in MACHINE_NOISE_PREFIXES:
        if t.startswith(prefix):
            return False
    if t.count("\n") > 45 or "```" in t and len(t) > 900:
        return False
    return True


def extract_user_text_from_obj(obj: dict) -> str | None:
    role = obj.get("role") or obj.get("type") or (obj.get("message") or {}).get("role")
    if role not in ("user", "human"):
        return None
    content = obj.get("content")
    if content is None and isinstance(obj.get("message"), dict):
        content = obj["message"].get("content")
    if isinstance(content, str):
        txt = content
    elif isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, dict) and item.get("type") in ("text", "input_text"):
                parts.append(str(item.get("text") or ""))
        txt = "\n".join(p for p in parts if p)
    else:
        return None
    m = re.search(r"<USER_REQUEST>\s*([\s\S]*?)\s*</USER_REQUEST>", txt)
    if m:
        txt = m.group(1)
    return txt.strip()


def iter_default_roots() -> list[tuple[str, pathlib.Path]]:
    home = pathlib.Path.home()
    candidates = [
        ("claude", home / ".claude/projects"),
        ("codex", home / ".codex/sessions"),
        ("agy", home / ".gemini/antigravity/brain"),
        ("pi", home / ".pi/agent/sessions"),
    ]
    return [(agent, p) for agent, p in candidates if p.exists()]


def iter_jsonl_files(roots: Iterable[tuple[str, pathlib.Path]], since_ts: float | None):
    for agent, root in roots:
        for fp in root.rglob("*.jsonl"):
            if "transcript_full.jsonl" in fp.name or "subagents" in fp.parts:
                continue
            try:
                st = fp.stat()
            except OSError:
                continue
            if since_ts and st.st_mtime < since_ts:
                continue
            yield agent, fp, st.st_mtime


def main() -> None:
    parser = argparse.ArgumentParser(description="Mine pure human prompts & rework loops from local AI sessions.")
    parser.add_argument("--out", required=True, help="Output directory for sanitized shards and stats.")
    parser.add_argument("--since", default=None, help="Only scan session files modified on/after YYYY-MM-DD.")
    parser.add_argument("--root", action="append", default=[], help="Optional extra root directory to scan.")
    parser.add_argument("--max-shard-bytes", type=int, default=38000)
    parser.add_argument("--max-shard-lines", type=int, default=740)
    args = parser.parse_args()

    since_ts = None
    if args.since:
        since_ts = dt.datetime.strptime(args.since, "%Y-%m-%d").timestamp()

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

    for agent, fp, mtime in iter_jsonl_files(roots, since_ts):
        session_count += 1
        date_str = dt.datetime.fromtimestamp(mtime).strftime("%Y-%m-%d")
        session_turns: list[str] = []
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
                    raw_txt = extract_user_text_from_obj(obj)
                    if not raw_txt or not is_pure_human_text(raw_txt):
                        continue
                    clean_txt = scrub(raw_txt)
                    if not is_pure_human_text(clean_txt):
                        continue
                    session_turns.append(clean_txt)
                    norm_key = re.sub(r"\s+", "", clean_txt)
                    if norm_key not in seen_hashes:
                        seen_hashes.add(norm_key)
                        prompts.append({"date": date_str, "agent": agent, "host": host_tag, "text": clean_txt})
        except OSError:
            continue

        rejection_hits = [t for t in session_turns if REJECTION_CUES.search(t)]
        if len(session_turns) >= 3 and len(rejection_hits) >= 2:
            rework_loops.append(
                {
                    "date": date_str,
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
    for p in prompts:
        for seg in re.findall(r"[\u4e00-\u9fff]{4,8}", p["text"]):
            ngram_counter[seg[:4]] += 1

    stats = {
        "scanned_session_files": session_count,
        "unique_pure_human_prompts": len(prompts),
        "rework_loop_sessions": len(rework_loops),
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
