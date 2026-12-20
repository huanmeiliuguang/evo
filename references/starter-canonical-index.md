# Evo 通用跨领域种子索引（Starter Canonical Index）

> 当尚未配置个人专属词库时，`$evo` 默认通过 `rg` 检索本通用种子索引（共 40 项跨软件架构、资金账本、异步 AI、富媒体/3D/CAD、高密度交互与运维移交的核心标准术语及宏观口令消歧器）。
> 格式：`[ID] | 痛点症状或宏观口令触发词 | 中英标准术语 (Canonical Term) | 一锤定音硬契约（锁死机制 + 禁止假解法）`

## A. 宏观多义口令消歧（Macro Command Disambiguators）

- `[M01]` | 顶层设计 / 顶层理顺 / 模块地盘与表归属 / 能力层和皮肤层多版本 | **Bounded Contexts, Single-Writer Matrix & Core-vs-Skin Separation（限界上下文、单写所有权矩阵与内核表现层分离）** | 禁画空泛三层 PPT；逐表指定唯一写模块（跨模块仅走只读投影或 Outbox/Inbox），列出核心状态机全部超时/未知态合法出边，多变体拆为统一能力内核+声明式配置层禁拷贝代码分叉。
- `[M02]` | 架构健康 / 全面体检 / 防腐化棘轮 vs 可选建议插件 | **Architectural Fitness Ratchet & Claim-vs-Code Audit vs. Advisory Sidecar（架构适应度棘轮、契约源码对账与非阻断旁路顾问）** | 禁拿变量命名凑数；用静态脚本硬测 0 循环依赖、单表唯一写者并拿设计合同逐项对账 `file:line` 源码清拆 0 消费者过渡兼容层；启发式检查表一律做成非阻断 Advisory Sidecar 单列建议。
- `[M03]` | 复杂度消融 / 太复杂了 / 还没上线背历史兼容 vs 预留扩展空间 | **Complexity Ablation & Anti-Premature Compatibility vs. Seam-First Deferred Integration（复杂度消融反过早兼容与接缝优先延迟集成）** | 未上线无历史包袱模块直接演进模型与测试禁加双轨兼容垫片，极低频非账务例外走明文禁止+线下人治；已知二期扩展只留干净表字段/枚举接缝（Seam），重逻辑与外部直连延迟实现。
- `[M04]` | 梳理业务逻辑 / 多条件规则算不清 / 手填名字关联容易错 | **Decision Table Matrix, Derived Membership Invariant & Master-Data Referential Integrity（二维决策表穷举、派生资格不变量与主数据引用完整性）** | 禁把代码逐行译成中文流水账；画二维表穷举全部条件组合（含全空/零值/相等临界态），台账资格由有效明细非空唯一派生禁双写，已有人员/机构强制绑稳定主键禁手填自由文本。
- `[M05]` | 梳理业务流程 / 上下游脱节断头路 / 填错退不回去 | **Cross-Swimlane Service Blueprint, As-Is Gap Analysis & Reversal/Re-entry Loop（跨泳道产消交接蓝图、源码实态差异对账与正逆向冲正重入闭环）** | 拉通跨角色时间轴逐棒核对“上游产出→下游谁在哪消费→硬阻断或软参考”，以源码真实可办路径对账断链，并补齐未锁退回、已锁冲正与中断重入路径。
- `[M06]` | 角色扮演 / 情景预演 / 上线前走查 | **Multi-Persona Task Walkthrough & Cognitive Walkthrough（多角色任务交接审计与首次上手认知走查）** | 禁写角色语气空洞对白；按真实岗位实走单据链核验三点：① 屏幕是否展示决策必需核心主语；② 默认权限能否独立闭环分内异常防权限死锁；③ 首次打开能否一眼看懂下一步并确认做对。
- `[M07]` | 场景语言 / 清理界面工程黑话 / 处理好交互 / 让傻瓜也能轻松会用 | **Zero-Jargon Ubiquitous Microcopy, Complete UI State Matrix & Constraint-Driven Zero-Double-Entry Poka-Yoke（零黑话微文案、全状态防丢矩阵与约束驱动零双录防呆）** | 终端业务屏幕 0 工程黑话并写清操作后果与灰显白话原因；配齐 Empty/Loading/Error保值/刷新离开防丢保护；高频重录入采用 OCR/历史继承预填+约束生成草案灭重复双录。
- `[M08]` | 样片审片 / 动画视频或3D质量把关 / 太糙有AI廉价感 | **Dailies Visual-Audio Continuity QC & Proxy-First Quality-Gated Upscaling（影视级样片连续性品控门禁与低清代理门控超分）** | 测试期关精修超分跑低清代理，评分达标再放大；合入前强制逐帧审片（面部比例抗漂移、肢体道具解剖、前后两镜情绪时间线衔接、配音气口断句），脚本跑通但视觉失真一律判 REWORK。

## B. 系统架构、资金配额账本、迁移与安全（System, Ledger, Migration & Security）

- `[S01]` | 老代码耦合乱怕重写改崩线上 | **Architecture Baseline Ratchet（基线棘轮）** | 静态脚本冻结当前存量违规数为上限（新增 1 处即红灯，修 1 处同步收紧上限 1 格），配故意破坏能拦住的负向自证。
- `[S02]` | 预览数字和入账导出数字对不上 / 规则散落多处修改冲突 | **Single Source of Truth & Single-Writer Enforcement（单一事实源与单写者归口）** | 预览、落库与导出强制复用同一纯计算函数；每类规则/主数据全系统仅保留唯一编辑入口，其余消费页只读展示加跳转。
- `[S03]` | 余额被直接覆盖查不出怎么算的 / 涨薪改坏了上月历史工资单 | **Append-Only Ledger, Immutable Snapshot & Correction Batch（只追加流水、不可变快照与更正批次）** | 严禁直接 `UPDATE` 账户余额或历史已封账快照；纠错统一走反向冲销流水（Reversal Entry）或新开更正批次。
- `[S04]` | 表格空着没填被自动当 0 算钱导致倒扣或统计暴跌 | **Four-State Null Semantics（四态空值语义）** | 显式区分“未填待补 / 明确为 0 / 不适用 N/A / 解析失败 UNKNOWN”，严禁 `val || 0` 静默吞空，缺数图表诚实断线不补零。
- `[S05]` | 充值送赠金消费一半退款怎么扣 / 跨端并发抢同一笔支付单或免费配额 | **Principal-Bonus FIFO Bucketing & Atomic CAS Quota Reservation（预收本赠分桶与原子 CAS 配额预占）** | 按批次拆本金/赠金双桶折实消耗、默认仅退剩余本金；支付认领与配额扣减走数据库单条原子条件更新（先预占、上游失败凭幂等键自动退回）。
- `[S06]` | 一家门店或一行缺资料把整批任务全卡死 / 无变化也满屏黄标警告 | **Partial-Success Isolation, Ingest-Then-Flag & Alert-by-Exception（局部成功隔离、先录入后标疑与仅差异亮灯）** | 按单门店/单实体隔离成败禁全局挂起；拆极小硬必填与可后补软缺件；无差异不亮告警，支持填说明带痕上报与管理员可审计覆写逃生舱。
- `[S07]` | 奖金池总额上限不想给提交端看防卡线花光 | **Anti-Gaming Role-Scoped Information Disclosure（防博弈角色分级信息披露）** | 在服务端 API 响应层对提交角色剥离预算上限与结余字段（仅返回布尔超/未超），总部审核端看全账。
- `[S08]` | 公网边缘采集不能暴露内网核心敏感库 / 多租户聚合均值泄露未授权院区 | **Edge/Core Outbound-Only Split & Pre-Aggregation Row-Level Security（边缘核心单向隔离与聚合前权限下推）** | 公网仅收只读脱敏投影并由内网单向拉回审核；BI 统计必须先按授权租户 ID 过滤再做均值/总额聚合。
- `[S09]` | 新系统替旧手工表或旧库迁移怕丢数算错 | **Shadow-Run Tie-Out & Four-Bucket Control-Total Migration（影子并行逐格勾稽与四桶控制总数迁移）** | 拿 3-6 个月真实历史底稿做双轨影子重算至 0 未解释差额；迁移按源总数=已导入+显式跳过+隔离异常+待续跑四桶 100% 闭合且绑 Schema 指纹。
- `[S10]` | 连点两次重复扣款 / 恢复备份后与云端新单冲突 / 发版被旧进程心跳骗过 | **Idempotency Key, Epoch Bump & Epoch-Filtered Smoke（幂等键、同步切代与代际过滤冒烟）** | 写接口强制带业务幂等键；备份恢复递增同步代次（Epoch）防旧偏移碰撞；发版冒烟校验新进程启动代次与运行时预检。
- `[S11]` | AI 出站代理被诱导抓内网云元数据 / 上传 SVG 或找回密码接口被利用 | **DNS-Resolved IP-Literal SSRF Pinning, Sanitized Upload & Single-Use Auth State Machine（解析后字面量防 SSRF、上传消毒与一次性认证状态机）** | 校验域名解析全部 IP 禁私网/元数据段并固定直连；上传文件限类型做无脚本清洗与附件头隔离；验证码限次绑定会话且消费即单次失效。

## C. 异步长任务、AI 确定性知识与多模型运行时（Async, AI Determinism & Runtime）

- `[A01]` | 外部付费 AI/ASR 其实已出结果，后半截写库挂了重试又扣一遍钱 | **Persist-Only Recovery Without Re-Invocation（仅持久化恢复与零重调围栏）** | 拆清业务 Job 与外部付费 Attempt，已落盘原始响应的失败单走 Persist-Only 本地重放写库，严禁重调付费 API。
- `[A02]` | 付费接口超时不知成败不敢盲目重试导致死单 / 定时恢复被前排坏单堵死 | **Fail-Closed Billing Hold, Explicit Unknown Exit & Keyset Anti-Starvation（不确定计费闭锁出口与游标反饥饿扫描）** | 超时未回单号先挂起向远端查证或转显式人工裁决出口禁无限转圈；毒丸坏单标终态隔离并用游标分页防饿死后排正常单。
- `[A03]` | 单账号 429 拖死全池 / 思考模型吃光 max_tokens 吐空正文 / 静音空录音死循环重试 | **Slot-Level Bulkhead, Thinking-Budget Guard & Non-Retryable Fast-Fail（槽级舱壁、思考预算护栏与确定性坏输入快败）** | 单密钥冷却不连坐健康槽位；给推理模型预留独立正文 Token 预算；识别静音/格式损坏立即快败禁重试并提示检查设备。
- `[A04]` | 让大模型心算剂量/金额算错 / 校验器自己写坏了全绿漏拦 | **Neuro-Symbolic Rule Oracle & Negative Golden-Set Self-Proof（神经符号确定性神谕与负例黄金集前置自证）** | LLM 只做意图结构化抽取，精确计算与红线判定全交确定性代码函数；校验器运行前必先跑一组已知必败坏样本自证拦截有效。
- `[A05]` | AI 看文件夹名瞎编视频剧情 / 编造逼真假论文引用 / 本地跑通样本吹成线上已支持 | **Content-Grounded Evidence, Extractive Citation Binding & Non-Escalating Evidence Tier（一手内容实证、抽取式引用绑定与证据等级禁越级）** | 严禁拿文件名猜测冒充视听实证；引用必须绑定真实已入库对象 ID；汇报严格区分“本地样本 / 已推送 / 现网实测”三档。
- `[A06]` | 同一个 Prompt 并发连发 8 次测出虚高吞吐 / 过期昨天的群通知第二天机械自动补发 | **Anti-Cache Heterogeneous Benchmarking & Temporal Side-Effect Guard（防前缀缓存异构压测与时效性副作用护栏）** | 压测禁用单一重复样本吃 KV Cache 虚高，须用多并发异构长短样本；错过有效时间窗的外部群播报界定为“新发送决策”，默认禁机械补发。
- `[A07]` | 语音硬件连唤醒踩堆死机或喘气被抢答 / 机器人底层去重拦了嘴上还报新建成功 | **Active-Object Static Buffer, Dual-Threshold Endpointing & Write-Authoritative Receipt（主动对象静态缓冲、双门限判句与落库权威回执覆盖）** | 嵌入式语音单线程队列串行化+定长静态缓冲+判句双门限；外部机器人回复强制由数据库真实写入结果枚举覆盖，禁 LLM 自编成功回执。

## D. 富媒体管线、3D/CAD 几何、高密度排版与物理微交互（Media, 3D/CAD & UI Craft）

- `[R01]` | 预览小样过了正式成片差 1px 报错 / 大视频整块读爆内存 / Windows 临时句柄未关假报损坏 | **Dry-Run Conform Parity, Streaming Header Parse & Explicit Handle Close（干跑同求解器对等、流式容器头解析与跨平台句柄显式闭合）** | 锁单前跑同布局求解器 Dry-Run；大媒体流式解析头并断言总帧数与 `yuv420p/bt709`；Windows 写临时文件显式 `close()` 后再调外部探测进程。
- `[R02]` | 视频角色眨眼转头瞬间五官变大众写实脸 / 引号台词变乱码字幕传染全片 | **First-Last Frame Conditioning & Autoregressive Drift Containment（首尾帧双端锚定与自回归污染隔离）** | 眨眼大幅转头片段用同源首尾双帧锁死身份先验；提示词净化引号台词防生乱码字幕，跨硬切镜头切断尾帧链多卡并行生成。
- `[R03]` | 视频大模型重跑声音毁掉校准多音字 / 配音偶发单句复读卡带 / 末字时间戳越界 200ms 全段回退瞎估 | **Passthrough Audio Remux, ASR Sentence Repetition Gate & Explicit Timebase Clamping（受控原音无损复混、ASR 句级复读一票否决与显式时间基准夹逼）** | 本地 FFmpeg 原样复混已校对 TTS 音轨；TTS 跑 ASR 回读对连续词复读设一票否决；跨模块显式声明 `ms/fps` 基准并对末字轻微越界做确定性夹逼。
- `[R04]` | 3D 剖切销毁场景跳变 / GPU 顶点展开后鼠标点进空气 / 并发拉起两个无头 Blender 死机 | **Single-Root Stateful Clipping, CPU-Authoritative Picking & Headless DCC RSS Circuit Breaker（单根常驻剖切、CPU 权威拾取与无头 DCC 单实例内存熔断）** | 保持单一常驻场景根用裁剪平面状态化剖切；需交互拾取的独立网格在 CPU 更新矩阵并做法线遮挡自检；无头 Blender 加全局锁与 RSS 内存硬熔断。
- `[R05]` | CAD 斜尺寸线被全局横纵坐标误判 / 多视图尺寸打架被 AI 偷改取整配平 | **OCS Local-Frame Geometric Gate, Entity-Bound Truth & Multi-View Conflict Preservation（OCS 局部坐标几何门禁、图元绑定真值与多视图冲突原样保留）** | 聊天转结构化 CAD 工单出确定性 DXF（禁 LLM 直吐 DXF）；斜向标注转局部正交架判定并绑定房间边；多视图读尺冲突原样保留标红交人工确认，局部未定仅阻塞依赖子图。
- `[R06]` | 后台重作业表套巨型松散卡片一屏只看三行 / 同级页面容器忽宽忽窄 / 照片居中裁切削掉头顶 | **High-Density Data Grid Ergonomics, Optical Grid Symmetry & Portrait Headroom Guard（高密度数据网格人因、光学网格一致性与人像顶部构图保护）** | 排班/考勤/账目矩阵采用冻结首行首列紧凑表格（`tabular-nums` 等宽数字、表尾合计、已处理项默认折叠）；全站统一容器全宽与等字数导航节律；人像裁切保护顶部安全区禁削顶。
- `[R07]` | 按钮缩放边缘鼠标抽搐 / iOS 软键盘顶飞输入栏 / 动态 SVG 截成空白图 / 手机透明叠图泛白边 | **Hit-Target Decoupled Interruptible Spring, Visual-Viewport Binding, Static-Readable SVG & Premultiplied Alpha（热区分离可中断弹簧、视觉视口绑定、静态可读基底 SVG 与预乘 Alpha 合成）** | 静止热区与弹性 `transform` 层分离且释放即触发可中途打断；软键盘绑定 `visualViewport`；动态 SVG 以 `opacity: 1` 作静态可读基底；透明合成统一预乘 Alpha。
- `[R08]` | 超过 5 项批量人工核对在聊天框刷屏看晕人 / 复杂架构纯文字讲不清 | **LAN Interactive Visual Decision Surface & Dual-Audience Translation（局域网可视化点选决策工作面与人机双受众分层转译）** | 超过 5 项的批量核对或多线卡点拍板优先生成零门槛浏览器可勾选回传 HTML 页；复杂说明拆为“3 句人话决策差量摘要”与“可一键喂给 Agent 的精确规格块”。
- `[R09]` | 公域文章或视频满篇 AI 腔套话、堆砌无意义七位精确数与免责护栏、终稿残留骨架标签 | **BLUF Inverted Hook, Editorial De-AI-ification, Audience-Calibrated Precision & Clean-Room Copy（倒叙结论强钩子、去 AI 腔、受众校准有效数字与净室直发成稿）** | 首屏/前 3 秒抛出当事反常识结论与硬数字（视频配显著动效）；大数化自然量级（如“602 万”），删尽防御性合规废话与伪反转 AI 句式，图注禁复读正文，终稿 100% 剥离 `【钩子】` 等元标签。
- `[R10]` | 框架重构或路由拆分时 AI 顺手“润色改写”了已线上验证的核心提示词母本 | **Core-Preserving Structural Refactoring & Verbatim Asset Freeze（保核结构化重构与已验证母本逐字冻结）** | 迁移或活页封装已验证提示词/核心话术时，正文默认逐字原样冻结（0 语义改动），仅调整外层编排壳与变量槽；任何正文改写必须单独立项并附前后逐段 Diff。

## E. 运维排障、活体配置变更、无状态移交与发布门禁（Ops, Live Config, Handoff & Release Gates）

- `[O01]` | 运维排障 AI 顺着单条报错瞎编故事改配置 / 配置文件写了但外网端口其实还在裸奔 | **Control-Group Differential Diagnosis & Declared-vs-Enforced State Verification（对照组鉴别诊断与声明/生效态双验）** | 动刀前先拿同网段正常对照组证明根因能同时解释“为何 A 挂而 B 通”；验收禁背配置文件，必须从真实进程套接字（`ss/lsof`）、容器防火墙旁路与外部真实请求正反双验运行生效态。
- `[O02]` | 远程 SSH 改防火墙把自己锁死在服务器外 / 权限末尾加通配 allow 把前面密钥禁令全盖掉 / 模板直接覆盖把线上本机配置抹掉 | **Dead-Man's Switch, ACL Rule Shadowing Guard & Three-Way Semantic Merge（失能自动回滚开关、规则求值序防遮蔽与活体配置三方语义合并）** | 远程改网络/防火墙先挂 3-5 分钟本地自动回滚定时器并核实带外救援；改权限先核 `First/Last-Match` 求值序锁死 `Explicit Deny` 最高优先级；更新活体配置先备份并三方语义合并保留宿主私有字段禁整文件裸覆盖。
- `[O03]` | 外置盘松脱没挂上备份脚本把系统根分区写爆 / 只读查历史 SQLite 备份把原件 WAL 哈希改废 / 定时抢锁旧进程醒来双写踩坏数据 | **Mountpoint Volume-UUID Guard, Forensic WAL-Triplet `immutable=1` & Monotonic Fencing Token（挂载卷 UUID 核验、取证冷库零触碰隔离与单调栅栏令牌）** | 写外置盘前强制校验非根设备号与底层 `Volume UUID` 禁仅凭目录存在开写；读归档 SQLite 走临时副本或 `immutable=1`；分布式租约抢锁递增 `Fencing Token` 并在落库条件强校验代际不退。
- `[O04]` | 跨窗口或派子 Agent 丢上下文改歪边界或假报已改好 / 本地单测全绿就敢写生产已就绪 | **Six-Element Stateless Handoff, Hard-Contract vs Soft-Playbook, Receipt-to-Diff & Offline-vs-Field Dual Gate（无状态六要素移交、派单软硬分离、回执实改对账与离线/现场双门禁）** | 移交包自包含绝对路径+SHA+硬契约红线+软参考步骤（0 悬空指代）；验收子代理强制核对真实 `git diff` 禁信口头退出码 0；报告硬拆 `Offline-Verified` 与 `Field-Ready` 真机实测双门禁。
