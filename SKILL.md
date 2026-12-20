---
name: evo
description: Explicit prompt compiler and personal engineering vocabulary evolution engine (Evo / 进化论 / Theory of Evolution [ToE]). ONLY invoke when the user explicitly calls $evo, types "evo <request>", or prefixes with "进化论：". Never invoke implicitly. Compiles plain-language intuition or presets (status, kickoff, checkup, ops, handoff, closeout) into repo-grounded, Canonical-Term-anchored diagnostics and directives, stopping for confirmation; supports mining (init/mine), learning (learn/收录), and rules-audit.
---

# Evo（进化论 · Theory of Evolution, `ToE`）

显式指令对齐编译器与个人概念进化引擎。平时保持 `0` 上下文占用；仅在显式输入 `$evo`、`evo <需求>` 或 `进化论：<需求>` 时激活。

## 1. 模式分流

- **模式 A（默认）：指令对齐编译（`$evo <白话需求>`）** → 严格只读执行第 2 节四步规程，**严禁直接修改业务文件**。
- **模式 B：生命周期与运维预置（`$evo status|kickoff|checkup|ops|handoff|closeout` 或 `状态|初始化|体检|运维|移交|收口`）** → 按需单点读 [references/lifecycle-presets.md](references/lifecycle-presets.md)，先只读出固定诊断单，再编译下一步自包含指令并停在确认门。
- **模式 C：初始化与挖矿（`$evo init` / `$evo mine [--full | --since YYYY-MM-DD]`）** → 读 [references/init-and-mining-guide.md](references/init-and-mining-guide.md)，支持一键建私库骨架（`--init`）、默认极速首矿（`quick_start_pack.md`）与全量分片深挖。
- **模式 D：单条进化收录（`$evo learn <新坑或真词>` / `$evo 收录`）** → 先 `rg` 查重（同机制仅并入原词条触发列，**同义合并优先于新增**）；新机制写入词典源并跑 `node scripts/build_index.mjs` 重编索引。
- **模式 E：规则去重审计（`$evo rules-audit`）** → 读 [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md)，只读扫描全局规则与项目 `AGENTS.md` 重复项并出瘦身 Diff 预览。

## 2. 默认模式：四步只读编译规程

1. **动态寻址索引（禁通读整卷长文）**：按序查找首个存在的单行索引：① `$EVO_INDEX` 或 `~/.config/evo/config.json` 的 `indexPath`；② 技能真实目录（`realpath`）上三级 `../../../knowledge/concepts/evo-canonical-index.md` 或当前工作区 `knowledge/concepts/evo-canonical-index.md`；③ `~/.config/evo/evo-canonical-index.md`；④ 内置种子 [references/starter-canonical-index.md](references/starter-canonical-index.md)。
2. **锚定当前仓库事实（防生搬硬套）**：只读扫当前工作区 `AGENTS.md`、领域地图或目标文件。**项目既定架构与已跑通约定优先级最高**，严禁用词典通用范式覆盖项目事实。
3. **`rg` 检索与相关性剪枝（宁缺毋滥）**：
   - 将白话拆为 `1～3` 个核心痛点或多义大词，用 `rg` 查单行索引，**最多精选 1～3 个最核心的 `Canonical Term`**（仅深水区按行末 `#Lxx` 跳读详版 15～25 行）。
   - 词典未收录的**陌生新领域**：现场提取国际通行 **`Canonical Term（中英双锚定）`**、底层物理/数学守恒律与外行头号假解法。
   - 清晰直白的普通动作原样保留，严禁强贴术语标签。
4. **输出三段式结果并停在确认门**：
   - **① 概念映射与避坑点（2～4 行人话）**：点明命中的中英 `Canonical Term` 及不加约束时 AI 最易误入的假解法。
   - **② 对齐后的精确执行指令（无悬空指代独立代码块）**：结合当前仓库真实路径，写出含`目标与核心契约（工程术语禁入终端用户 UI 文案） + 显式非目标（Explicit Non-Goals） + 异常/边界退路 + 可验证完成标准`的自包含指令。
   - **③ 确认门（必停）**：固定询问 `是否按上述对齐指令在当前会话执行？（回复“执行”直接开工 / 回复调整项微调 / 或复制代码块跨窗派活）`。
