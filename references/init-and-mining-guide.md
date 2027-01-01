# Evo 初始化与历史对话挖矿指南（`$evo init` / `$evo mine`）

本文规定新用户从零初始化个人词库（`Day-0 Onboarding`），以及从本地多工具 AI 历史会话或 Git 返工提交史中提纯痛点原矿、蒸馏专属 `Canonical Term` 词典的标准流程。

---

## 一、核心原则：剥离机器噪音 + “极速首矿 / 全量深挖”分层

1. **剥离机器委派噪音**：在多 Agent 工具原始日志中，主控发给子代理的任务书与报错粘贴占总字数的 80% 以上。采矿器自动剥离机器包装文本并抹除 API Key、邮箱、手机号与本地用户名，仅提纯**纯真人原话**与**多轮拉锯切片（连续追问/打回 $\ge 3$ 轮）**。
2. **首日两档分层（防重度历史一次性耗尽额度）**：
   - **默认档：3 分钟极速首矿（Quick-Start）** —— 仅读取采矿器浓缩的单文件 `quick_start_pack.md`（`< 30 KB`，汇聚痛感最强的 Top 35 多轮拉锯现场、高频口头禅与可选 Git 返工热点），用极少 Token 即可在 2～3 分钟内生成首版 20～35 条高命中个人词条；
   - **进阶档：全量分片深挖（`$evo mine --full`）** —— 按需并发通读 `pure_human_shards/human_shard_*.txt` 全量纯真人分片，做彻底的历史矿脉盘点。

---

## 二、标准初始化流程（`$evo init`）

当用户调用 `$evo init` 时，按以下步骤交互执行：

### 第 1 步：一键创建个人可编辑词库骨架（`--init`）

询问用户希望把个人词典存放在独立知识库目录还是默认 `~/.config/evo/knowledge`（引擎与个人数据物理分离），运行一键脚手架：

```bash
# 默认初始化至 ~/.config/evo/knowledge（若已有自定义知识库则加 --dir /abs/path/to/knowledge）
node ~/.agents/skills/evo/scripts/build_index.mjs --init
```

该命令在 1 秒内幂等完成三件事（绝不覆盖已有词典或已有 `config.json`）：
1. 创建 `<knowledgeDir>/concepts/personal-engineering-glossary.md`（预置 40 项标准词条作为可编辑初始母本，当天即可直接用 `$evo learn` 追加新词）；
2. 写入 `~/.config/evo/config.json` 绑定 `knowledgeDir` 与 `indexPath`；
3. 编译生成首份 `evo-canonical-index.md`。

### 第 2 步：运行本地零依赖脱敏采矿器（支持主流 AI 工具 + Antigravity CLI / Orca 会话 + Git 返工兜底）

采矿脚本自动探测并扫描本机存在的 **Claude Code、Codex、Gemini/Antigravity（含 `~/.gemini/antigravity-cli/brain` 与 Orca 托管 `agy-sessions`）、Pi、Cursor、Cline、Roo Code** 会话记录（可用 `node <evo 目录>/scripts/evo_cli.mjs doctor` 提前核实探测到了哪些目录）；若用户聊天记录在云端或本机日志较少，可附加 `--git-repos <代码目录>` 从本地仓库 `fix / revert / hotfix` 提交史与高频返修热点文件中补充挖矿：

```bash
# 首日采矿（可选附加 --git-repos 扫描本地代码目录的返工提交史）
python3 <evo 目录>/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Developer

# 周期增量采矿（推荐 --since auto：自动读取 last_mine.json 水位，输出到独立 runs/inc_* 子目录，绝不覆盖旧全量原矿）
python3 <evo 目录>/scripts/mine_human_dialogues.py \
  --since auto \
  --out ~/.config/evo/mining_output
```

脚本产出：
- **`quick_start_pack.md`（默认首日读取）**：单文件浓缩包（`<= 30 KB`），含高频口令统计、Top 多轮拉锯切片与 Git 返工热点；
- `pure_human_shards/human_shard_*.txt`：按 `<= 38 KB` 切好的全量纯真人原话分片（供 `--full` 全量深挖；增量运行写入 `<out>/runs/inc_YYYYMMDD-HHMMSS/` 保留根目录历史分片；全量重跑已有分片须显式加 `--overwrite`）；
- `rework_loops.json`、`phrase_stats.json`、`last_mine.json`（含上次水位与回退指针 `previous_run_ts`）与可选 `git_rework_signals.json`。

*多机器合并提示*：若用户在多台电脑上开发，可在各机分别运行采矿脚本后，将脱敏后的 `quick_start_pack.md` 或 JSON 汇总蒸馏。

### 第 3 步：蒸馏与四路分流（默认读 `quick_start_pack.md`；`--full` 读全量分片）

读取 `quick_start_pack.md`（若用户明确要求 `$evo mine --full` 则分片全量通读 `pure_human_shards/`），按以下骨架蒸馏：

```markdown
请通读本挖矿材料中的纯真人输入、多轮打回拉锯现场与 Git 返工信号，识别用户反复出现的痛点症状、质量打回语与宏观指挥口令，对每一项输出：
1. 用户的原生态白话说法簇（保留原味口语，附脱敏短引证）；
2. AI 听到这句白话最容易误入的假解法陷阱（Naive AI Trap）；
3. 四路分流归属判定：
   - [LINT] 可用代码/正则/测试机械锁死的确定性检查；
   - [GLOBAL_RULE] 不分领域、每次开口前必守的跨项目协作纪律；
   - [PROJECT_RULE] 仅归属特定仓库的事实、命令或例外；
   - [EVO_LEXICON] 需将模糊直觉/多义大词坍缩为行业标准架构/UX/富媒体/运维范式的高杠杆概念；
4. 对判入 [EVO_LEXICON] 的条目，匹配国际通行的中英双锚定标准专业术语（Canonical Term）与 2～3 条可验收硬契约。
```

### 第 4 步：按门槛入账 / 合入词典并单源重编索引

- **周期增量挖矿（`$evo mine`）禁止批量直写词典**：挖出的跨项目候选先记入个人纠错台账（初始次数按证据里出现的不同会话数记，最多记 `2`）；只有确认跨项目反复出现、且先用 `evo_cli.mjs lookup` 排重过的条目，才经用户确认升格进 `<knowledgeDir>/concepts/*-glossary.md`（优先并入既有词条的白话触发列；单条触发 ≤ 60 字、句式 ≤ 150 字；总索引硬上限 100 条，满额走一进一出）。
- **Day-0 首日初始化（`$evo init`）**：可直接把蒸馏出的首批核心词条写入个人词典母本，同样受 100 条总数与单条字数上限约束。
- 每次修改词典后运行编译器刷新并校验单行索引：

```bash
node <evo 目录>/scripts/build_index.mjs
```

---

## 三、人类可读词典标准 Markdown 模板（供 `build_index.mjs` 解析）

推荐使用**单块词条格式**（每个词条只写在一处，无需另维护顶部速查表，零配对报错；同时也完全向后兼容带“一、按直觉痛点反查术语”速查表的旧双段式词典）：

```markdown
# <领域名称>核心术语手册

### 一、<分类名称>

#### 1. 四态空值语义（`Four-State Null Semantics`）
- **白话触发**：表格里空着没填，系统自动当 `0` 算钱导致倒扣
- **对 AI 沟通句式**：“所有金额与考核字段严格执行 **Four-State Null Semantics**，严禁 `|| 0` 静默补零；存在未填或 `UNKNOWN` 项时进入软标疑待补态。”
```

保持该同构结构，即可做到**人读有完整原理、一处维护不漂移，机器编译自动抽出单行紧凑索引并定位 `#L行号`**。
