# VLA-Radar

面向机器人学习的中文文献库。每篇笔记都提供可回查的原始来源，重点说明模型如何工作、实验条件和结论的适用范围。

[浏览文献库](https://invoidstar.github.io/VLA-Radar/) · [论文精读](https://invoidstar.github.io/VLA-Radar/?view=close-reading) · [Benchmark 排行榜](https://invoidstar.github.io/VLA-Radar/?view=leaderboards)

## 2026 年 12 月 23 日收录情况

| 内容 | 数量 | 统计口径 |
| --- | ---: | --- |
| 论文与笔记 | 220 | 按论文去重，保留版本和首发日期 |
| 精读 | 11 | 1,404 个段落、公式、图表与算法定位单元 |
| 成功率主榜 | 8 | 每个数据集保留一项论文主评测 |
| 论文主榜成绩 | 111 | 只收录作者直接报告的主模型总体成功率 |
| 官网提交 | 147 | RoboTwin 39 条，RoboDojo 仿真与 Agent 共 94 条、真机 14 条，含不排位提交 |

**Physical Intelligence 系列精读**　[π0](https://invoidstar.github.io/VLA-Radar/close-reading/p066/) · [FAST](https://invoidstar.github.io/VLA-Radar/close-reading/p067/) · [π0.5](https://invoidstar.github.io/VLA-Radar/close-reading/p072/) · [π*0.6](https://invoidstar.github.io/VLA-Radar/close-reading/p075/) · [π0.7](https://invoidstar.github.io/VLA-Radar/close-reading/p219/) · [π1](https://invoidstar.github.io/VLA-Radar/close-reading/p220/)。π1 采用官方报告的逐页索引。π0.5 的图 1 也按 PDF 页码定位。

[RoboTwin](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=RoboTwin) 按训练示范 C（Clean）与 C+R（Clean 加 Random）筛选，在模型旁标注深度输入。可另选测试环境和 50 个任务。[RoboDojo](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=RoboDojo) 分仿真、真机、Agent、泛化和逐任务。官网 Score 与 SR 分开排序，未排位提交单列。切到「论文 SR」可回查原文对照。

[LeanWAM](https://invoidstar.github.io/VLA-Radar/close-reading/p155/) 与 [TurboVLA](https://invoidstar.github.io/VLA-Radar/close-reading/p027/) 已补齐逐段精读，含附录、16 个编号公式、1 个算法、15 幅图与 26 张表。试读 [LeanWAM 表 7](https://invoidstar.github.io/VLA-Radar/close-reading/p155/#TAB7) 或 [TurboVLA 算法 1](https://invoidstar.github.io/VLA-Radar/close-reading/p027/#P069)。

成功率主榜覆盖 LIBERO、RoboTwin、RoboDojo、RoboCasa、SimplerEnv、RLBench、LIBERO-Plus 和 LIBERO-PRO。[主榜名单](catalog/sr-leaderboards.json)按库内采用情况和同口径完整成绩的可用性筛选。默认展示前 10 条。支持团队检索、方法类型筛选、参数量散点图、双模型比较和 SVG、CSV 导出。点选模型可查看训练条件和原始来源。

新增 [La-JEPA](https://invoidstar.github.io/VLA-Radar/close-reading/p218/) 和 [Fast-VLA](https://invoidstar.github.io/VLA-Radar/close-reading/p136/) 精读。选中中文批注即可高亮英文原段，点击原文编号可反查批注。

此前[逐篇核对 173 篇优先候选](maintenance/audits/discovery/priority-review-20261222.md)，新增 28 篇完整笔记，覆盖记忆、鲁棒性、动作生成与跨本体训练等方向。另有 143 篇专题参考和 2 篇范围外记录。相关评测资料保留在来源档案中。

此前在 [917 条候选复筛](maintenance/audits/discovery/candidate-review-20261222.md) 中补录 21 篇论文、104 条评测赛道与 333 行结果。另附逐条筛选依据与原文定位。

同日第一批新增 WAMology、SwiftWAM、DirectAct、GoWAM、Web-VLA、LIBERO-Belt、AlignVLA、MiDiVLA 和 Gaia-VLA。详见[变更记录](CHANGELOG.md)和[检索审计](maintenance/audits/discovery/discovery-2026-11-18-2026-12-22-final.json)。候选论文不计入收录量。

[研究地图](https://invoidstar.github.io/VLA-Radar/?view=coverage)将研究方向与评测来源合并。默认展示 8 个研究方向和 8 个常用基准。点行名浏览方向文献，点交叉格查看对应评测的论文。

## 阅读和核验

- 在文献库搜索中英文标题、方法、团队或结果。按首发时间、方向、出处及阅读状态筛选。收藏与进度保存在当前浏览器，请自行导出备份。
- [TurboVLA](https://invoidstar.github.io/VLA-Radar/close-reading/p027/)、[SLA](https://invoidstar.github.io/VLA-Radar/close-reading/p148/) 和 [LeanWAM](https://invoidstar.github.io/VLA-Radar/close-reading/p155/) 可在站内对照阅读 arXiv 原文和中文批注。原文在打开时从 arXiv 读取，网络受限时可单独查看批注。
- 论文主榜按作者提供的总体 SR 排序，同分并列。未报告总值时不补算，消融、训练配置、引用基线和其他子集不单独建榜。

## 按需维护

GPT 在收到请求后整理论文和笔记、制作指定论文的精读、更新这些论文相关的榜单。仓库保留校验、构建和发布流程。参见[维护说明](MAINTENANCE.md)、[内容标准](maintenance/policies/content-standard.md)和[发布要求](maintenance/policies/publishing-policy.md)。

本地预览需 Python 和 Node.js。在仓库根目录执行以下命令，打开 [本地页面](http://localhost:8000/)。

```sh
python scripts/build/build_catalog.py
python scripts/validate/validate_all.py
python scripts/build/stage_site.py --output _site
python -m http.server 8000 --directory _site --bind 127.0.0.1
```
