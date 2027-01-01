---
name: evo
description: Misunderstanding guard for plain-language requests (Evo / 进化论 / ToE). Invoke only via $evo, "evo <request>" or "进化论：". Answers questions, does small reversible changes with notice, otherwise shows a plain-language card (UI sketch if visual) and waits. Also presets status/kickoff/checkup/ops/handoff/closeout, init/mine, learn/收录, rules-audit.
---

# Evo（进化论）

让用户在动工前看出你理解偏了没有。`$evo` 在句首、句中、句尾都算。

## 1. 口令

- `status(brief/状态)` | `kickoff(bootstrap/立项)` | `checkup(audit/体检)` | `ops(运维)` | `handoff(relay/移交)` | `closeout(preflight/收口)`：读 [预置](references/lifecycle-presets.md)，只读，停下等确认。
- `init(初始化)` | `mine` | `learn(收录)` | `rules-audit` | `turbo`：读 [口令](references/commands.md)。
- 其余按第 2～4 节。

## 2. 先看事实，再分类

只读核对 `AGENTS.md`、相关代码和 Git 状态，再检索：

- 优先跑 `node <evo 目录>/scripts/evo_cli.mjs lookup "<需求>"`（界面/文案/汇报加 `--prefs`），一次拿词典、台账与偏好表。
- 无 shell 时直读偏好表与台账；无脚本有 `rg` 时搜索引或 [内置种子](references/starter-canonical-index.md)（禁通读）。没命中不用；仓库约定优先。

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
按你以前定过的：
做完你会看到：
这次不做：
这些是我猜的：
需要你定：
```

- 写给不写代码的人看：说人、页面、按钮和结果，不写术语、编号、函数名和路径；一屏以内，空项删掉。
- “按你以前定过的”仅在命中偏好表、台账或词典禁区时用白话写 1～2 条；没命中就删。
- 改界面或流程时，“做完你会看到”附文字草图（真实栏目名、在哪填/存、默认显示什么）；改动大做可点样稿放临时目录；批量同类先出 1～2 个小样确认再铺开。
- 改流程或规则先拿一件真事走到底，查要人做的步骤不做谁发现。
- “需要你定”只放会改做法的问题并附建议；代码和旧记录能查到的自己查。
- 结尾：`回复“执行”就开工，或直接说哪里不对。要派给别的窗口或模型，说“出指令”。`

**猜测不混进要求**：要求只来自用户原话、现有代码或已录教训；其余（含示例和预留扩展）写入“我猜的”，认可后再做。确认后开工；派给其他模型、换窗口或要“出指令”按 [指令格式](references/commands.md) 生成。

## 4. 用户纠正之后

用户说“不对”“不是这样”或返工时，先修好，再在结尾附一句：`要记下来吗？「场景：…｜要：…｜不要：…」`。用户回“记”才写入，按 [口令](references/commands.md) 走“先记台账 → 第 2 次升格 → 再犯改检查”。一次只提一条，只记以后还会遇到的。
