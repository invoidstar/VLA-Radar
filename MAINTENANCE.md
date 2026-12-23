# VLA-Radar 维护说明

自 2026-12-22 起仅在用户发起时由 GPT 更新。旧版操作文档中的周期安排、触发器和配额均已停用。既有审计文件用于回查，不作为任务指令。

## 日常维护范围

1. 新增论文和中文笔记。先核对 arXiv、DOI、规范标题和最早日期，保留既有 ID。维护目录、首发锁、书目、资源及复现审计。按[内容标准](maintenance/policies/content-standard.md)阅读原文并标明版本、训练与部署差异、对照和失败条件。未完成全文及来源核实的候选留在审计记录。
2. 仅按指定论文[制作精读](maintenance/docs/close-reading.md)。复用论文编号，逐项核对原文位置、图表、版本与中文分析。
3. 只为以上论文更新[成功率主榜](maintenance/policies/benchmark-content-policy.md)。[主榜名单](catalog/sr-leaderboards.json)最多纳入 10 个常用数据集，每个数据集固定一种论文主榜口径，只收录论文明确报告的作者主模型总体成功率。RoboTwin 的两项环境成绩可单独收录在论文分项。RoboTwin 与 RoboDojo 的官网分组与论文分开维护，更新时一并核对官网快照、提交资格与分项。消融、配置扫描、自定义子集和引用基线只在笔记或精读中分析。逐篇更新 `maintenance/state/benchmark-review.json` 并保留历史证据。

完整检索仅在明确要求时执行。按 [AGENTS.md](AGENTS.md) 核对各检索通道、记录候选和边界，再通过 discovery_coverage.py 更新检查点。单篇新增、来源可访问或生成索引均不表示完成了全库检索。

## 发布前

- 阅读 [AGENTS.md](AGENTS.md) 与[发布规则](maintenance/policies/publishing-policy.md)。从最新 main 建分支，保留准确的 BASE_SHA。只使用公开信息。
- 核查实际来源及关联记录，运行 `python scripts/maintenance/maintenance_queue.py` 和 `python scripts/maintenance/capture_activity.py --base <BASE_SHA>`，再运行 `python scripts/build/build_catalog.py` 和 `python scripts/validate/validate_all.py`。生成文件随源记录一起提交。
- 在目标 PR 上核对提交、来源和完整 CI。按既有授权自检记录并正常合并，核对同一 main 提交的 Pages 构建、部署和线上检查。保护规则或 CI 阻塞时如实报告。

不再定时安排内容更新或分支清理。历史批处理工具仅保留供复查，禁止将迁移脚本当作新批次维护入口。PR 测试和合并后的静态发布继续运行。
