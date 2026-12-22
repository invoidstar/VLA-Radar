# VLA-Radar

面向机器人学习的中文文献库。每篇笔记都提供可回查的原始来源，重点说明模型如何工作、实验条件和结论的适用范围。

[浏览文献库](https://invoidstar.github.io/VLA-Radar/) · [论文精读](https://invoidstar.github.io/VLA-Radar/?view=close-reading) · [Benchmark 排行榜](https://invoidstar.github.io/VLA-Radar/?view=leaderboards)

## 2026 年 12 月 22 日收录情况

| 内容 | 数量 | 统计口径 |
| --- | ---: | --- |
| 论文与笔记 | 218 | 按论文去重，保留版本和首发日期 |
| 精读 | 5 | 588 个段落、公式、图表与算法定位单元 |
| 评测条件 | 396 | 公开榜单由 607 条展示赛道归组，目录保留 691 条来源赛道 |
| 结果 | 2,286 | 公开榜单展示行。目录共 2,706 条来源记录，其中 1 条已被修订替代 |

[LeanWAM](https://invoidstar.github.io/VLA-Radar/close-reading/p155/) 与 [TurboVLA](https://invoidstar.github.io/VLA-Radar/close-reading/p027/) 已补齐逐段精读，含附录、16 个编号公式、1 个算法、15 幅图与 26 张表。试读 [LeanWAM 表 7](https://invoidstar.github.io/VLA-Radar/close-reading/p155/#TAB7) 或 [TurboVLA 算法 1](https://invoidstar.github.io/VLA-Radar/close-reading/p027/#P069)。

榜单在同一评测条件内提供成绩对照、分布和两两比较。对照图显示当前排序中前 10 条有值记录，分布图统计筛选后全部有效报告。两两比较显示 A 减 B 的原始差值，百分比之差以百分点表示。图表可保存为 SVG，完整筛选结果可导出 CSV。

新增 [La-JEPA](https://invoidstar.github.io/VLA-Radar/close-reading/p218/) 和 [Fast-VLA](https://invoidstar.github.io/VLA-Radar/close-reading/p136/) 精读。选中中文批注即可高亮英文原段，点击原文编号可反查批注。

此前[逐篇核对 173 篇优先候选](maintenance/audits/discovery/priority-review-20261222.md)，新增 28 篇完整笔记，覆盖记忆、鲁棒性、动作生成与跨本体训练等方向。另有 143 篇专题参考和 2 篇范围外记录。公开榜单新增 113 条赛道和 662 行数据。

此前在 [917 条候选复筛](maintenance/audits/discovery/candidate-review-20261222.md) 中补录 21 篇论文、104 条评测赛道与 333 行结果。另附逐条筛选依据与原文定位。

同日第一批新增 WAMology、SwiftWAM、DirectAct、GoWAM、Web-VLA、LIBERO-Belt、AlignVLA、MiDiVLA 和 Gaia-VLA。详见[变更记录](CHANGELOG.md)和[检索审计](maintenance/audits/discovery/discovery-2026-11-18-2026-12-22-final.json)。候选论文不计入收录量。

## 阅读和核验

- 在文献库搜索中英文标题、方法、团队或结果。按首发时间、方向、出处及阅读状态筛选。收藏与进度保存在当前浏览器，请自行导出备份。
- [TurboVLA](https://invoidstar.github.io/VLA-Radar/close-reading/p027/)、[SLA](https://invoidstar.github.io/VLA-Radar/close-reading/p148/) 和 [LeanWAM](https://invoidstar.github.io/VLA-Radar/close-reading/p155/) 可在站内对照阅读 arXiv 原文和中文批注。原文在打开时从 arXiv 读取，网络受限时可单独查看批注。
- Benchmark 按评测条件展示。作者实验、转引基线和官方提交分别注明，缺失值不按零分处理。不同协议之间不做总排名，原表记录不代表独立复现。

## 按需维护

GPT 在收到请求后整理论文和笔记、制作指定论文的精读、更新这些论文相关的榜单。仓库保留校验、构建和发布流程。参见[维护说明](MAINTENANCE.md)、[内容标准](maintenance/policies/content-standard.md)和[发布要求](maintenance/policies/publishing-policy.md)。

本地预览需 Python 和 Node.js。在仓库根目录执行以下命令，打开 [本地页面](http://localhost:8000/)。

```sh
python scripts/build/build_catalog.py
python scripts/validate/validate_all.py
python scripts/build/stage_site.py --output _site
python -m http.server 8000 --directory _site --bind 127.0.0.1
```
