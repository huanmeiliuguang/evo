# Evo 初始化与历史对话挖矿指南（`$evo init` / `$evo mine`）

本文规定从零初始化个人词库（`Day-0 Onboarding`）以及从本地多工具 AI 历史会话中提纯痛点原矿、蒸馏专属 `Canonical Term` 词典的标准流程。

---

## 一、核心原则：为什么要先剥离“机器委派噪音”？

在多 Agent 编排工具（Claude Code、Codex、Antigravity、Pi）的原始 `.jsonl` 日志中，主控发给子代理的结构化任务书（如 `Task:`、系统提示包装块、长段报错粘贴）往往占总字数的 80% 以上，会彻底淹没人类亲手输入的简短打回语（如“太复杂了”“卡片太大”“一家缺件别卡死全盘”）。

因此，挖矿必须分两轨提纯：
1. **多轮拉锯切片（Rework Loops）**：提取同一话题下人类连续追问、纠偏或返修 $\ge 3$ 轮的会话上下文，还原“当初白话怎么说 → 踩了什么假解法坑 → 最终什么专业机制按住了问题”；
2. **纯真人原话语料（Pure Human Prompts）**：彻底剔除机器自动生成的子代理提示词，仅保留 100% 人类亲手键入的短指令，统计高频口头禅与潜台词。

---

## 二、标准初始化流程（`$evo init`）

当用户调用 `$evo init` 时，按以下步骤交互执行：

### 第 1 步：确定个人词典存放目录
询问或探测用户希望把个人词典源存放在哪里（引擎与个人数据分离）：
- **选项 1（有个人知识库或元仓库）**：`<知识库根>/knowledge/concepts/`，并写入 `~/.config/evo/config.json`：
  ```json
  {
    "knowledgeDir": "/abs/path/to/your-knowledge-repo/knowledge",
    "indexPath": "/abs/path/to/your-knowledge-repo/knowledge/concepts/evo-canonical-index.md"
  }
  ```
- **选项 2（无独立仓库，单机轻量使用）**：初始化至 `~/.config/evo/knowledge/concepts/`，索引生成在 `~/.config/evo/evo-canonical-index.md`。

### 第 2 步：运行本地零依赖脱敏采矿器

执行内置脚本（全程离线，自动脱敏密钥、邮箱、手机号与系统用户名路径）：

```bash
# 全量首次挖矿
python3 <evo_skill_dir>/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output

# 周期增量挖矿（仅扫描上次更新后的新增会话）
python3 <evo_skill_dir>/scripts/mine_human_dialogues.py \
  --since 2026-12-01 \
  --out ~/.config/evo/mining_output
```

脚本产出三份干净材料：
- `pure_human_shards/human_shard_*.txt`：按 `< 38 KB` 且 `< 750 行` 切好的纯真人原话分片（供大模型零截断全量通读）；
- `rework_loops.json`：连续多轮纠偏拉锯高价值会话切片；
- `phrase_stats.json`：高频口令词频与指令短语统计表。

*多机器开发提示*：若用户在多台开发机（如主力台式机、笔记本、算力工作站）上均有历史会话，可将脚本拷至各机器运行后，把脱敏后的 `mining_output/*.json` 汇总合并再统一蒸馏。

### 第 3 步：大模型蒸馏与四路分流（Distillation & 4-Way Triage）

对提纯出的分片使用高推理模型（或多路并行子代理 / 本地免费大模型集群）执行蒸馏，提示词骨架如下：

```markdown
请 100% 全量通读本分片内的纯真人历史输入与拉锯切片，严禁抽样跳过。
识别用户反复出现的痛点症状、质量打回语、宏观指挥口令与返工现场，对每一项输出：
1. 用户的原生态白话说法簇（保留原汁原味口语，附脱敏短引证）；
2. AI 听到这句白话最容易误入的敷衍/假解法陷阱（Naive AI Trap）；
3. 四路分流归属判定：
   - [LINT] 可用代码/正则/测试机械锁死的确定性检查；
   - [GLOBAL_RULE] 不分领域、每次开口前必守的跨项目协作纪律；
   - [PROJECT_RULE] 仅归属特定仓库的事实、命令或例外；
   - [EVO_LEXICON] 需将模糊直觉/多义大词坍缩为行业标准架构/UX/富媒体范式的高杠杆概念；
4. 对判入 [EVO_LEXICON] 的条目，匹配国际通行的中英双锚定标准专业术语（Canonical Term）与 2～3 条可验收硬契约。
```

### 第 4 步：落盘标准分卷 Markdown 并单源编译索引

将判入 `[EVO_LEXICON]` 的词条按领域写入 `<knowledgeDir>/concepts/*-glossary.md`（遵循下方第三节标准模板），随后运行编译器生成单行索引：

```bash
node <evo_skill_dir>/scripts/build_index.mjs \
  --source <knowledgeDir> \
  --out <indexPath>
```

---

## 三、人类可读词典标准 Markdown 模板（供 `build_index.mjs` 解析）

每份 `*-glossary.md` 包含顶部的反查速查表与下方的编号详解小节：

```markdown
# <领域名称>核心术语手册

### 一、按直觉痛点反查术语（速查总表）

| 当你直觉感到这个问题时 | 直接对 AI 使用的术语（中英双锚定） |
|---|---|
| 表格里空着没填，系统自动当 `0` 算钱导致倒扣 | **四态空值语义（`Four-State Null Semantics`）** |

---

### 二、<分类名称>

#### 1. 四态空值语义（`Four-State Null Semantics`）
- **白话含义**：严格区分“未填待补、明确为 0、不适用 N/A、源端解析失败 UNKNOWN”，禁止用 `val || 0` 把缺失静默吞成零。
- **实战反模式**：把未录入绩效静默折算为 0 元直接生成正式结算单。
- **对 AI 沟通句式**：“所有金额与考核字段严格执行 **Four-State Null Semantics**，严禁 `|| 0` 静默补零；存在未填或 `UNKNOWN` 项时进入软标疑待补态。”
```

保持该同构结构，即可做到**人读有完整案例与原理，机器编译自动抽出单行紧凑索引并精确定位 `#L行号`**。
