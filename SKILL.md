---
name: evo
description: Explicit engineering prompt compiler (Evo / 进化论 / ToE). Invoke only via $evo, "evo <request>", or "进化论：". Compile repo-grounded directives and six presets (ops is read-only diagnosis) with confirmation by default. "$evo turbo <request>" runs eligible local reversible changes after a contract header. Also supports init/mine, learn/收录, and rules-audit.
---

# Evo（进化论 · Theory of Evolution, `ToE`）

显式指令编译器与个人词典。仅由 `$evo`（句首/句中/句尾或附图）、`evo <需求>` 或 `进化论：<需求>` 激活。

## 1. 模式分流

- **A 自由白话**（含 `$evo`、指定编审或更新指令）。按第 2 节只读编译停确认门，确认前禁改文件；仅更新指令时直刷代码块。
- **B 预置**（`$evo status|kickoff|checkup|ops|handoff|closeout`，别名 `brief|bootstrap|audit|relay|preflight` 或 `状态|初始化|体检|运维|移交|收口`）。仅读 [预置协议](references/lifecycle-presets.md)，出固定诊断单并停确认门。除 `ops` 外附自包含后续指令。`ops` 出四块诊断，等用户选修复项。
- **C 初始化与挖矿**（`$evo init` / `$evo mine [--full | --since YYYY-MM-DD]`）。读 [挖矿指南](references/init-and-mining-guide.md)，支持 `--init` 建私库骨架、默认极速首矿（`quick_start_pack.md`）及全量分片深挖。
- **D 收录**（`$evo learn <新坑或真词>` / `$evo 收录`）。先 `rg` 查重，同机制并入原词条触发列；新机制写词典源并跑 `build_index.mjs` 重编。
- **E 审计**（`$evo rules-audit`）。读 [审计指南](references/rule-adaptation-guide.md)，只读查全局规则与 `AGENTS.md` 重复项，出瘦身 Diff。

## 2. 只读编译与执行门

1. **动态寻址**。按序取首个存在的单行索引，禁通读整卷。① `$EVO_INDEX` 或 `~/.config/evo/config.json` 的 `indexPath`；② 技能真实目录（`realpath`）的 `../../../knowledge/concepts/evo-canonical-index.md` 或当前工作区的 `knowledge/concepts/evo-canonical-index.md`；③ `~/.config/evo/evo-canonical-index.md`；④ [内置种子](references/starter-canonical-index.md)。
2. **锚定仓库事实**。只读核对当前仓 `AGENTS.md`（如有）与目标代码，按需读领域地图。既定架构与已跑通约定优先于词典。
3. **检索剪枝**。拆为 1～3 个痛点或多义词，用 `rg` 从索引选 1～3 个 `Canonical Term`，仅深水区按行末 `#Lxx` 跳读详版 15～25 行。陌生且未收录领域提取国际通行术语（中英双锚定）、物理/数学守恒律及头号假解法。普通动作原样保留，禁强贴术语。
4. **默认三段式输出**。
   - ① 概念映射与避坑（2～4 行人话），点明中英术语及 AI 最易误入的假解法。
   - ② 按仓库真实路径写独立自包含代码块，含目标与核心契约（工程术语禁入终端用户 UI 文案）、显式非目标、异常/边界退路及可验证完成标准。
   - ③ 必停，询问 `是否按上述对齐指令在当前会话执行？（回复“执行”直接开工 / 回复调整项微调 / 或复制代码块跨窗派活）`。

## 3. `$evo turbo <需求>`（仅 A）

- 预置（含别名）或 `rules-audit` 搭配 `turbo` 时说明降级原因，按对应模式只读输出并停在确认门。`init`、`mine`、`learn`（含别名）搭配时停下并提示改用原口令。
- 完整走第 2 节第 1～3 步。核对 Git 状态及现有 diff。若涉及生产/远端写入、破坏性数据或 Git 操作（删库/覆盖数据/`reset --hard`/`push`/改 remote）、公开发布、外发消息、显著费用、实质方向歧义、与未提交手改冲突，或超出工作区/不可逆，按第 2 节第 4 步输出编译结果、说明降级原因并停在确认门。执行中发现也立即停手。
- **契约先行**。改文件前先输出紧凑**锁定契约头**（术语、核心契约、非目标、验收标准），直做当前工作区本地可逆变更并回报验证证据。
