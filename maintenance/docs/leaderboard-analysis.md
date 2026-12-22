# 成功率榜单

打开 `?view=leaderboards`，选择数据集即可查看该数据集主评测中的总体任务成功率（SR）。每个数据集使用一种口径，名单最多包含 10 个常用数据集。实际范围以[主榜名单](../../catalog/sr-leaderboards.json)为准。

## 如何读图

- 先看主模型和整体 SR，再查论文中的具体任务、训练条件和评测版本。分数代表作者在相应条件下报告的结果，不能据此推断统一训练预算下的表现或统计显著性。
- 比较两条成绩时保留原始精度。两个百分比之差用百分点表示，例如 90% 与 85% 相差 5 个百分点。真实零分保留，缺失分数不补成零。
- 图表和明细使用同一份入选记录。旧审计、论文消融、重复引用或其他评测协议不因搜索、切换视图或访问旧链接而成为额外的排行榜。

## 如何维护

按[主榜收录规则](../policies/benchmark-content-policy.md)核对论文原表。仅在原文明确给出同口径主模型的整体 SR 时写入主榜。历史证据仍保留，后续的消融实验、配置差异与非标测试只在笔记或精读中解释。

核验时分别检查主榜数量、名单内结果与原表的对应关系、来源跳转、零值和缺失值处理、桌面与窄屏可读性。构建和浏览器回归只能验证程序行为，论文口径仍需逐项人工核对。

## 历史来源说明

下文记录早期官网快照的核验过程，保留供审计。现行主榜不以这些快照创建额外排名。

### 2026-11-12 RoboDojo Live 数据与 SHA 固定版分离

RoboDojo 官网目前展示 Sim 66 / Real 14 条（官网数据更新 2026-11-03），而 RoboTwin Platform Github 的可固定版本仍为 Sim 57 / Real 11。上游平台公开的 `tools/sync_robodojo_data.py` 明确将官方 JSON 地址指向 `https://robodojo-benchmark.com/data/leaderboard.generated.json`，其 `sim` 与 `realworld` 各含 Score/SR 多个评测列。此地址在本次工具环境下不可获取完整内容，不能仅从屏幕上拼接数据或构造哈希。

当时在独立官方榜单面板显示 `liveInfo` 来源差异，不改 `catalog/official-boards/robodojo-*.json` 的任何得分与现存 `sourceBlobSha`。新审计文件 `maintenance/audits/benchmark/robodojo-live-20261112-source-gap.json` 绑定每个现有源 SHA；未来官方镜像更新时需重新核验全部维度，不能继续使用旧差异提示。
