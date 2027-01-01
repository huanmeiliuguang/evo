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
 *   node scripts/build_index.mjs [--source <knowledgeDir|conceptsDir>] [--out <indexPath>] [--check | --check-skill]
 *   node scripts/build_index.mjs --init [--dir <knowledgeDir>] [--force-config]
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { STATUS_CODES } from "node:http";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(scriptDir, "..");
const realSkillDir = realpathSync(skillDir);
const PLAYBOOK_REL_PATH = "patterns/intuition-to-canonical-vocabulary-playbook.md";

function argValue(flag) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && idx + 1 < process.argv.length ? process.argv[idx + 1] : null;
}

function readUtf8(path) {
  return readFileSync(path, "utf8").replace(/^\uFEFF/, "");
}

function atomicWriteUtf8(targetPath, content) {
  mkdirSync(dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  try {
    writeFileSync(tempPath, content, "utf8");
    try {
      renameSync(tempPath, targetPath);
    } catch (error) {
      if (process.platform !== "win32" || !["EPERM", "EACCES"].includes(error.code)) throw error;
      writeFileSync(targetPath, content, "utf8");
    }
  } finally {
    rmSync(tempPath, { force: true });
  }
}

function getEvoConfigPath() {
  return process.env.EVO_CONFIG
    ? resolve(process.env.EVO_CONFIG)
    : join(homedir(), ".config", "evo", "config.json");
}

function loadEvoConfig() {
  const cfgPath = getEvoConfigPath();
  if (!existsSync(cfgPath)) return {};
  try {
    return JSON.parse(readUtf8(cfgPath)) || {};
  } catch {
    console.warn("Warning: could not read or parse Evo config.json; using defaults.");
    return {};
  }
}

const checkOnly = process.argv.includes("--check");
const checkSkillOnly = process.argv.includes("--check-skill");
const initMode = process.argv.includes("--init");
const forceConfig = process.argv.includes("--force-config");
const evoCfg = loadEvoConfig();

function isPathUnderRoot(candidatePath, rootDir) {
  const rel = relative(resolve(rootDir), resolve(candidatePath));
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
}

function findGlossaryFiles(conceptsDir) {
  return existsSync(conceptsDir)
    ? readdirSync(conceptsDir).filter((file) => file.endsWith("-glossary.md"))
    : [];
}

function isKnowledgeRootDir(dirPath) {
  try {
    return findGlossaryFiles(join(dirPath, "concepts")).length > 0 || existsSync(join(dirPath, PLAYBOOK_REL_PATH));
  } catch {
    // ignore unreadable directories
  }
  return false;
}

function resolveCliSource() {
  const cliDir = argValue("--dir");
  const cliSource = argValue("--source");
  if (cliDir || !cliSource) return cliDir;
  const sourcePath = resolve(cliSource);
  const parent = dirname(sourcePath);
  if (basename(sourcePath) === "concepts" && existsSync(sourcePath) &&
      !isKnowledgeRootDir(sourcePath) && isKnowledgeRootDir(parent)) {
    return parent;
  }
  return sourcePath;
}

function assertIndexIsNotSource(indexPath, knowledgeDir, glossaryFiles) {
  const sourcePaths = glossaryFiles.map((file) => join(knowledgeDir, "concepts", file));
  const playbookPath = join(knowledgeDir, PLAYBOOK_REL_PATH);
  if (existsSync(playbookPath)) sourcePaths.push(playbookPath);
  const realIndexPath = existsSync(indexPath) ? realpathSync.native(indexPath) : indexPath;
  const conflict = sourcePaths.find((sourcePath) =>
    sourcePath === indexPath || (existsSync(sourcePath) && realpathSync.native(sourcePath) === realIndexPath)
  );
  if (conflict) {
    console.error(`Refusing to use source file ${conflict} as Evo index: ${indexPath}`);
    process.exit(1);
  }
}

function inspectExistingIndexOwnership(indexFile) {
  const idx = resolve(indexFile);
  if (!existsSync(idx)) return { exists: false, ownerRoot: null, conflicted: false };
  try {
    const raw = readUtf8(idx).replace(/\r\n?/g, "\n");
    const owners = new Set();
    for (const ln of raw.split("\n")) {
      const gm = ln.match(/^- `\[[A-Z0-9-]+\]` \| .+ \| `([^`|\n]+?-glossary\.md)#L\d+`$/);
      if (gm) {
        const glossaryAbs = resolve(dirname(idx), gm[1]);
        const conceptsDir = dirname(glossaryAbs);
        if (basename(conceptsDir) === "concepts") {
          owners.add(resolve(conceptsDir, ".."));
        } else {
          return { exists: true, ownerRoot: null, conflicted: true };
        }
        continue;
      }
      const pm = ln.match(/^- `\[M-[A-Z0-9-]+\]` \| .+ \| `([^`|\n]+?intuition-to-canonical-vocabulary-playbook\.md)#L\d+`$/);
      if (pm) {
        const playbookAbs = resolve(dirname(idx), pm[1]);
        const patternsDir = dirname(playbookAbs);
        if (basename(patternsDir) === "patterns") {
          owners.add(resolve(patternsDir, ".."));
        } else {
          return { exists: true, ownerRoot: null, conflicted: true };
        }
      }
    }
    if (owners.size === 1) {
      return { exists: true, ownerRoot: [...owners][0], conflicted: false };
    }
    if (owners.size > 1) {
      return { exists: true, ownerRoot: null, conflicted: true };
    }
  } catch {
    return { exists: true, ownerRoot: null, conflicted: true };
  }
  return { exists: true, ownerRoot: null, conflicted: false };
}

function findEnclosingGlossaryRoot(targetPath) {
  let cur = dirname(resolve(targetPath));
  while (true) {
    const candidateRoot = basename(cur) === "concepts" ? resolve(cur, "..") : cur;
    if (isKnowledgeRootDir(candidateRoot)) {
      return candidateRoot;
    }
    const next = dirname(cur);
    if (next === cur) break;
    cur = next;
  }
  return null;
}

function inferConfiguredRoot(cfg) {
  if (cfg.knowledgeDir) return resolve(cfg.knowledgeDir);
  if (cfg.indexPath) {
    const idx = resolve(cfg.indexPath);
    const info = inspectExistingIndexOwnership(idx);
    if (info.ownerRoot) return info.ownerRoot;
    return resolve(dirname(idx), "..");
  }
  return null;
}

function isEnvIndexForRoot(envIndex, rootDir) {
  return isConfiguredIndexForRoot(envIndex, rootDir);
}

function isConfiguredIndexForRoot(cfgIndex, rootDir) {
  const idx = resolve(cfgIndex);
  const root = resolve(rootDir);
  const info = inspectExistingIndexOwnership(idx);
  if (info.conflicted) return false;
  if (info.ownerRoot) return info.ownerRoot === root;
  const parent = dirname(idx);
  if (parent === root && basename(idx) === "evo-canonical-index.md" && basename(root) === "concepts") {
    return false;
  }
  if (isPathUnderRoot(idx, root)) {
    return !hasNestedChildKnowledgeRoot(idx, root);
  }
  const enclosingRoot = findEnclosingGlossaryRoot(idx);
  if (enclosingRoot && enclosingRoot !== root) return false;
  return true;
}

function assertIndexOwnershipCompatible(indexFile, targetRoot, { explicitCliOut }) {
  if (explicitCliOut) return;
  const info = inspectExistingIndexOwnership(indexFile);
  if (!info.exists) return;
  const root = resolve(targetRoot);
  if (info.conflicted || (info.ownerRoot && info.ownerRoot !== root)) {
    const ownerDesc = info.ownerRoot || "conflicting glossary roots";
    console.error(
      `Refusing to overwrite or validate existing Evo index ${resolve(indexFile)} (owned by ${ownerDesc}) against knowledgeDir ${root}. Pass --out <indexFile> explicitly to target a separate index.`
    );
    process.exit(1);
  }
}

function hasNestedChildKnowledgeRoot(candidatePath, rootDir) {
  const root = resolve(rootDir);
  let cur = dirname(resolve(candidatePath));
  while (isPathUnderRoot(cur, root)) {
    if (cur !== join(root, "concepts") && isKnowledgeRootDir(cur)) {
      return true;
    }
    const next = dirname(cur);
    if (next === cur) break;
    cur = next;
  }
  return false;
}

function resolveDefaultIndexPath(targetRoot, { cliSource, cfgRoot }) {
  const cliOut = argValue("--out");
  if (cliOut) return resolve(cliOut);
  if (cliSource) return join(resolve(targetRoot), "concepts/evo-canonical-index.md");

  const sameConfiguredRoot = Boolean(cfgRoot && resolve(targetRoot) === resolve(cfgRoot));
  const rawEnvIndex = process.env.EVO_INDEX ? resolve(process.env.EVO_INDEX) : null;
  if (rawEnvIndex && isEnvIndexForRoot(rawEnvIndex, targetRoot)) {
    return rawEnvIndex;
  }
  if (
    sameConfiguredRoot &&
    evoCfg.indexPath &&
    isConfiguredIndexForRoot(evoCfg.indexPath, targetRoot)
  ) {
    return resolve(evoCfg.indexPath);
  }
  return join(resolve(targetRoot), "concepts/evo-canonical-index.md");
}

function bootstrapPersonalLexicon(cliDir) {
  const cfgRoot = inferConfiguredRoot(evoCfg);
  const targetKnowledgeDir = resolve(
    cliDir ||
    process.env.EVO_KNOWLEDGE_DIR ||
    cfgRoot ||
    join(homedir(), ".config", "evo", "knowledge")
  );
  const targetConceptsDir = join(targetKnowledgeDir, "concepts");
  const targetIndexPath = resolveDefaultIndexPath(targetKnowledgeDir, {
    cliSource: cliDir,
    cfgRoot,
    allowStandaloneEnvIndex: false,
  });
  const existingGlossaries = findGlossaryFiles(targetConceptsDir);
  const starterGlossaryName = "personal-engineering-glossary.md";
  assertIndexIsNotSource(
    targetIndexPath,
    targetKnowledgeDir,
    existingGlossaries.length > 0 ? existingGlossaries : [starterGlossaryName]
  );
  assertIndexOwnershipCompatible(targetIndexPath, targetKnowledgeDir, {
    explicitCliOut: Boolean(argValue("--out")),
  });
  mkdirSync(dirname(targetIndexPath), { recursive: true });
  mkdirSync(targetConceptsDir, { recursive: true });

  let createdGlossary = null;
  if (existingGlossaries.length === 0) {
    const starterFile = join(skillDir, "references/starter-canonical-index.md");
    const starterRaw = readUtf8(starterFile).replace(/\r\n?/g, "\n");
    const parsed = [];
    for (const ln of starterRaw.split("\n")) {
      const m = ln.match(/^- `\[([A-Z0-9-]+)\]` \| (.+?) \| \*\*(.+?)\*\* \| (.+)$/);
      if (m) parsed.push({ code: m[1], symptom: m[2].trim(), term: m[3].trim(), contract: m[4].trim() });
    }
    const detailBlocks = parsed
      .map(
        (p, i) =>
          `#### ${i + 1}. ${p.term}\n- **白话触发**：${p.symptom}\n- **对 AI 沟通句式**：“${p.contract}”`
      )
      .join("\n\n");
    const md = [
      "# 个人工程与人机协作核心术语手册（初始母本）",
      "",
      "> 由 `Evo build_index.mjs --init` 自动初始化（简洁单块格式，一处编辑即可编译）。日常可通过 `$evo init` 挖矿扩充或 `$evo learn` 持续演进，修改后运行 `node <evo 目录>/scripts/build_index.mjs` 单源重编索引。",
      "",
      "### 一、核心术语详解",
      "",
      detailBlocks,
      "",
    ].join("\n");
    createdGlossary = join(targetConceptsDir, starterGlossaryName);
    atomicWriteUtf8(createdGlossary, md);
  }

  const cfgPath = getEvoConfigPath();
  const cfgDir = dirname(cfgPath);
  let wroteConfig = false;
  if (!existsSync(cfgPath) || forceConfig) {
    mkdirSync(cfgDir, { recursive: true });
    atomicWriteUtf8(
      cfgPath,
      JSON.stringify({ knowledgeDir: targetKnowledgeDir, indexPath: targetIndexPath }, null, 2) + "\n"
    );
    wroteConfig = true;
  }
  return { targetKnowledgeDir, targetIndexPath, createdGlossary, wroteConfig, cfgPath };
}

const cliSourceDir = resolveCliSource();
const initResult = initMode ? bootstrapPersonalLexicon(cliSourceDir) : null;
const cfgKnowledgeRoot = inferConfiguredRoot(evoCfg);
const explicitSource =
  (initResult && initResult.targetKnowledgeDir) ||
  cliSourceDir ||
  process.env.EVO_KNOWLEDGE_DIR ||
  cfgKnowledgeRoot;
const repoKnowledgeCandidate = resolve(realSkillDir, "../../../knowledge");
const defaultKnowledgeDir = isKnowledgeRootDir(repoKnowledgeCandidate)
  ? repoKnowledgeCandidate
  : join(homedir(), ".config", "evo", "knowledge");
const sourceDir = resolve(explicitSource || defaultKnowledgeDir);
const outPath = resolve(
  (initResult && initResult.targetIndexPath) ||
    resolveDefaultIndexPath(sourceDir, {
      cliSource: cliSourceDir,
      cfgRoot: cfgKnowledgeRoot,
      allowStandaloneEnvIndex: true,
    })
);
const standaloneFallback = checkOnly && !explicitSource && !existsSync(outPath) && !isKnowledgeRootDir(sourceDir);

const SKILL_MAX_BYTES = 4096;
const MAX_INDEX_ENTRIES =
  Number.parseInt(process.env.EVO_MAX_ENTRIES || "", 10) ||
  Number.parseInt(String(evoCfg.maxEntries || ""), 10) ||
  100;
const MAX_SYMPTOM_CHARS =
  Number.parseInt(process.env.EVO_MAX_SYMPTOM_CHARS || "", 10) ||
  Number.parseInt(String(evoCfg.maxSymptomChars || ""), 10) ||
  60;
const MAX_CONTRACT_CHARS =
  Number.parseInt(process.env.EVO_MAX_CONTRACT_CHARS || "", 10) ||
  Number.parseInt(String(evoCfg.maxContractChars || ""), 10) ||
  150;
const charLen = (s) => Array.from(String(s || "")).length;
const failures = [];
const compiledEntryMeta = [];

// 1. Validate SKILL.md budget & built-in starter-canonical-index.md
const skillMdPath = join(skillDir, "SKILL.md");
const skillBytes = Buffer.byteLength(readUtf8(skillMdPath).replace(/\r\n?/g, "\n"), "utf8");
if (skillBytes > SKILL_MAX_BYTES) {
  failures.push(`SKILL.md budget exceeded: ${skillBytes} bytes > ${SKILL_MAX_BYTES} bytes`);
}

const starterPath = join(skillDir, "references/starter-canonical-index.md");
const starterIds = new Set();
if (!existsSync(starterPath)) {
  failures.push("Missing references/starter-canonical-index.md");
} else {
  const starterRaw = readUtf8(starterPath);
  for (const m of starterRaw.matchAll(/^- `\[([A-Z0-9-]+)\]`/gm)) {
    if (starterIds.has(m[1])) failures.push(`Duplicate starter ID: ${m[1]}`);
    starterIds.add(m[1]);
  }
  if (starterIds.size < 40) {
    failures.push(`Starter index denominator too small: ${starterIds.size} < 40`);
  }
}

if (checkSkillOnly || standaloneFallback) {
  if (failures.length > 0) {
    console.error("Evo standalone skill validation failed:");
    for (const f of failures) console.error(`- ${f}`);
    process.exit(1);
  }
  console.log(`OK: Evo standalone skill validated (starter=${starterIds.size} entries, SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`);
  process.exit(0);
}

const conceptDir = join(sourceDir, "concepts");
if (!isKnowledgeRootDir(sourceDir)) {
  console.error(existsSync(conceptDir)
    ? `No source glossaries (*-glossary.md) or playbook found under knowledgeDir: ${sourceDir}`
    : `Source concepts directory not found: ${conceptDir}`);
  process.exit(1);
}

const glossaryFiles = findGlossaryFiles(conceptDir).sort();
const playbookPath = join(sourceDir, PLAYBOOK_REL_PATH);
assertIndexIsNotSource(outPath, sourceDir, glossaryFiles);
assertIndexOwnershipCompatible(outPath, sourceDir, {
  explicitCliOut: Boolean(argValue("--out")),
});

function validatePreferencesTable(prefPath) {
  if (!existsSync(prefPath)) return;
  const lines = readUtf8(prefPath).replace(/\r\n?/g, "\n").split("\n");
  const headerIdx = lines.findIndex((ln) => /^\|\s*场景\s*\|\s*要\s*\|\s*不要\s*\|$/.test(ln.trim()));
  if (headerIdx === -1) {
    failures.push(`${basename(prefPath)}: missing table header '| 场景 | 要 | 不要 |'`);
    return;
  }
  let rowCount = 0;
  for (let i = headerIdx + 2; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (!ln.startsWith("|")) {
      if (rowCount > 0) break;
      continue;
    }
    const cells = ln.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length !== 3 || cells.some((c) => !c)) {
      failures.push(`${basename(prefPath)}#L${i + 1}: expected 3 non-empty columns`);
      continue;
    }
    rowCount++;
  }
  if (rowCount > 15) {
    failures.push(`${basename(prefPath)}: preferences limit exceeded (${rowCount} > 15); merge or retire entries first`);
  }
}

validatePreferencesTable(join(conceptDir, "evo-preferences.md"));

const cleanInline = (s) =>
  s
    .replace(/<br\s*\/?>/gi, " / ")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

function splitTableRow(line) {
  const cells = [];
  let start = 1;
  // Skip escapes and code spans with matching backtick runs before recognizing pipes.
  for (const match of line.matchAll(/\\[\\|`]|(`+)(?!`).*?(?<!`)\1(?!`)|`+|(\|)/g)) {
    if (!match[2] || match.index === 0) continue;
    cells.push(cleanInline(line.slice(start, match.index)));
    start = match.index + 1;
  }
  if (line.slice(start).trim()) cells.push(cleanInline(line.slice(start)));
  return cells;
}

const weakPairingWords = new Set(["gate", "guard", "lock", "check", "token", "schema", "state", "mode", "sync", "audit", "only"]);
const tableSeparator = /^(?:\|\s*:?-+:?\s*)+\|?$/;

function parseGlossaryVolume(filePath, volPrefix, raw) {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const filename = basename(filePath);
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
    if (inSection1 && ln.startsWith("|") && !tableSeparator.test(ln.trimEnd()) && !tableSeparator.test(lines[i + 1]?.trimEnd())) {
      const [symptom = "", termLabel = ""] = splitTableRow(ln);
      lookupRows.push({ symptom, termLabel, tableLine: i + 1 });
    }
  }

  // Parse numbered detail sections `#### N. Title`
  const detailsByNum = new Map();
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const m = ln.match(/^####\s+(\d+)\.\s+(.+)$/);
    if (m) {
      const num = Number(m[1]);
      if (detailsByNum.has(num)) {
        failures.push(`${filename}#L${i + 1}: duplicate glossary detail number ${num}`);
        current = null;
        continue;
      }
      current = { num, heading: cleanInline(m[2]), line: i + 1, symptom: "", contract: "" };
      detailsByNum.set(current.num, current);
      continue;
    }
    if (current && /^###/.test(ln)) {
      current = null;
      continue;
    }
    if (current && /\*\*(?:白话触发|白话痛点)\*\*/.test(ln)) {
      const afterColon = ln.replace(/^.*?\*\*(?:白话触发|白话痛点)\*\*[：:]\s*/, "");
      current.symptom = cleanInline(afterColon);
    } else if (current && ln.includes("**对 AI 沟通句式**")) {
      const afterColon = ln.replace(/^.*?\*\*对 AI 沟通句式\*\*[：:]\s*/, "");
      current.contract = cleanInline(afterColon.replace(/^[“"]+|[”"]+$/g, ""));
    } else if (current && !current.contract && ln.includes("**白话含义**")) {
      const afterColon = ln.replace(/^.*?\*\*白话含义\*\*[：:]\s*/, "");
      current.contract = cleanInline(afterColon).slice(0, 140);
    }
  }
  for (let num = 1; num <= detailsByNum.size; num++) {
    if (!detailsByNum.has(num)) failures.push(`${filename}: missing glossary detail #${num} (expected 1..${detailsByNum.size})`);
  }

  // Single-block mode: when every detail declares `- **白话触发**：...` (or no lookup table exists), skip table pairing entirely.
  const allDetailsHaveInlineSymptom =
    detailsByNum.size > 0 && [...detailsByNum.values()].every((det) => Boolean(det.symptom));
  if (allDetailsHaveInlineSymptom && lookupRows.length === 0) {
    const entries = [];
    for (let idx = 1; idx <= detailsByNum.size; idx++) {
      const det = detailsByNum.get(idx);
      if (!det) continue;
      const id = `${volPrefix}-${String(idx).padStart(2, "0")}`;
      const contract = det.contract || "按详版词条约束边界与禁止反模式实施";
      const coord = `${relFromOut}#L${det.line}`;
      compiledEntryMeta.push({ id, symptom: det.symptom, contract, coord });
      entries.push(`- \`[${id}]\` | ${det.symptom} | **${det.heading}** | ${contract} | \`${coord}\``);
    }
    return entries;
  }

  // Match each detail to one lookup row by Canonical Term tokens.
  const MULTIWORD_FUNCTION_PHRASES =
    /\b(?:in\s+(?:the\s+)?[a-z]+\s+(?:with|to|of|for)|with\s+(?:the\s+|a\s+|an\s+)?[a-z]+\s+(?:to|of)|(?:on|by|at|for|under)\s+(?:the\s+)?[a-z]+\s+of|to\s+the\s+[a-z]+\s+of|as\s+(?:a\s+|an\s+)?[a-z]+\s+of|as\s+(?:well|far|long|soon)\s+as|as\s+(?:opposed|compared)\s+(?:to|with)|(?:due|owing|according|pursuant|prior|subsequent|preliminary|preparatory|relative|subject|thanks|contrary|counter|next|close|near|up|down|as|compared)\s+to|(?:as|out|instead|because|regardless|irrespective|independent|independently|exclusive|inclusive|ahead|short|devoid)\s+of|(?:apart|aside|away)\s+from|(?:except|save|as)\s+for|(?:other|rather|more|less)\s+than|such\s+as|(?:based|depending|dependent|reliant)\s+on|(?:coupled|along|together|combined|compared)\s+with)\b/gi;
  const STOPWORDS = new Set([
    "a", "an", "the",
    "and", "or", "nor", "but", "yet", "so", "for", "vs", "versus",
    "if", "unless", "until", "till", "while", "whilst", "whereas", "whereby", "wherein",
    "whether", "though", "although", "albeit", "because", "since", "lest", "than", "as", "that",
    "at", "by", "in", "into", "of", "off", "on", "onto", "out", "over", "per", "to", "up", "upon",
    "via", "with", "within", "without", "from", "under", "below", "above", "across", "after",
    "against", "along", "amid", "among", "around", "before", "behind", "beneath", "beside",
    "besides", "between", "beyond", "despite", "down", "during", "except", "inside", "outside",
    "through", "throughout", "toward", "towards", "underneath", "unto", "about",
    "i", "me", "my", "myself", "you", "your", "yours", "yourself", "he", "him", "his",
    "she", "her", "hers", "it", "its", "itself", "we", "us", "our", "ours", "they", "them",
    "their", "theirs", "who", "whom", "whose", "which", "what",
    "this", "these", "those", "each", "every", "both", "either", "neither", "some", "any",
    "no", "non", "not", "all", "more", "most", "less", "least", "few", "many", "much", "such",
    "am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "having", "do", "does", "did",
    "will", "would", "shall", "should", "can", "could", "may", "might", "must", "ought",
    "here", "there", "where", "when", "why", "how", "then", "else", "also", "very", "too",
  ]);
  const NEGATION_WORDS = new Set(["not", "no", "non", "never", "without"]);
  const HTTP_STATUS = /\bhttp[ `:-]+(?:status(?: code)? )?([1-5]\d{2})\b/i;
  const BARE_HTTP_STATUS = /(?:^[ `()]*|[\u4e00-\u9fff]\s*[(（][ `]*)([1-5]\d{2})\b/;
  const SQL_OPERATOR = /is(?: not)?(?: distinct from| null| true| false| unknown)?\b|(?:not )?(?:in|between|exists|like|ilike|similar to|regexp|rlike|glob|match|any|all|some)\b|(?:and|or|not)\b|<=>|<>|!=|<=|>=|==|[=<>]/;
  const PREFIXED_SQL_OPERATOR = new RegExp("\\bsql[ `:(-]+(" + SQL_OPERATOR.source + ")");
  const BARE_SQL_OPERATOR = new RegExp("^[ `(]*(" + SQL_OPERATOR.source + ")[ `()]*(?:(?:predicate|operator)[ `()]*)?$");
  const ASCII_TOKEN = /[a-z0-9]+(?:-[a-z0-9]+)*/g;
  const isNegToken = (w) => NEGATION_WORDS.has(w) || w.startsWith("non-");
  const isKeyToken = (w) => w.length >= 2 || /^[0-9]$/.test(w);
  function extractKeyTokens(str) {
    const lower = str.toLowerCase();
    const rawTokens = (lower.match(ASCII_TOKEN) || []).filter(isKeyToken);
    const rawUpperList = (str.match(/\b[A-Z][A-Z0-9]+(?:-[A-Z0-9]+)*\b/g) || []).map((w) => w.toLowerCase());
    const rawUpper = new Set(rawUpperList);
    const upperSeq = rawUpperList.length > 0 ? `_${rawUpperList.join("_")}_` : "";
    const bilingualAlias = lower.match(/[\u4e00-\u9fff]\s*[(（]([^()（）]+)[)）]$/)?.[1];
    const prefixedStatus = lower.match(HTTP_STATUS);
    const statusMatch = prefixedStatus ?? lower.match(BARE_HTTP_STATUS);
    let httpStatus = prefixedStatus?.[1];
    let hasNegation = rawTokens.some(isNegToken);
    const reason = STATUS_CODES[statusMatch?.[1]]?.toLowerCase();
    if (reason) {
      const statusEnd = statusMatch.index + statusMatch[0].length;
      const afterStatus = lower.slice(statusEnd).replace(/^[ `:(-]+/, "");
      const afterReason = afterStatus.slice(reason.length);
      // The standard reason phrase names the code. Qualifiers outside it still affect polarity.
      if (afterStatus.startsWith(reason) && !/^[a-z0-9-]/.test(afterReason)) {
        httpStatus = statusMatch[1];
        const qualifierText = `${lower.slice(0, statusEnd)} ${afterReason}`;
        hasNegation = (qualifierText.match(ASCII_TOKEN) || []).some(isNegToken);
      }
    }
    const cleaned = lower.replace(MULTIWORD_FUNCTION_PHRASES, " ");
    const ascii = (cleaned.match(ASCII_TOKEN) || []).filter(
      (w) => isKeyToken(w) && (weakPairingWords.has(w) || !STOPWORDS.has(w))
    );
    const fallbackTerm = ascii.length === 0 && rawTokens.length > 0 ? rawTokens.join("_") : null;
    const upperFallbackPhrase =
      ascii.length === 0 && rawTokens.length > 0 && rawTokens.every((w) => rawUpper.has(w))
        ? `_${rawTokens.join("_")}_`
        : null;
    const cjkBigrams = [];
    for (const cjk of str.match(/[\u4e00-\u9fff]+/g) || []) {
      for (let k = 0; k + 1 < cjk.length; k++) cjkBigrams.push(cjk.slice(k, k + 2));
    }
    return {
      ascii: new Set(ascii),
      cjk: new Set(cjkBigrams),
      fallbackTerm,
      upperFallbackPhrase,
      upperSeq,
      httpStatus,
      sqlOperator: lower.match(PREFIXED_SQL_OPERATOR)?.[1],
      bareSqlOperator: (bilingualAlias ?? lower).match(BARE_SQL_OPERATOR)?.[1],
      hasNegation,
      rawKey: rawTokens.join("_"),
      rawTokenSet: new Set(rawTokens),
    };
  }

  const rowTokens = lookupRows.map((r) => extractKeyTokens(r.termLabel));
  function matchLookupRows(legacy = false) {
    const usedRows = new Set();
    const matchedRowForNum = new Map();
    const minScore = legacy ? 3 : 4;
    for (const [num, det] of detailsByNum) {
      const dt = extractKeyTokens(det.heading);
      let bestIdx = -1;
      let bestScore = 0;
      for (let rIdx = 0; rIdx < lookupRows.length; rIdx++) {
        if (usedRows.has(rIdx) || !lookupRows[rIdx].symptom) continue;
        const rt = rowTokens[rIdx];
        // An explicit SQL label can anchor the same operator in an unprefixed term.
        const detailOperator = dt.sqlOperator ?? (rt.sqlOperator && dt.bareSqlOperator);
        const rowOperator = rt.sqlOperator ?? (dt.sqlOperator && rt.bareSqlOperator);
        if (!legacy && (
          dt.hasNegation !== rt.hasNegation ||
          detailOperator !== rowOperator ||
          (dt.httpStatus && rt.httpStatus && dt.httpStatus !== rt.httpStatus)
        )) {
          continue;
        }
        let score = rIdx === num - 1 ? 0.5 : 0;
        let matchedAscii = false;
        let matchedStrongAscii = false;
        let matchedAsciiCount = 0;
        for (const w of dt.ascii) {
          if (!rt.ascii.has(w)) continue;
          const isWeak = !legacy && weakPairingWords.has(w);
          score += isWeak ? 1 : 4;
          matchedAscii = true;
          if (!isWeak) matchedStrongAscii = true;
          matchedAsciiCount++;
        }
        if (matchedAscii) {
          if (matchedStrongAscii) {
            for (const rw of dt.rawTokenSet) {
              if (dt.ascii.has(rw) || isNegToken(rw)) continue;
              if (rt.rawTokenSet.has(rw)) score += 2;
            }
          }
          if (matchedAsciiCount === dt.ascii.size && dt.ascii.size === rt.ascii.size) score += 1;
          if (dt.hasNegation === rt.hasNegation) score += 1;
          if (dt.rawKey && dt.rawKey === rt.rawKey) score += 1;
        } else if (dt.fallbackTerm && rt.fallbackTerm) {
          if (dt.fallbackTerm === rt.fallbackTerm && /[a-z]/.test(dt.fallbackTerm)) {
            score += 6;
          }
        } else if (
          dt.upperFallbackPhrase &&
          dt.hasNegation === rt.hasNegation &&
          rt.upperSeq.includes(dt.upperFallbackPhrase)
        ) {
          score += 4;
        } else if (
          rt.upperFallbackPhrase &&
          dt.hasNegation === rt.hasNegation &&
          dt.upperSeq.includes(rt.upperFallbackPhrase)
        ) {
          score += 4;
        }
        let sharedCjk = 0;
        for (const bg of dt.cjk) if (rt.cjk.has(bg)) sharedCjk++;
        if (!legacy && !matchedStrongAscii) {
          if (detailOperator) score += 4;
          // Scoring bonuses alone cannot qualify a weak-word match.
          else if (matchedAscii && sharedCjk === 0) continue;
          // Support short pure-CJK terms (e.g. 3-4 chars) whose CJK bigrams match completely.
          else if (
            dt.ascii.size === 0 &&
            rt.ascii.size === 0 &&
            sharedCjk >= 2 &&
            sharedCjk === Math.min(dt.cjk.size, rt.cjk.size)
          ) {
            score += 4;
          }
        }
        score += sharedCjk;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = rIdx;
        }
      }
      if (bestIdx !== -1 && bestScore >= minScore) {
        usedRows.add(bestIdx);
        matchedRowForNum.set(num, lookupRows[bestIdx]);
      }
    }
    return { usedRows, matchedRowForNum };
  }

  const allowLoosePairing = process.env.EVO_ALLOW_LOOSE_PAIRING === "1";
  let { usedRows, matchedRowForNum } = matchLookupRows();
  if (usedRows.size !== lookupRows.length || matchedRowForNum.size !== detailsByNum.size) {
    const unmatchedRows = lookupRows.filter((_, idx) => !usedRows.has(idx)).map((row) => `L${row.tableLine}`);
    const unmatchedDetails = [...detailsByNum.keys()].filter((num) => !matchedRowForNum.has(num)).map((num) => `#${num}`);
    const message = `${filename}: glossary pairing incomplete (${lookupRows.length} lookup rows, ${detailsByNum.size} details); ` +
      `unmatched lookup rows: ${unmatchedRows.join(", ") || "none"}; unmatched details: ${unmatchedDetails.join(", ") || "none"}`;
    if (allowLoosePairing) {
      console.warn(`Warning: ${message}`);
      // Legacy token matches reserve rows before any positional fallback runs.
      ({ usedRows, matchedRowForNum } = matchLookupRows(true));
    } else {
      failures.push(message);
    }
  }

  const entries = [];
  let nextUnused = 0;
  for (let idx = 1; idx <= detailsByNum.size; idx++) {
    const det = detailsByNum.get(idx);
    if (!det) continue;
    let row = matchedRowForNum.get(idx);
    if (!row && allowLoosePairing) {
      let rowIdx = idx - 1;
      if (rowIdx >= lookupRows.length || usedRows.has(rowIdx)) {
        while (usedRows.has(nextUnused)) nextUnused++;
        rowIdx = nextUnused;
      }
      if (rowIdx < lookupRows.length) {
        usedRows.add(rowIdx);
        row = lookupRows[rowIdx];
      }
    }
    const id = `${volPrefix}-${String(idx).padStart(2, "0")}`;
    const symptom = row ? row.symptom : det.heading;
    const contract = det.contract || "按详版词条约束边界与禁止反模式实施";
    const anchorLine = det.line;
    if (anchorLine < 1 || anchorLine > lines.length) {
      failures.push(`Invalid line anchor ${relFromOut}#L${anchorLine} for ${id}`);
    }
    const coord = `${relFromOut}#L${anchorLine}`;
    compiledEntryMeta.push({ id, symptom, contract, coord });
    entries.push(`- \`[${id}]\` | ${symptom} | **${det.heading}** | ${contract} | \`${coord}\``);
  }
  return entries;
}

// Core domain/architecture/UX/media macro disambiguators (excluding entries covered by global rules or preferences)
const DOMAIN_MACRO_IDS = new Set([
  "A4",
  "A5",
  "B1",
  "B2",
  "B3",
  "B4",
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
  "F4",
  "F5",
]);

function parsePlaybookMacros(playbookPath) {
  if (!existsSync(playbookPath)) return [];
  const raw = readUtf8(playbookPath).replace(/\r\n?/g, "\n");
  const lines = raw.split("\n");
  const relFromOut = relative(dirname(outPath), playbookPath).replace(/\\/g, "/");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (!ln.startsWith("|")) continue;
    const cells = splitTableRow(ln);
    if (cells.length >= 5 && DOMAIN_MACRO_IDS.has(cells[0])) {
      const code = `M-${cells[0]}`;
      const phrase = cells[1]
        .replace(/\s*\/\s*（[^）]*）\s*$/g, "")
        .replace(/（[^）]*）$/g, "")
        .replace(/^[“"]+|[”"]+$/g, "")
        .trim();
      const trap = cells[2];
      const term = cells[3];
      const contract = cells[4];
      const combinedContract = `禁：${trap} 契约：${contract}`;
      const coord = `${relFromOut}#L${i + 1}`;
      compiledEntryMeta.push({ id: code, symptom: phrase, contract: combinedContract, coord });
      out.push(
        `- \`[${code}]\` | ${phrase} | **${term}** | ${combinedContract} | \`${coord}\``
      );
    }
  }
  return out;
}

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

const macroEntries = parsePlaybookMacros(playbookPath);
if (macroEntries.length > 0) {
  sections.push(`## 0. 高频多义口令与领域审美/防呆契约消歧（${macroEntries.length} 项）\n\n${macroEntries.join("\n")}`);
}

glossaryFiles.forEach((fname, idx) => {
  const prefix = `V${idx + 1}`;
  const full = join(conceptDir, fname);
  const raw = readUtf8(full);
  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : fname;
  const entries = parseGlossaryVolume(full, prefix, raw);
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
if (allIds.size === 0) {
  failures.push(`Compiled Evo index has 0 entries under ${sourceDir}; refusing to write or validate an empty index.`);
}

// Capacity & per-entry length gates (anti-bloat metabolism)
if (allIds.size > MAX_INDEX_ENTRIES) {
  const longest5 = [...compiledEntryMeta]
    .sort((a, b) => charLen(b.symptom) + charLen(b.contract) - (charLen(a.symptom) + charLen(a.contract)))
    .slice(0, 5)
    .map((e) => `${e.id}(${charLen(e.symptom)}/${charLen(e.contract)})`)
    .join(", ");
  failures.push(
    `Index entry limit exceeded (${allIds.size} > ${MAX_INDEX_ENTRIES}); merge synonyms, drop single-project entries, or swap 1-in-1-out. Longest 5: ${longest5}`
  );
}
const overSymptom = compiledEntryMeta.filter((e) => charLen(e.symptom) > MAX_SYMPTOM_CHARS);
if (overSymptom.length > 0) {
  const top5 = [...overSymptom]
    .sort((a, b) => charLen(b.symptom) - charLen(a.symptom))
    .slice(0, 5)
    .map((e) => `${e.id}(${charLen(e.symptom)}>${MAX_SYMPTOM_CHARS} @ ${e.coord})`)
    .join(", ");
  failures.push(`Entry trigger length exceeded (${overSymptom.length} entries > ${MAX_SYMPTOM_CHARS} chars): ${top5}`);
}
const overContract = compiledEntryMeta.filter((e) => charLen(e.contract) > MAX_CONTRACT_CHARS);
if (overContract.length > 0) {
  const top5 = [...overContract]
    .sort((a, b) => charLen(b.contract) - charLen(a.contract))
    .slice(0, 5)
    .map((e) => `${e.id}(${charLen(e.contract)}>${MAX_CONTRACT_CHARS} @ ${e.coord})`)
    .join(", ");
  failures.push(`Entry contract length exceeded (${overContract.length} entries > ${MAX_CONTRACT_CHARS} chars): ${top5}`);
}

if (failures.length > 0) {
  console.error("Evo index build validation failed:");
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}

if (checkOnly) {
  const existing = existsSync(outPath) ? readUtf8(outPath).replace(/\r\n?/g, "\n") : "";
  if (existing !== compiled) {
    console.error(`Evo index out of sync: ${outPath} differs from source glossaries. Run: node ~/.agents/skills/evo/scripts/build_index.mjs`);
    process.exit(1);
  }
  console.log(`OK: Evo index in sync (${allIds.size} entries, SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`);
} else {
  atomicWriteUtf8(outPath, compiled);
  if (initResult) {
    console.log(
      `Initialized Evo personal lexicon:\n- knowledgeDir: ${initResult.targetKnowledgeDir}\n- glossary: ${initResult.createdGlossary || "(kept existing)"}\n- config: ${initResult.cfgPath} (${initResult.wroteConfig ? "written" : "kept existing"})`
    );
  }
  console.log(
    `Built ${outPath} (${allIds.size} entries, ${Buffer.byteLength(compiled, "utf8")}B; SKILL.md=${skillBytes}B <= ${SKILL_MAX_BYTES}B).`
  );
}
