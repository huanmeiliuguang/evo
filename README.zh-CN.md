# Evo（进化论 · Theory of Evolution, `ToE`）

[English](README.md) | **简体中文** | [Français](README.fr.md) | [Deutsch](README.de.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

> **把你在人机拉锯战中吃过的苦，进化成随叫随到的个人专家词典与零膨胀指令编译器。**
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

**Evo（进化论 · Theory of Evolution, `ToE`）** 正是为了同时击穿这三重陷阱而设计的：**从你自己的历史对话原矿出发，经“自然选择”四路分流，在平时保持 `0` 上下文负担，仅在你显式召唤时将模糊直觉编译为精确工程指令，并在实战中持续进化。**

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
    E["自由白话<br>$evo 需求 / $evo turbo 需求"] -->|"按序寻址索引"| D
    D --> F{"核对仓库事实并用 rg 精选术语<br>符合 turbo 直通条件？"}
    F -->|"默认或降级"| G["输出自包含指令<br>停在确认门"]
    F -->|"符合"| H["先输出锁定契约头"]
    G -->|"用户确认"| I["执行并验证"]
    H -->|"直接执行本地可逆变更"| I
    I -->|"实战新踩坑 ($evo learn)"| C4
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
| **④ 领域解空间锚点** | 直觉感到别扭、抛出多义宏观词（“顶层设计/梳理流程”）或跨入深水区，需锁定行业标准架构/UX/富媒体范式 | **Evo 详版词典（供人深读）+ 单行编译索引（供 `$evo` 按需 `rg`）** | **平时 `0`**（显式调用时仅注入命中的 `1～3` 行，`< 1.5 KB`） |

详见 [references/rule-adaptation-guide.md](references/rule-adaptation-guide.md)。

### 2. 自由需求的默认确认与显式直通

`agents/openai.yaml` 设定 `allow_implicit_invocation: false`。`$evo` 支持置于句首、句中、句尾，也支持附带截图或指定编审模型；两种调用均先只读编译，按序寻找单行索引，核对当前仓库 `AGENTS.md` 与目标代码，再用 `rg` 精选 `1～3` 个相关的 `Canonical Term`。清晰的普通动作原样保留；仅要求更新指令时直接刷新代码块。

| 调用 | 编译后的动作 |
|---|---|
| `$evo <需求>` | 输出概念映射与避坑点、自包含指令代码块和确认门。可回复“执行”在当前会话开工，也可把指令复制到其他会话。 |
| `$evo turbo <需求>` | 仅用于模式 A 的自由白话需求。修改文件前先输出锁定契约头，列明命中术语、核心契约、显式非目标与可验证标准，接着直接完成当前工作区内的本地可逆变更，实跑验证并汇报改动和证据。 |

遇到生产或远端写入、删库或覆盖数据、破坏性 Git 操作（如 `reset --hard`、`push`、改 remote）、公开发布、外发消息、显著费用、实质方向歧义、与用户未提交手改冲突、超出工作区的变更或不可逆操作时，`turbo` 自动降级（Fail-Closed），输出编译结果与原因并停在标准确认门。

六大预置（含别名）和 `rules-audit` 搭配 `turbo` 时，说明原因并回到对应的只读输出与确认门。`init`、`mine`、`learn`（含别名）搭配时停下并提示改用原口令。

- `$evo 把设置页报错里的内部字段名改成用户看得懂的提示` → 编译指令，等你确认。
- `$evo turbo 把设置页报错里的内部字段名改成用户看得懂的提示` → 符合直通条件时，先锁定契约，再修改文案并验证。
- `$evo turbo 重启生产服务` → 涉及生产写入，输出编译结果并停在确认门。

### 3. 六大高频生命周期与运维预置（Lifecycle & Ops Presets）

除自由白话编译外，针对研发与运维中最频繁重复的 6 个节点，Evo 内置了按需单点加载的显式预置协议（详见 [references/lifecycle-presets.md](references/lifecycle-presets.md)）。**全部收拢在单一 `$evo` 入口下按需跳读，不拆成 6 个独立常驻技能污染系统 `<skills>` 列表，平时额外开销严格为 `0 B`**：

| 显式调用口令（支持中英别名） | 解决的高频痛点 | 只读诊断与编译产出（执行前必停确认门） |
|---|---|---|
| `$evo status` / `evo 状态` | 进入或重回项目“没看懂当前进度”“分支/Worktree/脏文件一团乱”“怕文档写了代码其实是空壳” | 五栏冷启动体检单：人话阶段定位 + 脏文件/分支/Worktree 定性 + 文档声称 vs 代码实态对账（`Claim-vs-Code`）+ 最高优缺口 + 下一步指令 |
| `$evo kickoff` / `evo 初始化` | 新项目开局容易铺十份死文档漏锁业务底线，或接手裸代码仓缺精简规范 | 双模式：新立项装配最小骨架（二件套/四件套）+ 领域 Day-1 必锁防坑契约 + 首日活体标杆切片指令；存量裸仓逆向扫描生成 `<= 4 KiB` 差量 `AGENTS.md` + `DOMAIN_MAP.md` |
| `$evo checkup` / `evo 体检` | 迭代多轮后多处各自算钱写表、模块耦合或背着 0 消费者的过渡兼容层 | 四维架构体检与纸面复杂度消融（`SSOT` 单写矩阵 / 循环依赖 / 死兼容垫片消融清单 / 门禁非空分母核验）+ 收敛重构指令 |
| `$evo ops` / `evo 运维` | 核实生产服务是否正常运行，排查异常并定位根因 | 四块只读诊断单：服务状态与实测证据（标明未核验项） → 异常与已排除项 → 根因分析 → 分级建议（影响面与推荐第一步）。末尾等用户选定修复项。 |
| `$evo handoff` / `evo 移交` | 窗口上下文满了切新窗口或派给协作者时丢背景、改歪红线或子代理假报完工 | 零悬空指代无状态六要素移交包（绝对路径与 `SHA` + 已证伪死路 + **硬契约红线 vs 软参考路径分离** + `Receipt-to-Diff` 实改对账回执模板） |
| `$evo closeout` / `evo 收口` | 上线/里程碑收口怕损主链路、UI 残留内部工程黑话或散落临时垃圾文件 | 上线预飞五项扫描（主链路开关与回退 / 净室零黑话扫描 / 证据等级核对 / 一事一权威最小文档同步 / 临时物与废弃 Worktree 清场）+ 安全提交衔接指令 |

`ops` 全程只读。诊断后若要修改线上配置、防火墙、路由或挂载，或重启服务，请用 `$evo <具体变更描述>` 另起自由需求；若直接在当前会话选定某项建议，也会先自动转入模式 A 编译适用的变更护栏并再次停在确认门。

---

## 三、实战编译示例（Before → `$evo` → Compiled Directive）

### 示例 1：企业多门店复杂业务表单与批处理

**你的原始输入**：
```text
$evo 我想改一下各门店每月的绩效与人员录入页，现在页面卡片太大很难看清，而且只要一家店缺一个新员工的银行卡号，整个算薪批次就全卡死动不了，另外奖金池总额上限不想让门店看到以免他们卡着上限花光。
```

**`$evo` 编译输出**：
> **概念锚点与避坑提示**：
> - 命中 **高密度数据网格人因工程（`High-Density Data Grid Ergonomics & Progressive Disclosure`）**：防 AI 套用营销大圆角卡片导致一屏只装三行数据；
> - 命中 **局部成功隔离、先录入后标疑与仅差异亮灯（`Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception`）**：防 AI 用全字段 `NOT NULL` 或全店大事务把单人缺件升级为全局阻断；
> - 命中 **防博弈角色分级信息披露（`Anti-Gaming Role-Scoped Information Disclosure`）**：防后端 API 把预算上限与结余字段直接返给门店前端。
>
> ```markdown
> 【对齐后执行指令】重构门店月度人员与绩效填报模块（基于当前仓库结构）：
> 1. 核心专业契约：
>    - 界面布局切换为 High-Density Data Grid Ergonomics：移除松散巨型卡片，采用冻结首列（人员）与表头行（Sticky Headers）的紧凑表格，金额列启用 `tabular-nums` 对齐，已确认无异常行与低频人工备注栏默认折叠（Progressive Disclosure）。
>    - 校验与批处理采用 Partial-Success Isolation + Ingest-Then-Flag：按“单门店/单员工”隔离批次状态，严禁单店未决挂起已完成门店；将银行卡号等可晚到字段拆为软缺件（允许以“已录入·待补件”状态落库并暴露独立补录入口，不冲掉已填字段），核对环节遵循 Alert-by-Exception（无差异不亮黄标，有异常允许一线填说明带痕上报总部裁决）。
>    - 权限投影执行 Anti-Gaming Role-Scoped Disclosure：门店端提交与查询接口在服务端响应层剥离奖金池总额上限与结余字段，仅返回布尔状态（`未超限 / 已超限`）；完整池额度与手工覆写逃生舱仅对总部审核角色开放，并记录改前/改后/操作人审计快照。
>    - 界面文案隔离：所有面向店长与 HR 的标签、提示与报错一律使用现场自然业务语言，严禁露出内部字段名或工程术语。
> 2. 显式非目标（Explicit Non-Goals）：
>    - 本轮不引入自定义公式规则引擎（DSL），不改动历史已封账月份快照结构。
> 3. 验证与完成标准：
>    - 构造“A 店全齐、B 店 1 人缺银行卡、C 店超奖金池”三组并发夹具，验证 A 店可独立推进结算、B 店可落库并单独补卡、门店端网络抓包零总额上限泄露，并附桌面宽屏真实渲染截图核验首屏信息密度。
> ```
>
> 是否按上述对齐指令在当前会话执行？（回复“执行”直接开工 / 回复调整项微调指令 / 或直接复制代码块派给其他窗口执行）

---

### 示例 2：AIGC 视频生成与配音合成管线

**你的原始输入**：
```text
$evo 角色动画视频测试跑得太慢了，而且第6秒角色一眨眼转头五官就变样了，另外配音里校准好的专业词进视频模型后又被念错了。
```

**`$evo` 编译输出**：
> **概念锚点与避坑提示**：
> - 命中 **低清代理优先迭代与质量门控超分（`Proxy-First Iterative Rendering & Quality-Gated Upscaling`）** + **零显存配方预飞（`Zero-VRAM Recipe Preflight`）**：防测试期默认拉满高清超分白烧算力；
> - 命中 **首尾帧双端锚定防先验回落（`First-Last Frame Conditioning & Prior-Reset Guard`）**：防单首帧图生视频在闭眼/大幅转头瞬间退化回大模型大众写实脸；
> - 命中 **受控音轨唯一权威与无损原样复混（`Authoritative Audio & Passthrough Remux`）**：防视频生成模型重采样毁掉已校对的受控 TTS 音轨。
>
> *(输出自包含执行指令代码块 + 停在确认门询问是否执行)*

---

## 四、快速安装与 Day-0 初始化（对外开源通用流程）

### 1. 安装技能

将本目录放入个人全局技能目录（跨项目可用）或任意仓库 `.agents/skills/evo`：

```bash
# 直接克隆到个人全局技能目录（跨所有仓库可用）
mkdir -p ~/.agents/skills
git clone https://github.com/huanmeiliuguang/evo.git ~/.agents/skills/evo
```

### 2. 三种零门槛起步路径（按本地历史深浅任选）

#### 路径 A：3 分钟极速挖矿建私库（推荐：有本地 AI 会话或代码仓历史）

Evo 内置零第三方依赖的离线脱敏采矿器 [scripts/mine_human_dialogues.py](scripts/mine_human_dialogues.py) 与一键私库脚手架 [scripts/build_index.mjs](scripts/build_index.mjs)。采矿器自动扫描本机 **Claude Code、Codex、Gemini/Antigravity、Pi、Cursor、Cline、Roo Code** 会话日志（支持按逐条消息时间戳 `--since` 精筛并自动剔除单轮机器派单噪音），并支持 `--git-repos` 从本地 Git `fix/revert` 返工提交史补充挖矿：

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

1. **单源编译防双写漂移（[scripts/build_index.mjs](scripts/build_index.mjs)）**
   人类可读的分卷 Markdown 词典是**唯一编辑源**；Agent 检索用的 `evo-canonical-index.md` 由 `node scripts/build_index.mjs` 自动抽取生成（支持 `--check` 接入 CI 或仓库契约检查，自动校验锚点行号有效、无重复 ID、`SKILL.md ≤ 4 KB`）。
2. **同义合并优先于新增（`$evo learn` / `$evo 收录`）**
   实战中打赢一场新拉锯战后调用 `$evo learn` 时，若底层工程机制已在词典中存在、只是多了一种新的白话痛感表达，**只将新白话追加进原词条触发列**，不新建重复词条，词库越用命中率越高而体积不膨胀。
3. **周期增量挖矿与规则去重（`--since` + `$evo rules-audit`）**
   每月或重型里程碑收口后运行 `mine_human_dialogues.py --since YYYY-MM-DD`（亦支持精确 ISO-8601 时间戳），只扫新增消息中的连续返工片段；并可用 `$evo rules-audit` 定期检查全局规则与项目 `AGENTS.md` 是否出现新的重复堆积。

---

## 六、目录结构与隐私脱敏设计

```text
evo/
├── SKILL.md                              # 显式编译器核心规程（严格 <= 4 KB，平时 0 加载）
├── README.md                             # 英文主文档（含 6 语切换入口）
├── README.zh-CN.md                       # 简体中文文档（本文）
├── README.{fr,de,ja,ko}.md               # 法语 / 德语 / 日语 / 韩语文档
├── LICENSE                               # MIT 开源许可证
├── agents/
│   └── openai.yaml                       # 显式调用策略锁（allow_implicit_invocation: false）
├── references/
│   ├── lifecycle-presets.md              # 六大高频预置协议（status / kickoff / checkup / ops / handoff / closeout）
│   ├── init-and-mining-guide.md          # Day-0 冷启动挖矿、纯真人提纯与词典蒸馏 SOP
│   ├── rule-adaptation-guide.md          # 四路分流模型：全局规则 / 项目 AGENTS.md / 代码门禁适配与去重指南
│   └── starter-canonical-index.md        # 开箱即用的 40 项通用跨领域中英双锚定种子索引与词典模板
└── scripts/
    ├── mine_human_dialogues.py           # 零依赖离线采矿器（7 类 AI 工具 + 逐条消息时间过滤 + Git 返工兜底）
    └── build_index.mjs                   # 零依赖单源索引编译器、--init 私库脚手架与体积/锚点校验器
```

- **引擎与个人数据物理隔离**：`evo/` 目录内不包含任何私人仓库名、主机名、业务数据或硬编码绝对路径，天然处于可直接开源分发状态；用户的个人词典存放在独立知识库或 `~/.config/evo/` 中，通过动态寻址衔接。
