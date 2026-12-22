# 917 条候选复筛记录

复核范围为 [11 月 18 日至 12 月 22 日检索](discovery-2026-11-18-2026-12-22-final.json)中原先暂缓的 917 条。这里的序号按原文件中暂缓项的顺序排列。原文件和检索时间不变。

先对照 arXiv、DOI 与规范化题名，再按任务、真机验证、受控实验、量化报告及公开资源筛选。主题与实验标签来自规则匹配，适合检索，不能直接据此判断论文质量。优先核读能补充榜单、揭示失败原因或提供可迁移实验设计的论文。

| 复核深度 | 数量 | 使用范围 |
| --- | ---: | --- |
| 核读方法与原表 | 21 | 5 篇首发于 11 月，16 篇首发于 12 月，均有笔记和评测记录 |
| 仅扫描正文表格 | 211 | 检查表题和表头，原表线索未作为核验结果入榜 |
| 题名与摘要筛选 | 681 | 依据公开摘要，未按全文核读 |
| 题录和身份核对 | 4 | 两条待补摘要，一条范围外，一条为旧题 |

[逐条审计 JSON](candidate-review-20261222.json) 中已入库 21 条，范围外 76 条，旧题重复 1 条。剩余 819 条分为优先复核 173、专题保留 644、题录待核 2。优先复核说明方法或实验线索值得再查，未认定其满足收录标准。#797 的 [初版题名](https://arxiv.org/abs/2611.40769v1) 与 #673 的 [修订题名](https://arxiv.org/abs/2611.40769v3) 属于同一工作。

## 已入库

| 编号 | 论文 | 主要发现 | 原始赛道 | 结果行 |
| --- | --- | --- | ---: | ---: |
| [p169](../../../catalog/papers/p169.json) | [SANA-Robot](https://arxiv.org/abs/2611.28943v1) | RoboDojo 仿真得分 34.31，成功率 27.09%。RoboTwin 仅干净示范训练后随机场景 73.3%，LIBERO-Plus 94.0%。 | 5 | 12 |
| [p170](../../../catalog/papers/p170.json) | [Phoenix](https://arxiv.org/abs/2611.24938v2) | LIBERO-Plus 94.8%，RoboTwin 2.0 Clean2Random 72.4%，RoboDojo 真机三平台平均 30.0%。 | 4 | 10 |
| [p171](../../../catalog/papers/p171.json) | [Kairos 3.2](https://arxiv.org/abs/2612.00978v1) | RoboTwin 2.0 独立执行平均 82.8%，接入代理 90.6%，再加入世界模型反馈 91.3%。 | 3 | 7 |
| [p172](../../../catalog/papers/p172.json) | [Drift-WAM](https://arxiv.org/abs/2612.29867v1) | 单张 H100 NVL 上每 32 步动作块 45.5 毫秒，RoboTwin 2.0 混合示范训练均值 92.6%，LIBERO-Plus 73.2%。 | 3 | 8 |
| [p173](../../../catalog/papers/p173.json) | [WorldMemory](https://arxiv.org/abs/2612.18403v2) | RMBench 86.67%，RoboMemArena 整任务成功率 82.46%，真机四项平均 70.83%。 | 4 | 12 |
| [p174](../../../catalog/papers/p174.json) | [CoT-WAM](https://arxiv.org/abs/2611.23803v2) | LIBERO 99.00%，同策略在 Plus 为 78.60%，CALVIN 平均连续完成 4.54 项。 | 7 | 14 |
| [p175](../../../catalog/papers/p175.json) | [Cosmos-Latent-Policy](https://arxiv.org/abs/2612.23913v1) | 三个种子的 LIBERO 平均 99.1%，真机五项平均 81.0%，RoboDojo 公开布局完整成功率仅 3.72%。 | 8 | 20 |
| [p176](../../../catalog/papers/p176.json) | [TouchWAM](https://arxiv.org/abs/2612.09653v1) | Bench2Dex 69.3%，十项真机任务平均 60.1%，无示范迁移集 HandsOn Transfer-16 只有 1.1%。 | 7 | 20 |
| [p177](../../../catalog/papers/p177.json) | [VR4WAM](https://arxiv.org/abs/2612.12528v2) | 约 2.4 万小时预训练后，组合方案在 RoboCasa-Panda 为 70.0%，RoboTwin 随机场景为 67.0%。 | 7 | 42 |
| [p178](../../../catalog/papers/p178.json) | [Native-RUA-9B](https://arxiv.org/abs/2612.28879v1) | RoboDojo 五维成功率 51.25%，RoboTwin 仅干净训练后随机场景 55.6%，LIBERO-Plus 83.3%。 | 6 | 11 |
| [p179](../../../catalog/papers/p179.json) | [SPAR-9B](https://arxiv.org/abs/2612.22941v2) | 快速模式在 LIBERO 为 99.55%，Plus 分层子集为 89.64%。多任务强化学习后双臂五十四任务整体仅 12.27%。 | 6 | 24 |
| [p180](../../../catalog/papers/p180.json) | [WAIM](https://arxiv.org/abs/2612.26898v1) | 五项跨本体留出测试从 26.2% 到 60.8%，两个真机平台六组任务平均 71.67%。 | 5 | 13 |
| [p181](../../../catalog/papers/p181.json) | [Steer-S1](https://arxiv.org/abs/2612.15277v2) | RoboTwin 随机场景从 55.6% 到 69.4%，RoboDojo 得分 41.67，成功率 34.24%。 | 5 | 15 |
| [p182](../../../catalog/papers/p182.json) | [RePlan-VLA](https://arxiv.org/abs/2611.23843v1) | 厨房组合任务平均 62.5%，CALVIN 困难子集平均完成 4.10 项，五项全成 58%。 | 4 | 15 |
| [p183](../../../catalog/papers/p183.json) | [EffectVLA](https://arxiv.org/abs/2612.25986v1) | LIBERO 97.8%，零样本迁移 Plus 七类宏平均 86.6%，Plus 专项训练后报告 88.2%。 | 5 | 15 |
| [p184](../../../catalog/papers/p184.json) | [L1FT](https://arxiv.org/abs/2612.27170v1) | FastWAM 在 RoboTwin 的动作段中位延迟从 562.31 降至 131.35 毫秒，平均成功率从 91.20% 到 91.30%。 | 5 | 27 |
| [p185](../../../catalog/papers/p185.json) | [SageVLA-A2](https://arxiv.org/abs/2612.06090v1) | RoboDojo 记忆项 58.67%，开放项仅 2.00%。同规模对照中加入历史预训练让 RMBench 从 47.69% 到 64.70%。 | 6 | 20 |
| [p186](../../../catalog/papers/p186.json) | [MXI-RoboICL](https://arxiv.org/abs/2612.31854v1) | RoboDojo 核心三十四项四类均分 75.93，加入八项无示范的开放任务后为 75.37 分。 | 3 | 8 |
| [p187](../../../catalog/papers/p187.json) | [Twin-DAgger](https://arxiv.org/abs/2612.33920v1) | 六条真实纠错衍生一百条轨迹，π0 抓放达到 85.0%，但 ACT 插孔表现低于五十条常规纠错。 | 3 | 16 |
| [p188](../../../catalog/papers/p188.json) | [HoloBrain-0.5](https://arxiv.org/abs/2611.34449v3) | 七项真机测试中，离散版未专项训练时平均进度 87.76，连续版专项训练后 94.52。G1 适配后平均进度 70.24。 | 6 | 18 |
| [p189](../../../catalog/papers/p189.json) | [Free-RUA](https://arxiv.org/abs/2612.32974v1) | LIBERO 三套小样本测试 Qwen 成功 42/60，InternVL 成功 34/60。PRO 的 Object 子集分别为 67/80 与 64/80。 | 2 | 6 |

上述 333 行中，193 行是作者方法或实验变体，140 行是论文报告的对照。合并单元格、转置与跨页结果按原始表头核对。L1FT 的延迟由毫秒换算为秒，真机杯子及 Free-RUA 次数按表内分母转成百分比。结果没有经过本站独立复现。已单列 CALVIN 困难子集、RoboDojo 不同任务集合、LIBERO-Plus 不同指令与抽样协议。

## 其他有研究价值的线索

以下是对保留项的研究问题摘记。它们保留在候选清单内，不纳入站内论文和榜单统计。

| 候选 | 方向 | 建议核查的问题 |
| --- | --- | --- |
| [8](https://arxiv.org/abs/2612.33436v1) | Demo2Eval | 判断仿真能否预测真机排序，优先查异步执行的时延模型与配对策略。相关系数不放进任务成功率列。 |
| [11](https://arxiv.org/abs/2612.33305v1) | 非参数回放 | 把最邻近示范重放作为上下文模仿学习的对照，检查检索器是否看到了相同初始布局。 |
| [18](https://arxiv.org/abs/2612.32277v1) | 指令跟随诊断 | 在同一场景切换指令并加入无指令条件，检验策略是否只记住该场景中最常见的操作。 |
| [31](https://arxiv.org/abs/2612.30683v1) | PSF | 对比稀疏和密集世界状态对操作的作用。只取机器人实验，驾驶任务的规划指标应单列。 |
| [71](https://arxiv.org/abs/2612.26675v1) | ReOPD | 比较同一教师下学生蒸馏与在线纠正的效果，先分离人工干预和额外采样预算。 |
| [330](https://arxiv.org/abs/2612.03534v1) | LongContextVLA | 区分长上下文的细节记忆与人类示范中的规则归纳，同时查缓存占用和动作段时延。 |
| [531](https://arxiv.org/abs/2611.31822v2) | G0.7 | 对照只用机器人和加入人类视频的检查点。主要结果见图，表一只是训练数据配置，不能从图高估计精确分数。 |
| [581](https://arxiv.org/abs/2611.28867v1) | LIBERO-MOR | 查同一模型随干预强度的退化曲线和最低失效强度。不能与 Plus 七维平均合并。 |
| [641](https://arxiv.org/abs/2611.23731v2) | RecallFlow | 把历史信息用于动作生成的起始分布，检查同一记忆负载下是否还能优于直接拼接历史的对照。 |
| [514](https://arxiv.org/abs/2611.32654v2) | DexWAC | 区分世界预测、价值训练与动作选择各自的贡献，真机两任务均值与大规模仿真分列。 |
| [350](https://arxiv.org/abs/2612.02077v1) | LeanWAM | 比较联合预测、逆动力学和表征对齐的训练成本。与库内同名线索分别核对版本和作者。 |
| [843](https://arxiv.org/abs/2612.23741v2) | Lumo-2-PT | 区分人工给定细粒度指令和外部规划器生成指令的长程执行，分别查清错误归因。 |
| [134](https://arxiv.org/abs/2612.20083v1) | 主动感知 | 检查哪个阶段追加观察真正有益，用等调用预算的被动策略作对照，避免把额外计算归因于视觉推理。 |
| [170](https://arxiv.org/abs/2612.15069v2) | 第一视角预训练 | 对齐采样数后比较人类视频和机器人数据。相对于从头训练的增益比例不同于最终成功率。 |
| [388](https://arxiv.org/abs/2611.41603v2) | 两比特量化 | 检查打包与融合算子是否计入基线，再分列峰值显存、反量化开销和端到端时延。 |
| [552](https://arxiv.org/abs/2611.30490v1) | EgoStudy | 按第一视角数据量比较两类策略的收益曲线，核实验数据处理差异。未检出可直接定位的 HTML 表格。 |
| [894](https://arxiv.org/abs/2612.10501v1) | e2RUA | 保持执行器不动，查代理工具迭代后对保留任务的改善。将阶段进度和完整成功率分列。 |
| [885](https://arxiv.org/abs/2612.22959v1) | AtomHarness | 只在失败时请求外部代理。应对比相同执行器、相同重试次数和调用预算，保留失败回合的延迟。 |
