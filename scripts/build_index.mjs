#!/usr/bin/env node
/**
 * Evo (Theory of Evolution / ToE) — Single-Source Canonical Index Compiler & Validator.
 *
 * Compiles human-readable Markdown glossaries (concepts/*-glossary.md) and domain macro
 * disambiguators (patterns/*playbook*.md, if present) into a compact 1-line-per-entry
 * rg-friendly index (`evo-canonical-index.md`), and validates:
 *   1. Evo SKILL.md stays within the 4 KiB explicit-skill budget.
 *   2. Every compiled `#L<line>` anchor resolves within its source file.
 *   3. Zero duplicate entry IDs.
 *
 * Usage:
 *   node scripts/build_index.mjs [--source <knowledgeDir>] [--out <indexPath>] [--check | --check-skill]
 *   node scripts/build_index.mjs --init [--dir <knowledgeDir>] [--force-config]
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(scriptDir, "..");
const realSkillDir = realpathSync(skillDir);

function argValue(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

function loadEvoConfig() {
  const cfgPath = join(homedir(), ".config", "evo", "config.json");
  if (!existsSync(cfgPath)) return {};
  try {
    return JSON.parse(readFileSync(cfgPath, "utf8")) || {};
  } catch {
    return {};
  }
}

const checkOnly = process.argv.includes("--check");
const checkSkillOnly = process.argv.includes("--check-skill");
const initMode = process.argv.includes("--init");
const forceConfig = process.argv.includes("--force-config");
const evoCfg = loadEvoConfig();

function bootstrapPersonalLexicon() {
  const targetKnowledgeDir = resolve(
    argValue("--dir") || argValue("--source") || evoCfg.knowledgeDir || join(homedir(), ".config", "evo", "knowledge")
  );
  const targetConceptsDir = join(targetKnowledgeDir, "concepts");
  const targetIndexPath = resolve(argValue("--out") || join(targetConceptsDir, "evo-canonical-index.md"));
  mkdirSync(targetConceptsDir, { recursive: true });

  const existingGlossaries = readdirSync(targetConceptsDir).filter((f) => f.endsWith("-glossary.md"));
  let createdGlossary = null;
  if (existingGlossaries.length === 0) {
    const starterFile = join(skillDir, "references/starter-canonical-index.md");
    const starterRaw = readFileSync(starterFile, "utf8").replace(/\r\n?/g, "\n");
    const parsed = [];
    for (const ln of starterRaw.split("\n")) {
      const m = ln.match(/^- `\[([A-Z0-9-]+)\]` \| (.+?) \| \*\*(.+?)\*\* \| (.+)$/);
      if (m) parsed.push({ code: m[1], symptom: m[2].trim(), term: m[3].trim(), contract: m[4].trim() });
    }
    const tableRows = parsed.map((p) => `| ${p.symptom} | **${p.term}** |`).join("\n");
    const detailBlocks = parsed
      .map(
        (p, i) =>
          `#### ${i + 1}. ${p.term}\n- **白话含义**：围绕「${p.symptom}」锁死工程与协作边界。\n- **对 AI 沟通句式**：“${p.contract}”`
      )
      .join("\n\n");
    const md = [
      "# 个人工程与人机协作核心术语手册（初始母本）",
      "",
      "> 由 `Evo build_index.mjs --init` 自动初始化。日常可通过 `$evo init` 挖矿扩充或 `$evo learn` 持续演进，修改后运行 `node ~/.agents/skills/evo/scripts/build_index.mjs` 单源重编索引。",
      "",
      "### 一、按直觉痛点反查术语（速查总表）",
      "",
      "| 当你直觉感到这个问题时 | 直接对 AI 使用的术语（中英双锚定） |",
      "|---|---|",
      tableRows,
      "",
      "---",
      "",
      "### 二、核心术语详解",
      "",
      detailBlocks,
      "",
    ].join("\n");
    createdGlossary = join(targetConceptsDir, "personal-engineering-glossary.md");
    writeFileSync(createdGlossary, md, "utf8");
  }

  const cfgDir = join(homedir(), ".config", "evo");
  const cfgPath = join(cfgDir, "config.json");
  let wroteConfig = false;
  if (!existsSync(cfgPath) || forceConfig) {
    mkdirSync(cfgDir, { recursive: true });
    writeFileSync(
      cfgPath,
      JSON.stringify({ knowledgeDir: targetKnowledgeDir, indexPath: targetIndexPath }, null, 2) + "\n",
      "utf8"
    );
    wroteConfig = true;
  }
  return { targetKnowledgeDir, targetIndexPath, createdGlossary, wroteConfig, cfgPath };
}

const initResult = initMode ? bootstrapPersonalLexicon() : null;
const activeCfg = initMode ? loadEvoConfig() : evoCfg;
const explicitSource =
  (initResult && initResult.targetKnowledgeDir) ||
  argValue("--source") ||
  process.env.EVO_KNOWLEDGE_DIR ||
  activeCfg.knowledgeDir ||
  (activeCfg.indexPath ? resolve(dirname(activeCfg.indexPath), "..") : null);
const defaultKnowledgeDir = resolve(realSkillDir, "../../../knowledge");
const sourceDir = resolve(explicitSource || defaultKnowledgeDir);
const outPath = resolve(
  (initResult && initResult.targetIndexPath) ||
    argValue("--out") ||
    (!argValue("--source") ? process.env.EVO_INDEX || activeCfg.indexPath : null) ||
    join(sourceDir, "concepts/evo-canonical-index.md")
);

const SKILL_MAX_BYTES = 4096;
const failures = [];

// 1. Validate SKILL.md budget & built-in starter-canonical-index.md
const skillMdPath = join(skillDir, "SKILL.md");
const skillBytes = Buffer.byteLength(readFileSync(skillMdPath, "utf8").replace(/\r\n?/g, "\n"), "utf8");
if (skillBytes > SKILL_MAX_BYTES) {
  failures.push(`SKILL.md budget exceeded: ${skillBytes} bytes > ${SKILL_MAX_BYTES} bytes`);
}

const starterPath = join(skillDir, "references/starter-canonical-index.md");
const starterIds = new Set();
if (!existsSync(starterPath)) {
  failures.push("Missing references/starter-canonical-index.md");
} else {
  const starterRaw = readFileSync(starterPath, "utf8");
  for (const m of starterRaw.matchAll(/^- `\[([A-Z0-9-]+)\]`/gm)) {
    if (starterIds.has(m[1])) failures.push(`Duplicate starter ID: ${m[1]}`);
    starterIds.add(m[1]);
  }
  if (starterIds.size < 36) {
    failures.push(`Starter index denominator too small: ${starterIds.size} < 36`);
  }
}

if (checkSkillOnly || (checkOnly && !explicitSource && !existsSync(join(sourceDir, "concepts")))) {
  if (failures.length > 0) {
    console.error("Evo standalone skill validation failed:");
    for (const f of failures) console.error(`- ${f}`);
    process.exit(1);
  }
  console.log(`OK: Evo standalone skill validated (starter=${starterIds.size} entries, SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`);
  process.exit(0);
}

if (!existsSync(join(sourceDir, "concepts"))) {
  console.error(`Source concepts directory not found: ${join(sourceDir, "concepts")}`);
  process.exit(1);
}

const cleanInline = (s) =>
  s
    .replace(/<br\s*\/?>/gi, " / ")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

function parseGlossaryVolume(filePath, volPrefix) {
  const raw = readFileSync(filePath, "utf8").replace(/\r\n?/g, "\n");
  const lines = raw.split("\n");
  const relFromOut = relative(dirname(outPath), filePath).replace(/\\/g, "/");

  // Parse Section 1 reverse-lookup rows in order
  const lookupRows = [];
  let inSection1 = false;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (/^###\s+一、/.test(ln)) {
      inSection1 = true;
      continue;
    }
    if (inSection1 && /^###\s+[二三四五六七八九十]、/.test(ln)) {
      break;
    }
    if (inSection1 && ln.startsWith("|") && !ln.includes("---") && !ln.includes("当你直觉感到")) {
      const cells = ln
        .split("|")
        .slice(1, -1)
        .map((c) => cleanInline(c));
      if (cells.length >= 2 && cells[0] && cells[1]) {
        lookupRows.push({ symptom: cells[0], termLabel: cells[1], tableLine: i + 1 });
      }
    }
  }

  // Parse numbered detail sections `#### N. Title`
  const detailsByNum = new Map();
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const m = ln.match(/^####\s+(\d+)\.\s+(.+)$/);
    if (m) {
      current = { num: Number(m[1]), heading: cleanInline(m[2]), line: i + 1, contract: "" };
      detailsByNum.set(current.num, current);
      continue;
    }
    if (current && /^###/.test(ln)) {
      current = null;
      continue;
    }
    if (current && ln.includes("**对 AI 沟通句式**")) {
      const afterColon = ln.replace(/^.*?\*\*对 AI 沟通句式\*\*[：:]\s*/, "");
      current.contract = cleanInline(afterColon.replace(/^[“"]+|[”"]+$/g, ""));
    } else if (current && !current.contract && ln.includes("**白话含义**")) {
      const afterColon = ln.replace(/^.*?\*\*白话含义\*\*[：:]\s*/, "");
      current.contract = cleanInline(afterColon).slice(0, 140);
    }
  }

  // Match Section 1 lookup rows to numbered detail sections by Canonical Term tokens (fallback to positional index)
  function extractKeyTokens(str) {
    const ascii = (str.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || []).filter(
      (w) => w.length >= 2 && !["vs", "and", "or", "of", "to", "in", "by", "no", "non", "the", "for"].includes(w)
    );
    const cjkBigrams = [];
    const cjk = (str.match(/[\u4e00-\u9fff]+/g) || []).join("");
    for (let k = 0; k + 1 < cjk.length; k++) cjkBigrams.push(cjk.slice(k, k + 2));
    return { ascii: new Set(ascii), cjk: new Set(cjkBigrams) };
  }

  const rowTokens = lookupRows.map((r) => extractKeyTokens(r.termLabel));
  const usedRows = new Set();
  const matchedRowForNum = new Map();

  for (const [num, det] of detailsByNum.entries()) {
    const dt = extractKeyTokens(det.heading);
    let bestIdx = -1;
    let bestScore = 0;
    for (let rIdx = 0; rIdx < lookupRows.length; rIdx++) {
      if (usedRows.has(rIdx)) continue;
      let score = 0;
      for (const w of dt.ascii) if (rowTokens[rIdx].ascii.has(w)) score += 4;
      for (const bg of dt.cjk) if (rowTokens[rIdx].cjk.has(bg)) score += 1;
      if (rIdx === num - 1) score += 0.5; // tie-breaker prefers same index
      if (score > bestScore) {
        bestScore = score;
        bestIdx = rIdx;
      }
    }
    if (bestIdx !== -1 && bestScore >= 3) {
      usedRows.add(bestIdx);
      matchedRowForNum.set(num, lookupRows[bestIdx]);
    }
  }

  const count = Math.max(lookupRows.length, detailsByNum.size);
  const entries = [];
  let nextUnused = 0;
  for (let idx = 1; idx <= count; idx++) {
    const det = detailsByNum.get(idx);
    let row = matchedRowForNum.get(idx);
    if (!row && lookupRows.length > 0) {
      if (!usedRows.has(idx - 1) && idx - 1 < lookupRows.length) {
        usedRows.add(idx - 1);
        row = lookupRows[idx - 1];
      } else {
        while (nextUnused < lookupRows.length && usedRows.has(nextUnused)) nextUnused++;
        if (nextUnused < lookupRows.length) {
          usedRows.add(nextUnused);
          row = lookupRows[nextUnused];
        }
      }
    }
    const id = `${volPrefix}-${String(idx).padStart(2, "0")}`;
    const symptom = row ? row.symptom : det ? det.heading : "";
    const term = det ? det.heading : row ? row.termLabel : "";
    const contract = det && det.contract ? det.contract : "按详版词条约束边界与禁止反模式实施";
    const anchorLine = det ? det.line : row ? row.tableLine : 1;
    if (anchorLine < 1 || anchorLine > lines.length) {
      failures.push(`Invalid line anchor ${relFromOut}#L${anchorLine} for ${id}`);
    }
    entries.push(`- \`[${id}]\` | ${symptom} | **${term}** | ${contract} | \`${relFromOut}#L${anchorLine}\``);
  }
  return entries;
}

// Domain/Architecture/UX/Media macro disambiguators from Playbook Section 3 (excluding pure global chat/git rules)
const DOMAIN_MACRO_IDS = new Set([
  "A4",
  "A5",
  "B1",
  "B2",
  "B3",
  "B4",
  "B6",
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "D2",
  "D3",
  "D5",
  "E1",
  "E2",
  "E3",
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
]);

function parsePlaybookMacros(playbookPath) {
  if (!existsSync(playbookPath)) return [];
  const raw = readFileSync(playbookPath, "utf8").replace(/\r\n?/g, "\n");
  const lines = raw.split("\n");
  const relFromOut = relative(dirname(outPath), playbookPath).replace(/\\/g, "/");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (!ln.startsWith("|")) continue;
    const cells = ln
      .split("|")
      .slice(1, -1)
      .map((c) => cleanInline(c));
    if (cells.length >= 5 && DOMAIN_MACRO_IDS.has(cells[0])) {
      const code = `M-${cells[0]}`;
      const phrase = cells[1].replace(/（[^）]*）$/g, "").trim();
      const trap = cells[2];
      const term = cells[3];
      const contract = cells[4];
      out.push(
        `- \`[${code}]\` | ${phrase} | **${term}** | 禁：${trap} 契约：${contract} | \`${relFromOut}#L${i + 1}\``
      );
    }
  }
  return out;
}

const conceptDir = join(sourceDir, "concepts");
const glossaryFiles = readdirSync(conceptDir)
  .filter((f) => f.endsWith("-glossary.md"))
  .sort();

// Stable ordering: system-engineering -> V1, ai-orchestration -> V2, rich-media -> V3, any custom -> V4+
const orderedOrder = [
  "system-engineering-ai-collaboration-glossary.md",
  "ai-orchestration-async-and-knowledge-glossary.md",
  "rich-media-3d-cad-and-interaction-glossary.md",
];
glossaryFiles.sort((a, b) => {
  const ia = orderedOrder.indexOf(a);
  const ib = orderedOrder.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b);
});

const sections = [];
const allIds = new Set();

const playbookPath = join(sourceDir, "patterns/intuition-to-canonical-vocabulary-playbook.md");
const macroEntries = parsePlaybookMacros(playbookPath);
if (macroEntries.length > 0) {
  sections.push(`## 0. 高频多义口令与领域审美/防呆契约消歧（${macroEntries.length} 项）\n\n${macroEntries.join("\n")}`);
}

glossaryFiles.forEach((fname, idx) => {
  const prefix = `V${idx + 1}`;
  const full = join(conceptDir, fname);
  const titleMatch = readFileSync(full, "utf8").match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : fname;
  const entries = parseGlossaryVolume(full, prefix);
  sections.push(`## ${idx + 1}. ${title}（${entries.length} 项）\n\n${entries.join("\n")}`);
});

const compiled = [
  "<!-- 自动生成文件：由 Evo scripts/build_index.mjs 从权威词典编译生成，请修改源词典后重跑脚本，勿直接手改 -->",
  "# Evo 单行机器检索总索引（Canonical Term Fast-Lookup Index）",
  "",
  "> 供显式技能 `$evo` 通过 `rg` 按关键词秒级抽取（每次仅注入命中的 1～3 行，无需通读整卷详版；需深水区细节时按行末 `#L行号` 定向跳读 20 行）。",
  "> 字段格式：`- [ID] | 直觉痛点或习惯口令 | 中英标准术语 (Canonical Term) | 一锤定音硬契约 | 详版坐标`",
  "",
  ...sections,
  "",
].join("\n");

for (const m of compiled.matchAll(/^- `\[([A-Z0-9-]+)\]`/gm)) {
  if (allIds.has(m[1])) failures.push(`Duplicate entry ID: ${m[1]}`);
  allIds.add(m[1]);
}

if (failures.length > 0) {
  console.error("Evo index build validation failed:");
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}

if (checkOnly) {
  const existing = existsSync(outPath) ? readFileSync(outPath, "utf8").replace(/\r\n?/g, "\n") : "";
  if (existing !== compiled) {
    console.error(`Evo index out of sync: ${outPath} differs from source glossaries. Run: node ~/.agents/skills/evo/scripts/build_index.mjs`);
    process.exit(1);
  }
  console.log(`OK: Evo index in sync (${allIds.size} entries, SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`);
} else {
  writeFileSync(outPath, compiled, "utf8");
  if (initResult) {
    console.log(
      `Initialized Evo personal lexicon:\n- knowledgeDir: ${initResult.targetKnowledgeDir}\n- glossary: ${initResult.createdGlossary || "(kept existing)"}\n- config: ${initResult.cfgPath} (${initResult.wroteConfig ? "written" : "kept existing"})`
    );
  }
  console.log(
    `Built ${outPath} (${allIds.size} entries, ${Buffer.byteLength(compiled, "utf8")}B; SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`
  );
}
