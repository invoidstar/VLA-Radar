## 2026-12-29 — 论文精读、Benchmark 排行榜与研究地图

- 三个页面沿用文献库的配色与导航。精读入口可切换卡片和紧凑列表，按更新或首次公开时间排序，支持用 pi 检索 π 系列。
- 精读阅读器提供原文、批注和对照三种视图。点击进度数字跳转，按 / 搜索，按 Esc 清除批注搜索并回到原处。π1 报告显示下载进度，持续接收数据时不再因总耗时超过 65 秒中止。
- 排行榜在窄屏使用数据集选择器和可收起的筛选条件。成绩、笔记与对比入口优先显示，参数来源和训练信息按需展开。对比支持互换 A、B，散点图保留检索前的缩放区域。
- 研究地图可按整列翻页或用方向键移动，选中评测来源后可筛出开源论文，并返回所选位置。数据和排名口径保持不变。

## 2026-12-29 — 文献库检索与阅读布局

- 时间筛选只保留首发月份，移除阅读建议、首发年份、周次及相关排序和标签。旧链接仍保留有效条件。列表按首发日期倒序展示，检索时优先显示相关结果。
- 筛选菜单显示当前组合下的匹配篇数。开源代码、清除关键词和已选条件可分别操作。卡片按标题、核心结论和阅读操作排列，窄屏表格按论文分行展示。
- 笔记弹窗合并阅读操作，详细版本信息默认收起，正文标签页随滚动固定。保留精读、收藏和阅读进度。统计图可按年查看月份，方向入口直接打开全库对应论文。

## 2026-12-27 — 复核专题论文与模型权重

- [14 篇逐篇复核](maintenance/audits/followup-weekly-20261227.json)后收录 12 篇，论文库增至 383 篇。新增 146 节中文笔记、13 张表及 24 处图示解读。LoopRUA 与 Skydive Duo 保留实验定位及再评条件。
- RoboDojo 新增三条五维仿真自测结果。The Harness Fast、StreamRUA 与 XR-Harness 覆盖相同的 42 项任务，分别报告 2100、42 和 252 回合。四维、局部任务与过程得分留在笔记。
- [逐条核查 21 条模型记录](maintenance/audits/benchmark/parameters-20261227-followup.json)，7 条按公开权重计数，含 TAM 在内 11 条为估算，3 条未披露完整系统规模。修正 ImageWAM 重复引用和 4DTac 文本塔计数，补入 Z Robotics 官网图标。13 篇已有笔记增加部署分析，补充 CLEAR 权重、HWM-0 组件和 HERON 同系列实现。

## 2026-12-27 — 跨分类检索与基准原表补录

- [12 月 13 日至 27 日检索记录](maintenance/audits/discovery/discovery-2026-12-13-2026-12-27-weekly.json)合并 391 篇候选。115 篇已收录，203 篇沿用历史判断。首次核查 73 篇，收录 55 篇，专题保留 14 篇，排除 4 篇。按摘要补查评测名称和跨分类条目，保留首发日及引用版本。
- 文献库增至 371 篇，新增 553 节中文笔记、57 张表和 43 处图示解读。25 篇新论文附公开代码入口，补充 SwiftWAM 与 GoWAM 的权重及 GoWAM 实现。仅有预告或项目介绍的仓库保留发布状态。
- 18 篇论文新增 28 条主要成功率和 4 条 RoboTwin 分项。主榜覆盖 LIBERO 14 条、RoboTwin 5 条、LIBERO-Plus 4 条、LIBERO-PRO 和 RoboDojo 各 2 条、SimplerEnv 1 条。SLOVA 采用正文明确报告的四套件结果。RoboCasa365、动态目标、局部任务和特权试验单列在笔记。
- 32 条模型记录中 11 条有原文或权重总量，17 条注明估算，4 条仅保留可核对的组件或模型说明。参数量和成功率分开核对。

## 2026-12-27 — 模型规模与暂缓论文复核

- [37 条榜单复核记录](maintenance/audits/benchmark/parameters-20261227.json)覆盖 17 篇论文。TARGET-VLA 的 4 项补入原文报告的整模型约 1.83B，可训练部分为 0.89B。InterQuant 和两项 OneFlow+ 按公开权重计数。16 项按配置复算、9 项按条件估算，图中均显示 ≈。AT-RoPE 的 StarVLA-π 两项及 Genius-Holo 三项仅保留组件说明。
- 更新 TARGET-VLA 与 WhereMoves 笔记。图表缩短参数量标签，导出保留原记录精度。未改变成功率、主榜协议或论文首发日期。
- [14 篇候选逐项记录](maintenance/audits/followup-20261227.json)中，12 篇仍只有题录。[Humanoid-VLA 补充材料](maintenance/audits/reading/humanoid-vla-supplement-20261227.md)可核对 40 项主研究，主文待核。[NullAlign 方法与评测](maintenance/audits/reading/nullalign-20261227.md)保留原文和官方任务划分的差异。两份专题笔记均独立于正式论文库，未新增论文或成绩。

## 2026-12-27 — 候选复核与八项主榜补录

- [逐条审阅表](maintenance/audits/discovery/candidate-review-20261227.json)保留 364 条候选与原始检索的对应关系。235 条沿用 12 月 22 日的判断。新审 129 条，收录 90 篇、排除 25 条，13 条缺正文、1 条待核任务协议。未改动原始检索快照或检索截止日。
- 论文库增至 316 篇。新增 939 节中文笔记、61 张数据表、53 处图示解读，20 篇提供可查的代码入口。新候选中核到正文 112 篇，另有 3 条摘要、1 份配套资源及 13 条题录。
- 28 篇论文补入 65 条主榜成绩，覆盖 LIBERO 24 条、LIBERO-Plus 16 条、RoboTwin 10 条、LIBERO-PRO 6 条、RoboDojo 和 RoboCasa 各 3 条、SimplerEnv 2 条、RLBench 1 条。另有 4 条 RoboTwin 分项，仅在对应环境显示。新增相机外参、物体图像两种额外输入标记。
- PAC 的设置与原表分母不一致，Auriga-Atom 只测 16 项 RoboDojo，均在笔记中解释。该批次仅核到 TARGET-VLA 的组件说明，同日复核已据 §4.1 补齐四条总量。

## 2026-12-27 — 增量论文与检索校验

- 新增 WAM Beats VLA、ORIGIN-0、WRP、R3M-WAM、MF-OPD 和 GRAM，含 65 节中文笔记与 14 张对照表，补录两条有直接来源的方法关系。
- 五个评测基准加入 11 条论文总体成功率。WRP 只进入 RoboTwin 的两项环境查询，消融冲突保留在笔记中。四任务子集、RMBench 与不同机器人的 RoboCasa 协议分开说明。
- [本次检索审计](maintenance/audits/discovery/discovery-2026-12-08-2026-12-27.json)记录四类渠道和逐条决定。新增按需读取独立学术索引的工具，检查分页和重复条目。改进 Windows 浏览器验证、来源核查和增量变更记录。

## 2026-12-26 — 非智能体参数、标识与首次公开时间

- [逐条复核](maintenance/audits/2026-12-26-model-closeout.md) 28 条非智能体记录，补入 13 个参数值。模型详情与 CSV 区分完整数值、估算依据和已知子模块。未更改评测成绩。
- 补齐 5 条标识。RoboDojo 官网参考条目显示提交图标，SimVLA 2.0 显示南京大学与 Frontier Robotics 联合署名及图标归属。
- 补录 DMS-VLA、VLAbot 和 ChainedDiffuser 的首发日期，保留卷期和论文集出版时间。

## 2026-12-26 — 模型规模复核与首发趋势

- [逐项核查](maintenance/audits/2026-12-26-models.md) 114 条原缺参数、58 条估算和 18 条缺标识的记录，新增 56 个参数值及 13 条团队标识。模型详情可查看依据和统计范围。
- 散点图新增日期区间、近期放大、等距时间、框选缩放与撤销。导出当前选区。
- π1 在浏览器中按段落重排原始报告，公式及图表随批注定位。
- 文献库按首次公开月份统计，新增首发趋势、开源比例与研究方向联动筛选。

## 2026-12-26 — 研究地图和模型对比

## 2026-12-26

- GitHub Pages 改从 main 的 docs 目录发布，移除仓库工作流与 12 个旧分支归档标签。

- 文献库新增开源代码筛选与深色边框。修订三条资源状态，补入 Kairos 3.2 代码、推理与评测入口。移除更新中心和独立事件分片。
- 八个评测主榜支持分项降序和时间散点图。补入方法类型、额外输入、日期、团队图标、参数来源与估算说明，校正 PICA-WAM 等团队署名。
- π1 在站内按页对照官方 PDF 和中文批注。README 改为项目介绍和网站入口。


- 研究方向与证据地图合并。首页提供全部论文、最近收录月份、附代码仓库与精读四个快捷入口。
- 排名与散点图展示团队、方法类型和可核验参数量。支持按团队查找并导出。RoboTwin 按 C 和 C+R 训练示范选择，深度输入直接标在行内。

## 2026-12-23 — Physical Intelligence 精读与官方榜单

- 补录 π0.7 和 π1 的论文笔记，串联六篇精读。新增 816 个定位单元，含 101 幅图和 7 张表。π1 使用官方报告页码。
- RoboTwin 2.0 与 RoboDojo 默认展示官网分组。保留按指标排序、逐任务选择、来源查阅与分别导出。官网与论文不混排。
- 从文献库新增 9 条论文总体 SR 及 15 条仅报告两个环境成绩的主模型记录。后者只参与 RoboTwin 分项。

## 2026-12-22 — 优先候选逐篇复核

- [173 篇阅读判断与原文定位](maintenance/audits/discovery/priority-review-20261222.md)保留原候选编号。分五批收录 p190–p217，另有 143 篇专题参考与 2 篇范围外记录。
- 新增 138 条来源赛道与 769 行数据。公开榜单新增 109 组评测条件、113 条赛道和 662 行数据。单独记录动态任务进度、指令切换、低比特校准、触觉输入、分任务训练与全量训练等条件。
- 保留 917 条筛选快照，按来源键更新候选状态。此次仅复核已有候选，检索窗口不变。

## 2026-12-22 — 917 条候选复筛

- 在原有九篇之外，按 p169–p174、p175–p179、p180–p186 和 p187–p189 四组补入 21 篇论文及中文笔记。
- 核对 104 条原始赛道、333 行结果，区分直接迁移与专项微调、任务子集、评测样本与指令版本。分列过程分、整任务成功率、平均完成项数及推理耗时。
- 保留[复筛记录](maintenance/audits/discovery/candidate-review-20261222.md)和逐条来源，更新检索候选队列，不移动检索日期。公开榜单与原始目录分开计数。

## 2026-12-22 — 原文精读与文献回补

- 移除具身智能周报和时间线，取消定时维护及内容分支自动写入。保留 PR 校验和 Pages 部署。
- 精读改为内页加载指定版本的 arXiv HTML，支持检索、原文定位和中文批注。调整导航、检索、卡片与移动端筛选。
- 收录九篇原文及笔记，新增 27 条评测赛道、111 条新论文结果，另用一条修订替代历史记录。复核已收录论文版本和发表证据。
- RoboDojo 使用 12 月 21 日官方快照，显示 94 项仿真、14 项真机记录，分开呈现具有开放性评分与缺失该项的仿真提交。

## 2026-12-02 — 2026-12-02-final-resource-coverage

核查全部 135 个基础级复现条目的资源，并人工深化 12 项。 未确认的权重维度保留待核实。 VLAct 的代码与项目链接分别处理。 核实 VLAct 已发布权重。

## 2026-12-02 — 2026-12-02-bilingual-news-closeout

完成 10 月 5 日至 12 月 2 日九个周窗口的中英文新闻回补，对照官方新闻室、实验室、开源仓库、会议和行业报道并按事件日去重；最后一周截至 12 月 2 日。

## 2026-12-02 — 2026-12-02-citation-export

同步正式出版引文与四篇新论文的完整署名，按构建统计校正显示数字。 标题使用正式出版版本，保留预印本异名。

## 2026-12-02 — 2026-12-02-three-priority-intakes

新增三项重点论文与来源分级笔记、三组评测记录，补录 G0.7 并公开逐周搜索、出版社日期和九项基准判断。 真实任务列采用原文名称。 G1 案例按单论文真机范围归类。 补充三篇原始 PDF 的分任务对照与消融。 六项出版记录已核对出版方日期类型；九项延期比较项附论文原表。 补验 VLA-Touch 的 IEEE 首发日。


## 2026-12-02 — 2026-12-02-seven-pdf-revisions

直接下载并读取七份原始 PDF 的固定版本，以真实页码复核实验表与协议。

## 2026-12-02 — 2026-12-02-six-repro-audits

对 CALVIN、Octo、FAST、SmolVLA、RoboCasa365 和 RoboMimic 固定官方提交核对复现资源。

## 2026-12-02 — 2026-12-02-six-version-reviews

逐篇复核六份新版原文的消融、实验预算与成功条件。 保留各论文原有的历史版本证据。

## 2026-12-02 — 2026-12-02-cogact2-intake

收录 CogACT2 完整原文解读，分别保存表4的 Clean-only、Clean+Random 两个后训练配方及对应测试成绩。链接既有新闻，核对作者开源范围。补充 WALL-OSS-1.0 新闻、SpatialVLA DOI 和跨历史候选归并。

## 2026-12-02 — 2026-12-02-source-linked-readings

LeanWAM 与 TurboVLA 精选段落与原表增加 PDF 页码、原文 HTML 定位与中文批注；保留 SLA 本地双语模式。

## 2026-12-02 — 2026-12-02-four-revisions

对读 VPP2 v4、WholeBodyWAM v2、IndustrialVLA-Bench v2 和 APS-VLA v2 的新版原表。保留此前版本定位，新增逐篇协议、样本分母与指标解读。

## 2026-12-02 — 2026-12-02-doi-followup

交叉核对剩余23个身份后，17项既有元数据得到确认；保留已有日期精度和深读日期。证据见 publication-doi-catchup-20261202.json。

## 2026-12-02 — 2026-12-02-weekly-catchup

补查11月22日和29日周更。四路发现与来源审计、LeanWAM v1 深读与三张原表、两条具身资讯及到期论文版本核对。

## 2026-11-15 — 2026-11-15-weekly-news-discovery

Stable-maintenance editorial batch: one official Hugging Face LeRobot v0.7.0 Nov05 software release, original blog and GitHub v0.7.0 tag evidence; three new Nov10–12 original-arXiv VLA/BEHAVIOR papers retained deferred until 8-section fulltext and original benchmark-table review. Four-lane discovery schema-v2 audit honestly partial (academic APIs inaccessible), neither paper nor news success checkpoint advances. Zero new paper/result/setting/relation/repro counts and README inventory unchanged; generated public data and news activity must come from canonical builder.

## 2026-11-13 — 2026-11-13-actprune-v2-followup

Metadata follow-up (new immutable batch ID): official arXiv ActPrune 2611.08827v2 was uploaded 2026-11-11 and checked Nov13 against v1 methods and Tables I–VII. Update p154 publication.latestArxivVersion=v2 and note.source review to v2; preserve exact v1 source-version URLs and 40 original Table I–VII experimental reports without silently rewiring evidence. Verify p154 scientific negative cases, latency units, 10 source-scoped tracks and 40 per-report source attribution in new tests. Original ActPrune admission batch unchanged per applied-batches immutability; WITA-OMNI original Oct30 news and both partial discovery/news checkpoints retained.

## 2026-11-13 — 2026-11-13-actprune-source-news

P1 source-verified ActPrune (p154, original arXiv 2611.08827v1, first public 2026-11-06), 14 original-source Chinese mechanism/ablation/limitations sections; 10 strictly separated evaluation tracks and 40 checked author/cited-baseline records across LIBERO OFT/π0.5 SR and policy latency, 10-task VLABench, four real Franka tasks and view/horizon/grid ablations. Preserve differences: OFT 25% tokens 96.1% SR / 1.61× but π0.5 only 91.8% SR /1.03×; VLABench real SR degradation, not just headline speedup. No verified official code claim. Add WITA-OMNI original AGIBOT 2026-10-30 source-dated first customer release as separate interaction-model news (not duplicate GO3 and not publicly downloadable weights); both broad news and full four-lane discovery remain partial with unchanged 2026-10-04 success checkpoints. RoboDojo live 66/14 vs SHA-pinned 57/11 still unresolved because complete official generated JSON cannot be obtained. Main branch protection untouched. All 40 canonical result records now have explicit source attribution, including 13 camera/horizon/context-grid ablation rows, and match the strict original-source result schema.

## 2026-11-13 — 2026-11-13-p1-aps-ragu-source-audit

2026-11-13 P1 primary source evidence batch. Adds APS-VLA (p152, 2611.13030v1) and RAGu (p153, 2611.10894v1) with 13 source-read Chinese research sections each; 11 paper-specific evaluation tracks and 33 checked result reports. APS distinct OFT 512/256/128/64 success and policy latency, π0.5 and XR1 RoboCasa subsets, future visual supervision ablation and 5 real tasks; RAGu RoboLab 3 source TableI tasks, GR-1 RoboCasa pretrained/FT, and Figure4 real robot five-task mean. Separates author reports and metrics, preserves negative results, code-release boundaries and simulation vs real. ActPrune becomes deferred original-source candidate, latest RoboDojo remains 66 Sim/14 Real live vs 57/11 SHA-pinned (complete official raw unavailable). Four-lane primary discovery and bilingual news stay partial with lastSuccessfulSearchAt=2026-10-04; main protection unchanged. New author-specific real/RoboLab datasets classified as source-only case studies; legacy Setting guard preserved and additive growth tested against the exact new 11 track identities rather than a stale global limit.

## 2026-11-13 — 2026-11-13-knn-source-admission

P1 original-source full reading: admit How Much of Your VLA is kNN (p151, arXiv 2611.13160v1), 11 source-linked Chinese analysis sections, author code/reproducibility audit, three strictly scoped paper-table protocols (LIBERO 40×50, selected 420 LIBERO-Plus variants, LIBERO Table3 ablation) and 20 source-attributed result rows. Frozen kNN versus learned LAC linear projection, demo-budget and held-out state overlap clearly marked; no independent robotics replication or full four-lane discovery checkpoint claimed. RoboDojo and bilingual discovery remain partial; branch governance not modified. Editorial benchmark disposition now records all 20 checked result IDs for p151. Full CI remains required.

## 2026-11-13 — SLA original/annotation aligned HTML reader

- Restore one-to-one same-row reading for SLA p148 by allowing a user-provided annotated HTML edition to be rendered **locally in the browser**: P001–P101 plus 16 tables and 6 figures, English original + bilingual paraphrase on the left, existing critique on the right.
- Use official arXiv HTML (with new-tab fallback) as the external source panel instead of default PDF embedding. The original PDF remains a per-unit citation link. The public catalog continues to host only short keywords, user-authored critique and original-source links; no third-party copyrighted original/translations/images are published.
- Strict P-ID matching, DOM text sanitization, file-size bound, in-memory-only lifecycle, clear/reset. Added Chromium/Firefox/WebKit synthetic 123-unit browser pairing and publication-smoke coverage; no full-paper text in CI fixture.
- No modifications to main protection or benchmark scores. Existing source-evidence P1 remains open and is reviewed independently.

## 2026-11-12 — 2026-11-12-p1-evidence-catchup

Verified four official-source bilingual robotics news: NVIDIA GR00T 2, Google DeepMind Gemini Robotics 2.5, Beijing embodied-robotics action plan, and Agibot GO-3 Preview (Oct29 original event); all corporate performance is source-attributed and future release promises are not marked available. Partial source-verified discovery audit adds eight explicitly deferred arXiv research candidates without claiming full four-lane dated coverage. RoboDojo official machine-readable live URL identified but unavailable to pin; keep 57/11 canonical source SHA and surface current live 66/14 informational gap. Check three conference publisher DOIs and SLA p148 123 URL/page bounds without pretending independent PDF-to-text or exact DOI verified. Both discovery/news last complete checkpoints remain 2026-10-04. Main branch protection untouched.

## 2026-11-12 — P1 定向证据补齐（不修改主分支保护）

- 新闻：新增 NVIDIA GR00T 2（11/09）、Google DeepMind Gemini Robotics 2.5（11/10）、北京具身智能产业行动方案（11/11）、智元 GO-3 Preview（10/29 公告/10/30 官网）四条有原始日期的中英文官方来源，并显式区分 Preview、未来开源、公司自报性能和政策目标。
- 论文发现：识别 8 篇具有可追溯 arXiv ID 的 VLA/WAM/机器人基准新候选；缺完整原表阅读则记 `deferred`，不虚构笔记、论文 ID、Benchmark 或结果；四渠道独立学术索引不足，检查点不前移。
- RoboDojo：从 RoboTwin 平台官方镜像同步脚本确认机器可读官方数据端点 `/data/leaderboard.generated.json`；当前端点访问受限，仍保留 SHA 固定的 Sim 57 / Real 11，另向用户显示官网 2026-11-03 在线 66 / 14 的来源标识与跳转链接，禁止半截 UI 数据覆盖榜单。
- 出版社：再次查 p015 EMR、p030 IROS、p042 ICME exact-title DOI，不能核实则保留 null；新审计记录复查范围。
- SLA 精读：源 JSON 18 章节、101 段、16 表、6 图共123单元的 PDF #page 链接格式均匹配（1–31 页），但未独立逐段核对 PDF 原稿，不误称完整人工复核。
- 仍保持两条检索 `lastSuccessfulSearchAt=2026-10-04`；GitHub main protection 维持原状，按用户要求本轮不执行。

## 2026-11-12 — V3.1 论文原稿同屏阅读及发布后校验

- 精读页增加官方原稿 PDF 同屏阅读器，按段落、表格、图片定位原始 PDF 页码，支持打开/收起、外部打开后备入口；保留中文逻辑批注、五色标签和 Benchmark 关联。
- 原稿直接由其官方 URL 加载，公共仓库不镜像完整论文或原始图片；跨站嵌入若受限可新标签访问。
- 扩展三浏览器自动化回归，并在 Pages 部署后验证精读页面、版本化静态资源和原始 PDF 元数据。
- 修正精读列表中旧的 149 篇硬编码，改由公开文库数据动态给出当前论文数。

## 2026-11-11 — 2026-11-11-zeva-source-results

Source-read Zeva v2 2026-09-22 arXiv full HTML: original Table I/II/III and §IV-E Fig3. Adds 7 author-paper-table protocol tracks / 31 separately attributed source rows (4 distinct ChemLab metrics/scopes, 5 RoboCasa365 Atomic5 tasks, 5-task BIT/PIM ablation, fixed-episode milestone CSR). All results are authors' locally reproduced comparisons, not official benchmark model submissions or independent VLA-Radar replication. Full deployment frozen memory receives offline-trained CTE; publicly released frozen-policy checkpoint was evaluated WITHOUT cross-attempt evolution and must not be claimed to reproduce PIM improvement. Date and model resource boundary verified against official GitHub README. ChemLab-Evo is explicitly a one-paper real-robot case study, not a standardized public benchmark; negative long-horizon task SR and attribution are visible. PIM fixed-episode CSR and BIT/PIM ablation stay in canonical evidence, excluded from public method ranking.

## 2026-11-11 — V3.1 Paper Deep Reading 论文精读首版

- 新增独立“论文精读”板块、SLA（p148）专属 /close-reading/p148/ 静态页面，以及从现有论文详情进入精读的入口。
- 将用户提供的 SLA 精读 HTML 整理为 101 个原稿段落及 16 表/6 图的来源定位、中文原创论证批注和短英文技术关键词；**不公开转载原文全文、全文翻译或原稿截图**。
- 重用五色逻辑标签、章节导航、搜索、中文专注模式、显示批注、打印与移动端双栏转单栏体验；关键原表关联现有 Benchmark Track。
- 新增结构化精读数据/版权校验、按需加载、独立每篇 URL、三浏览器及移动视口回归；不变更 149 篇论文 ID、结果和本地阅读记录。

## 2026-11-11 — 2026-11-11-sla-robodojo-paper-catchup

Original full-text arXiv SLA 2611.08373v1 and PyRUA-Lean 2610.01939v2 added as p148/p149 with 23 section-level methods, training/ablations/limits and 28 exact source-scoped author or cited-baseline results over 15 paper-table protocol tracks. Separate RoboDojo Real/Sim, progress Score/SR and author-local from RoboDojo team reported Agent. Not a new fair official overall rank. Published sources and baseline reproducibility cards verified 2026-11-11; preview-only or fulltext-unverified models remain outside the paper catalog. Four-source discovery remains partial. Note section identifiers and per-paper source locators follow the strict published schema.

## 2026-11-08 — 2026-11-08-weekly

本周证据维护批次：保留四来源文献检索的真实 partial audit，新增 Concertina 2026-11-05 论文及项目/检查点开放边界新闻（不将作者分数转换为榜单结果），完成100条到期 URL 的 warning-only 来源健康检查。论文、Benchmark/Setting/Result、Relations/Repro 与 README 规模本批不改；两项独立检索 success checkpoint 均不前移。通过 canonical builder 生成 News 与公开活动索引分片并验证后提交。

## 2026-11-01 — 2026-11-01-weekly-news-discovery

Nov 1 conservative 14-day public news/discovery follow-up. Two source-verified announcements: Genie 4 research preview (Oct27) and Dream-1 public hosted API (Oct19) with clear weight/code and benchmark boundaries. Four new arXiv research candidates deferred, schema-v2 complete four-lane discovery remains partial due to inaccessible academic index and incomplete date-range coverage. News scan separately partial; successful checkpoints unchanged; no new paper, benchmark, setting, result or README counts. Canonical source-only diff, build generated data with official pipeline.

## 2026-10-27 — 2026-10-27-news-publisher-audit

2026-10-27 public source followup after verified p145/p146/p147 scientific batch: add AgiBot AI WAVE 26-Oct G2 Max product event, verifying official Oct22 schedule and an independently dated Oct26 robotics report; payload/specifications are manufacturer-reported, not independent hardware evaluation or released policy weights. Register immutable partial bilingual Oct13–27 news scan and partial four-lane academic Sept20–Oct27 audit, retain lastSuccessfulSearchAt=2026-10-04, and log exact-title p015 ECCV EMR workshop/p030 IEEE IROS/p042 IEEE ICME publisher-proceedings attempts with unknown exact publication/DOI. Rebuild generated public payload deterministically without altering completed scientific paper notes, evaluation settings or results. The original Oct22 corporate planning URL was already canonical for PhysicalReasoning, so G2 Max relies on its distinct Oct26 media article as primary evidence with corporate planning URL retained as secondary; the primary outlet is explicitly media/reported.

## 2026-10-27 — 2026-10-27-deferred-reads

VLA-Radar V3.0 2026-10-27 original-source catch-up: p145 GeoMem-VLA geometry/memory causal episode (Qwen3-VL+VGGT), p146 VLA-Delta physical state transition supervision, p147 SimPT stage-guided intervention post-training; 3 complete original arXiv v1 deep reads, official resources limited to author-verified p145/p146, 6 source-scoped paper-table tracks and 17 original quantitative rows. LIBERO/RoboTwin/SimPT seven-task expert recovery are separate metrics. Retain counterexamples: SimPT FlowPRO PG decreases 76.07%->71.86%, and RECAP-CF-LPF Naive unreported. Author-reported results, not independent reproduction or official benchmark submissions. Full four-lane and bilingual news discovery still partial; 2026-10-04 lastSuccessfulSearchAt retained. Branch admin protection and publisher DOI remain unresolved without evidence.

## 2026-10-26 — 2026-10-26-remaining-evidence

Oct26 continued source-read V3.0 research maintenance: add Token-World p142, PaceVLA p143 and SPAR p144, with 10 substantial original-text sections each, primary arXiv v1 source locations and explicit negative results. Twenty author-reported/cited-baseline evidence records across 7 separate paper-scoped metrics: Token-World RoboTwin feature/action cosines (not SR), PaceVLA RoboCasa and LIBERO and ALLEX real SR with task-time/throughput excluded, SPAR standard LIBERO vs LIBERO-Plus PAT/PPO recovery (Jetson latency distinct). Token-World author GitHub explicitly placeholder, not released policy code; official project links only. Additional source-checked bilingual Chinese MIIT government briefing distinguishes 2026 half-year output from full-year forecast. OpenAlex/Semantic Scholar date-scoped full-window indexing and IEEE publisher DOI remain unresolved, so no completeness checkpoint is advanced. Real ALLEX report is case-study, not official benchmark. Existing all 141 papers and historical results preserved.

## 2026-10-26 — 2026-10-26-final-audit-sync

V3.0 evidence-first Oct26 follow-up completion: record 3 deep-read original papers Echo p139, Progress Probes P² p140 and FastHarness p141 with 7 author-attributed rows on distinct metrics and 3 source-specific paper/case settings; confirm p015 title-matched ECCV 2026 EMR Workshop Poster indexed organizer record without asserting archival publication. New Google DeepMind original Oct13 robotics article and bilingual de-dup review, source-health/lifecycle evidence queues and four-source discovery audit stay honest about partial whole-period access; complete success checkpoints remain Oct04. Trigger this final immutable batch to deterministically regenerate public data from the Oct26 canonical audit/source state before PR quality.

## 2026-10-26 — 2026-10-26-backlog-followup

VLA-Radar V3.0 Oct26 second source-verified maintenance: admit Echo p139, Progress Probes P² p140 and FastHarness p141 via 8+ section full-text arXiv v1 deep reading; isolate real robot 0–10 task-completion scores, VLABench failure AUROC and four-selected-task RoboDojo SR as three incomparable paper/case tracks (7 author and cited-baseline results). Official Echo-Sim simulation-only code, FastHarness source and baseline reproducibility scopes recorded. Verify p015 OnEvoMemory ECCV 2026 EMR Workshop Poster acceptance from organizer OpenReview and author site; do not invent official archival proceedings/DOI. Add one primary-source Google DeepMind Oct13 robotics technical news. Document Oct26 partial discovery/news audits and blocked official publisher and academic-index providers, keeping last full discovery/news checkpoints Oct04. Main protection still admin-only.

## 2026-10-26 — 2026-10-26-evidence-maintenance

2026-10-26 VLA-Radar V3.0 maintenance: deep-read and admit FocusVLA (p137) and Ropedia W0 (p138), audit source-scoped RoboTwin/Piper and FastWAM LIBERO-Plus author-reported metrics without conflating video PSNR or official benchmark leaderboard; add first-party Singapore NRP manufacturing challenge and HoloMotion SuperMimic Oct24 news; confirm p042 ICME author-lab acceptance but leave IEEE publishedAt/DOI unknown; preserve honest Oct26 partial four-lane discovery and bilingual news checkpoints at last complete Oct04; register resources/reproducibility and bounded dated source audits. Admin-only main protection remains unconfigured; avoid fabricated completion. The newly encountered Piper Real dataset is expressly classified a real-robot paper case study in benchmark quality and taxonomy; no new official leaderboard identity is inferred.

## 2026-10-25 — 2026-10-25-partial-discovery-news

2026-10-25 weekly public evidence update: publish 3 independently dated official release/report/robotics workflow news (RLinf v0.4, Ropedia W0, NVIDIA Microduck); save an honest schema-v2 four-lane partial discovery audit with five deferred papers and no fabricated deep reads, scores, venue status, or complete checkpoint. Existing five featured news for 2026-W43 remain unchanged. Canonical paper, Benchmark/Setting/Result, taxonomy, relations, reproducibility and README inventory counts unchanged. Both discovery and news lastSuccessfulSearchAt remain 2026-10-04.

## 2026-10-23 — 2026-10-23-bilingual-discovery-ci-recovery

完成Oct23四类来源二次检索与诚实partial审计：mlsanity学术索引仅截至Oct20、Oct23 curated来源以及arXiv/官方反向来源核验，OpenAlex和Semantic Scholar完整API访问受限；新增5篇高价值deferred候选。补录SenseNova 27B开放权重、智元PhysicalReasoning第四期官方HF数据、清华信通院具身发展报告及RoboValue价值模型Benchmark四条中英文一手具身新闻；来源与活动日期独立保存，不以新闻数字捏造VLA成绩。修复GitHub Actions Playwright 1.57容器与Firefox root HOME导致的安装和启动失败，保留全部浏览器引擎回归。main保护仍无admin权限，Issue75跟踪；文献/新闻lastSuccessfulSearchAt保持Oct04，直到真实全量覆盖。

## 2026-10-23 — 2026-10-23-release-closeout

VLA-Radar V3.0遗留善后：RDT-1B ICLR2025论文集核验及AdaVLA IROS2026校方一手公告录用核验（不推断IEEE正式出版）；Pi API Beta官方新闻补录；5篇VLA/WAM新论文身份与deferred候选审计；442条到期来源URL有界轮检，dueRemaining0，403/timeout保留告警；PR70/71/72/73四个旧合并分支按精确SHA安全清理。修正main保护策略的required check为真实quality job并加入回归，保护实际安装仍受GitHub Administration(write)权限阻塞；论文/新闻跨来源全量扫描仍为partial且成功检查点不前移。重新构建canonical派生数据，所有来源与历史版本不覆盖。

## 2026-10-23 — 2026-10-23-publication-news-closeout

确认RDT-1B（p065）在ICLR 2025官方会议论文集发表，保留2024-10-10 arXiv首次公开；p015/p030/p042作者录用声明保留候选，未凭arXiv自述推断出版。核验Pi API Beta（2026-10-13）并收录，审计中文AGIBOT WORLD 2026第四期但因官方第四期文件归属尚不明确保持待核验；具身新闻和跨来源论文发现完整检查点均不虚报推进。

## 2026-10-22 — 2026-10-22-official-publication-sync

核对RSS官方论文集并完成Legato p041（RSS 2026）与SpatialVLA p068（RSS 2025）的发表生命周期记录，旧首发与论文深读版本不变；清理已出版p045/p055的失效待核验提示，其余p015/p030/p042/p065仍须官方入口确认。重建源数据的兼容输出和活动索引。

## 2026-10-22 — 2026-10-22-backlog-repair

正文级复核TurboVLA v3与SeeR-VLA v2（p027、p011），保留v2/v1旧证据，新增四条来源限定评测轨道与八条主结果（RoboCasa、Franka、LIBERO、RoboTwin）；校正pointmap项目源码身份，并将TurboVLA、Fast-VLA复现资源提升为逐维deep审计。不同训练预算不合并排名。 本批同时刷新RoboTwin官方27模型快照、完善Oct22来源受限发现审计与10月21日具身智能官方新闻；来源检索并未达到四lane完整成功。

## 2026-10-22 — 2026-10-22-fast-vla-turbovla

新增Fast-VLA（arXiv:2610.21389）正文级深读、官方代码/项目来源与三条分协议结果；升级既有TurboVLA（p027）的来源核验，补充论文v2与官方仓库后续RoboTwin成绩声明的口径边界，不覆盖旧结果。保留Clean/Randomized、LIBERO、LIBERO-Plus分轨，所有数值均标记作者报告，未声称独立复现。 已补齐逐篇Benchmark disposition与可复现性审计登记。 深读补充了固定任务记忆在场景变化与episode重置条件下的失败模式。 同时明确缓存reset成本应与steady-state latency分开报告。

## 2026-10-18 — 2026-10-18-robodojo-setting-compatibility

修正RoboDojo 42任务作者论文报告与既有官网42任务协议的Evaluation Setting映射：COAP/PhysEvo仍保留原始track、训练预算、种子/回合、不同原表任务列及paper-table展示，却不因报告论文和列覆盖差异制造4个新Setting；增加回归测试确保两类指标独立、部分列覆盖与官方口径对齐。无新增或篡改结果值，不推进不完整的Discovery或News成功检查点。

## 2026-10-14 — 2026-10-14-robodojo-source-followup

RoboDojo缺失论文与结果来源专项：完成Embodied Turing Machines（COAP, arXiv2610.12369v1）与PhysEvo（arXiv2610.08995v1）的正文级深读，新增4条42任务作者报告的Score/SR记录并明确五维宏平均、不同开发预算及非官方模型提交；核验XPolicyLab中Simate-beta、Rex-M1 Preview、Liber-0 Lite推理适配器的论文待发布边界与Liber-0 Preview官方模型身份。保留独立官方快照及源Git版本，不虚构论文或最新排名；完整Discovery checkpoint不前移。本批将已编辑的canonical源、构建索引、验证与审计统一纳入可追溯发布链路。

## 2026-10-14 — 2026-10-14-robodojo-sources

补全RoboDojo四个未发表Preview模型的XPolicyLab官方适配器及资源证据，全文深读COAP/PhysEvo两篇新的具身智能论文，保存4条不同任务/聚合口径的作者报告Score/SR；不将官方模型当作已发表论文，不改写官方模型成绩或四lane Discovery成功检查点。

## 2026-10-13 — 2026-10-13-source-paper-catchup

核验ViGAR、PatchWAM、ME-Dex 1.0三篇完整正文并新增8条精确表格结果；对RoboTwin官方模型与论文身份建立版本对齐，RoboDojo PhysicalRSI/Awomo-0.5仅补一手项目/模型卡链接，不虚构论文。两种RoboTwin训练预算及LIBERO/Plus任务分开；Discovery checkpoint不前移。 深读对照表严格以字符串保留原报告数字和单位。 新论文增加原始track后，测试验证既有六个核心协议族不丢失，同时允许已核验的新来源track，不把历史分类数量设为永久上限。

## 2026-10-13 — LIBERO / RoboTwin / RoboDojo 核心 Benchmark 专项

- 核查标准四套 LIBERO 与原始终身学习 FWT/NBT/AUC 的身份，保持 LIBERO-Plus/PRO/Safety 独立。
- 固定 RoboTwin 2.0 官方 25 条模型提交（来源更新 10 月 11 日）、RoboDojo 仿真 57 条/真机 11 条（两者来源更新 10 月 9 日），保留源 Git SHA、Blob SHA，指标、版本、列含义不改写。
- 官方榜单与既有作者论文成绩严格分层；无已核实完整全文/模型对应关系的提交仅保留官方模型身份，不虚构论文或独立复现。原始 900 条公开论文比较和 1,140 条 canonical 核验数字保持完整。
- 新增按需加载的官方榜单及 Top10/全部、维度和 Score/SR 切换；独立审计保存在 maintenance/audits/benchmark/core-libero-robotwin-robodojo-20261013.json。此专项不推进全部周更检索 checkpoint。

## 2026-10-13 — Benchmark 质量专项治理（V3.0）

- 不改变任何 catalog/results 原始数字、Result ID、Track ID、论文笔记或首发日期；在投影层建立 `benchmark-quality.json` 规范登记，对27个公共Benchmark与21类论文专属真实机器人/效率实验分别提供导航。
- 修复 RoboCasa 24原子任务/5复合任务、LIBERO 40主任务/24安全任务/训练数据比例、RoboTwin不明确GAM配置的错误归并；LIBERO-Plus旧轨道统一归属正式Benchmark；RLBench 18任务列别名归一，CALVIN分步率/平均长度及LIBERO危险指标独立携带单位与优化方向。
- 主比较视图678条、附加档案222条；总公开核验900条、完整canonical结果1140条均保留。重复引用仅降低展示优先级，不冒充第三方复现，也不据不同预算取最大值。
- 增加官方入口、模型方法跨Benchmark检索、主比较/全部记录切换、复杂多任务表按需展开、逐条来源和最近一条报告核验日期。全部变更须经PR完整离线与浏览器回归、正常合并及Pages生产检查。

## 2026-10-13 — 2026-10-13-weekly-catchup

补录2026-10-11遗漏维护部分：Splat2Act/LAPT-Scale/Dual-Stream Memory三篇一手深读；RoboTwin和RoboMME 2份原表10条结果；ROSCon/NVIDIA/AWS官方新闻三条。检索仍partial，前一个complete搜索checkpoint保持10月4日。 历史9月回归已改用成功checkpoint不变量，同时允许有据可查的partial后续审计。

## 2026-10-13 — 2026-10-13-robodojo-top10

定向补全RoboDojo-Sim 2026-10-09 Top10文献：新增3篇完整正文核验的VPP2、InternW0-Δ和GPT-6 Astra评测论文，复用官方Score/SR多任务赛道补6条带原文证据的结果；无独立全文的Preview或权重条目保留在审计候选、不虚构论文，原始已有结果和Benchmark协议保持。其他来源日期与统计边界在Result Report注明，完整Discovery checkpoint不前移。

## 2026-10-13 — RoboDojo Top 10 文献与证据补全

- 对RoboDojo-Sim 2026-10-09官方Top 10逐一核对：新增VPP2、InternW0-Δ、GPT-6 Astra评测论文共3篇，均有完整来源定位、结构化8节以上深度笔记、publication lifecycle、Resources、Reproducibility baseline、Bibliography和Benchmark Review。
- 复用RoboDojo官方仿真多任务Score/SR现有两条Track，核实6条作者报告；VPP2的Gen standard和Gen randomized未单独报告，保留null。保留原有历史分数，按Result版本区分时间，不伪造新方法名/重复模型版本。
- VPP2-Preview与VPP2属于同一研究版本；PhysicalRSI、Awomo-0.5、Simate-beta、Rex-M1 Preview、Liber-0 Preview和Liber-0 Lite等未取得可明确匹配的独立论文，留候选审计而不虚构收录。
- 本次仅做RoboDojo Top 10定向核查，不前移完整Discovery checkpoint。站点仍只以GitHub Pages发布。

## 2026-10-11 — 2026-10-11-singleton-benchmark-cleanup

根据用户反馈，清理仅包含同一论文单方法或同方法变体的孤立 Benchmark 分类：以 OC-VLA++ real robot 为例，共精简 16 个孤立类别，保留公共 Benchmark 的独立方法比较；不删除 catalog/results 的任何原始实验或论文详情，统一更新 Benchmark 导航、Setting、Evidence Coverage 和 My Radar 的数据集范围。新增显式 curation 登记和防回归校验，不新增 V3.0 功能。 修复与旧版细粒度消融行排除规则的重叠校验；若该类别重新纳入，既有消融筛选仍然有效。 更新前端筛选回归断言，明确 GF-VLA real 已不属于公开 Benchmark 数据集。

## 2026-10-10 — 2026-10-10-rss-venue-alias

合并 RSS 2026 与 Robotics: Science and Systems XXII（第 22 届）的重复出处分类；保留会议发表日期和研究内容，不对论文状态做未经核验的改变。

## 2026-10-10 — 2026-10-10-venue-method-curation

规范论文出处为正式发表期刊或单一 arXiv 类别（统一 IEEE Robotics and Automation Letters，核实 Diffusion Policy 的 IJRR 扩展发表），并按独立方法/基线精简 Benchmark 的消融实验配置。原始 1,134 条 Result Report 仍保存在 catalog 和论文详情证据中，主 Benchmark 比较保留 933 条已核验记录；不更改第一公开日期、Benchmark 评测定义或实验数值。

## 2026-10-09 · 论文、Benchmark 与搜索交互性能优化

- 论文详情先显示已核验的目录摘要，再读取正文；Reproducibility Card 异步独立填充，不再阻塞正文，已加载的详情记录直接复用。
- 搜索框获得焦点或鼠标意图时预热 Worker/全文索引，保留初次打开网站不下载全文索引的原有懒加载边界；模糊拼写匹配改为有限编辑距离窗口，减少临时矩阵分配，并缓存卡片高亮正则。
- Benchmark 排序、Training Data/Method/Source 筛选和翻页只更新表格行、状态与分页，不重复构建分类导航和协议说明；打开的协议说明不会因为换排序自动折叠。
- 非文献视图切换不再无意义地重新渲染 12 张文献卡；论文、Benchmark 导航仅在用户 hover/focus 后尝试意图预取，不影响初始请求边界。
- 新增真实 HTTP 浏览器回归：搜索意图预热、论文正文不受资源卡慢请求阻塞、Benchmark 局部重绘和协议展开状态保留。内容、评测口径和公开数据不变；GitHub Pages 部署方式不变。

## 2026-10-09 — 2026-10-09-barybind

应用户提供的官方项目入口，新增 BaryBind（arXiv:2609.33800，NeurIPS 2026）的正文级研究笔记。核验多模态 Wasserstein barycenter、BVC/DAM、原始分类/检索/模态缺失结果；完整记录官方项目与代码，区分尚待开放的 BaryBind pretrained weights；作为跨领域表征基础工作收录，不添加机器人 VLA Benchmark/Result Report，也不改变本周 Discovery/News 完整扫描 checkpoint。

## 2026-10-06 — 2026-10-04-weekly

闭环补齐 2026-10-04 周更：新增 TOAST、ProAct、ForeAct3D 三篇正文级深读，结构化 LIBERO/LIBERO-Plus/CALVIN 主表，并将旧“最新论文必须停在9月”的回归改为未来增长安全不变量；DSD、Vela 等保持 deferred。Publication metadata 以 dry-run 完成 116/116 due 检查且不自动改写历史记录；source-health 本轮轮检 100 个 URL，剩余 158 个按既有 bounded rotation 继续后续周期。

## 2026-10-01 · 不蒜子改为当前页面统计

- 页脚计数从 `busuanzi_site_pv / busuanzi_site_uv` 切换为 `busuanzi_page_pv / busuanzi_page_uv`，避免多个 `invoidstar.github.io/<project>/` 项目表现为共享站点级计数。
- 继续同时显示 PV（浏览量）与 UV（访客数），统计范围限定为当前 VLA-Radar 页面；生产域名白名单逻辑保持不变，本地开发和 CI 仍不会加载不蒜子。
- “关于与维护”的隐私说明同步改为当前项目页面统计，并新增浏览器回归防止误退回 `site_*` 计数器。

## 2026-09-29 — 2026-09-29-weekly-repair

补齐 2026-09-27 中断周更并覆盖至 9 月 29 日：正式纳入 SAVLA、Self-Adaptive VLA、World Action Agent、SafeLoop 四篇正文级深读（均达到新论文深度门槛），补 LIBERO/LIBERO-PRO safety 证据，并完成 discovery、周报、publication 与 source-health 维护；publication refresh 仅保留经主源确认且不破坏历史精度语义的变更；p011 v2 正确进入 needs_review 队列；历史回归测试已改为验证增长安全的不变量，而非固定旧规模。

## 2026-09-28 · GitHub Star 快捷入口

- 侧栏 GitHub 区域新增醒目的 “Star VLA-Radar” 按钮，直接打开项目官方 GitHub 仓库。
- 使用纯本地 HTML / CSS，不新增第三方脚本、API token 或写权限；实际 Star 仍由 GitHub 登录态与官方界面完成。
- 桌面与移动侧栏共享同一入口，保留外链安全属性与现有隐私边界。

## 2026-09-27 · 轻量网站流量统计

- 接入不蒜子 v3.6.9，仅在正式 `invoidstar.github.io` Pages 域名加载统计，避免本地开发 / CI 访问污染全站访问量与访客数。
- 页脚新增简洁的 PV / UV 展示，不改变论文库、Benchmark 与阅读工作区布局。
- “关于与维护”的隐私说明同步披露第三方访问统计；收藏与阅读状态仍只保存在浏览器本地。

## 2026-09-25 · GitHub Actions 发布链路压缩

- 完整离线 + Firefox/WebKit/browser regressions 只在 PR exact head 执行一次；merge 后 main 不再重复整套重测试。
- main 仅执行 generated-files `build_catalog.py --check`，然后 stage、Pages deploy 与 production smoke。
- 移除已启用仓库中冗余的 Pages-enabled API 检查。
- Safe housekeeping 不再由每次成功部署自动触发，只保留每周 schedule 与手动 dispatch。
- 发布判据保持：PR exact-head full CI → expected-head merge → main build check → Pages deploy → production smoke。

## 2026-09-25 · Reproducibility 全库覆盖

- 将 Reproducibility audit 从首批 10 篇扩展到 **116 / 116** papers：10 篇保留 deep 逐维审计，106 篇新增 baseline 官方资源核验。
- baseline 只证明当前官方 Project / Code / 项目入口已经检查；没有明确来源的 Weights / Dataset / Training / Inference / Evaluation / License 继续保持 unknown，不把“未发现”写成 unavailable。
- `catalog/reproducibility.json` 升级为 schema v2，新增 `level / note`；构建器要求 audit paper ID 集合与 catalog 完全一致，新论文漏建 audit 会直接导致 CI 失败。
- 116 篇均生成按需 `data/reproducibility/pNNN.json`，首页仍不下载完整卡片；详情页区分“深度逐维审计”和“基础官方资源核验”。
- 内容批次只允许替换 audit，不允许删除 audit 破坏全库覆盖；新增 baseline/deep、全覆盖与浏览器回归。

## 2026-09-25 · Reproducibility Card / 资源状态

- 新增 canonical `catalog/reproducibility.json`，将 Project / Code 入口与 Weights、Dataset、Training、Inference、Evaluation、License 的实际开放状态分离。
- 固定状态语义为 available / partial / unavailable / unknown；unknown 表示尚未充分核验，只有官方明确声明未发布或无发布计划时才允许 unavailable。
- 首批完成 10 篇高价值资源审计：OpenVLA、OpenVLA-OFT、π0、π0.5、Xiaomi-Robotics-0/1、LaWAM、Qwen-VLA、Qwen-RobotManip、Qwen-RobotNav。
- Qwen-VLA / RobotManip / RobotNav 的官方 GitHub 链接不再被简单等同为“完整代码开放”：当前信息型仓库标为 Code=partial；RobotManip / RobotNav 依据官方 README 将 Weights 标为 unavailable。
- OpenVLA / OpenVLA-OFT / openpi / Xiaomi / LaWAM 按官方 README 对 weights、训练、推理、评测、数据与许可证逐项记录；完整预训练数据未公开但下游数据可用时使用 partial，不夸大为完全可复现。
- 论文详情新增 8 维 Reproducibility Card，不生成总分、不参与论文排序；Project / Code 继续保留原快速链接。
- 内容批次新增可选 `reproducibility` 更新，可与论文/结果/资源同批原子发布；CI 新增 registry、默认 unknown、explicit unavailable 和浏览器卡片回归。

## 2026-09-25 · 论文关系层与系列导航

- 新增独立 canonical `catalog/relations.json`，方向关系仅允许 `extends / follow-up-of`，同系列使用 series membership，避免 N 篇系列论文产生 N² 条冗余边。
- 首批核验 6 个系列：OpenVLA、Physical Intelligence π、RVT、Robotics Transformer、Xiaomi Robotics、Qwen Robotics；共 14 篇已收录论文进入关系层。
- 首批方向关系记录 OpenVLA-OFT → OpenVLA、π0.5 → π0、RVT-2 → RVT，并保存核验日期、说明与公开证据来源。
- 论文详情新增 Previous / Builds on、Follow-up、Same Series，可直接跳转库内论文；同机构、同 Benchmark、同 backbone 或标题相似不会自动建立关系。
- 构建器与 CI 校验未知 paper ID、自环、重复边、series 成员和公开来源；关系摘要只注入轻量 library/catalog，不新增重型前端请求。

## 2026-09-25 — 2026-09-25-lawam-xiaomi-qwen

新增 LaWAM、Xiaomi-Robotics-0、Qwen-VLA、Qwen-RobotManip、Qwen-RobotNav、Qwen-RobotWorld 六篇深读记录；为可兼容的操作基准补充协议化 Result Report，并为 Xiaomi-Robotics-1 补官方项目页。导航与 world-model 评测保持协议隔离；同时修正维护队列在全部深读完成后仍回填已完成条目的问题，并补充对应回归测试。

## 2026-09-24 · 9月1–24日完整文献回补

- 完成 2026-09-01—2026-09-24 的 VLA / WAM / 机器人基础模型公开文献补扫；使用两个独立公开索引交叉发现并对 selected 条目回到 arXiv / 官方项目材料做一手核验。
- discovery audit 共记录 276 条候选：12 条完成正文级深读并进入主库、244 条保留 deferred、20 条按范围边界 excluded；其中 79 条被两个索引同时发现。搜索窗口已闭环，`lastSuccessfulSearchAt` 推进至 2026-09-24；deferred 仍明确保留，不冒充已深读或应入库。
- 新增 p099–p110：GE-Act 2.0、MaP-WAM、WAM Survey、WholeBodyWAM、High-DoF VLA Post-Training、Grounded Action Model、LIBERO-VPro、THAW-VLA、IndustrialVLA-Bench、RoboFollow、RoboTwin-Phys、LiMA；最新首发日期推进至 2026-09-23。
- 新增 7 个 canonical tracks 与 28 条 source-located results；新结果只在协议可完整定位时结构化，WholeBodyWAM / High-DoF / LIBERO-VPro / IndustrialVLA-Bench / LiMA 等仍保留 protocol-unresolved / deferred 边界，不为凑榜单猜协议。
- 同步新论文官方 Project / Code Resources、Benchmark taxonomy、benchmark-review、first-public 锁与测试；README/主视觉按构建后的真实 inventory 更新为 110 Papers / 64 Benchmarks / 199 Settings / 1091 Results。

## 2026-09-21 · 官方资源周更闭环

- 内容批次新增可选 `resources` 更新，可为已有论文增补或删除 `project / code`，并与现有资源 registry 合并后统一校验。
- `release/batch-*` 工作流现在会提交 `catalog/resources.json`，历史批次无需增加新字段即可继续使用。
- 周更内容标准新增官方 Project / Code 核验要求：只收作者/机构可确认资源，第三方复现不收，Code coming soon 不标成已开源。
- README 明确 Resources 与 Evidence 分离：资源用于访问项目，不替代论文原文、表格和实验依据。

## 2026-09-21 · 论文官方资源链接

- 新增独立 `catalog/resources.json`，将论文的官方项目主页 / 作者维护开源代码与 Evidence `sources` 分离；资源链接不参与论文证据语义。
- 当前对 98 篇论文逐篇核查，只收录论文、作者、实验室或机构可确认的官方资源；第三方复现、聚合站和同名仓库不作为开源代码链接。
- 文献卡片、表格、论文详情与专注阅读统一展示“项目主页 / 开源代码”；无可靠官方资源的论文不显示空占位。
- 资源 registry 经过公开 URL / paper ID / kind 校验，并新增浏览器回归验证 OpenVLA 双资源链路及无资源论文的空白行为。

## 2026-09-20 · P2 发布与测试链路加固

- 将章节标题、Figure 标题、Benchmark review、专注阅读简介与论文对比标题统一接入同一 MathML-aware 渲染路径，避免新增公式字段再次漏接。
- 移除源码中手工维护的静态资源 `?v=...`，改为 staging 时基于最终文件内容自动注入 12 位 SHA-256 cache key；lazy-loaded workspace / news / tools 资源同样纳入。
- 正式执行此前被 `unittest discover` 跳过的顶层 Python `test_*()` 回归，并将历史批次断言更新为当前 V3.0 canonical 状态。
- 函数式回归启用后修复两处真实边界：LIBERO 40-task track 不再因 protocol 文本中的 “long” 被误归 Long10；带千位逗号的训练数据数量不再被 recipe parser 拆坏。
- 新增 Chromium / Firefox / WebKit 原生 MathML smoke，通过真实 Reader 路由验证公式可见尺寸、块级滚动和页面无横向溢出。
- Pages 部署后新增 production smoke，确认当前内容 hash 资源已经在线、关键 JS 可读取且 Reader deep link 返回当前发布版本。

## 2026-09-20 · P1 细节修复

- 修正 Benchmark 页面旧口径：Evaluation Setting 只描述评测问题，Training Data / 模型结构 / recipe / 来源论文保留在结果层。
- About 不再硬编码早期 46+32 篇规模，并将覆盖时间修正为当前 2019—2026。
- 修正 Xiaomi-Robotics-1、ABot-M0.5、GF-VLA、VLA-Adapter 的阅读版本与来源标签；VLA-Adapter 明确区分 v1 结构化结果和 v2 当前全文复核。
- 修复跨行 `$$...$$` 与 `\\[...\\]` 块级公式，并新增对应回归测试。
- 增加 arXiv 来源标签与 URL 版本一致性检查，防止再次出现“标 v1、链接 v2”。

## 2026-09-20 · 修复论文公式渲染

- 新增完全本地的 TeX → MathML 渲染层，不依赖 MathJax/KaTeX CDN、外部字体或运行期 API 请求。
- 支持 `$...$`、`$$...$$`、`\\(...\\)`、`\\[...\\]`，以及上下标、分式、根号、求和/积分、希腊字母、常见运算符、accent 与常用矩阵环境。
- 论文详情摘要、深度阅读笔记、专注阅读、对比展开内容和笔记表格统一使用同一数学渲染路径；普通文本继续严格 HTML 转义。
- 解析失败时安全回退原始 TeX，不丢内容、不执行 HTML；移动端块级公式可横向滚动，不撑破页面。
- 新增 Node 数学渲染回归与真实 Chromium MathML 布局检查，覆盖公式尺寸、块级滚动、页面横向溢出和 XSS 转义。

## 2026-09-20 · Benchmark 分类导航

- 新增独立 canonical 文件 `catalog/benchmark-taxonomy.json`，为全部 61 个 Benchmark 提供唯一主 Focus、Environment 与多标签；不把分类塞入 track/result。
- Focus 分为 6 类：General Manipulation、Long-Horizon & Memory、Generalization & Robustness、Dexterous & Contact-Rich、Language/Planning/Compositionality、Efficiency & Deployment。
- Environment 分为 Simulation、Real Robot、Mixed / Cross-Environment；Tags 支持 Household/Kitchen、Tabletop、Bimanual、Tactile、Long-horizon、Robustness/OOD、Latency/Efficiency 等多选。
- Benchmark 页新增 Focus / Environment / Tags 筛选，并可与全局搜索叠加；筛选状态写入 URL，刷新和分享后保持。
- 构建校验要求 taxonomy 与当前 Benchmark 数据集集合完全一致；新增 Benchmark 未分类或 taxonomy 存在孤儿项都会失败。
- 194 Evaluation Settings、286 canonical tracks、1063 results 保持不变；taxonomy 只改变导航与发现方式。

## 2026-09-20 · Benchmark 全局搜索

- Benchmark 页面新增全局搜索框，可按 Dataset、Evaluation Setting、tasks、split、metric、score columns 与 evalId 组合检索。
- 多关键词采用 AND 匹配；搜索会同时缩小 Benchmark 数据集入口与当前数据集的 Setting 列表。
- 搜索词写入 `lbSearch` URL 参数，支持刷新与分享；清除搜索恢复完整 Benchmark 列表。
- 搜索只使用已加载的轻量 Setting 结构化索引，不全文检索 protocol 正文，也不预加载结果分片；Training Data / Method / Source 行级筛选保持不变。
- 不修改任何 canonical paper/result/track，也不改变 Evaluation Setting 的聚合语义。

## 2026-09-20 · Benchmark Setting 最终收敛为 Evaluation Protocol

- 正式将 Setting identity 从“Evaluation Protocol + Training Data”修正为 **Evaluation Protocol only**；Training Data、来源论文与训练 recipe 不再拆 Setting。
- Training Data 下沉为结果表的独立列和筛选器，并与 Method / Source 一起过滤；未知训练数据保留来源标识，但不再导致“一篇论文一个 Setting”。
- 全库生成 Setting 从 **384 降至 194**，覆盖全部 61 个有核验结果的数据集；原 286 canonical tracks、1063 checked results、98 papers 不变。
- RoboTwin 50-task Clean+Random 主 Setting 合并 8 个原 track、26 条报告、13 篇论文和 8 种 Training Data；LIBERO 标准40任务合并 20 tracks、100 reports、14 papers、18 training variants。
- RoboCasa 24-task 主 Setting 合并 10 tracks / 44 reports / 5 papers；RLBench 18-task 合并 6 tracks / 25 reports / 6 papers；CALVIN 五步链平均长度合并 7 tracks / 30 reports / 5 papers。
- 任务子集、VM/VA、相机扰动、异步延迟、真实物理环境、不同 metric/task schema 等真正改变评测问题的条件继续保持独立。
- 同一 Method 的不同论文 / Training Data / recipe 报告始终保留为多行；reported-score 排序不解释为跨来源公平排名；原 `track=` 高级分析路径完整保留。

## 2026-09-20 · 全部 Benchmark 切换到 Setting-first 结果表

- 默认信息模型改为 `Benchmark → Setting (Evaluation Protocol + Training Data) → Result Report (Method + Score + Recipe + Source)`。
- Setting 与成绩表放在同一视图：每行直接显示 Method、动态 Score 列、来源论文，并可展开 Recipe / Evidence。
- 同一 Method 在不同论文 / recipe 中报告不同分数时保留为独立行，不做方法级去重或最高分代表值。
- Training Data identity 与 batch / steps / LR / horizon 等 Recipe 字段分离；训练数据不明确时禁止跨论文合并。
- 全部 61 个有核验结果的数据集进入统一 Setting UI；原 286 个 track、1063 条结果、track 深链接、原始排序/图表高级视图全部保留。
- 只对人工确认的跨-track 等价评测建立共享 Setting；其余数据保守保持独立。

## 2026-09-20 · Benchmark Protocol Family / Recipe 重构

- Benchmark 信息层级改为 `Benchmark → Protocol Family → Method → Recipe / Subprotocol → Evidence`，不再默认以“论文来源=一个 setting”组织入口。
- RoboTwin 19 个原始 track 人工整理为 6 个 protocol family；所有原 track ID、结果与深链接保留。
- 对齐 family 默认先展示 Method，并可展开各训练 recipe / 原始证据；代表报告按人工指定主 track 选择，不自动取最高分。
- Partial / Subset 与 Deployment / Async 使用 series 模式，只收纳子协议，不跨任务集合或部署条件合并分数。
- 其他 Benchmark 暂时保留来源分组兼容路径，避免未经人工核验的自动协议合并。

## 2026-09-20 · 网站信息架构整理

- 侧栏明确分为 Discover / Evidence / Workspace / Personal 四个区域，避免功能入口继续平铺增长。
- Discover 收纳文献库、研究方向、时间线、具身智能周报，并将原研究主题快捷筛选折叠收纳在该区域内部。
- Evidence 收纳 Benchmark 与证据地图；Workspace 收纳论文对比、更新中心、引用与导出；Personal 收纳 My Radar 与我的阅读。
- 关于与维护、GitHub 统一归入侧栏底部；移除顶部重复 GitHub 入口。
- 所有既有 view 路由、数据、localStorage key、Leaderboard 协议和功能行为保持不变，并新增静态与真实浏览器导航回归。

## 2026-09-20 · 仓库信息架构重构

- 前端源码归入 `site/`，按 core/components/features 与 styles 分层；Pages 仍发布到原站点根路径，公开 URL 与 localStorage key 不变。
- `scripts/` 按 build/validate/browser/maintenance/discovery/migrations 分责；Node 回归归入 `tests/node/`，本地与 CI 共用确定性 site staging。
- `maintenance/` 分为 policies/state/audits/docs，历史审计保留且不与当前运行状态混放。
- `catalog/` 与 `data/` 在迁移中逐字节锁定；论文、结果、协议及榜单语义不参与本次重构。
- 移除已完成使命的三套历史一次性 workflow，保留并更新当前 Pages、内容批处理和 housekeeping 流程。

## 2026-09-20 · 最终仓库一致性审计与安全分支清理

- 删除3个经精确SHA与内容差异证明可安全清理的历史/安全分支；保留含19个独有内容提交的release/deep-notes历史分支，以及仍处6小时恢复窗口的3个近期已合并分支。
- 全仓一致性审计确认98 papers、1063 results、286 tracks；96 extracted、0 deferred、2 not-applicable、remainingNotes=0，result/track/review无孤儿或重复归属。
- build_catalog --check与完整离线/浏览器CI继续作为发布门槛；published main无遗留一次性prepare payload。
- 明确保留两个非阻塞维护状态：source-health轮检仍有due URL，文献发现checkpoint仍为partial；二者不冒充全量完成。
- GitHub App访问branch protection端点仍为403，main API protected flag为false且无ruleset；记录为最终治理warning，不声称服务端保护已启用。

## 2026-09-20 · 最后两篇全文补齐：DMS-VLA 与 VLAbot

- 用户提供IEEE Xplore与ScienceDirect下载的完整正式PDF，解除p043/p046 limited-source证据限制；两篇均从needs_review/deferred升级为expanded/extracted。
- DMS-VLA新增72条结果、13个设置：LIBERO、SIMPLER、ALOHA、Emergen、效率对照、Fig.6部署以及Tables V–VII消融全部按原表/带标签图精确落库。
- VLAbot新增29条结果、6个设置：五轮成功对象数、Avg.Time、active interactions、updates、Table 5执行时间和Table 6模块交互分轨；缺失保持null。
- 保留DMS摘要“25%-55%×”歧义、部分DMS任务略降、VLAbot beam交互非单调和§6.4时间叙述与Tables 3–4不一致等负面/冲突证据。
- 最终状态：96 extracted、0 deferred、2 not-applicable；1063 results、286 tracks；remainingNotes=0。

## 2026-09-20 · 剩余笔记版本复核收口（8→2）

- 基于当前main实际状态完成6篇latest-version全文复核：Xiaomi-Robotics-1 v2、ABot-M0.5 v2、GF-VLA v2/Information Fusion、PerAct v2/CoRL 2022、Diffusion Policy v5、VLA-Adapter v2。
- remainingNotes 8→2；DMS-VLA 与 VLAbot 因仓库limited-source政策继续needs_review，2026-09-20已再次检索全文但仍无法稳定取得完整方法/实验正文。
- 保留Xiaomi v2中57.4/57.6内部冲突；Diffusion Policy明确区分v5扩展版与RSS 2023榜单快照；VLA-Adapter v2新增Pro变体而不覆盖基础模型。
- 本轮不改变任何Leaderboard结果、协议或排名，仅更新深读版本、来源、证据状态与work queue。

## 2026-09-20 — 2026-09-20-version-review

周度版本复核小批次：将 SpatialVLA、OpenVLA-OFT、Fast-WAM 三篇 needs_review 笔记按各自最新公开 arXiv 版本重新核对方法、训练/部署信息、协议、原表结果、消融与限制。仅更新阅读证据与版本边界，不新增榜单结果、不改 KEY RESULT、不把元数据刷新冒充新论文收录。

## 2026-09-20 · 最终24篇 deferred 证据收敛

- 一次性审计剩余24篇 deferred；其中22篇具备足够一手证据转 extracted，DMS-VLA 与 VLAbot 因完整正文仍不可稳定读取，遵守limited-source编辑政策继续deferred，deferred 24→2。
- 新增128条结果、45个paper-scoped设置；FAST/Deltoris效率与MVP正文计数明确不冒充机器人闭环SR；DMS-VLA/VLAbot不建立伪精确榜单。
- 同步完成7篇当前版本笔记复核：Embodied.cpp、PonderPounce、pi*0.6/RECAP、AdaVLA、mimic-video、RoboDojo、CauVA/LingBot-VA；remainingNotes 18→11。
- 保留DMS-VLA摘要符号歧义、BATON transferring退化、LingBot异步仍低于同步、AdaVLA激进阈值退化、MECo叠块SR持平等边界。
- 不改Leaderboard UI，不清理历史/安全分支；缺失值仍不按零，异构协议仍不合榜。

## 2026-09-20 · 第十五批：五篇原始证据回补

- 深读/复核 See like a Robot、SMILE、GWM-VLA、RoboFlamingo、Lumo-2；五篇 deferred→extracted，RoboFlamingo needs_review→expanded。
- 新增59条源定位结果、15个具体设置；受控消融/预训练主表/真机、链长/时延、标准/扰动、平均链长/五步概率、表征探针严格分轨。
- 保留point-cloud退化、GWM标准榜持平、RoboFlamingo扩写指令退化等负面或条件性证据；不从图高估值。
- 不改Leaderboard UI，不清理历史/安全分支；FAST、Deltoris等继续按证据边界保持deferred。

## 2026-09-19 · 第十四批：五篇原始证据回补

- 深读/复核 OC-VLA++、TemporalFlow-VLA、VT-WAM、VLAFlow、OnEvoMemory；五篇 deferred→extracted。
- 新增55条源定位结果、13个具体设置；视角、任务子集、混合计分、训练阶段和benchmark family严格分轨。
- 保留固定视角退化、初始触觉退化、action-only预训练负迁移与在线额外交互等负面/成本边界。
- 不改Leaderboard UI，不清理历史/安全分支，不从Deltoris/FAST图形或不兼容硬件指标强行提取。

## 2026-09-19 · 第十三批：五篇原始证据回补

- 深读/复核 τ0-VLA、Co-training Study、HALO、DSWAM、VERITAS；五篇 deferred→extracted。
- 新增52条源定位结果、16个明确设置；成功率、时间、错误数与训练阶段分开；不从图高或相对增益反推精确值。
- 保留HALO非逐项最优、CoT/离散token无显著收益、DSWAM单任务非全优、VERITAS小样本差异等边界。
- 不改UI/导航，不清理历史/安全分支，不推进完整周检索检查点。

## 2026-09-19 · 原始证据回补第十一批

## 2026-09-19 · 第十二批：五篇原始证据回补

- 深读/复核 Legato v2、VLA-InfoEntropy v1、TurboVLA v2、ActionCache v2、FlashVLA v1；两篇旧版笔记完成版本核验。
- 新增161条源定位结果、40个明确设置；98篇保持，结果507→668、设置138→178，extracted52→57、deferred44→39，needs_review21→19。
- 分离评分/成功率/时间、延迟组件与训练/部署条件；重复主行不重计；保留单位缺失、FLOPs冲突、低步数退化和负面消融。
- 内容回补不是完整论文/新闻周检索，不推进相关成功检查点。历史分支清理按维护者要求暂缓；既有UI和科学证据保留。


深化既有UniPi和VLA-Touch各9节；补24条分协议原始结果，Table2/1同源完整模型不重复，生成视频代理与机器人执行/属性决策不混排。核对UniPi正式发表与书目，保留首发；VLA-Touch明确v2先进行RDT适配、触觉融合不等于整体免训练。保留来源分组导航与全部旧记录；完整周更检查点不前移。

## 2026-09-19 · 榜单来源分组导航

按数据集→来源论文/官方榜单→具体设置组织原榜单，提供全部设置模式和完整协议折叠。保留所有track、原始分数、旧深链接、排序、CSV与散点的精确协议边界；不把导航归组当成绩混排，不额外读取全库结果。

## 2026-09-19 · 原始证据回补第十批

深化CLIPort、BC-Z各9节来源限定正文；补36条原报告结果、9个协议。CLIPort保留部分完成score、四示范预算与验证/测试差异；BC-Z区分干扰物、已见/未见、干预与动作标签消融，澄清44%子集不是总体。核对正式作者与出版日期；BC-Z最早已核实公开节点据论文集更正，arXiv v1时间不变。旧结果和前端不改，未纳入实验保留审计。

## 2026-09-19 · 原始证据回补第九批

深化既有CALVIN、DROID、SayCan各9节正文，新增42条可追溯结果与13个协议；CALVIN短任务/链式、DROID实际40k训练/ID与OOD、SayCan规划/执行分开。DROID新增真实评测归档，不当新统一公共benchmark。三篇正式发表与完整书目同步，最早日期保持；按Figure8更正CALVIN“最高53.9”并按Table2澄清SayCan两厨房KEY RESULT，before/after与来源留审计；仅处理本批来源，完整周检索检查点不前移。

## 2026-09-19 · 跨本体原始证据回补第八批

深化Open X-Embodiment/RT-X与Octo各9节，补29条来源定位真机结果与8个独立协议；新增BridgeData真机和Octo作者真机归档以免误入SimplerEnv。保留OXE容量/历史混杂和反例、Octo重复原表去重/平均及回合冲突、零样本与微调区别。确认两篇及RoboFlamingo正式发表，后者仅元数据、全文复核仍待完成；首发、KEY RESULT和旧结果保持。前端排序与散点图不改，非完整周检索。

## 2026-09-19 · 榜单列排序与时间—成绩散点图

按明确使用需求改进现有Leaderboard：所有成绩列可点选排序及升降序切换，论文对照表也可排列但不赋公平名次；名次方向与显示顺序分开，缺失与零分不混淆。新增协议内时间—成绩SVG散点图、来源首发/本站核验两种日期口径、重合记录展开、CSV和共享URL。保持按需加载、有限绘图数量和移动端局部滚动；没有改写论文、笔记、首发日期、评测记录或检索检查点。详细语义见maintenance/docs/leaderboard-analysis.md，增加对应纯函数和真实HTTP浏览器回归。

## 2026-09-19 · 原始证据回补第七批

深化RT-1、RT-2、PaLM-E各9节正文，补充37条原表结果和8个协议，核对三篇正式论文集书目与发表状态，最早日期和KEY RESULT保持。新真机归档与Language Table用于避免错误归入SimplerEnv，不新增前端功能。明确RT-1任务范围差异/同源重复，RT-2原表62与63冲突，PaLM-E同表准确率/执行成功分离、Table9奖励变化及F1边界。全程作者报告非本站复现，未提取部分留审计，完整周更检查点不前移。

## 2026-09-19 · 原表覆盖第六批

新增R3M、MVP早期技术报告与Meta-World三篇来源限定的深入笔记，各9节。补R3M低示范跨视角/预算聚合10条、Meta-World v2原表20条，合计30条结果与8个协议；MVP曲线缺精确值，保持deferred，不创建空PixMC榜。不将后续MVP变体回绑原报告，不混Meta-World旧会议稿与v2，不伪造新论文/新闻完整检索。正式作者、出版年、首发锁与图表导读同步。旧记录和前端保持，collection起始年随新收录2019工作更正为2019。

## 2026-09-19 · 覆盖扩充第五批：既有论文原始证据

深化p057 LIBERO和p064 OpenVLA各9节笔记，新增27条结果、4个协议，不新增论文。LIBERO原始FWT/NBT/AUC分别存score，NBT越低越好；Table1/2重复证据只记一次；OpenVLA v3单视角清洗示范成功率独立于终身协议与OFT。补2篇来源核验书目及LIBERO正式NeurIPS2023/DOI，首发锁、KEY RESULT与原282条结果保持。原架构图定位更正为Figure1；附录或全文访问限制明确留待办。完整周更检索检查点不前移。

# 2026-09-18 · 覆盖扩充第四批

新增RoboMimic原研究、DexMimicGen、SIMPLER三篇9节深读；补充47条原报告结果、10个既有数据集协议，新增3篇来源核验书目。低维/图像、PH/MH、硬件、示范预算、检查点和VM/VA均分别记录；只提取完整任务成功率，不把部分抓取、生成成功或MMRV混排。原92篇论文、235条结果和6条新闻保持，RoboCasa与RoboCasa365分组不变。实际阅读范围与未完成项见batch4审计，未推进完整周更检索检查点。此记录为内容变更说明，不替代远端发布状态。

## 2026-09-18 — 覆盖扩充第三批：原方法与执行条件

新增Act3D、GNFactor、ChainedDiffuser共3篇九节深入阅读，补充26条原报告RLBench结果及8个协议。89→92篇、209→235条、65→73协议，数据集系列保持15；三篇新书目来源独立核验。保留Act3D不同任务规模和预算、GNFactor训练额外视角及final/best检查点、ChainedDiffuser宏闭环/微开环和两个10任务设置；未知首发不猜填。引用基线不改原报告paperId，不扩大功能、不推进完整周更检索时间，原内容与RoboCasa分组不变。

## 2026-09-18 — 官网论文覆盖第二批

新增RVT、RVT-2、3D Diffuser Actor、THE COLOSSEUM四篇全文级九节笔记与核验书目；在RLBench、CALVIN、COLOSSEUM补充27条原表结果及7个非空来源/协议分组，不新增数据集系列或网站功能。保留关键帧与轨迹执行、观测/训练预算、CALVIN时限、COLOSSEUM逐任务No/All与原文冲突；既有RoboCasa/RoboCasa365分组和原有论文、182条结果不变。仅本批内容回补，不推进完整周更检索检查点。

## 2026-09-18 — 官网反向检索与RoboCasa版本分离

内容维护批次：新增RoboCasa、RoboCasa365、RLDX-1、PRTS、GigaWorld-Policy、XPolicyLab和DP3共7篇深读，补充77条来源定位结果与29个协议赛道；为7篇补充有一手来源的书目信息。RoboCasa365成为独立数据集入口，旧Xiaomi365赛道ID和值不变；官网1.0.0/1.0.1、预训练/目标厨房、示范预算分别归档。RoboTwin单任务/联合与2,500clean/27,500mixed、RoboDojo过程得分/完整成功率、LIBERO/Plus/PRO分别记录。保留作者原表的冲突与负结果，不取最大值、不将官方成绩冒充本站复现。官网审计和未完成论文线索留可追溯队列；本批不等于穷尽收录，也不推进完整文献检索日期。既有正文、KEY RESULT、首发和105条旧结果值保持；发布前续审将一条误关联MECo-WAM的4D-WAM官网成绩退回身份/全文待核验队列。

## 2026-09-18 — 高频工具收口与稳定维护

加入本地 My Radar（论文、方向、基准、新闻分类关注）、Ctrl/Cmd+K 全局快捷搜索，以及 BibTeX/RIS/CSL-JSON/Markdown 单篇和批量导出。索引与工具按需加载，保留来源缺失提示、阅读状态和所有既有科学数据；不加入 RSS。此次功能收口后默认仅提高内容质量、覆盖率和稳定性，除非出现明确痛点或实际需求。

## 2026-09-18 — 可拖拽导航宽度

左侧导航加入鼠标/指针拖拽、双击或Enter复位、方向键微调和本地宽度记忆。桌面默认260px，可调244–380px并为正文保留至少400px；手机仍使用独立抽屉。导航标题与徽标不换行，修复小屏“具身智能周报”拥挤。加入真实HTTP拖拽、取消、边界、刷新恢复、存储禁用及窄屏回归；不修改论文、新闻或评测数据。

## 2026-09-18 — 具身智能周报

新增独立新闻页、每周精选、ISO周归档、类别/来源/关键词筛选、证据边界和原始来源、与论文双向关联、收录分布及12周未知覆盖标记。首批6条有限来源核验新闻，分布于W37/W38，检索状态partial。新闻不生成新论文或榜单结果；源码和每20条周报分片按需加载。周更保留所有既有职责并加入新闻独立检查点；完整测试后经PR正常发布。

## 2026-09-18 — 阅读工作台与证据可视化

增加独立阅读页、2–4篇来源摘录对比、真实变化中心、方向×数据集覆盖图、单协议图表、BibTeX/Markdown/CSV导出与阅读优先视觉层次。保持按需加载、现有论文/笔记/结果/首发锁不变；本机偏好不进入公开库。周更增加真实变更捕获，历史快照不伪造入库日期。

## 2026-09-18 — 运行维护与页面性能

新增每周/发布后的保守分支清理：精确已合并head、6小时窗口、备份和未合并保护、SHA条件删除与审计。新增main保护配置和只增不弱化安装器，权限不足必须明确报告。发表同步加入端点Accept、官方摘要页版本历史回退、限流/熔断、到期轮转与身份检查；来源健康加入时长预算和去片段去重。

首页改为轻量目录，搜索索引首次检索加载并进入Worker；详情与赛道内容哈希分片、单篇结果按需加载、有界缓存与请求超时。保留旧公开导出、首发日期、阅读记录与全部来源结果；增加数据预算、模拟万篇检索和分支安全回归。

## 2026-09-18 — 全库深入笔记与自检发布规则

合入其余28篇正文／报告笔记；两篇资料受限论文扩展为8节导读并明确限制（DMS作者供稿、VLAbot官方摘要），不认证为完整期刊正文。全库78条均有分节笔记，76条为正文／理论／报告范围。保留全部最早公开日期、KEY RESULT、发表状态与原66条结果；恢复39条原表结果，共14系列、29赛道、105条。新增全库笔记和逐篇榜单处理检查，周更改为来源自检、CI通过后正常合并并核实Pages，不绕过保护。

## 2026-09-18 — 深入笔记恢复批次

从固定保留提交恢复42篇分节原文笔记，保留当前main六篇更详细的动作/空间笔记及全部既有榜单结果。增加来源范围、解释性表格与原图定位展示；不把恢复操作计为全网检索或新版本核验。

## 2026-09-18 — 2026-09-18-action-models

第二批：深入重写 Diffusion Policy、ACT/ALOHA、FAST 三篇阅读笔记，补充算法步骤、训练部署差异、真实消融、量化结果与原图定位。新增 RoboMimic、Push-T、Franka Kitchen、ALOHA-Sim 四个数据集系列，7个协议、21条核验结果；明确区分checkpoint、示范来源、图像/状态、覆盖率/成功率。Diffusion Policy原文22初始化更正脚注与Kitchen示范数冲突均保留。

## 2026-09-18 — 2026-09-18-spatial-memory

第一批可验证增量：重写 PerAct、SpatialVLA、GR-1 深入笔记；新增 RLBench、SimplerEnv、CALVIN 三个数据集系列及六个独立协议，共18条来源定位结果。新增安全笔记表格、动态数据集导航，修复非百分比指标的详情显示。保留全部论文 ID、最早公开日期、KEY RESULT；不声明全库已深化或已完成本周检索。


## 2026-09-17 · V2 lifecycle, notes and evidence-scoped leaderboards

- Migrated all 78 existing paper IDs to individually editable `catalog/papers/`; preserved original first-public dates and every existing KEY RESULT. Added deterministic legacy export, compact search catalog and lazy per-paper details.
- Added arXiv revision / first-arXiv / formal-publication lifecycle records, direct DOI metadata synchronization, candidate review queues and separate note-verification versions. Recorded OpenVLA in CoRL 2024 proceedings and OpenVLA-OFT in RSS 2025; no acceptance dates guessed.
- Expanded six public reading notes (p001, p004, p021, p064, p069, p076). Older notes retain explicit legacy status; p069's v1 note is marked for v2 review.
- Added RoboTwin / RoboCasa / LIBERO Leaderboards: 8 protocol tracks, 27 source-located rows. Candidate detection and extraction are separate from ranked checked evidence. Heterogeneous comparison tables are unranked; no cross-protocol SOTA total.
- Added monthly-age source health rotation, quarterly review / old-note queues, strict source/build/result tests, bounded pagination and lazy timeline. KEY RESULT and the local reading storage key remain unchanged.
- New changes are proposed via a feature PR; no automatic main merge. See `maintenance/audits/migrations/v2-validation.md` for completed checks and remaining verification boundaries.

# Changelog

## 2026-09-17 — 关键文献补充与 ISO 周检索

- 增补 32 篇关键文献（p047–p078），合计 78 篇；原有 46 条记录和稳定 ID 未修改。
- 覆盖语言条件控制前驱、通用策略、VLA、动作生成、空间表征、数据/基准与世界动作模型；关键文献为编辑精选，不是影响力或引用量排行榜。
- 新增首发年份与 ISO 周次筛选、可切换的周/月时间线、周范围详情与 CSV 字段；收录批次保持独立口径。
- 只精确到月份或日期未知的记录不推算周数，单独显示；使用 UTC 计算以避免浏览器时区改变周归属。
- 新增日期模块和日期回归测试；发布制品加入 dates.js。
- 本次为历史关键文献定向补充，不是 9 月全量检索；不推进 maintenance/state/state.json 的周更检查点。
- 文献清单和证据边界见 maintenance/docs/landmarks-2026-09.md；周检索维护说明见 maintenance/docs/week-search.md。
- 周日定时维护调整为人工审核流程：自动任务只创建 `weekly-update-YYYY-MM-DD` 分支和 PR，不直接修改 `main`，不自动合并；维护者审核后手动合并。交互式明确要求的即时更新仍可在完整验证后直接 fast-forward 到 `main`。

## 2026-09-17 — 独立仓库迁移

- 将既有 VLA Radar 站点迁入独立仓库，保留原界面、检索、筛选和本地阅读逻辑。
- 已从固定公开快照导入首批 46 篇记录；原始文件哈希、数据字节一致性、公开结构、去重和 JavaScript 语法校验通过。具体记录见 maintenance/audits/migrations/migration.json。迁移不代表重新核验论文。
- 修正仓库和数据编辑入口；新增 AGENTS.md、MAINTENANCE.md、检索检查点、去重校验和 Pages 发布流程。
- 原主页仓库当前文件树已恢复到迁移前的主页状态；与添加文献站之前相比，文件差异为零，正常提交历史保留。
- 已设置每周日早晨约 08:00（Asia/Singapore，UTC+8）的文献维护任务，首次为 2026-09-20。首轮回补 2026-09-01 起的公开成果；截至本次迁移尚未执行该轮检索。后续运行依赖可用的检索工具与 GitHub 授权，任务结果必须区分新增、修订和未完成项。
- 本次迁移时新仓库尚未启用 Pages。请在 Settings → Pages → Source 选择 GitHub Actions，然后手动运行 Validate and deploy VLA Radar。代码迁移及校验通过不等于网站已经发布。

后续周更应在本文件新增日期分节，记录新增/修订 ID、数量及公开核验范围。不要重写已有历史，也不要写入私人研究内容。
