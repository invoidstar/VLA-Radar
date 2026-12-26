# 成功率主榜收录规则

[主榜名单](../../catalog/sr-leaderboards.json)决定公开展示的数据集、评测口径和入选结果。最多选 10 个常用数据集，每个只保留一个总体任务成功率（SR）榜。选择数据集时参考本库使用该基准的独立论文数、主流口径的一致性及可核验的作者主结果。引用次数、配置数量、官网投稿数量都不能代替独立论文数。名单无需凑满。

## 官网分组与论文分项

RoboTwin 和 RoboDojo 共用已有数据集入口，默认展示官网记录。切换到「论文 SR」时仅使用原文成绩。同名模型也分开保留，官网提交关联的文献仅用于说明方法背景。

- [RoboTwin 2.0](https://robotwin-platform.github.io/leaderboard) 按训练示范 C 与 C+R 分类。官网提交采用 C，论文里未说明训练示范构成的只出现在全部记录里。是否使用深度在模型旁标注。两类场景的逐任务结果与训练示范分开。逐任务缺失时只展示其已有的汇总值。
- [RoboDojo](https://robodojo-benchmark.com/leaderboard) 保留仿真、真机、Agent、泛化与逐任务表。按官网划分排名和参考提交。默认展示 Score，切换到 SR 后按成功率排序。逐任务表只提供 Score。
- 官网数据更新时核对公开数据文件和网页表格，保存来源、日期和原始数值，复核排名资格及改名。站点构建只读本地快照，切换时按需加载。其他分组、筛选或分项的排序由本站根据可见指标计算。
- 论文仅报告两种环境的成功率时，经核对可将记录 ID 加入 RoboTwin 的 `componentReports`。这类论文只出现在 Clean 和 Random 分项，不补造均值，也不计入论文主榜数量。

## 模型与团队

在 `catalog/benchmark-models.json` 维护论文结果 ID 或官网模型名与团队、类型、参数量的对应关系。论文采用第一署名单位或联合发布团队，官方代测尽量标注原模型团队，保留原始提交方。填入匹配该模型规模的公开来源。只报告主干或可训练参数时留空。图标与原始来源见 `catalog/team-icons/index.json`，缺少对应图标时用团队缩写。模型与标识随榜单按需读取。

## 逐篇核验

1. **核对评测范围。** 根据名单核对数据集版本、任务和套件、部署或扰动条件、指标与单位。使用 `scripts/build/benchmark_settings.py` 的协议描述核对评测身份。新论文使用其他口径时，在笔记中说明差异，不增加子榜。
2. **核对作者主模型。** 阅读原论文对应版本的主结果表及脚注，找出作者正式提出的模型。不同主模型要有独立的方法身份。排除内部消融、参数或训练预算扫描、检查点比较、非标任务子集、论文自设实验与引用基线。重复出现在正文和附录的成绩只计一次。
3. **核对总体成功率。** 采用论文明确给出的整体 SR，保留原始精度和真实零分。只有分项时不自行平均，缺失值保持 `null`。不从图形像素估值，不把平均链长、过程分、覆盖率、分类准确率或数据生成成功率换算成 SR。
4. **保留证据。** 对符合要求的主结果，复用匹配的来源协议或在 `catalog/benchmarks.json` 中记录准确的原始协议，在 `catalog/results/` 保存结果，核对 `paperId`、`trackId`、原表位置、版本、训练预算、评测细节和核验日期，再更新主榜名单。评分相同或方法名称相似都不足以判定相同来源。更正时用 `supersedes` 关联旧记录，保留冲突说明，不按最高分选取。
5. **同步笔记与台账。** 逐篇按[内容标准](content-standard.md)更新 `benchmarkReview` 与 `maintenance/state/benchmark-review.json`。不符合主榜范围的论文仍可入库，重要对照和失败结果在笔记或用户指定的精读中分析，无需新建榜单记录。

## 容易混淆的口径

- **LIBERO** 的标准四套件与 Plus、PRO、安全任务、特定训练比例扫描各自有不同含义。标准榜采用完整标准任务的总体 SR。FWT、NBT、AUC 不属于该指标。
- **RoboTwin** 的完整 Clean + Random 评测和只测 Clean 的结果不可混排。明确训练使用的示范预算、是否混合随机示范、按任务训练或联合训练。训练条件只作为来源信息，不开配置榜。
- **RoboCasa** 的原版原子任务和 **RoboCasa365** 的评测范围不同。后者要核对评测任务、预训练或目标厨房、运行版本与时长上限。1.0.0 与 1.0.1 的时长条件不同，不可当作相同测试。
- **RoboDojo** 过程分和二元成功率不同。仿真与真机、官方投稿与论文作者报告都应追溯各自来源。
- **RLBench** 的任务别名可以规范化，实际任务集合和成功判据仍须一致。**SIMPLER** 需要核对机器人硬件、VM 或 VA、完整任务成功判据。Grasp 等部分进度不充当总体完成率。

## 历史来源与更新边界

原始 `resultId`、`trackId`、协议、已核验结果、官方快照及逐篇台账保留供回查。旧的 `extracted`、`primary` 标签或 `catalog/benchmark-method-curation.json` 中的展示配置均不自动授予上榜资格。历史子榜、配置扫描和论文案例不再单独发布。

按本次请求涉及的论文核验。官网与固定版本快照可以帮助查找原论文和校对来源，单独的官方提交不足以替代原文。核对 arXiv 或 DOI、作者和变体关系，保留 `catalog/official-boards/` 已有的上游版本及文件哈希。仅有相似标题或相近方法名时，不能直接绑定同一篇论文。局部核验不推进全库文献发现检查点。发布前按 [MAINTENANCE.md](../../MAINTENANCE.md) 完成构建和检查。

## 既有审计索引

以下文档用于追溯历史数据。早期批次的采集范围和展示方式不适用于新增论文。

- `maintenance/audits/benchmark/benchmark-source-audit-20260918.json` 记录官网反向检索的原始范围。
- `maintenance/audits/benchmark/core-libero-robotwin-robodojo-20261013.json` 记录主流评测官网来源的专项审计。

### 第二批已完成范围

`maintenance/audits/benchmark/benchmark-source-audit-20260918-batch2.json` 记录RVT、RVT-2、3D Diffuser Actor和THE COLOSSEUM的正文级回补与来源链。先按现有arXiv/DOI去重再处理历史候选；旧审计是当时快照，不能将已收录条目再作为新论文重复添加。RVT/RVT-2的重复规划执行不是独立训练种子；3D Diffuser Actor不是DP3；CALVIN轨迹时限不等于单动作时限；COLOSSEUM原始20任务与后续子协议分开。所有引用基线归属实际报告论文，不因新增原表行而宣称增加了同等数量的方法论文。

### 第三批原方法回补记录

`benchmark-source-audit-20260918-batch3.json`记录Act3D、GNFactor、ChainedDiffuser三篇原报告的完成范围。历史审计保留发现过程，后续候选去重应同时对照最新paperOrder、arXiv/DOI/规范标题与各批resolved字段，而非仅因旧deferred数组仍有名称就再次新增。GNFactor的20示范最终/最佳检查点、额外训练视角，以及Act3D和ChainedDiffuser的不同任务规模与执行接口必须保留。未知最早公开日可以留null；正式出版日期有证据也不能自动代填为首次公开日。


### 第四批原始数据与评测论文

`benchmark-source-audit-20260918-batch4.json`记录RoboMimic、DexMimicGen、SIMPLER三篇实际深读范围。PH/MH、低维/图像、最佳/末期检查点、源/生成示范、机器人硬件及VM/VA均保留独立语义。SIMPLER的Grasp是部分进度，MMRV是整个策略集合的排序质量，不得当作策略完成成功率。数据生成成功率也不能混入策略榜。章节和不同载体图表编号按实际版本标注；已入库的原始研究不再从旧发现队列重复新增。

### 原始真机报告与同表异质指标（第七批）

RT-1/RT-2原作者Google机器人真机实验不能因硬件相似就归入SimplerEnv；新归档组`Google Robot (real)`明确是作者报告集合，不是一个统一公开复现基准，逐轨保持论文、场景、训练及评测差异。PaLM-E的Language Table Table2即使同为百分数，Task1也是验证准确率、Task2/3才是模拟rollout成功；Appendix E.2/Table9修改奖励的结果另对待。失败检测/可供性F1必须独立于操作成功率。重复主表/附表同源只入一次，未报告值为null，未确定种子/检查点不猜。
