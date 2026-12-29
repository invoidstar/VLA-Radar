<div align="center">
  <a href="https://invoidstar.github.io/VLA-Radar/"><img src="assets/readme/library.svg" width="100%" alt="VLA Radar · 机器人学习的论文、笔记与评测"></a>
  <h3>读懂机器人策略，也看清它在什么条件下有效。</h3>
  <p>
    <strong><a href="https://invoidstar.github.io/VLA-Radar/">进入 VLA Radar</a></strong>　·　
    <a href="https://invoidstar.github.io/VLA-Radar/?view=papers&amp;resource=code">开源论文</a>　·　
    <a href="https://invoidstar.github.io/VLA-Radar/?view=close-reading">论文精读</a>　·　
    <a href="https://invoidstar.github.io/VLA-Radar/?view=leaderboards">Benchmark</a>　·　
    <a href="https://invoidstar.github.io/VLA-Radar/?view=coverage">研究地图</a>
  </p>
</div>

## VLA Radar

**VLA Radar 是一个面向机器人学习研究者的中文文献库。** 我们关注视觉语言动作模型（VLA）、世界动作模型（WAM）和机器人基础模型，整理每项工作解决的问题、使用的数据、模型设计和评测结果。

想复现实验时，可以从公开实现和权重入手。想判断两篇论文的分数能否直接比较时，可以回到原文，核对它们使用的任务、示范和输入模态。

| 研究问题 | 在站内怎样查看 |
| --- | --- |
| 哪些方法可以动手试？ | 在[文献库](https://invoidstar.github.io/VLA-Radar/?view=papers&resource=code)选「只看开源代码」。深绿色边框标出有公开实现的论文，复现卡分别给出代码、权重、训练与评测入口。 |
| 每月有哪些新论文？ | 在[文献统计](https://invoidstar.github.io/VLA-Radar/?analysis=1)中选择年份。月柱按首次公开日期统计，深色部分为已开源代码。点击月份查看当月论文，点击研究方向查看全库该方向的论文。 |
| 论文最关键的证据在哪里？ | 打开[精读](https://invoidstar.github.io/VLA-Radar/?view=close-reading)，对照原文和中文批注，逐段查看公式、图表、算法及对照实验。 |
| 方法的优势集中在哪些任务？ | 在[排行榜](https://invoidstar.github.io/VLA-Radar/?view=leaderboards)按分项降序，选两个模型看差值。点击模型可查单位、参数量、额外输入和结果来源。 |
| 一个方向常用哪些评测？ | 在[研究地图](https://invoidstar.github.io/VLA-Radar/?view=coverage)选择方向和数据集，查看相关论文，再加入[论文对比](https://invoidstar.github.io/VLA-Radar/?view=compare)。 |

## 从原文出发

- **训练与推理**　从 [π0](https://invoidstar.github.io/VLA-Radar/close-reading/p066/)、[FAST](https://invoidstar.github.io/VLA-Radar/close-reading/p067/) 到 [π0.5](https://invoidstar.github.io/VLA-Radar/close-reading/p072/)、[π*0.6](https://invoidstar.github.io/VLA-Radar/close-reading/p075/)、[π0.7](https://invoidstar.github.io/VLA-Radar/close-reading/p219/) 和 [π1](https://invoidstar.github.io/VLA-Radar/close-reading/p220/)，对照 Physical Intelligence 系列对动作表示和长程任务的处理。试读 [π1 图 7](https://invoidstar.github.io/VLA-Radar/close-reading/p220/#FIG7)，查看吞吐量与自主操作时长的测量方式。
- **模型效率**　对照 [LeanWAM 表 7](https://invoidstar.github.io/VLA-Radar/close-reading/p155/#TAB7)、[TurboVLA 算法 1](https://invoidstar.github.io/VLA-Radar/close-reading/p027/#P069) 与 [Fast-VLA](https://invoidstar.github.io/VLA-Radar/close-reading/p136/)，区分训练开销、推理延迟与任务成功率。
- **表征学习**　从 [La-JEPA](https://invoidstar.github.io/VLA-Radar/close-reading/p218/) 和 [SLA](https://invoidstar.github.io/VLA-Radar/close-reading/p148/) 的方法与实验入手，查看作者如何验证表征对动作预测的影响。

## 如何读榜

[LIBERO](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=LIBERO)、[RoboTwin](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=RoboTwin)、[RoboDojo](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=RoboDojo)、RoboCasa、SimplerEnv、RLBench、LIBERO-Plus 和 LIBERO-PRO 各保留一个论文成功率主榜。官网提交与论文报告分开查看。消融实验和配置对照留在笔记及精读中。

- **看分项**　例如切到 [LIBERO Long](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=LIBERO&lbDim=Long)，按长程任务成功率排序。RoboTwin 可区分 C 与 C+R 训练示范，RoboDojo 可切换仿真、真机、Agent 和泛化评测。
- **看趋势**　[散点图](https://invoidstar.github.io/VLA-Radar/?view=leaderboards&dataset=LIBERO&lbChart=scatter)横轴为论文首发或官网上榜日期，纵轴为所选任务的成功率。圆越大，模型参数越多。虚线圈表示暂无可靠数值，≈ 表示估算。可选择起止日期，在图中拖出矩形放大局部。手机先点「框选放大」。时间轴默认放大近期，也可切换到等距。模型详情给出参数量的统计范围和原始来源。仅能核实组件或可选规格时，在详情单列，导出表也保留这些信息。可查阅[参数复核记录](maintenance/audits/2026-12-26-models.md)和[补充核查表](maintenance/audits/2026-12-26-model-closeout.md)。
- **查依据**　模型详情保留原表、版本和来源。榜单可导出 SVG 和 CSV，便于继续分析。

阅读进度、收藏和个人关注保存在当前浏览器。收录范围与核验方法见[维护标准](MAINTENANCE.md)。
