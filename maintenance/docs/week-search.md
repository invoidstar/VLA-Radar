# 首发月份与检索

文献库使用已核实的 `firstPublished`，日期依据见论文详情中的 `dateNote`。arXiv 通常以 v1 提交日为准。若有更早的官方首发记录，按维护规则核实并记录来源。`collectionMonth` 只表示收录批次。

- 首发月份用公历年月，例如 `?month=2026-08`。仅精确到月的论文仍可匹配，未核实首发日期的论文单列。
- 首发趋势图可以切换统计年份。点击月份打开当月论文，研究方向入口统计全库并只应用方向条件。
- 默认按首次公开日期从新到旧排列。输入关键词后默认按相关性排序，可手动选择其他顺序。旧链接中的 `year`、`week`、`priority` 和 `sort=recommended` 不再影响结果。月份、开源代码、研究方向和论文锚点仍有效。
- CSV 保留首次公开日期、日期口径和首发月份。分享链接与公开导出不包含私人收藏与进度。浏览器存储键仍为 `vla-radar.reading.v1`。

变更筛选时运行 `node tests/node/test_urls.cjs` 和 `python scripts/browser/browser_workspace.py`，覆盖旧链接、月份、排序、表格和 CSV。发布前按[发布规则](../policies/publishing-policy.md)执行完整校验。
