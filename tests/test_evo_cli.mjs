#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { parseIndexEntries, parseLedger, scoreIndexEntries } from "../scripts/evo_cli.mjs";

const testDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDir, "..");
const cliPath = join(repoRoot, "scripts", "evo_cli.mjs");
const buildPath = join(repoRoot, "scripts", "build_index.mjs");
const starterIndexPath = join(repoRoot, "references", "starter-canonical-index.md");

function runNode(script, args, envExtra = {}) {
  return execFileSync(process.execPath, [script, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...envExtra },
  });
}

test("SKILL.md stays within 4096-byte budget and starter index passes standalone check", () => {
  const skillBytes = Buffer.byteLength(readFileSync(join(repoRoot, "SKILL.md"), "utf8").replace(/\r\n?/g, "\n"), "utf8");
  assert.ok(skillBytes <= 4096, `SKILL.md is ${skillBytes} bytes > 4096`);
  const out = runNode(buildPath, ["--check-skill"]);
  assert.match(out, /OK: Evo standalone skill validated/);
});

test("lookup recalls synonym-shifted colloquial prompts that literal rg misses", () => {
  const entries = parseIndexEntries(starterIndexPath);
  assert.ok(entries.length >= 40);

  const stuckHits = scoreIndexEntries(entries, "一个人缺资料就把整个批次卡住了", { top: 5 });
  assert.ok(stuckHits.some((h) => h.entry.id === "S06"), `Expected S06 in ${stuckHits.map((h) => h.entry.id)}`);

  const cleanupHits = scoreIndexEntries(entries, "把旧的过渡兼容代码清理删掉", { top: 5 });
  assert.ok(cleanupHits.some((h) => h.entry.id === "M03"), `Expected M03 in ${cleanupHits.map((h) => h.entry.id)}`);

  const reconcileHits = scoreIndexEntries(entries, "算出来的金额和历史底稿对不上", { top: 5 });
  assert.ok(
    reconcileHits.some((h) => h.entry.id === "S09" || h.entry.id === "S02"),
    `Expected S09/S02 in ${reconcileHits.map((h) => h.entry.id)}`
  );

  const retryHits = scoreIndexEntries(entries, "重试的时候又重复扣了一遍钱", { top: 5 });
  assert.ok(
    retryHits.some((h) => h.entry.id === "A01" || h.entry.id === "S10"),
    `Expected A01/S10 in ${retryHits.map((h) => h.entry.id)}`
  );
});

test("lookup returns zero hits on unrelated chitchat instead of forcing jargon", () => {
  const entries = parseIndexEntries(starterIndexPath);
  const noiseHits = scoreIndexEntries(entries, "今天中午吃什么面条比较好", { top: 5 });
  assert.equal(noiseHits.length, 0, `Unexpected matches for unrelated query: ${JSON.stringify(noiseHits)}`);
});

test("B6: boolean flags before query (lookup --prefs <query>) do not swallow the query", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-cli-flags-"));
  try {
    const conceptsDir = join(tmp, "knowledge", "concepts");
    mkdirSync(conceptsDir, { recursive: true });
    writeFileSync(
      join(conceptsDir, "evo-preferences.md"),
      "# 偏好\n\n| 场景 | 要 | 不要 |\n|---|---|---|\n| 表格录入 | 行内直接填 | 打开抽屉填一个数 |\n",
      "utf8"
    );
    const cfgPath = join(tmp, "config.json");
    writeFileSync(
      cfgPath,
      JSON.stringify({ knowledgeDir: join(tmp, "knowledge"), indexPath: starterIndexPath }),
      "utf8"
    );

    const jsonOut = runNode(
      cliPath,
      ["lookup", "--prefs", "--json", "一个人缺资料就把整个批次卡住了"],
      { EVO_CONFIG: cfgPath, EVO_INDEX: "", EVO_KNOWLEDGE_DIR: "" }
    );
    const data = JSON.parse(jsonOut);
    assert.equal(data.query, "一个人缺资料就把整个批次卡住了");
    assert.equal(data.preferences.length, 1);
    assert.ok(data.matches.some((m) => m.id === "S06"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("B3 & B4: ledger handles pipe characters losslessly and preserves manual notes and raw lines", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-ledger-pipe-"));
  try {
    const ledgerFile = join(tmp, "evo-ledger.md");
    const env = { EVO_CONFIG: join(tmp, "missing-config.json") };

    // Add entry containing ASCII pipes '|'
    runNode(
      cliPath,
      [
        "ledger",
        "add",
        "--lesson",
        "说通过时写清基准|差额|未比项",
        "--trigger",
        "场景:A|要:B|不要:C",
        "--file",
        ledgerFile,
      ],
      env
    );

    // Append manual notes and a malformed manual row below the table
    const orig = readFileSync(ledgerFile, "utf8");
    writeFileSync(
      ledgerFile,
      `${orig}| 手工草稿行不足八列 | 待补 |\n\n## 我的手工备注\n这里记录一条绝不能被删掉的手写说明。\n`,
      "utf8"
    );

    // Bump L01 and re-read to ensure pipes stayed intact and manual notes survived
    runNode(cliPath, ["ledger", "add", "--bump", "L01", "--file", ledgerFile], env);

    const parsed = parseLedger(ledgerFile);
    assert.equal(parsed.rows.length, 1);
    assert.equal(parsed.rows[0].lesson, "说通过时写清基准|差额|未比项");
    assert.equal(parsed.rows[0].trigger, "场景:A|要:B|不要:C");
    assert.equal(parsed.rows[0].count, 2);
    assert.equal(parsed.rows[0].status, "只记了");

    const updatedText = readFileSync(ledgerFile, "utf8");
    assert.match(updatedText, /\| 手工草稿行不足八列 \| 待补 \|/);
    assert.match(updatedText, /这里记录一条绝不能被删掉的手写说明。/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("ledger supports 3-tier progression with aligned thresholds across bump and doctor/status", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-ledger-test-"));
  try {
    const ledgerFile = join(tmp, "evo-ledger.md");
    const env = { EVO_CONFIG: join(tmp, "missing-config.json") };

    const add1 = runNode(cliPath, ["ledger", "add", "--lesson", "说通过时必须写明跟什么比", "--trigger", "报喜没写基准", "--file", ledgerFile], env);
    assert.match(add1, /Added \[L01\]/);

    const dup = runNode(cliPath, ["ledger", "add", "--lesson", "说通过必须写明跟什么比", "--file", ledgerFile], env);
    assert.match(dup, /Similar ledger entry already exists: \[L01\]/);

    const bump2 = runNode(cliPath, ["ledger", "add", "--bump", "L01", "--file", ledgerFile], env);
    assert.match(bump2, /Bumped \[L01\] to 2x/);
    assert.match(bump2, /recommend promoting/);

    const statusBefore = JSON.parse(runNode(cliPath, ["ledger", "status", "--file", ledgerFile, "--json"], env));
    assert.equal(statusBefore.recordedOnly, 1);
    assert.equal(statusBefore.readyToPromote.length, 1);

    const prom = runNode(cliPath, ["ledger", "promote", "L01", "--to", "rule", "--where", "AGENTS.md", "--file", ledgerFile], env);
    assert.match(prom, /Promoted \[L01\] -> 进规则/);

    const bump3 = runNode(cliPath, ["ledger", "add", "--bump", "L01", "--file", ledgerFile], env);
    assert.match(bump3, /Bumped \[L01\] to 3x/);
    assert.match(bump3, /code test or automated check/);

    const statusAfter = JSON.parse(runNode(cliPath, ["ledger", "status", "--file", ledgerFile, "--json"], env));
    assert.equal(statusAfter.inRules, 1);
    assert.equal(statusAfter.readyForCheck.length, 1);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("B5 & B7: --init creates single-block glossary with isolated EVO_CONFIG, and pure short CJK terms compile", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-init-test-"));
  try {
    const knowledgeDir = join(tmp, "my-knowledge");
    const cfgPath = join(tmp, "evo-config.json");
    const env = { EVO_CONFIG: cfgPath, EVO_INDEX: "", EVO_KNOWLEDGE_DIR: "" };

    // End-to-end --init using EVO_CONFIG isolation
    const initOut = runNode(buildPath, ["--init", "--dir", knowledgeDir], env);
    assert.match(initOut, /Initialized Evo personal lexicon/);
    assert.ok(existsSync(cfgPath));
    assert.ok(existsSync(join(knowledgeDir, "concepts", "personal-engineering-glossary.md")));
    assert.ok(existsSync(join(knowledgeDir, "concepts", "evo-canonical-index.md")));

    // Single-block glossary compiles and passes --check without needing a lookup table
    const checkInit = runNode(buildPath, ["--check"], env);
    assert.match(checkInit, /OK: Evo index in sync/);

    // Pure 4-char CJK term in legacy 2-section glossary also compiles without pairing failure (B5)
    writeFileSync(
      join(knowledgeDir, "concepts", "zh-only-glossary.md"),
      [
        "# 纯中文短术语测试",
        "",
        "### 一、按直觉痛点反查术语",
        "",
        "| 痛点 | 术语 |",
        "|---|---|",
        "| 表格空着自动算零 | **四态空值** |",
        "",
        "### 二、详解",
        "",
        "#### 1. 四态空值",
        "- **白话含义**：区分未填、零值、不适用与解析失败。",
        "- **对 AI 沟通句式**：“严格执行四态空值，禁止静默补零。”",
        "",
      ].join("\n"),
      "utf8"
    );
    const rebuildOut = runNode(buildPath, [], env);
    assert.match(rebuildOut, /Built /);
    const checkAfter = runNode(buildPath, ["--check"], env);
    assert.match(checkAfter, /OK: Evo index in sync/);

    // Isolated doctor reads EVO_CONFIG without depending on host HOME
    const doctorOut = runNode(cliPath, ["doctor", "--json"], env);
    const report = JSON.parse(doctorOut);
    assert.equal(report.skillMdBudgetOk, true);
    assert.equal(report.config.path, cfgPath);
    assert.equal(report.config.exists, true);
    assert.ok(report.index.entries >= 41);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("build_index --check enforces 15-row preferences limit and valid table structure", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-prefs-gate-"));
  try {
    const knowledgeDir = join(tmp, "knowledge");
    const conceptsDir = join(knowledgeDir, "concepts");
    const indexOut = join(conceptsDir, "evo-canonical-index.md");
    mkdirSync(conceptsDir, { recursive: true });
    writeFileSync(
      join(conceptsDir, "sample-glossary.md"),
      [
        "# 示例术语手册",
        "",
        "### 一、核心术语",
        "",
        "#### 1. 四态空值（`Four-State Null`）",
        "- **白话触发**：表格空值自动变零",
        "- **对 AI 沟通句式**：“执行 Four-State Null，禁止静默补零。”",
        "",
      ].join("\n"),
      "utf8"
    );

    runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut]);

    const rows16 = Array.from({ length: 16 }, (_, i) => `| 场景${i + 1} | 要${i + 1} | 不要${i + 1} |`).join("\n");
    writeFileSync(
      join(conceptsDir, "evo-preferences.md"),
      `# 偏好\n\n| 场景 | 要 | 不要 |\n|---|---|---|\n${rows16}\n`,
      "utf8"
    );

    assert.throws(
      () => runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut, "--check"]),
      /preferences limit exceeded \(16 > 15\)/
    );

    const rows15 = Array.from({ length: 15 }, (_, i) => `| 场景${i + 1} | 要${i + 1} | 不要${i + 1} |`).join("\n");
    writeFileSync(
      join(conceptsDir, "evo-preferences.md"),
      `# 偏好\n\n| 场景 | 要 | 不要 |\n|---|---|---|\n${rows15}\n`,
      "utf8"
    );
    const okOut = runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut, "--check"]);
    assert.match(okOut, /OK: Evo index in sync/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("anti-bloat gates: build_index rejects >100 entries and >60/150 char trigger/contract", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-metabolism-gate-"));
  try {
    const knowledgeDir = join(tmp, "knowledge");
    const conceptsDir = join(knowledgeDir, "concepts");
    const indexOut = join(conceptsDir, "evo-canonical-index.md");
    mkdirSync(conceptsDir, { recursive: true });

    // 1. Over 100 entries (test with EVO_MAX_ENTRIES=2 for speed, then verify default 100 via 101 entries)
    const blocks101 = Array.from(
      { length: 101 },
      (_, i) => `#### ${i + 1}. 术语${i + 1}（\`Term-${i + 1}\`）\n- **白话触发**：短触发${i + 1}\n- **对 AI 沟通句式**：“短契约${i + 1}。”`
    ).join("\n\n");
    writeFileSync(join(conceptsDir, "big-glossary.md"), `# 满载测试\n\n### 一、核心\n\n${blocks101}\n`, "utf8");
    assert.throws(
      () => runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut]),
      /Index entry limit exceeded \(101 > 100\)/
    );

    // 2. Over 60-char trigger & over 150-char contract
    const longSym = "太".repeat(65);
    const longCon = "契".repeat(155);
    writeFileSync(
      join(conceptsDir, "big-glossary.md"),
      `# 超长测试\n\n### 一、核心\n\n#### 1. 超长条目（\`Too-Long\`）\n- **白话触发**：${longSym}\n- **对 AI 沟通句式**：“${longCon}”\n`,
      "utf8"
    );
    assert.throws(
      () => runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut]),
      /Entry trigger length exceeded[\s\S]*Entry contract length exceeded/
    );

    // 3. Valid concise entry passes
    writeFileSync(
      join(conceptsDir, "big-glossary.md"),
      `# 合规测试\n\n### 一、核心\n\n#### 1. 精炼条目（\`Concise-Term\`）\n- **白话触发**：简短清晰的白话触发\n- **对 AI 沟通句式**：“简短清晰的一锤定音契约。”\n`,
      "utf8"
    );
    const built = runNode(buildPath, ["--source", knowledgeDir, "--out", indexOut]);
    assert.match(built, /Built /);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("ledger clean previews cleanable rows without mutating and only removes them on --apply", () => {
  const tmp = mkdtempSync(join(tmpdir(), "evo-ledger-clean-"));
  try {
    const ledgerFile = join(tmp, "evo-ledger.md");
    const env = { EVO_CONFIG: join(tmp, "missing-config.json") };

    // L01: stale 1x (>120d old)
    runNode(cliPath, ["ledger", "add", "--lesson", "偶发旧错", "--date", "2026-06-01", "--file", ledgerFile], env);
    // L02: promoted to check (cleanable immediately)
    runNode(cliPath, ["ledger", "add", "--lesson", "已变代码检查的坑", "--date", "2026-12-20", "--file", ledgerFile], env);
    runNode(cliPath, ["ledger", "promote", "L02", "--to", "check", "--where", "tests/a.test.js", "--date", "2026-12-25", "--file", ledgerFile], env);
    // L03: recent active 1x (must stay)
    runNode(cliPath, ["ledger", "add", "--lesson", "近期还在观察的教训", "--date", "2026-12-30", "--file", ledgerFile], env);

    // Append manual note to verify --apply preserves it
    writeFileSync(ledgerFile, `${readFileSync(ledgerFile, "utf8")}\n## 备注\n保留这段手写备注。\n`, "utf8");

    // Dry-run must NOT mutate file
    const dryJson = JSON.parse(
      runNode(cliPath, ["ledger", "clean", "--date", "2027-01-01", "--file", ledgerFile, "--json"], env)
    );
    assert.equal(dryJson.applied, false);
    assert.equal(dryJson.candidates.length, 2);
    assert.equal(parseLedger(ledgerFile).rows.length, 3);

    // --apply removes L01 and L02, keeps L03 and manual note
    const applyJson = JSON.parse(
      runNode(cliPath, ["ledger", "clean", "--apply", "--date", "2027-01-01", "--file", ledgerFile, "--json"], env)
    );
    assert.equal(applyJson.applied, true);
    assert.equal(applyJson.removedCount, 2);
    const remaining = parseLedger(ledgerFile);
    assert.equal(remaining.rows.length, 1);
    assert.equal(remaining.rows[0].id, "L03");
    assert.match(readFileSync(ledgerFile, "utf8"), /保留这段手写备注。/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
