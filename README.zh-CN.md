# Evo（进化论 · Theory of Evolution, `ToE`）

[English](README.md) | **简体中文** | [Français](README.fr.md) | [Deutsch](README.de.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

> **把你在人机拉锯战中吃过的苦，进化成随叫随到的防误解助手和个人词典。**
> *Turn your painful human-AI rework loops into an evolving personal Canonical Lexicon and zero-bloat Prompt Compiler.*

---

## 一、思想脉络：为什么我们需要“进化论（ToE）”？

当代码生成与多 Agent 并发不再稀缺时，很多重度 AI 使用者都会撞上一堵相同的墙——**哪怕手握近乎无限的 Token，依然经常在同一个问题上和 AI 拉锯五六轮，越改越乱。**

复盘数千场真实人机协作会话后，我们发现卡住系统上限的往往是以下**三重陷阱**：

1. **模糊白话陷阱（Colloquial Ambiguity Trap）**
   人类凭直觉很容易感受到“不对劲”，但习惯用白话描述症状：*“别扣错钱”“一家没填完别把大家都卡住”“做一下顶层设计”“视频里角色一眨眼脸就变了”*。
   这些白话在大模型的概率空间里对应着几十种平庸甚至错误的“局部补丁解法”。而一个精准的**中英双锚定专业术语（Canonical Term）**——例如 `Principal-Bonus FIFO Bucketing（预收本赠分桶）`、`Ingest-Then-Flag & Alert-by-Exception（先录入后标疑与仅差异亮灯）`、`First-Last Frame Conditioning（首尾帧双端锚定）`——本质上是工业界几十年踩坑浓缩出的高维坐标锚点。说出那个词，几十个 Token 就能直接锁死大模型权重里的成熟架构范式与禁止反模式。

2. **外源词表失效陷阱（Textbook Amnesia Trap）**
   既然专业词汇就是能力边界（*Vocabulary is Capability*），去背诵一份现成的计算机或影视工业术语表行不行？
   实战证明几乎无效。**没有亲身痛感锚定的外来术语，遇到新问题时大脑根本无法召回。** 真正能形成肌肉记忆的词典，左列必须是**你自己平时脱口而出的原味大白话和打回语**，右列才是与之配对焊接的行业标准 `Canonical Term`。

3. **提示词肥胖与机械套用陷阱（Prompt Bloat & Robotic Overfitting Trap）**
   一旦尝到总结经验的甜头，人们最容易犯的第三个错误是：**把所有踩坑教训、沟通习惯和几十条专业概念一股脑塞进全局 `CLAUDE.md` / `AGENTS.md` 或做成默认自动触发的巨型 Skill。**
   结果是灾难性的：
   - 每次对话还没开口就先灌入 20～30 KB 规则，引发严重的**注意力稀释（Context Rot）**与额度浪费；
   - AI 变成机械报菜名的复读机，改一行简单按钮也要生搬硬套一堆架构大词；
   - 全局规则、项目 `AGENTS.md` 与技能文档层层重复、口径打架。

**Evo（进化论 · Theory of Evolution, `ToE`）** 正是为了同时击穿这三重陷阱而设计的：**从你自己的历史对话原矿出发，经“自然选择”四路分流，在平时保持 `0` 上下文负担，仅在你显式召唤时先说清理解、再动工，并在实战中持续进化。**

---

## 二、核心架构：进化闭环与四路分流模型

```mermaid
flowchart LR
    A["历史人机对话日志<br>(Claude / Codex / Gemini / Pi)"] -->|"1. 提纯挖矿 (mine)"| B["纯真人痛点原话<br>& 多轮返工拉锯切片"]
    B -->|"2. 四路自然分流 (Triage)"| C1["可机械判定红线<br>→ 代码 Lint / 测试门禁"]
    B --> C2["每次必守的通用协作底线<br>→ 用户级全局规则 (<12KB)"]
    B --> C3["单仓特有事实与验证命令<br>→ 项目根 AGENTS.md (3-4KB)"]
    B --> C4["模糊痛点/大词 → 专业解空间锚点<br>→ Evo 领域反查词典"]
    C4 -->|"单源编译 (build_index)"| D["单行紧凑索引<br>(canonical-index.md)"]
    E["自由白话<br>$evo 需求"] --> F["核对仓库事实、偏好与词典"]
    D --> F
    F --> K{"属于哪类请求？"}
    K -->|"提问"| L1["直接回答"]
    K -->|"小改动"| H["先告知，再直接改"]
    K -->|"其他"| G["白话确认卡<br>界面附草图"]
    G -->|"用户确认"| I["执行并验证"]
    H --> I
    I -->|"用户纠正，回“记”才收录"| C4
    O["$evo ops"] --> P["只读巡检与排障<br>四块诊断单"]
    P --> Q["停在确认门<br>等用户选定修复项"]
```

### 1. 与规则体系的适配哲学：四路分流漏斗（4-Way Triage Funnel）

Evo 不把所有历史经验都塞进词典。任何从历史对话中挖出的习惯或教训，必须先过四道筛子各归其位：

| 经验类型 | 判断标准 | 正确归宿 | 常驻 Token 开销 |
|---|---|---|---|
| **① 确定性红线** | 能用正则、AST、SQL 或测试断言写出真假判据 | **代码测试 / Lint / 仓库契约脚本**（从文档散文彻底退役） | `0` |
| **② 跨项目协作底线** | 不分领域、每次对话开口前就必须生效的行为边界（如探讨期只读、建议先行、不静默覆盖人工修改） | **用户级全局规则**（`~/.codex/AGENTS.md`、`~/.claude/CLAUDE.md`、`~/.gemini/GEMINI.md`） | 极小且恒定（建议 `< 12 KB`） |
| **③ 项目专属差量** | 仅对当前仓库成立的目录身份、真实风险例外与验证命令 | **项目根 `AGENTS.md`**（严格继承全局默认，零重复抄写） | 极小（建议 `3～4 KB`） |
| **④ 领域解空间锚点** | 直觉感到别扭、抛出多义宏观词（“顶层设计/梳理流程”）或跨入深水区，需锁定行业标准架构/UX/富媒体范式 | **Evo 详版词典（供人深读）+ 单行编译索引（优先 `evo_cli.mjs lookup` 模糊召回，`rg` 回退）** | **平时 `0`**（显式调用时仅注入命中的 Top `1～5` 行，`< 1.5 KB`） |

详见 [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md)。

### 2. 先分类，再决定停不停

`$evo` 写在句首、句中、句尾都可以。它先只读核对仓库、个人偏好表和词典，再按请求性质处理：

| 你的请求 | Evo 的做法 |
|---|---|
| 提问、查状态 | 直接回答 |
| 小而可恢复、只有一种理解的改动 | 先说一句理解，直接改，再报告改动、验证和撤回办法 |
| 改界面或操作流程、业务口径、权限、数据，或理解有分歧 | 出一张白话确认卡，等你回“执行” |

确认卡只写重点：我理解你要的是、**按你以前定过的**（仅当命中偏好表、台账或词典关键禁区时用白话写 1～2 条，让你一眼看出经验生效）、做完你会看到（界面类附草图）、这次不做、这些是我猜的、需要你定。猜测不会混进要求。完整技术指令只在你说“出指令”、换窗口或派给其他模型时生成。

删除或覆盖数据、破坏性 Git、推送、部署、生产写入、外发和付费，从不算小改动。说“先别执行”时不改文件。

`$evo turbo <需求>` 预先同意直接做，可用于不涉及上述风险的界面改动。与预置或 `rules-audit` 连用时仍只读。

你纠正之后，Evo 会提议把教训记下来，你回“记”才写入，按三级进化阶梯落位：**第 1 次先入个人纠错台账（`evo-ledger.md`）→ 同类第 2 次升格进偏好表（最多 15 条）、词典或规则 → 进规则后还再犯则改成代码测试或脚本检查**。日常可运行 `node scripts/evo_cli.mjs doctor` 一键检查配置、偏好表上限、待升格台账与本机日志源。

### 3. 六大高频生命周期与运维预置（Lifecycle & Ops Presets）

除自由白话编译外，针对研发与运维中最频繁重复的 6 个节点，Evo 内置了按需单点加载的显式预置协议（详见 [references/lifecycle-presets.md](references/lifecycle-presets.md)）。**全部收拢在单一 `$evo` 入口下按需跳读，不拆成 6 个独立常驻技能污染系统 `<skills>` 列表（平时仅占极短技能简介，正文 `0` 加载）**：

| 显式调用口令（支持中英别名） | 解决的高频痛点 | 只读诊断与编译产出（执行前必停确认门） |
|---|---|---|
| `$evo status` / `evo 状态` | 进入或重回项目“没看懂当前进度”“分支/Worktree/脏文件一团乱”“怕文档写了代码其实是空壳” | 五栏冷启动体检单：人话阶段定位 + 脏文件/分支/Worktree 定性 + 文档声称 vs 代码实态对账（`Claim-vs-Code`）+ 最高优缺口 + 下一步指令 |
| `$evo kickoff` / `evo 立项` | 新项目开局容易铺十份死文档漏锁业务底线，或接手裸代码仓缺精简规范 | 双模式：新立项装配最小骨架（二件套/四件套）+ 领域 Day-1 必锁防坑契约 + 首日活体标杆切片指令；存量裸仓逆向扫描生成 `<= 4 KiB` 差量 `AGENTS.md` + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | 迭代多轮后多处各自算钱写表、模块耦合或背着 0 消费者的过渡兼容层 | 四维架构体检与纸面复杂度消融（`SSOT` 单写矩阵 / 循环依赖 / 死兼容垫片消融清单 / 门禁非空分母核验）+ 收敛重构指令 |
| `$evo ops` / `evo 运维` | 核实生产服务是否正常运行，排查异常并定位根因 | 四块只读诊断单：服务状态与实测证据（标明未核验项） → 异常与已排除项 → 根因分析 → 分级建议（影响面与推荐第一步）。末尾等用户选定修复项。 |
| `$evo handoff` / `evo 移交` | 窗口上下文满了切新窗口或派给协作者时丢背景、改歪红线或子代理假报完工 | 零悬空指代无状态六要素移交包（绝对路径与 `SHA` + 已证伪死路 + **硬契约红线 vs 软参考路径分离** + `Receipt-to-Diff` 实改对账回执模板） |
| `$evo closeout` / `evo 收口` | 上线/里程碑收口怕损主链路、UI 残留内部工程黑话或散落临时垃圾文件 | 上线预飞五项扫描（主链路开关与回退 / 净室零黑话扫描 / 证据等级核对 / 一事一权威最小文档同步 / 临时物与废弃 Worktree 清场）+ 安全提交衔接指令 |

`ops` 全程只读。诊断后若要修改线上配置、防火墙、路由或挂载，或重启服务，请用 `$evo <具体变更描述>` 另起自由需求；若直接在当前会话选定某项建议，也会先出确认卡，再次停下等确认。

---

## 三、示例

**你的输入**：`这个录入页太难用了，帮我改一下 $evo`

**Evo 的确认卡**（节选）：

```text
我理解你要的是：把工资录入页改得好填，不用再点开抽屉。

做完你会看到：
 姓名     基本工资
 张三     [        ]   [保存这一行]
 李四     [        ]   [保存这一行]
                       [全部保存]

这次不做：不改工资算法，不动现有数据。

这些是我猜的：“难用”主要指要点开抽屉才能填。

需要你定：要不要同时填出勤天数？建议这次先不加。
```

---

## 四、快速安装与 Day-0 初始化（对外开源通用流程）

### 1. 安装技能

将本目录放入个人全局技能目录（跨项目可用）或任意仓库 `.agents/skills/evo`（对于默认扫描 `~/.claude/skills/` 的 Claude Code，可建软链 `~/.claude/skills/evo` 指向同一检出目录）：

```bash
# 直接克隆到个人全局技能目录（跨所有仓库可用）
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. 三种零门槛起步路径（按本地历史深浅任选）

#### 路径 A：3 分钟极速挖矿建私库（推荐：有本地 AI 会话或代码仓历史）

Evo 内置零第三方依赖的离线脱敏采矿器 [scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py)、本地模糊检索与体检工具 [scripts/evo_cli.mjs](scripts/evo_cli.mjs) 与一键私库脚手架 [scripts/build_index.mjs](scripts/build_index.mjs)。采矿器自动扫描本机 **Claude Code、Codex、Gemini/Antigravity（含 `~/.gemini/antigravity-cli/brain` 与 Orca 托管 `agy-sessions`）、Pi、Cursor、Cline、Roo Code** 会话日志（支持 `--since auto` 写入独立 `runs/inc_*` 子目录的非破坏性增量采矿，并自动剔除机器派单噪音），并支持 `--git-repos` 从本地 Git `fix/revert` 返工提交史补充挖矿：

```bash
# 1. 1 秒创建你的个人可编辑词库骨架（默认落位 ~/.config/evo/knowledge，与引擎目录物理隔离）
node ~/.agents/skills/evo/scripts/build_index.mjs --init

# 2. 离线脱敏采矿（可选加 --git-repos <你的代码根目录> 补充挖掘 Git 返工热点）
python3 ~/.agents/skills/evo/scripts/mine_human_dialogues.py \
  --out ~/.config/evo/mining_output \
  --git-repos ~/Projects

# 3. 在 Agent 对话框输入初始化口令：默认仅读取 <30KB 的 quick_start_pack.md，3 分钟低 Token 蒸馏首版专属词条
$evo init
```

- **想要全量深挖？** 当历史会话极多、尝到极速首矿甜头后，随时输入 `$evo mine --full` 分片通读 `pure_human_shards/` 全量原矿。完整规程见 [references/init-and-mining-guide.md](references/init-and-mining-guide.md)。

#### 路径 B：历史日志很少，先建可编辑私库边干活边攒词

哪怕刚换新电脑没有任何历史日志，只需跑一行 `node ~/.agents/skills/evo/scripts/build_index.mjs --init`，即自动把 40 项通用种子转为你的可编辑 Markdown 词典母本并配好 `config.json`；此后日常每打赢一场拉锯战，敲一句 `$evo learn`（或 `evo 收录`）就能把你自己的原味白话长进私库。

#### 路径 C：零配置即刻开箱试用（Starter Seed Fallback）

克隆完一行配置都不跑也可直接调用 `$evo <你的需求>` 或 `$evo status` 等预置口令——未检测到个人词库时自动回落检索内置 **40 项跨领域种子索引**（[references/starter-canonical-index.md](references/starter-canonical-index.md)）。

---

## 五、持续进化与防腐化升级机制

一套活词典如果只增不减、或者手改两处，很快就会腐化。Evo 通过三项机制保证长期干净：

1. **单源编译与防膨胀硬门禁（[scripts/build_index.mjs](scripts/build_index.mjs)）**
   人类可读 Markdown 词典是**唯一编辑源**。`node scripts/build_index.mjs` 自动编译 `evo-canonical-index.md` 并硬性拦截四项上限：`SKILL.md ≤ 4 KB`、偏好表 `≤ 15` 条、词典总数 `≤ 100` 条、单条触发 `≤ 60` 字且句式 `≤ 150` 字，防止为了躲条数上限把多条捆成一条。
2. **一进一出代谢与清理出口（`$evo learn` + `ledger clean`）**
   周期增量挖矿 `$evo mine` 的候选先入台账，不批量直灌词典；新增前先跑 `lookup` 查近亲能并就并，满 100 条走“一进一出”（资金、数据丢失、安全、不可逆保命条不作首选淘汰）；下沉成代码检查（`promote --to check`）后同步删原词条；台账用 `evo_cli.mjs ledger clean [--apply]` 预览并清理已结案或超期未复发行。
3. **周期增量挖矿与规则去重（`--since auto` + `$evo rules-audit`）**
   每月或重型里程碑收口后运行 `mine_human_dialogues.py --since auto --out ~/.config/evo/mining_output`（自动读取 `last_mine.json` 水位，把增量产物写入 `<out>/runs/inc_<时间戳>/` 绝不覆盖旧全量原矿，亦支持手写 `YYYY-MM-DD` 或 ISO-8601 时间戳），只扫新增消息中的连续返工片段；并可用 `$evo rules-audit` 定期检查全局规则与项目 `AGENTS.md` 是否出现新的重复堆积。

---

## 六、目录结构与隐私脱敏设计

```text
evo/
├── SKILL.md                              # 请求分类与确认卡规程（严格 <= 4 KB，平时 0 加载）
├── README.md                             # 英文主文档（含 6 语切换入口）
├── README.zh-CN.md                       # 简体中文文档（本文）
├── README.{fr,de,ja,ko}.md               # 法语 / 德语 / 日语 / 韩语文档
├── LICENSE                               # MIT 开源许可证
├── agents/
│   └── openai.yaml                       # 显式调用策略锁（allow_implicit_invocation: false）
├── references/
│   ├── commands.md                       # turbo / 出指令 / learn / 挖矿与审计口令
│   ├── lifecycle-presets.md              # 六大高频预置协议（status / kickoff / checkup / ops / handoff / closeout）
│   ├── init-and-mining-guide.md          # Day-0 冷启动挖矿、纯真人提纯与词典蒸馏 SOP
│   ├── rule-adaptation-guide.md          # 四路分流模型：全局规则 / 项目 AGENTS.md / 代码门禁适配与去重指南
│   └── starter-canonical-index.md        # 开箱即用的 40 项通用跨领域中英双锚定种子索引与词典模板
├── scripts/
│   ├── evo_cli.mjs                       # 零依赖本地模糊检索（lookup）、环境体检（doctor）与三级纠错台账（ledger）CLI
│   ├── mine_human_dialogues.py           # 零依赖离线采矿器（7 类 AI 工具 + Orca agy-sessions + --since auto 水位 + Git 返工）
│   └── build_index.mjs                   # 零依赖单源索引编译器、--init 私库脚手架与体积/偏好表/锚点校验器
└── tests/
    ├── test_evo_cli.mjs                  # 模糊召回、三级台账、偏好表 15 条上限与 doctor 自动化测试
    └── test_miner.py                     # Orca 日志解析、--since auto 水位与脱敏负例自动化测试
```

- **引擎与个人数据物理隔离**：`evo/` 目录内不包含任何私人仓库名、主机名、业务数据或硬编码绝对路径，天然处于可直接开源分发状态；用户的个人词典存放在独立知识库或 `~/.config/evo/` 中，通过动态寻址衔接。
