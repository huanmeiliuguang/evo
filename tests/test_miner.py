import datetime as dt
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
MINER_SCRIPT = REPO_ROOT / "scripts" / "mine_human_dialogues.py"

sys.path.insert(0, str(REPO_ROOT / "scripts"))
import mine_human_dialogues as miner  # noqa: E402


class TestEvoMiner(unittest.TestCase):
    def test_B2_redacts_pem_aws_slack_zh_secrets_and_preserves_device_word(self) -> None:
        scrub = miner.build_scrubber(home_user="dev")
        sample = (
            "路径 /Users/dev/project 的 device 正常，不要误伤。\n"
            "-----BEGIN EC PRIVATE KEY-----\nMHcCAQEEIPfakeKeyMaterialLine123456\n-----END EC PRIVATE KEY-----\n"
            "AWS=AKIA1234567890ABCDEF Slack=xoxb-1234567890-abcdef\n"
            "数据库密码：MySecr3t99，管理员口令是 Pass1234！\n"
            "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaa1111bbbb2222.cccc3333\n"
        )
        out = scrub(sample)
        self.assertIn("/Users/<user>/project", out)
        self.assertIn("device", out)
        self.assertNotIn("<user>ice", out)
        self.assertNotIn("MHcCAQEEIPfakeKeyMaterialLine123456", out)
        self.assertNotIn("AKIA1234567890ABCDEF", out)
        self.assertNotIn("xoxb-1234567890-abcdef", out)
        self.assertNotIn("MySecr3t99", out)
        self.assertNotIn("Pass1234", out)
        self.assertNotIn("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9", out)

    def test_B8_orca_and_agy_cli_transcript_fallback_without_double_count(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            orca_root = pathlib.Path(tmp) / "orca" / "agy-sessions"
            logs_dir = orca_root / "sess-abc" / "brain" / "conv-001" / ".system_generated" / "logs"
            logs_dir.mkdir(parents=True)

            lines = [
                {
                    "type": "USER_INPUT",
                    "created_at": "2026-12-28T10:00:00Z",
                    "content": "<USER_REQUEST>帮我把录入页改好，sk-testSecretKey1234567890</USER_REQUEST>",
                },
                {
                    "type": "USER_INPUT",
                    "created_at": "2026-12-28T10:05:00Z",
                    "content": "<USER_REQUEST>不对，不是这个意思，太复杂了</USER_REQUEST>",
                },
                {
                    "type": "USER_INPUT",
                    "created_at": "2026-12-28T10:10:00Z",
                    "content": "<USER_REQUEST>重来，联系我 test@example.com 或 13800138000</USER_REQUEST>",
                },
            ]
            (logs_dir / "transcript.jsonl").write_text(
                "\n".join(json.dumps(x, ensure_ascii=False) for x in lines) + "\n",
                encoding="utf-8",
            )
            # Present alongside transcript.jsonl -> must NOT be double-counted
            (logs_dir / "transcript_full.jsonl").write_text(
                json.dumps({"type": "USER_INPUT", "created_at": "2026-12-28T10:12:00Z", "content": "SHOULD_NOT_APPEAR"}) + "\n",
                encoding="utf-8",
            )

            # Separate antigravity-cli session that ONLY has transcript_full.jsonl -> must fall back and read it
            agy_cli_root = pathlib.Path(tmp) / "antigravity-cli" / "brain"
            cli_logs = agy_cli_root / "conv-cli-001" / ".system_generated" / "logs"
            cli_logs.mkdir(parents=True)
            (cli_logs / "transcript_full.jsonl").write_text(
                json.dumps(
                    {
                        "type": "USER_INPUT",
                        "created_at": "2026-12-29T09:00:00Z",
                        "content": "<USER_REQUEST>只保留了完整日志的 CLI 对话也要能采到</USER_REQUEST>",
                    },
                    ensure_ascii=False,
                )
                + "\n",
                encoding="utf-8",
            )

            out_dir = pathlib.Path(tmp) / "out"
            res = subprocess.run(
                [
                    sys.executable,
                    str(MINER_SCRIPT),
                    "--no-default-roots",
                    "--root",
                    str(orca_root),
                    "--root",
                    str(agy_cli_root),
                    "--out",
                    str(out_dir),
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            stats = json.loads(res.stdout)
            self.assertEqual(stats["unique_pure_human_prompts"], 4)
            self.assertEqual(stats["human_sessions_by_agent"].get("orca-agy"), 1)
            self.assertEqual(stats["human_sessions_by_agent"].get("agy-cli"), 1)

            shard_text = "\n".join(
                p.read_text(encoding="utf-8") for p in (out_dir / "pure_human_shards").glob("*.txt")
            )
            self.assertIn("只保留了完整日志的 CLI 对话也要能采到", shard_text)
            self.assertNotIn("SHOULD_NOT_APPEAR", shard_text)
            self.assertNotIn("sk-testSecretKey1234567890", shard_text)
            self.assertNotIn("test@example.com", shard_text)

    def test_B1_incremental_preserves_full_shards_and_blocks_accidental_full_overwrite(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp) / "claude-root"
            root.mkdir(parents=True)
            session_file = root / "conv.jsonl"
            session_file.write_text(
                "\n".join(
                    [
                        json.dumps(
                            {"role": "user", "timestamp": "2026-12-20T08:00:00Z", "content": "旧消息：检查一下登录页"},
                            ensure_ascii=False,
                        ),
                        json.dumps(
                            {"role": "user", "timestamp": "2026-12-30T08:00:00Z", "content": "新消息：把导出对不上修好"},
                            ensure_ascii=False,
                        ),
                    ]
                )
                + "\n",
                encoding="utf-8",
            )
            out_dir = pathlib.Path(tmp) / "out"

            # 1. Initial full mine writes to root pure_human_shards
            subprocess.run(
                [sys.executable, str(MINER_SCRIPT), "--no-default-roots", "--root", str(root), "--out", str(out_dir)],
                capture_output=True,
                text=True,
                check=True,
            )
            root_shard = out_dir / "pure_human_shards" / "human_shard_01.txt"
            self.assertTrue(root_shard.exists())
            root_before = root_shard.read_text(encoding="utf-8")
            self.assertIn("旧消息：检查一下登录页", root_before)

            # 2. Second full mine without --overwrite must refuse to wipe existing root shards
            blocked = subprocess.run(
                [sys.executable, str(MINER_SCRIPT), "--no-default-roots", "--root", str(root), "--out", str(out_dir)],
                capture_output=True,
                text=True,
            )
            self.assertNotEqual(blocked.returncode, 0)
            self.assertIn("Refusing to overwrite", blocked.stderr)

            # 3. Incremental --since auto writes to runs/inc_* and leaves root full shards untouched
            wm_ts = dt.datetime(2026, 12, 25, 0, 0, 0, tzinfo=dt.timezone.utc).timestamp()
            (out_dir / "last_mine.json").write_text(
                json.dumps({"last_run_utc": "2026-12-25T00:00:00+00:00", "last_run_ts": wm_ts}),
                encoding="utf-8",
            )
            inc = subprocess.run(
                [
                    sys.executable,
                    str(MINER_SCRIPT),
                    "--no-default-roots",
                    "--root",
                    str(root),
                    "--since",
                    "auto",
                    "--out",
                    str(out_dir),
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            stats = json.loads(inc.stdout)
            self.assertTrue(stats["incremental"])
            self.assertEqual(stats["unique_pure_human_prompts"], 1)
            self.assertIn("/runs/inc_", stats["output_dir"].replace("\\", "/"))
            # Root full shards remain completely intact
            self.assertEqual(root_shard.read_text(encoding="utf-8"), root_before)
            inc_shard_text = (pathlib.Path(stats["output_dir"]) / "pure_human_shards" / "human_shard_01.txt").read_text(
                encoding="utf-8"
            )
            self.assertIn("把导出对不上修好", inc_shard_text)
            self.assertNotIn("检查一下登录页", inc_shard_text)

    def test_dispatched_filter_skips_worker_specs_but_keeps_human_long_and_short_prompts(self) -> None:
        self.assertTrue(miner.is_dispatched_worker_session(["Dispatch ID: d-123\n请修一下这个文件"]))
        self.assertTrue(miner.is_dispatched_worker_session(["你是本项目的独立复核专家，请检查 diff"]))
        self.assertTrue(miner.is_dispatched_worker_session(["请完整阅读 /tmp/brief.md 并按要求执行"]))
        self.assertFalse(miner.is_pure_human_text("[cron] 每日巡检触发"))
        self.assertFalse(miner.is_pure_human_text("<system-reminder>\n[SYSTEM NOTIFICATION - NOT USER INPUT]\nTask done"))
        self.assertFalse(miner.is_pure_human_text("──── From: ORCA_SESSION_ID:ABC-123 (handoff) ────\nSubject: done"))
        self.assertFalse(miner.is_dispatched_worker_session(["你是哪个模型，帮我看看为什么报错"]))
        # Natural long single-turn human prompt (>900 chars, no machine task headings) must NOT be dropped
        long_human = "我最近在用一个后台系统，" + ("每次录入数据都很麻烦，点开抽屉填完还要再核对一次。" * 45)
        self.assertGreater(len(long_human), 900)
        self.assertFalse(miner.is_dispatched_worker_session([long_human]))


if __name__ == "__main__":
    unittest.main()
