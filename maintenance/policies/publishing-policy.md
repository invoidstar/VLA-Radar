# 公开站点发布规则

范围限于 invoidstar/VLA-Radar。沿用维护者 2026-09-18 对按需更新和助手自检发布的授权。2026-12-26 起，网站使用 GitHub Pages 的 main /docs 目录，保留原网址。仓库内不设工作流，GitHub 托管的 Pages 构建负责发布已核验的静态文件。

1. 核对 main 最新提交，记录为 BASE_SHA，在临时 release/batch-* 分支工作。只写入已核对的公开内容。维护要求见 [MAINTENANCE.md](../../MAINTENANCE.md)。
2. 修改论文或结果后，以准确的基线执行 `python scripts/maintenance/capture_activity.py --base <BASE_SHA>`，仅记录真实变更。生成站点时依次运行 `python scripts/build/build_catalog.py` 和 `python scripts/build/stage_site.py --output docs`。docs 只接收发布文件，不手改生成内容。
3. 运行 `python scripts/validate/validate_all.py`。其中包含 `stage_site.py --check` 对应的目录全量比对。用浏览器核对本次相关的桌面与移动布局、筛选和深链接。保留来源核验和测试结果。
4. 把内容、源码和生成结果放在同一个 PR。合并前检查真实差异、精确提交和 GitHub 要求的检查，明确记录助手自检及其范围。核对 main 与 PR 最新提交未变化后正常合并。遇到新提交先合并协调并重新验证。保护规则、独立审核或失败检查须如实处理，不修改或绕过。
5. 等待 GitHub Pages 对应的 main 提交完成发布，运行 `python scripts/validate/production_smoke.py --base https://invoidstar.github.io/VLA-Radar/`，并实测关键操作。核实合并后的临时发布分支无新提交后，仅清理本次发布所建分支。长期只保留 main，不建立归档标签。
