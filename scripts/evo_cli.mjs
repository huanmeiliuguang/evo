#!/usr/bin/env node
/**
 * Evo (Theory of Evolution / ToE) — Zero-Dependency Local CLI
 *
 * Subcommands:
 *   lookup <query...> [--top N] [--prefs] [--json] [--index <path>] [--knowledge <dir>] [--cwd <dir>]
 *   doctor [--json] [--knowledge <dir>] [--cwd <dir>]
 *   ledger status [--file <path>] [--date <YYYY-MM-DD>] [--json]
 *   ledger search <query...> [--file <path>] [--json]
 *   ledger add --lesson "<text>" [--trigger "<text>"] [--scope "<scope>"] [--bump <id>] [--file <path>]
 *   ledger promote <id> --to <pref|glossary|rule|check> [--where "<path>"] [--file <path>]
 *   ledger clean [--apply] [--file <path>] [--date <YYYY-MM-DD>] [--json]
 */

import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const skillDir = resolve(scriptDir, "..");
const realSkillDir = realpathSync(skillDir);
const SKILL_MAX_BYTES = 4096;
const PREFS_MAX_ROWS = 15;
const DEFAULT_MAX_ENTRIES = 100;
const STALE_RECORDED_DAYS = 120;
const STALE_PROMOTED_DAYS = 180;

const SYNONYM_GROUPS = [
  ["卡住", "卡死", "停摆", "阻塞", "挂起", "堵死", "拖死", "跑不动", "缺件", "缺失", "缺资料", "block", "blocked", "deadlock", "hang", "stuck", "starvation"],
  ["清理", "删掉", "删除", "消融", "瘦身", "精简", "冗余", "废代码", "死代码", "兼容层", "垫片", "ablation", "cleanup", "shim", "dead", "bloat", "prune"],
  ["对不上", "算错", "勾稽", "核对", "差额", "扣错", "账本", "余额", "退款", "重复扣", "金额", "工资", "薪资", "ledger", "reconcile", "tie-out", "refund", "billing", "payout", "quota"],
  ["界面", "页面", "表单", "表格", "录入", "抽屉", "卡片", "按钮", "弹窗", "文案", "黑话", "难用", "太丑", "排版", "网格", "ui", "ux", "grid", "drawer", "jargon", "microcopy", "layout"],
  ["丢了", "丢失", "防丢", "刷新", "清空", "覆盖", "退回", "撤回", "回滚", "冲正", "rollback", "reversal", "undo", "overwrite", "loss"],
  ["重试", "超时", "重复", "幂等", "并发", "死循环", "挂了", "恢复", "重跑", "retry", "timeout", "idempotency", "recovery", "persist", "cas"],
  ["权限", "越权", "泄露", "脱敏", "凭据", "密钥", "密码", "安全", "注入", "rbac", "ssrf", "xss", "auth", "secret", "acl", "rls"],
  ["顶层", "架构", "边界", "拆分", "耦合", "地盘", "归属", "体检", "健康", "单写", "真源", "ssot", "single-writer", "bounded", "ratchet", "coupling"],
  ["流程", "交接", "上下游", "走查", "预演", "场景", "角色", "断链", "blueprint", "walkthrough", "swimlane", "handoff", "state-machine"],
  ["视频", "配音", "音频", "字幕", "眨眼", "漂移", "闪烁", "抽搐", "样片", "渲染", "剪辑", "video", "audio", "tts", "asr", "remux", "frame", "upscaling", "dailies"],
  ["3d", "模型", "剖切", "拾取", "blender", "cad", "图纸", "尺寸", "坐标", "dxf", "clipping", "picking", "ocs", "geometry"],
  ["部署", "发版", "上线", "生产", "线上", "运维", "防火墙", "备份", "挂载", "外置盘", "端口", "配置", "deploy", "ops", "firewall", "backup", "mount", "uuid", "canary"],
  ["移交", "换窗口", "派活", "子代理", "回执", "验收", "证明", "测试", "压测", "假报", "handoff", "receipt", "diff", "benchmark", "verify", "smoke"],
  ["空值", "没填", "缺数", "补零", "默认值", "null", "empty", "unknown", "missing"],
  ["隐藏", "上限", "预算", "博弈", "可见", "披露", "anti-gaming", "disclosure", "budget"],
  ["提示词", "润色", "改写", "冻结", "母本", "prompt", "verbatim", "freeze", "refactor"],
  ["文章", "文案", "公众号", "ai味", "套话", "钩子", "大数", "copy", "editorial", "clean-room", "hook"],
  ["弹簧", "动效", "软键盘", "svg", "透明", "白边", "裁切", "人像", "spring", "viewport", "alpha", "headroom"],
  ["离线", "冷库", "sqlite", "wal", "租约", "抢锁", "双写", "fencing", "immutable"],
  ["报错", "排障", "排查", "对照组", "假说", "根因", "diagnostic", "differential", "enforced"],
];

const CJK_STOPWORDS = new Set([
  "的", "了", "在", "是", "把", "被", "和", "与", "跟", "对", "给", "让", "就", "也", "都",
  "这", "那", "个", "下", "一", "二", "三", "我", "你", "他", "它", "们", "要", "想", "会",
  "能", "可以", "需要", "怎么", "什么", "为什么", "一下", "帮我", "帮忙", "请", "这个", "那个",
  "问题", "地方", "东西", "时候", "现在", "目前", "还是", "或者", "如果", "因为", "所以",
  "不要", "不能", "没有", "已经", "之前", "之后", "里面", "出来", "起来", "处理", "改一下",
]);

const EN_STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "to", "of", "in", "on", "for", "with",
  "and", "or", "but", "not", "this", "that", "it", "my", "our", "your", "we", "i", "you",
  "please", "help", "fix", "make", "change", "update", "do", "does", "did", "can", "could",
  "should", "would", "from", "into", "when", "after", "before", "about", "just",
]);

const TERM_TO_SYNONYMS = new Map();
for (const group of SYNONYM_GROUPS) {
  const lowered = group.map((w) => w.toLowerCase());
  for (const w of lowered) {
    const existing = TERM_TO_SYNONYMS.get(w) || new Set();
    for (const peer of lowered) {
      if (peer !== w) existing.add(peer);
    }
    TERM_TO_SYNONYMS.set(w, existing);
  }
}

function readUtf8(path) {
  return readFileSync(path, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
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

const VALUE_FLAGS = new Set([
  "top",
  "index",
  "knowledge",
  "cwd",
  "ledger",
  "file",
  "lesson",
  "trigger",
  "scope",
  "bump",
  "date",
  "to",
  "where",
]);

function parseFlags(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === "--") {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (tok.startsWith("--")) {
      const key = tok.slice(2);
      const eq = key.indexOf("=");
      if (eq !== -1) {
        flags[key.slice(0, eq)] = key.slice(eq + 1);
      } else if (VALUE_FLAGS.has(key) && i + 1 < argv.length) {
        flags[key] = argv[++i];
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(tok);
    }
  }
  return { positional, flags };
}

function getConfigPath() {
  return process.env.EVO_CONFIG
    ? resolve(process.env.EVO_CONFIG)
    : join(homedir(), ".config", "evo", "config.json");
}

function loadEvoConfig() {
  const cfgPath = getConfigPath();
  if (!existsSync(cfgPath)) return { cfgPath, exists: false, data: {}, error: null };
  try {
    const parsed = JSON.parse(readUtf8(cfgPath));
    return { cfgPath, exists: true, data: parsed && typeof parsed === "object" ? parsed : {}, error: null };
  } catch (err) {
    return { cfgPath, exists: true, data: {}, error: err.message };
  }
}

export function resolveEvoContext(options = {}) {
  const cwd = resolve(options.cwd || process.cwd());
  const cfg = loadEvoConfig();

  const indexCandidates = [
    options.index ? { source: "cli", path: resolve(options.index) } : null,
    process.env.EVO_INDEX ? { source: "env", path: resolve(process.env.EVO_INDEX) } : null,
    cfg.data.indexPath ? { source: "config", path: resolve(cfg.data.indexPath) } : null,
    { source: "repo", path: join(cwd, "knowledge", "concepts", "evo-canonical-index.md") },
    { source: "starter", path: join(skillDir, "references", "starter-canonical-index.md") },
  ].filter(Boolean);

  let resolvedIndex = indexCandidates[indexCandidates.length - 1];
  for (const cand of indexCandidates) {
    if (existsSync(cand.path)) {
      resolvedIndex = cand;
      break;
    }
  }

  let knowledgeDir = null;
  if (options.knowledge) {
    knowledgeDir = resolve(options.knowledge);
  } else if (process.env.EVO_KNOWLEDGE_DIR) {
    knowledgeDir = resolve(process.env.EVO_KNOWLEDGE_DIR);
  } else if (cfg.data.knowledgeDir) {
    knowledgeDir = resolve(cfg.data.knowledgeDir);
  } else if (
    resolvedIndex.source !== "starter" &&
    basename(dirname(resolvedIndex.path)) === "concepts"
  ) {
    knowledgeDir = resolve(dirname(resolvedIndex.path), "..");
  }

  const preferencesPath = knowledgeDir ? join(knowledgeDir, "concepts", "evo-preferences.md") : null;
  const fallbackLedgerPath = join(homedir(), ".config", "evo", "evo-ledger.md");
  const ledgerPath = options.ledgerFile
    ? resolve(options.ledgerFile)
    : cfg.data.ledgerPath
      ? resolve(cfg.data.ledgerPath)
      : knowledgeDir
        ? join(knowledgeDir, "concepts", "evo-ledger.md")
        : fallbackLedgerPath;
  const orphanLedgerPath =
    !options.ledgerFile &&
    !cfg.data.ledgerPath &&
    ledgerPath !== fallbackLedgerPath &&
    !existsSync(ledgerPath) &&
    existsSync(fallbackLedgerPath)
      ? fallbackLedgerPath
      : null;

  return {
    cfg,
    cwd,
    indexPath: resolvedIndex.path,
    indexSource: resolvedIndex.source,
    knowledgeDir,
    preferencesPath,
    preferencesExists: Boolean(preferencesPath && existsSync(preferencesPath)),
    ledgerPath,
    ledgerExists: Boolean(ledgerPath && existsSync(ledgerPath)),
    orphanLedgerPath,
  };
}

function stemEn(word) {
  if (word.length <= 4) return word;
  if (word.endsWith("ies") && word.length > 5) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 6) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 5) return word.slice(0, -2);
  if (word.endsWith("es") && word.length > 5) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) return word.slice(0, -1);
  return word;
}

export function extractQueryFeatures(query) {
  const raw = String(query || "").trim();
  const lower = raw.toLowerCase();

  const enTokens = new Set();
  for (const m of lower.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)*/g)) {
    const w = m[0];
    if (w.length < 2 || EN_STOPWORDS.has(w)) continue;
    enTokens.add(w);
    const stemmed = stemEn(w);
    if (stemmed !== w && stemmed.length >= 2) enTokens.add(stemmed);
  }

  const cjkBigrams = new Set();
  const cjkTrigrams = new Set();
  const cjkUnigrams = new Set();
  const cjkRuns = raw.match(/[\u4e00-\u9fff]+/g) || [];
  for (const run of cjkRuns) {
    for (let i = 0; i < run.length; i++) {
      const ch = run[i];
      if (!CJK_STOPWORDS.has(ch)) cjkUnigrams.add(ch);
      if (i + 2 <= run.length) {
        const bg = run.slice(i, i + 2);
        if (!CJK_STOPWORDS.has(bg) && !(CJK_STOPWORDS.has(bg[0]) && CJK_STOPWORDS.has(bg[1]))) {
          cjkBigrams.add(bg);
        }
      }
      if (i + 3 <= run.length) {
        const tg = run.slice(i, i + 3);
        const stopChars = [...tg].filter((c) => CJK_STOPWORDS.has(c)).length;
        if (stopChars === 0) {
          cjkTrigrams.add(tg);
        }
      }
    }
  }

  // Synonym expansion against curated general concepts
  const expanded = new Set();
  const matchedSeeds = new Set();
  for (const [seed, peers] of TERM_TO_SYNONYMS.entries()) {
    const isAscii = /^[a-z0-9-]+$/.test(seed);
    const hit = isAscii
      ? enTokens.has(seed)
      : lower.includes(seed);
    if (hit) {
      matchedSeeds.add(seed);
      for (const peer of peers) expanded.add(peer);
    }
  }
  for (const seed of matchedSeeds) expanded.delete(seed);

  return { raw, lower, enTokens, cjkBigrams, cjkTrigrams, cjkUnigrams, expanded, matchedSeeds };
}

export function parseIndexEntries(indexPath) {
  const raw = readUtf8(indexPath);
  const entries = [];
  for (const line of raw.split("\n")) {
    const m = line.match(/^- `\[([A-Z0-9-]+)\]` \| (.+?) \| \*\*(.+?)\*\* \| (.+)$/);
    if (!m) continue;
    const id = m[1];
    const symptom = m[2].trim();
    const term = m[3].trim();
    let contract = m[4].trim();
    let coord = "";
    const coordMatch = contract.match(/^(.*?)\s*\|\s*`([^`]+#L\d+)`$/);
    if (coordMatch) {
      contract = coordMatch[1].trim();
      coord = coordMatch[2].trim();
    }
    entries.push({
      id,
      symptom,
      term,
      contract,
      coord,
      rawLine: line,
      symptomLower: symptom.toLowerCase(),
      termLower: term.toLowerCase(),
      contractLower: contract.toLowerCase(),
      fullLower: `${symptom} ${term} ${contract}`.toLowerCase(),
    });
  }
  return entries;
}

function fieldBonus(entry, token, baseWeight) {
  let best = 0;
  if (entry.symptomLower.includes(token)) best = Math.max(best, baseWeight * 1.6);
  if (entry.termLower.includes(token)) best = Math.max(best, baseWeight * 1.35);
  if (entry.contractLower.includes(token)) best = Math.max(best, baseWeight * 1.0);
  return best;
}

export function scoreIndexEntries(entries, query, { top = 5, minScore = 3.2 } = {}) {
  const feat = extractQueryFeatures(query);
  const hasAnySignal =
    feat.enTokens.size > 0 || feat.cjkBigrams.size > 0 || feat.cjkUnigrams.size > 0 || feat.expanded.size > 0;
  if (!hasAnySignal) return [];

  const scored = [];
  for (const entry of entries) {
    let score = 0;
    const matched = [];

    // 1. Direct English token matches
    for (const tok of feat.enTokens) {
      const re = new RegExp(`(?:^|[^a-z0-9])${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
      if (re.test(entry.symptomLower)) {
        score += 5.0;
        matched.push(tok);
      } else if (re.test(entry.termLower)) {
        score += 4.5;
        matched.push(tok);
      } else if (re.test(entry.contractLower)) {
        score += 3.2;
        matched.push(tok);
      }
    }

    // 2. Direct CJK 3-gram & 2-gram matches
    const coveredByTrigram = new Set();
    for (const tg of feat.cjkTrigrams) {
      const pts = fieldBonus(entry, tg, 4.2);
      if (pts > 0) {
        score += pts;
        matched.push(tg);
        coveredByTrigram.add(tg.slice(0, 2));
        coveredByTrigram.add(tg.slice(1, 3));
      }
    }
    for (const bg of feat.cjkBigrams) {
      if (coveredByTrigram.has(bg)) continue;
      const pts = fieldBonus(entry, bg, 2.8);
      if (pts > 0) {
        score += pts;
        matched.push(bg);
      }
    }

    // 3. Curated synonym expansion (distinctly weighted so exact hits win ties)
    let synHits = 0;
    for (const syn of feat.expanded) {
      if (synHits >= 4) break;
      const pts = fieldBonus(entry, syn, 2.2);
      if (pts > 0) {
        score += pts;
        matched.push(`~${syn}`);
        synHits++;
      }
    }

    // 4. Mild CJK unigram boost only when there is already a real match or very short query
    if (score > 0 || (feat.cjkBigrams.size === 0 && feat.enTokens.size === 0)) {
      let uniHits = 0;
      for (const ch of feat.cjkUnigrams) {
        if (entry.symptomLower.includes(ch) || entry.termLower.includes(ch)) {
          uniHits++;
        }
      }
      if (uniHits > 0) {
        score += Math.min(uniHits, 4) * (score > 0 ? 0.35 : 0.8);
      }
    }

    if (score >= minScore) {
      scored.push({
        entry,
        score: Math.round(score * 10) / 10,
        matched: [...new Set(matched)].slice(0, 6),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return scored.slice(0, top);
}

export function parsePreferencesTable(prefPath) {
  if (!prefPath || !existsSync(prefPath)) {
    return { exists: false, rows: [], valid: true, errors: [] };
  }
  const lines = readUtf8(prefPath).split("\n");
  const errors = [];
  const rows = [];
  let headerIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (/^\|\s*场景\s*\|\s*要\s*\|\s*不要\s*\|$/.test(ln)) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    errors.push("Missing table header `| 场景 | 要 | 不要 |`");
    return { exists: true, rows, valid: false, errors };
  }
  for (let i = headerIdx + 2; i < lines.length; i++) {
    const ln = lines[i].trim();
    if (!ln.startsWith("|")) {
      if (rows.length > 0) break;
      continue;
    }
    const cells = ln.split("|").slice(1, -1).map((c) => c.trim());
    if (cells.length !== 3 || cells.some((c) => !c)) {
      errors.push(`Line ${i + 1}: expected 3 non-empty columns`);
      continue;
    }
    rows.push({ line: i + 1, scene: cells[0], want: cells[1], avoid: cells[2] });
  }
  if (rows.length > PREFS_MAX_ROWS) {
    errors.push(`Preferences count exceeded: ${rows.length} > ${PREFS_MAX_ROWS}`);
  }
  return { exists: true, rows, valid: errors.length === 0, errors };
}

const LEDGER_HEADER = [
  "# Evo 个人纠错台账（Evo Correction Ledger）",
  "",
  "> 第 1 次纠正先记这里；同一件事纠正第 2 次，升格写入偏好表、词典或规则；进规则后还再犯，改成代码测试或脚本检查。",
  "> 只写跨项目或可复用的短句教训，不写密码、账号、金额或隐私数据。",
  "",
  "| 编号 | 最近日期 | 教训（一句白话） | 触发场景或原话 | 范围 | 次数 | 状态 | 落地位置 |",
  "|---|---|---|---|---|---|---|---|",
].join("\n");

export function splitEscapedTableRow(line) {
  const trimmed = line.trim();
  const inner = trimmed.startsWith("|") ? trimmed.slice(1) : trimmed;
  const cells = [];
  let buf = "";
  let i = 0;
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === "\\" && i + 1 < inner.length && (inner[i + 1] === "|" || inner[i + 1] === "\\")) {
      buf += inner[i + 1];
      i += 2;
      continue;
    }
    if (ch === "|") {
      cells.push(buf.trim());
      buf = "";
      i++;
      continue;
    }
    buf += ch;
    i++;
  }
  if (buf.trim().length > 0) {
    cells.push(buf.trim());
  }
  return cells;
}

export function parseLedger(ledgerPath) {
  if (!ledgerPath || !existsSync(ledgerPath)) {
    return { exists: false, rows: [], items: [], prefixLines: LEDGER_HEADER.split("\n"), suffixLines: [] };
  }
  const raw = readUtf8(ledgerPath);
  const lines = raw.endsWith("\n") ? raw.slice(0, -1).split("\n") : raw.split("\n");
  let tableStart = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\|\s*编号\s*\|/.test(lines[i].trim())) {
      tableStart = i;
      break;
    }
  }
  if (tableStart === -1) {
    return {
      exists: true,
      rows: [],
      items: [],
      prefixLines: LEDGER_HEADER.split("\n"),
      suffixLines: lines.length > 0 ? ["", ...lines] : [],
    };
  }
  const prefixLines = lines.slice(0, tableStart + 2);
  const items = [];
  const rows = [];
  let tableEnd = tableStart + 2;
  for (let i = tableStart + 2; i < lines.length; i++) {
    const ln = lines[i];
    if (!ln.trim().startsWith("|")) {
      tableEnd = i;
      break;
    }
    tableEnd = i + 1;
    const cells = splitEscapedTableRow(ln);
    if (cells.length === 8) {
      const row = {
        id: cells[0],
        date: cells[1],
        lesson: cells[2],
        trigger: cells[3],
        scope: cells[4],
        count: Number.parseInt(cells[5], 10) || 1,
        status: cells[6],
        where: cells[7],
      };
      rows.push(row);
      items.push({ kind: "row", row });
    } else {
      // Preserve malformed/manual table rows verbatim instead of silently dropping them.
      items.push({ kind: "raw", line: ln });
    }
  }
  const suffixLines = lines.slice(tableEnd);
  return { exists: true, rows, items, prefixLines, suffixLines };
}

function formatLedgerRow(r) {
  const esc = (s) =>
    String(s || "—")
      .replace(/\\/g, "\\\\")
      .replace(/\|/g, "\\|")
      .replace(/\n+/g, " ")
      .trim();
  return `| ${esc(r.id)} | ${esc(r.date)} | ${esc(r.lesson)} | ${esc(r.trigger)} | ${esc(r.scope)} | ${r.count} | ${esc(r.status)} | ${esc(r.where)} |`;
}

function writeLedger(ledgerPath, parsed) {
  const body = parsed.items.map((it) => (it.kind === "row" ? formatLedgerRow(it.row) : it.line));
  const content = [...parsed.prefixLines, ...body, ...parsed.suffixLines, ""].join("\n");
  atomicWriteUtf8(ledgerPath, content);
}

export function searchLedgerRows(rows, query, { top = 3 } = {}) {
  const feat = extractQueryFeatures(query);
  const hits = [];
  for (const r of rows) {
    const text = `${r.lesson} ${r.trigger} ${r.scope}`.toLowerCase();
    let score = 0;
    for (const tok of feat.enTokens) {
      if (text.includes(tok)) score += 4;
    }
    for (const bg of feat.cjkBigrams) {
      if (text.includes(bg)) score += 2.5;
    }
    for (const syn of feat.expanded) {
      if (text.includes(syn)) score += 1.5;
    }
    if (score >= 2.5) hits.push({ row: r, score });
  }
  hits.sort((a, b) => b.score - a.score || b.row.count - a.row.count);
  return hits.slice(0, top);
}

function daysBetweenIso(fromDateStr, toDateStr) {
  const m1 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(fromDateStr || "").trim());
  const m2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(toDateStr || "").trim());
  if (!m1 || !m2) return null;
  const t1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const t2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.floor((t2 - t1) / 86400000);
}

function summarizeLedger(rows, refDateStr = todayLocalIso()) {
  let recordedOnly = 0;
  let inRules = 0;
  let hasCheck = 0;
  const readyToPromote = [];
  const readyForCheck = [];
  const cleanCandidates = [];
  for (const r of rows) {
    const ageDays = daysBetweenIso(r.date, refDateStr);
    if (r.status === "有检查") {
      hasCheck++;
      cleanCandidates.push({ row: r, reason: "已下沉为代码/脚本检查，可结案清理" });
    } else if (r.status === "只记了") {
      recordedOnly++;
      if (r.count >= 2) {
        readyToPromote.push(r);
      } else if (ageDays !== null && ageDays >= STALE_RECORDED_DAYS) {
        cleanCandidates.push({ row: r, reason: `已超 ${ageDays} 天（>=${STALE_RECORDED_DAYS} 天）仅 1 次未复发` });
      }
    } else {
      inRules++;
      if (r.count >= 3) {
        readyForCheck.push(r);
      } else if (ageDays !== null && ageDays >= STALE_PROMOTED_DAYS) {
        cleanCandidates.push({ row: r, reason: `已升格超 ${ageDays} 天（>=${STALE_PROMOTED_DAYS} 天）未再复发` });
      }
    }
  }
  return { total: rows.length, recordedOnly, inRules, hasCheck, readyToPromote, readyForCheck, cleanCandidates };
}

function detectLogRoots() {
  const home = homedir();
  const appdata = process.env.APPDATA || null;
  const candidates = [
    ["claude", join(home, ".claude", "projects")],
    ["codex", join(home, ".codex", "sessions")],
    ["agy", join(home, ".gemini", "antigravity", "brain")],
    ["agy-cli", join(home, ".gemini", "antigravity-cli", "brain")],
    ["orca-agy", join(home, "Library", "Application Support", "orca", "agy-sessions")],
    ["orca-agy", join(home, ".config", "orca", "agy-sessions")],
    ["orca-agy", join(home, ".local", "share", "orca", "agy-sessions")],
    ["pi", join(home, ".pi", "agent", "sessions")],
    ["cursor", join(home, ".cursor", "projects")],
  ];
  const gsBases = [
    join(home, "Library", "Application Support", "Code", "User", "globalStorage"),
    join(home, "Library", "Application Support", "Cursor", "User", "globalStorage"),
    join(home, ".config", "Code", "User", "globalStorage"),
    join(home, ".config", "Cursor", "User", "globalStorage"),
  ];
  if (appdata) {
    candidates.push(["orca-agy", join(appdata, "orca", "agy-sessions")]);
    gsBases.push(join(appdata, "Code", "User", "globalStorage"));
    gsBases.push(join(appdata, "Cursor", "User", "globalStorage"));
  }
  for (const gs of gsBases) {
    candidates.push(["cline", join(gs, "saoudrizwan.claude-dev", "tasks")]);
    candidates.push(["roo-code", join(gs, "rooveterinaryinc.roo-cline", "tasks")]);
  }
  const seenNames = new Set();
  const detected = [];
  for (const [name, path] of candidates) {
    if (existsSync(path) && !seenNames.has(`${name}:${path}`)) {
      seenNames.add(`${name}:${path}`);
      detected.push({ name, path, exists: true });
    }
  }
  return detected;
}

function cmdLookup(positional, flags) {
  const query = positional.join(" ").trim();
  if (!query) {
    console.error('Usage: node scripts/evo_cli.mjs lookup "<query>" [--top 5] [--prefs] [--json]');
    process.exit(1);
  }
  const top = Math.max(1, Number.parseInt(flags.top || "5", 10) || 5);
  const ctx = resolveEvoContext({
    index: flags.index,
    knowledge: flags.knowledge,
    cwd: flags.cwd,
    ledgerFile: flags.ledger,
  });
  const entries = parseIndexEntries(ctx.indexPath);
  const matches = scoreIndexEntries(entries, query, { top });
  const prefs = parsePreferencesTable(ctx.preferencesPath);
  const ledger = parseLedger(ctx.ledgerPath);
  const ledgerMatches = ledger.exists ? searchLedgerRows(ledger.rows, query, { top: 2 }) : [];

  const uiCue = /(界面|页面|按钮|表格|表单|抽屉|卡片|文案|命名|汇报|弹窗|交互|排版|难用|好看|ui|ux|copy|layout)/i.test(query);
  const includePrefs = Boolean(flags.prefs || uiCue) && prefs.exists;

  if (flags.json) {
    console.log(
      JSON.stringify(
        {
          query,
          indexPath: ctx.indexPath,
          indexSource: ctx.indexSource,
          indexEntries: entries.length,
          preferencesPath: ctx.preferencesExists ? ctx.preferencesPath : null,
          preferencesCount: prefs.rows.length,
          ledgerPath: ctx.ledgerExists ? ctx.ledgerPath : null,
          matches: matches.map((m) => ({
            id: m.entry.id,
            score: m.score,
            matched: m.matched,
            symptom: m.entry.symptom,
            term: m.entry.term,
            contract: m.entry.contract,
            coord: m.entry.coord,
            rawLine: m.entry.rawLine,
          })),
          ledgerMatches: ledgerMatches.map((m) => m.row),
          preferences: includePrefs ? prefs.rows : undefined,
        },
        null,
        2
      )
    );
    return;
  }

  console.log(
    `Index: ${ctx.indexPath} (${ctx.indexSource}, ${entries.length} entries) | Prefs: ${ctx.preferencesExists ? `${ctx.preferencesPath} (${prefs.rows.length}/${PREFS_MAX_ROWS})` : "none"} | Ledger: ${ctx.ledgerExists ? `${ctx.ledgerPath} (${ledger.rows.length})` : "none"}`
  );
  if (matches.length === 0) {
    console.log("Lexicon matches: none (no close domain anchor matched; stay plain and repo-grounded).");
  } else {
    console.log(`Lexicon matches (${matches.length}):`);
    for (const m of matches) {
      console.log(`${m.entry.rawLine}  [score=${m.score}; hits=${m.matched.join(",")}]`);
    }
  }
  if (ledgerMatches.length > 0) {
    console.log(`Related ledger lessons (${ledgerMatches.length}):`);
    for (const lm of ledgerMatches) {
      const r = lm.row;
      console.log(`- [${r.id}] (${r.count}x, ${r.status}) ${r.lesson}`);
    }
  }
  if (includePrefs) {
    console.log(`Preferences (${prefs.rows.length}/${PREFS_MAX_ROWS}):`);
    for (const r of prefs.rows) {
      console.log(`- ${r.scene} | 要：${r.want} | 不要：${r.avoid}`);
    }
  }
}

function cmdDoctor(flags) {
  const ctx = resolveEvoContext({
    index: flags.index,
    knowledge: flags.knowledge,
    cwd: flags.cwd,
    ledgerFile: flags.ledger,
  });
  const skillMdPath = join(skillDir, "SKILL.md");
  const skillBytes = existsSync(skillMdPath) ? Buffer.byteLength(readUtf8(skillMdPath), "utf8") : 0;
  const entries = existsSync(ctx.indexPath) ? parseIndexEntries(ctx.indexPath) : [];
  const maxEntries =
    Number.parseInt(process.env.EVO_MAX_ENTRIES || "", 10) ||
    Number.parseInt(String(ctx.cfg.data.maxEntries || ""), 10) ||
    DEFAULT_MAX_ENTRIES;
  const prefs = parsePreferencesTable(ctx.preferencesPath);
  const ledger = parseLedger(ctx.ledgerPath);
  const ledgerSummary = summarizeLedger(ledger.rows, flags.date || todayLocalIso());
  const logRoots = detectLogRoots();

  const mineWatermarkPath = join(homedir(), ".config", "evo", "mining_output", "last_mine.json");
  let lastMine = null;
  if (existsSync(mineWatermarkPath)) {
    try {
      lastMine = JSON.parse(readUtf8(mineWatermarkPath));
    } catch {
      lastMine = { error: "unreadable" };
    }
  }

  let indexMtime = null;
  try {
    indexMtime = statSync(ctx.indexPath).mtime.toISOString();
  } catch {
    indexMtime = null;
  }

  const report = {
    skillDir: realSkillDir,
    skillMdBytes: skillBytes,
    skillMdBudgetOk: skillBytes > 0 && skillBytes <= SKILL_MAX_BYTES,
    config: { path: ctx.cfg.cfgPath, exists: ctx.cfg.exists, error: ctx.cfg.error },
    index: {
      path: ctx.indexPath,
      source: ctx.indexSource,
      entries: entries.length,
      maxEntries,
      budgetOk: entries.length <= maxEntries,
      updatedAt: indexMtime,
    },
    preferences: {
      path: ctx.preferencesPath,
      exists: prefs.exists,
      count: prefs.rows.length,
      max: PREFS_MAX_ROWS,
      valid: prefs.valid,
      errors: prefs.errors,
    },
    ledger: {
      path: ctx.ledgerPath,
      exists: ledger.exists,
      orphanPath: ctx.orphanLedgerPath,
      ...ledgerSummary,
    },
    logSourcesDetected: logRoots,
    lastMine,
  };

  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log("Evo Doctor Report");
  console.log(`- SKILL.md: ${skillBytes}B / ${SKILL_MAX_BYTES}B (${report.skillMdBudgetOk ? "OK" : "OVER BUDGET"})`);
  console.log(`- Config: ${ctx.cfg.cfgPath} (${ctx.cfg.exists ? (ctx.cfg.error ? `ERROR: ${ctx.cfg.error}` : "OK") : "not configured, using fallback"})`);
  console.log(
    `- Index: ${ctx.indexPath} [${ctx.indexSource}] (${entries.length}/${maxEntries} entries, ${entries.length <= maxEntries ? "OK" : "OVER BUDGET"})`
  );
  console.log(
    `- Preferences: ${prefs.exists ? `${ctx.preferencesPath} (${prefs.rows.length}/${PREFS_MAX_ROWS}, ${prefs.valid ? "OK" : `INVALID: ${prefs.errors.join("; ")}`})` : "none"}`
  );
  console.log(
    `- Ledger: ${ledger.exists ? `${ctx.ledgerPath} (total=${ledgerSummary.total}: 只记了=${ledgerSummary.recordedOnly}, 进规则/词典=${ledgerSummary.inRules}, 有检查=${ledgerSummary.hasCheck})` : `not created yet (${ctx.ledgerPath})`}`
  );
  if (ctx.orphanLedgerPath) {
    console.log(`  * Note: found earlier ledger at ${ctx.orphanLedgerPath}; move or merge it into ${ctx.ledgerPath}`);
  }
  if (ledgerSummary.readyToPromote.length > 0) {
    console.log(`  * Ready to promote (>=2x, still 只记了): ${ledgerSummary.readyToPromote.map((r) => `${r.id}(${r.count}x)`).join(", ")}`);
  }
  if (ledgerSummary.readyForCheck.length > 0) {
    console.log(`  * Consider turning into code check (>=3x, already in rules): ${ledgerSummary.readyForCheck.map((r) => `${r.id}(${r.count}x)`).join(", ")}`);
  }
  if (ledgerSummary.cleanCandidates.length > 0) {
    console.log(`  * Cleanable ledger rows (${ledgerSummary.cleanCandidates.length}): run \`ledger clean\` to review`);
  }
  const activeRoots = report.logSourcesDetected.map((r) => `${r.name}`).join(", ") || "none";
  console.log(`- Detected AI log roots: ${activeRoots}`);
  console.log(`- Last incremental mine: ${lastMine ? (lastMine.last_run_utc || lastMine.error) : "never recorded"}`);
}

function todayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function cmdLedger(positional, flags) {
  const action = positional[0] || "status";
  const ctx = resolveEvoContext({
    knowledge: flags.knowledge,
    cwd: flags.cwd,
    ledgerFile: flags.file,
  });
  const ledgerPath = ctx.ledgerPath;
  const parsed = parseLedger(ledgerPath);

  if (action === "status") {
    const summary = summarizeLedger(parsed.rows, flags.date || todayLocalIso());
    if (flags.json) {
      console.log(JSON.stringify({ ledgerPath, exists: parsed.exists, ...summary }, null, 2));
      return;
    }
    console.log(
      `Ledger: ${ledgerPath} (${parsed.exists ? "exists" : "not created yet"}) | total=${summary.total} (只记了=${summary.recordedOnly}, 进规则/词典=${summary.inRules}, 有检查=${summary.hasCheck}, 可清理=${summary.cleanCandidates.length})`
    );
    for (const r of summary.readyToPromote) {
      console.log(`  [UPGRADE -> RULE/PREF/GLOSSARY] ${r.id} (${r.count}x): ${r.lesson}`);
    }
    for (const r of summary.readyForCheck) {
      console.log(`  [UPGRADE -> CODE CHECK] ${r.id} (${r.count}x, ${r.status}): ${r.lesson}`);
    }
    for (const c of summary.cleanCandidates) {
      console.log(`  [CLEANABLE] ${c.row.id} (${c.row.date}, ${c.row.status}): ${c.reason} — ${c.row.lesson}`);
    }
    return;
  }

  if (action === "clean") {
    const refDate = flags.date || todayLocalIso();
    const summary = summarizeLedger(parsed.rows, refDate);
    const removeIds = new Set(summary.cleanCandidates.map((c) => c.row.id));
    if (flags.apply && removeIds.size > 0) {
      parsed.rows = parsed.rows.filter((r) => !removeIds.has(r.id));
      parsed.items = parsed.items.filter((it) => it.kind !== "row" || !removeIds.has(it.row.id));
      writeLedger(ledgerPath, parsed);
    }
    if (flags.json) {
      console.log(
        JSON.stringify(
          {
            ledgerPath,
            applied: Boolean(flags.apply),
            removedCount: flags.apply ? removeIds.size : 0,
            candidates: summary.cleanCandidates.map((c) => ({
              id: c.row.id,
              date: c.row.date,
              status: c.row.status,
              count: c.row.count,
              lesson: c.row.lesson,
              reason: c.reason,
            })),
          },
          null,
          2
        )
      );
      return;
    }
    if (summary.cleanCandidates.length === 0) {
      console.log(`Ledger clean: 0 cleanable rows in ${ledgerPath}.`);
      return;
    }
    if (flags.apply) {
      console.log(`Cleaned ${removeIds.size} row(s) from ${ledgerPath}: ${[...removeIds].join(", ")}`);
    } else {
      console.log(`Cleanable candidates (${summary.cleanCandidates.length}) in ${ledgerPath} (dry-run; pass --apply to remove):`);
      for (const c of summary.cleanCandidates) {
        console.log(`- [${c.row.id}] (${c.row.date} | ${c.row.count}x | ${c.row.status}) ${c.row.lesson} — ${c.reason}`);
      }
    }
    return;
  }

  if (action === "search") {
    const query = positional.slice(1).join(" ").trim();
    if (!query) {
      console.error('Usage: node scripts/evo_cli.mjs ledger search "<query>" [--file <path>]');
      process.exit(1);
    }
    const hits = searchLedgerRows(parsed.rows, query, { top: 5 });
    if (flags.json) {
      console.log(JSON.stringify({ ledgerPath, query, matches: hits }, null, 2));
      return;
    }
    if (hits.length === 0) {
      console.log("No matching ledger entries.");
      return;
    }
    for (const h of hits) {
      const r = h.row;
      console.log(`- [${r.id}] (${r.count}x | ${r.status} | ${r.date}) ${r.lesson} [score=${h.score}]`);
    }
    return;
  }

  if (action === "add") {
    const dateStr = flags.date || todayLocalIso();
    if (flags.bump) {
      const target = parsed.rows.find((r) => r.id === String(flags.bump));
      if (!target) {
        console.error(`Ledger entry not found: ${flags.bump}`);
        process.exit(1);
      }
      target.count += 1;
      target.date = dateStr;
      if (flags.trigger) target.trigger = `${target.trigger}；${flags.trigger}`;
      writeLedger(ledgerPath, parsed);
      let advice = "Recorded.";
      if (target.status === "只记了" && target.count >= 2) {
        advice = "Count reached >=2: recommend promoting to preferences, glossary, or rules.";
      } else if (target.status !== "只记了" && target.status !== "有检查" && target.count >= 3) {
        advice = "Count reached >=3 after entering rules: recommend turning into a code test or automated check.";
      } else if (target.status !== "只记了" && target.status !== "有检查") {
        advice = "Recurred after early promotion; if it happens again (>=3x), turn it into a code test or check.";
      }
      console.log(`Bumped [${target.id}] to ${target.count}x (${target.status}). ${advice}`);
      return;
    }

    const lesson = String(flags.lesson || positional.slice(1).join(" ")).trim();
    if (!lesson) {
      console.error('Usage: node scripts/evo_cli.mjs ledger add --lesson "<text>" [--trigger "<text>"] [--scope "<scope>"]');
      process.exit(1);
    }
    const similar = searchLedgerRows(parsed.rows, lesson, { top: 2 });
    if (similar.length > 0 && !flags.force) {
      const topHit = similar[0].row;
      if (similar[0].score >= 5) {
        console.log(
          `Similar ledger entry already exists: [${topHit.id}] (${topHit.count}x, ${topHit.status}) "${topHit.lesson}". Re-run with --bump ${topHit.id} to increment it, or --force to create a separate row.`
        );
        return;
      }
    }
    const maxNum = parsed.rows.reduce((mx, r) => Math.max(mx, Number.parseInt(r.id.replace(/\D+/g, ""), 10) || 0), 0);
    const nextId = `L${String(maxNum + 1).padStart(2, "0")}`;
    const newRow = {
      id: nextId,
      date: dateStr,
      lesson,
      trigger: String(flags.trigger || "—").trim(),
      scope: String(flags.scope || "跨项目").trim(),
      count: 1,
      status: "只记了",
      where: "—",
    };
    parsed.rows.push(newRow);
    parsed.items.push({ kind: "row", row: newRow });
    writeLedger(ledgerPath, parsed);
    console.log(`Added [${nextId}] (1x, 只记了) to ${ledgerPath}. Next recurrence -> promote to pref/glossary/rule.`);
    return;
  }

  if (action === "promote") {
    const id = positional[1];
    const to = String(flags.to || "").toLowerCase();
    const statusMap = {
      pref: "进偏好表",
      glossary: "进词典",
      rule: "进规则",
      check: "有检查",
    };
    if (!id || !statusMap[to]) {
      console.error('Usage: node scripts/evo_cli.mjs ledger promote <id> --to <pref|glossary|rule|check> [--where "<path>"]');
      process.exit(1);
    }
    const target = parsed.rows.find((r) => r.id === id);
    if (!target) {
      console.error(`Ledger entry not found: ${id}`);
      process.exit(1);
    }
    target.status = statusMap[to];
    target.date = flags.date || todayLocalIso();
    if (flags.where) target.where = String(flags.where).trim();
    writeLedger(ledgerPath, parsed);
    const extra =
      to === "check"
        ? " If a matching glossary entry exists, delete it and rebuild the index so rules live in code only."
        : "";
    console.log(`Promoted [${target.id}] -> ${target.status} (${target.where}).${extra}`);
    return;
  }

  console.error(`Unknown ledger action: ${action}`);
  process.exit(1);
}

function main() {
  const [, , cmd, ...rest] = process.argv;
  const { positional, flags } = parseFlags(rest);
  if (!cmd || cmd === "-h" || cmd === "--help") {
    console.log(
      [
        "Evo CLI (zero-dependency local helper)",
        "  node scripts/evo_cli.mjs lookup <query...> [--top 5] [--prefs] [--json]",
        "  node scripts/evo_cli.mjs doctor [--json]",
        "  node scripts/evo_cli.mjs ledger <status|search|add|promote|clean> [...]",
      ].join("\n")
    );
    return;
  }
  if (cmd === "lookup") return cmdLookup(positional, flags);
  if (cmd === "doctor") return cmdDoctor(flags);
  if (cmd === "ledger") return cmdLedger(positional, flags);
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}

const isEntrypoint = process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isEntrypoint) {
  main();
}
