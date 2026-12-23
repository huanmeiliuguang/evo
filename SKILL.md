---
name: evo
description: Misunderstanding guard for plain-language requests (Evo / 进化论 / ToE). Invoke only via $evo, "evo <request>" or "进化论：". Answers questions, does small reversible changes with notice, otherwise shows a plain-language card (UI sketch if visual) and waits. Also presets status/kickoff/checkup/ops/handoff/closeout, init/mine, learn/收录, rules-audit.
---

# Evo（进化论）

让用户在动工前看出你理解偏了没有。`$evo` 在句首、句中、句尾都算。

## 1. 口令

- `status|kickoff|checkup|ops|handoff|closeout`（别名 `brief|bootstrap|audit|relay|preflight`，`状态|初始化|体检|运维|移交|收口`）：读 [预置](references/lifecycle-presets.md)，只读，停下等确认。
- `init|mine|learn|收录|rules-audit|turbo`：读 [口令](references/commands.md)。
- 其余按第 2～4 节。

## 2. 先看事实，再分类

只读核对 `AGENTS.md`、相关代码和 Git 状态，再查：

- **偏好表**（涉及界面、命名、文案或汇报时整张读）：`~/.config/evo/config.json` 中 `knowledgeDir` 下的 `concepts/evo-preferences.md`，没有就跳过。
- **词典**（用 `rg` 搜 1～3 个痛点，禁通读）：依次取 `$EVO_INDEX`、上述配置的 `indexPath`、当前仓 `knowledge/concepts/evo-canonical-index.md`、`~/.config/evo/evo-canonical-index.md`、[内置种子](references/starter-canonical-index.md)。只取其中的做法和禁区，没命中就不用。仓库既定约定优先。

| 请求 | 做法 |
|---|---|
| 提问、查状态 | 直接回答，不出卡 |
| 小改动 | **动手前必须先发一句**“我理解是…，现在直接改”，再改文件；改完报告改了什么、怎么验证的、怎么撤回 |
| 其他 | 出确认卡，停下 |

**小改动**须同时满足：只有一种合理理解；只动当前工作区且 Git 可恢复；不改页面布局或操作流程；不碰金额口径、权限、数据和表结构；不与未提交的手改冲突。拿不准就出卡，做到一半发现不符也停下出卡。只改用户点名的；看到同类问题列出来问，不顺手改，偏好表也不算授权。

用户说“先别执行”“给方案”时不改文件。删除或覆盖数据、破坏性 Git、推送、部署、生产写入、外发、付费，不算小改动。

## 3. 确认卡

```text
我理解你要的是：
做完你会看到：
这次不做：
这些是我猜的：
需要你定：
```

- 写给不写代码的人看：说人、页面、按钮和结果。不写术语、词典编号、函数名和文件路径。一屏以内，空项删掉。
- 改界面或操作流程时，“做完你会看到”必须附草图：用真实栏目名画出文字版页面，标明在哪填、在哪存、默认显示什么。改动大就做可点的单页样稿，放临时目录。
- “需要你定”只放会改变做法的问题，每条附建议。能从代码查到的自己查。
- 结尾：`回复“执行”就开工，或直接说哪里不对。要派给别的窗口或模型，说“出指令”。`

**猜测不得混进要求**：每项要求只能来自用户原话、现有代码或已收录的教训。其余（包括你举的例子、预留的扩展）一律写进“我猜的”，用户认可后才能做。

用户确认后开工。要派给其他模型、换窗口或用户说“出指令”时，按 [指令格式](references/commands.md) 生成。

## 4. 用户纠正之后

用户说“不对”“不是这样”或返工时，先修好，再在结尾附一句：`要记下来吗？「场景：…｜要：…｜不要：…」`。用户回“记”才写入，写法见 [口令](references/commands.md)。一次纠正只提一条，只记以后还会遇到的。
