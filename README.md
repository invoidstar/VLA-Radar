# VLA-Radar

<p align="center">
  <img src="assets/readme/vla-radar-hero.svg" alt="VLA-Radar：面向 VLA、WAM 与机器人基础模型的研究雷达">
</p>

<p align="center">
  <strong>从论文发现、深度阅读，到 Benchmark 对齐、结果比较与证据追溯。</strong>
</p>

<p align="center">
  <a href="https://invoidstar.github.io/VLA-Radar/"><strong>🌐 在线访问</strong></a>
  ·
  <a href="https://github.com/invoidstar/VLA-Radar/actions/workflows/site.yml">构建状态</a>
  ·
  <a href="CHANGELOG.md">更新记录</a>
</p>

<p align="center">
  <img alt="VLA-Radar CI" src="https://github.com/invoidstar/VLA-Radar/actions/workflows/site.yml/badge.svg">
  <img alt="Version" src="https://img.shields.io/badge/VLA--Radar-V3.1-5964a8">
  <img alt="Privacy" src="https://img.shields.io/badge/阅读数据-仅保存在本地-6d8b73">
</p>

---

## 项目简介

**VLA-Radar** 是一个面向 **Vision-Language-Action、World Action Model 与机器人基础模型** 的开放研究雷达。

它希望解决的不只是“有哪些论文”，而是进一步回答：

- 这篇工作真正做了什么？
- 它和已有方法相比改变了什么？
- 实验结果是在什么评测条件下得到的？
- 不同论文中的结果是否真的可以直接比较？
- 一个结论最终能否回到原始论文、表格与证据来源？

因此，VLA-Radar 将 **文献阅读、Benchmark、结果证据与研究工作流** 放在同一个网站中持续维护。

---

## 核心能力

<p align="center">
  <img src="assets/readme/vla-radar-overview.svg" alt="VLA-Radar 核心能力概览：论文发现、证据对齐与研究工作台">
</p>

### 📚 论文发现与深度阅读

持续整理 VLA / WAM / 机器人基础模型相关研究，并提供：

- 文献库与研究方向
- 论文时间线
- 深度阅读笔记
- 发表与版本更新追踪
- 官方项目主页与开源代码入口
- 具身智能周报

### 📖 论文精读 · Paper Deep Reading（V3.1）

逐段精读已覆盖 [SLA](https://invoidstar.github.io/VLA-Radar/close-reading/p148/)、[LeanWAM](https://invoidstar.github.io/VLA-Radar/close-reading/p155/) 和 [TurboVLA](https://invoidstar.github.io/VLA-Radar/close-reading/p027/)。后两篇分别提供 12 和 11 个精选段落、图表及原文定位。

独立于现有 156 篇论文的深度笔记，新增**来源定位、论证结构与逐段批判性阅读**模块。

- [SLA（p148）逐段论文精读](https://invoidstar.github.io/VLA-Radar/close-reading/p148/)：按照上传的阅读示例保留 **101 个原稿段落、16 张表与 6 幅图** 的原始位置和逐段中文论证批注。
- 每个单元包含英文技术关键词、中文逻辑导读、段落功能、论证技巧/局限、原始 PDF 页码；关键实验表直接关联既有 Benchmark 评测赛道。
- **官方原文 PDF 同屏阅读**：桌面端显示原稿与中文批注，每个段落或图表可直接定位 PDF 页码；保留官方站点新标签阅读入口，网络或嵌入限制时也能直接打开。
- 可切换五色高亮、章节、搜索、中文专注模式与批注显示；提供移动端单栏、打印和阅读进度。
- **公开版不镜像英文论文全文、逐段全文译文、原稿截图或完整 PDF。** 原稿段落/图表通过官方 PDF 链接定位阅读。只有明确得到相应再分发许可的素材，才可在后续版本考虑全文呈现。
- 每篇论文的精读数据与样式、渲染脚本分离，只在打开精读阅读器时载入；不会拖慢文献库首页或改变原有本地阅读记录。

结构规范、版权门禁与扩展流程参见 [精读维护文档](maintenance/docs/close-reading.md)。本功能是精选论文的深度阅读层，不自动将所有收录论文升级成全文译注。

### 📊 Benchmark 与证据对齐

VLA-Radar 不将不同评测条件下的数字简单堆成一个总榜。

默认按照：

```text
Benchmark
    ↓
Evaluation Setting
    ↓
Result Report
```

组织结果。

其中 **Evaluation Setting 只由评测协议决定**。训练数据、训练 recipe、base model 和来源论文保留在结果中展示，但不会因此人为拆成新的 Setting。

这样可以在保留差异的同时，更清楚地判断：

> **这些数字究竟是不是在回答同一个评测问题。**

### 🧭 Benchmark 搜索与分类

当前 Benchmark 支持：

- 关键词搜索
- Focus 分类
- Simulation / Real Robot / Mixed 环境筛选
- Long-horizon、Memory、Tactile、Robustness / OOD、Latency / Efficiency 等标签组合

帮助快速找到真正关心的评测方向。

### 🛠 研究工作台

网站同时提供：

- 论文对比
- Benchmark 结果分析
- 引用与 CSV 导出
- 更新中心
- Evidence Coverage
- My Radar
- 本地阅读记录

其中收藏、阅读状态与个人筛选偏好只保存在浏览器本地，不上传到公共仓库。

---

**2026-11-13 SLA 逐段原文双栏恢复**：SLA 精读页新增在浏览器本机导入 `SLA_Bilingual_Annotated_Full.html` 的选项，把 101 个原文段落、16 张表与 6 幅图按原始 ID 与右侧论证批注逐条并排显示；左侧显示用户自己加载的英文原文、学术意译和图表。无需再靠 PDF 翻页比对。未导入时仍可查看官方 arXiv HTML（支持新标签后备）；公开仓库不保存/分发版权受限全文，原版 PDF 引用保留。

**2026-11-12 P1 定向维护**：新增 NVIDIA GR00T 2、Google DeepMind Gemini Robotics 2.5、北京市具身智能行动方案及智元 GO-3 Preview 四条有准确一手出处的中英文资讯；8 篇新候选文献已保留原始 arXiv 身份与待精读状态，不以摘要冒充已审原表。RoboDojo 官方站 2026-11-03 页面显示 Sim/Real 66/14 条，本项目继续保留完整源 Git SHA 固定的 57/11 条正式快照，榜单旁单独提示最新在线数量及来源链接；官方机器可读 JSON 已定位，仍需完整可下载的原始数据才能替换旧快照。p015/p030/p042 正式出版社 DOI 和 SLA 101 段独立原文页码比对均未完成；论文及新闻的完整发现 checkpoint 仍为 2026-10-04（partial），不夸大成功。\n\n**2026-11-11 专项补齐**：新增 **Zeva（p150，arXiv 2608.30880v2）**，完成14节正文/方法/消融阅读，核对 RoboCasa365-Atomic5、ChemLab-Evo 真实操作、BIT/PIM 消融及固定场景多次尝试，共增加7条原表评测轨道与31条作者/引用基线报告。全部实验结果以各自论文协议保存，不等于官方公共 Benchmark 统一排名；ChemLab-Evo 单篇真机案例和内部消融不挤占主方法目录。已发布的冻结策略权重不等于完整跨尝试 PIM 进化成绩。RoboDojo 官网截至11月3日显示66条仿真/14条真机模型，GitHub可固定SHA的镜像仍为57/11条；新官网成绩仅作为**来源未固定的审计线索**，不替换旧正式快照。另新增一条松下T-Rex触觉操作研究官方新闻（厂商自报，不是独立验证），V3.1精读SLA完成结构与版权边界检查。四渠道完整论文发现与中英文新闻覆盖依然是 `partial`，完整成功检查点均保持2026-10-04。\n\n**2026-11-13 P1 原文深读入库**：新增 **How Much of Your VLA is kNN（p151，arXiv 2611.13160v1）**，11节一手原文读解、作者 LeRobot 公开实现与复现入口、3个严格分隔的实验协议和20条来源可追溯报告。作者原表：多模态kNN在标准LIBERO（40任务×50回合）91.7% SR、固定420种LIBERO-Plus扰动上82.4%；LAC-key变体93.0/81.7，但其线性投影经过训练。原文Table3语言、视觉编码、演示库预算和最近邻数消融均已单独保存；超参调优使用官方初态40–49，并提供0–39未调参91.6%对照。全部结果为作者实验，不能作为本站复现。四来源完整发现与中英文新闻搜索仍保持 `partial`，正式检查点不前移；RoboDojo无可信完整新快照前继续保留原有数据。

**2026-11-13 P1 文献正文与结果持续维护**：新增 **APS-VLA（p152，arXiv 2611.13030v1）** 与 **RAGu（p153，arXiv 2611.10894v1）**，两篇各含13节来源核验的中文机制、消融和局限阅读，合计11条明确协议、33条原文结果。APS-VLA 区分 OpenVLA-OFT 512/256/128/64 token 的成功率与模型推理时延，π0.5 和 XR-1 在 RoboCasa365 上的三个任务类别，未来视觉监督的独立消融，以及五项真机实验；骨干冻结但DIE仍需训练，作者代码声明录用后发布，不标为已公开。RAGu 分别记录 RoboLab 原表**三任务**、RoboCasa GR-1 预训练/微调两种策略、Franka 五项真机的平均值，保留个别任务退化，不能与 RoboDojo 官方榜或 RoboCasa365 完整榜直接混排。新加入的 RoboLab、APS Real、RAGu Real 均作为论文案例登记；ActPrune 原始身份已核查，仍留待全文实验核验。RoboDojo 官网更新数据维持 Sim/Real 66/14，固定完整快照仍为57/11；论文与新闻的完整检索检查点仍为2026-10-04。

**2026-11-13 P1 新一轮原文核验与新闻补录**：新增 **ActPrune（p154，最新arXiv 2611.08827v2，11月11日更新）**，14节方法、相机运动补偿、消融、失效边界与真实实验深读，并按10条实验协议保存40条原始论文核验结果（原表记录仍绑定首次v1，已对照最新v2）。保留OpenVLA-OFT的LIBERO25%保留比例96.1% SR、1.61× policy speedup，与π0.5仅91.8% SR、1.03× speedup的差异；原作者VLABench十任务及Franka四任务均显示明显成功率退化。此方法依赖标定相机、手腕RGBD和执行动作先验，无法当作纯RGB、完全无代价的普适剪枝；未确认官方完整开源代码，且作者本地机器人策略仍具有DROID预训练和真机LoRA后训练。新增智元 **WITA-OMNI** 交互模型官方2026-10-30首次客户部署事件，区别于同场GO-3 Preview和11月后续媒体转述；没有把官方宣称的多模态交互榜单成绩并入机器人动作Benchmark。论文发现与中英文新闻仍是`partial`，完整检查点保持2026-10-04；RoboDojo实时66/14与正式SHA固定57/11仍分开展示。

**2026-11-14 RoboDojo 官方榜单快照**：从 RoboDojo Benchmark Committee 官方机器可读 JSON 成功获取完整66条 Sim和14条 Real 模型结果，原始字节以SHA-256及仓库Git blob/commit双重来源固定；复核了原有57/11模型身份及各分项结果，除 OpenWAM-α Piper X SR 原记录13.30和新源13.33的精度差异，其余一致。新官网Sim源数组末尾有未排序的新增条目，本站依据官方总分重新排序；12条新模型不因 Preview 或名称相似而自动关联论文。模拟榜单和真机榜单独立，Score/SR维度独立。**此官方快照属于Benchmark源记录，不增加文库论文数或作者论文原表成绩。** 四路完整发现和双语新闻仍为partial，不推进2026-10-04完整检查点。

## 当前覆盖

| 内容 | 当前规模 |
|---|---:|
| 论文 | **156** |
| Benchmark 与论文实验类别（合计） | **56** |
| Evaluation Setting（协议与实验合计） | **205** |
| 主方法比较结果记录 | **751** |
| 对外已核验结果记录（含论文实验及重复引用） | **1107** |
| 原始核验结果（含消融实验） | **1382** |

Benchmark Registry 现登记 **27 个公共 Benchmark 与 29 个论文专属实验/真机案例**（其中 ChemLab-Evo 是单篇论文真实机器人案例，保留原表但不独立进入主方法导航）；主方法比较默认隐藏论文内部预算扫描和同分重复引用，完整原始报告可一键查看。

**核心基准官方快照（独立于论文报告）**：RoboTwin 2.0 27个官方模型（源更新2026-10-21，新增CloudRobo-WM、MWA-Phoenix）；RoboDojo-Sim 66个模型、RoboDojo-Real 14个模型（官方原始数据更新2026-11-03，原字节固定并经来源核验）。官方模型提交不代表存在独立全文论文，Score和SR分开，源 Git 修订版固定。三篇新完成全文深读与原表结果核对的论文：**ViGAR (p131)、PatchWAM (p132)、ME-Dex 1.0 (p133)**。各自在官方RoboTwin受控快照中建立版本对应；PatchWAM的全数据96.12%与Clean-only79.14%使用不同训练预算，不能互换；ME-Dex论文四舍五入分数与官网高精度分数仍各保留原始出处。COAP / Embodied Turing Machines（p134）、PhysEvo（p135）和 Fast-VLA（p136）均已完成全文深读；Fast-VLA 的 RoboTwin Clean/Randomized、标准 LIBERO 与 LIBERO-Plus 结果分轨保存，推理时延和在线内存不与成功率混合。TurboVLA（p027）已完成arXiv v3深读，新增LIBERO 0.2B与RoboTwin 0.4B混合示范的独立结果轨道，同时保留v2历史原表；SeeR-VLA（p011）完成v2全文修订与RoboCasa/Franka分协议回补。两篇均已复核公开资源及版本差异。COAP / PhysEvo 的 RoboDojo 成功率/进度分仍为**论文作者自报**，依照各自评测口径留档，不编造成官网模型提交。PhysicalRSI、Awomo-0.5，以及 Simate-beta、Rex-M1 Preview、Liber-0 Lite 的官方项目/推理适配器来源均记录清楚，但这些预览模型暂时没有可核实的独立完整论文；Liber-0 Preview 仍只有官方提交记录，因此没有伪造论文 ID。2026-10-26进一步完成**FocusVLA（p137）**与**Ropedia W0（p138）**原文深读：前者的RoboTwin 50任务和Piper真机作为两个独立论文表格协议存档；后者仅把FastWAM采用W0初始化后的LIBERO-Plus成功率作为下游结果，不将视频预测PSNR当作动作成功率。新加坡制造业具身智能赛事和HoloMotion SuperMimic更新按一手发布时间加入新闻，比赛未来决赛及作者自报数字明确标示证据边界。VLA-InfoEntropy（p042）补充作者实验室ICME 2026收录证据，IEEE出版日期与DOI仍待核验。**完整四渠道发现与中英文新闻搜索检查点依旧停留在2026-10-04；本次有真实增量，但不将partial写成complete。**2026-10-26第二轮补齐**Echo（p139）、Progress Probes P²（p140）、FastHarness（p141）**的正文级深读和来源定位：Echo真实机器人5任务0–10完成分数、P²的VLABench故障检测AUROC、FastHarness仅四项RoboDojo仿真任务SR分别存入论文表格/案例层级；均为作者报告，与公共42任务官方榜不可混排。**OnEvoMemory（p015）**获得ECCV 2026 EMR Workshop官方Poster录用证据，非主会录用亦未确认归档出版。10月13日Google DeepMind Gemini 4 Argon机器人应用有官方来源补录；其ERQA数值不是机器人成功率。四来源及中英文全窗口覆盖继续按partial审计，并保留出版社正式DOI候选。**2026-10-26第三轮原始文献回补**：新增**Token-World（p142）**、**PaceVLA（p143）**与**SPAR（p144）**，三篇均含10节正文级阅读与明确原表定位。Token-World的特征/动作余弦是连续相似度而非机器人SR；PaceVLA按RoboCasa/LIBERO/ALLEX真机保存成功率、保留RoboCasa PnP退化的负面结果并把墙钟/吞吐与SR分离；SPAR标准LIBERO与LIBERO-Plus的剪枝前后及RL恢复轨道相互独立。原作者报告不等于本站复现，作者Token-World仓库仍只有代码将发布的占位说明，因此不标为已开源可执行实现。10月19日工信部人形机器人发布会经中文工信部与英文国新办一手证据交叉核验：当时的全年10万台为预测，非已实现产量；拟发布产业标准亦不作为正式上线。论文与新闻的全范围多来源检索仍为**partial**，不会因为这批实际补录而虚报已完成。**2026-10-27进一步完成GeoMem-VLA（p145）、VLA-Δ（p146）、SimPT（p147）全文深读及17条原表结果回补**：GeoMem几何记忆消融的LIBERO/RoboTwin、VLA-Δ物理状态转换预训练的双基准成绩、SimPT七任务专家恢复率与独立策略成功率均严格分轨。保留SimPT FlowPRO在Progress Graph数据下由76.07%降为71.86%的负面结果，七任务论文协议不冒充RoboTwin官方50任务榜；GeoMem公开20k-step教程不等于论文完整训练。10月26日智元G2 Max发布按公司预告和当日报道归档，硬件性能数字仍为厂商声明。三篇出版社正式论文集DOI未核实，完整四来源及中英文全日期检索继续按partial保留。所有 canonical 核验记录保留，以上规模会随维护与核验更新。

**2026-11-11 论文及RoboDojo专项**：完成 SLA（p148，arXiv 2611.08373v1）与 PyRUA-Lean（p149，arXiv 2610.01939v2）全文、方法、负面实验及原表核验；新增15条严格区分协议的论文报告轨道和28条结果记录。SLA 的RoboDojo-Real与作者本地RoboDojo-Sim分开，Score与SR分开；PyRUA-Lean原论文作者本地评测和后续正式评测团队报告不合并取最优值。RoboDojo前列 VPP2（p125）和 InternW0-Δ（p126）已经在库；EmbodiedEvo、Preview-only Agent及模型卡缺完整原文/版本映射的项目保留待核验，不虚构已阅读论文或独立论文榜单成绩。详情见 `maintenance/audits/benchmark/robodojo-top-model-paper-identity-20261111.json`，完整四渠道论文发现和双语新闻搜索仍按部分完成记录。

VLA-Radar 关注的不只是收录数量，更强调：

> **每一条结果都尽可能保留评测条件、来源论文与原始证据。**

---

## 证据原则

VLA-Radar 在整理结果时遵循几个基本原则：

**先看协议，再看排名。**  
任务集合、评测条件或指标不同的结果，不会被强行合并成统一排名。

**缺失值不是 0。**  
论文没有报告的数据保持缺失，不进行猜测或补值。

**同一个方法可以有多条结果。**  
不同论文、不同训练数据或不同 recipe 报告出的结果都会被保留，而不是只选择最高分。

**结果可以回到来源。**  
尽量保留来源论文、表格 / 章节定位、版本与核验信息。

**资源链接和证据来源分开。**  
项目主页与代码仓库只收录可确认的作者 / 官方资源；它们用于访问项目，不替代论文原文、表格和实验依据。

**结构校验不等于科学结论验证。**  
CI 可以保证数据结构和网站一致性，但论文中的科学结论仍以原始来源为准。

---

## V3.0

V3.0 标志着 VLA-Radar 从一个论文阅读网站，进一步发展为一个相对完整的 **VLA Research Radar**。

目前主要的信息链路已经稳定：

```text
发现论文
  ↓
理解工作
  ↓
找到 Benchmark
  ↓
对齐 Evaluation Setting
  ↓
比较 Result Report
  ↓
追溯原始 Evidence
```

项目现已进入稳定维护阶段。截至2026-10-27新增多批次原文级深读，保持分指标论文案例协议和有日期证据的具身智能新闻；此前亦完成来源可追溯的版本修订、RoboTwin官方27模型快照与10月新闻，完整论文发现与新闻检索的多来源覆盖仍按真实partial状态记录，不把局部收录冒充全部扫描完成。后续默认不再为了增加功能而增加功能，而是持续提高：

- 文献覆盖率
- 阅读与总结质量
- Benchmark 与结果完整性
- 证据可追溯性
- 周更稳定性

---

## 访问

🌐 **在线网站**

https://invoidstar.github.io/VLA-Radar/

📦 **GitHub**

https://github.com/invoidstar/VLA-Radar

---

## 说明

VLA-Radar 是一个独立的研究阅读与证据整理项目，并非任何 Benchmark 的官方排行榜。

网站中的跨论文结果仍可能受到训练数据、模型规模、计算预算、checkpoint 与实现细节等因素影响。即使 Evaluation Setting 已对齐，也不代表所有训练条件完全公平。

项目仅使用公开研究资料；无法可靠确认的信息保持未知，不进行猜测。

---

<p align="center">
  <strong>READ PAPERS. FOLLOW EVIDENCE.</strong>
</p>
