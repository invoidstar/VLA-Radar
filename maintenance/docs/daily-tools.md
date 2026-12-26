# 日常研究工具与功能收口（2026-09-18）

## 本轮范围

增加 My Radar、Ctrl/Cmd+K 全局快捷搜索、BibTeX/RIS/CSL-JSON/Markdown 引用与笔记导出增强。不加入 RSS，不引入账号、后端、云同步或第三方追踪。本轮以后默认功能面冻结；除明确且高频的使用痛点、真实性能瓶颈或必要安全修复外，不主动增加大模块、不重写架构。周更重心是内容质量、证据覆盖、版本准确与运行稳定。

## My Radar

入口 `?view=radar`。可关注具体论文、研究方向、现有评测基准及新闻类别；卡片和专注阅读页也可关注论文。与原收藏和阅读状态分开，一键把已有收藏加入关注只在用户点击时发生。`vla-radar.follows.v1` 包含经过当前目录过滤的四类列表及用户主动设置的已看标记，仅存在本浏览器。没有运行时写 API；公开导出和分享不包含关注列表。禁用存储时保持本次会话可用，清除浏览器数据会丢失关注。

关注动态来自公共来源观测记录和真实内容变化；历史笔记和成绩快照不当新进展。相关论文按最早公开时间显示，不将筛选结果标成新收录。基准关联依据 checked 且未被替代的结果；关联某基准不等于该基准发生了新排名。日期精度只有“日”的观测，在同一天的已看标记之后不冒充精确的新事件。每次读取一个最多100条的动态分片，可继续加载历史；页面显示加载范围，最多呈现60条匹配动态。新闻以本站观测时间排列，并另示实际事件/报道时间。

## 全局快捷搜索

顶栏按钮、Ctrl/Cmd+K，或不在输入框中的 `/` 打开原生 modal dialog；↑↓选择、Enter打开、Esc返回原焦点。支持论文方法名、标题、团队、arXiv ID、已核实作者，研究方向、基准、全站新闻标题/标签和常用页面操作。不搜索外部网络，不保存或上传输入。并非任意正文的跨库语义搜索；正文检索仍用文献页。

首页只载入小型入口脚本。完整功能和公开索引首次使用时才读取；新闻标题按100项分片、并发最多4项，完成后才宣称全站范围；失败明确提示可重试，不把部分加载当完整检索。最多呈现30项结果。所有原文渲染转义；键盘选择保持输入焦点和 aria-activedescendant，兼容中文输入法合成事件，不抢占普通文本编辑。

## 引用导出

单篇、当前筛选和对比清单统一支持 BibTeX、RIS、CSL-JSON（item数组）、完整 Markdown 笔记；保留复制BibTeX及权限受限时的手动复制。引用最多200篇，全文笔记最多100篇。超过100篇可按每组100篇导出，超过200篇须明确选择分组。加载并发4，超限明确拒绝、不静默截断。失败或取消不生成缺篇文件。

`catalog/bibliography.json` 是可选的来源核验书目扩展，按稳定paper ID维护 item/sources/verifiedAt。item采用明确的CSL字段：type、title、author（family/given或literal）、issued（date-parts）、container-title、volume、issue、page、publisher、DOI、URL。源标签、URL、实际核对日期及标题身份必须通过校验。正式刊会引用必须有其自己的出版日期；不拿首次arXiv日期冒充正式出版日期。缺少核验书目时只导出原库已知的基础元数据，保留阅读版本与核验范围，并明确作者/最终刊会未核验。团队字段永不冒充作者。本次未声称已补全全库作者或正式书目信息；空扩展库不影响现有已知字段导出。

RIS使用TY/ER记录边界、多条AU及已知字段；CSL-JSON保留真实日期精度；BibTeX转义特殊字符，稳定ID引用键；Markdown继续导出带来源的公开阅读正文。字符换行不得注入额外RIS记录。作者、卷期、页码缺失即省略，不猜测。

标准参考：W3C APG Combobox https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ ；Zotero格式说明 https://www.zotero.org/support/dev/data_formats 及 https://www.zotero.org/support/kb/importing_standardized_formats 。只声称生成这些格式，未独立安装验收全部文献管理器。

## 更新与验证

`build_catalog.py` 生成 `data/tools/` 下的公开索引及书目分片，不手改生成文件，也不上传浏览器状态。按 [MAINTENANCE.md](../../MAINTENANCE.md) 更新相关论文与笔记，只有符合[主榜规则](../policies/benchmark-content-policy.md)的总体成功率才新增榜单记录。

用 `validate_all.py` 检查工具功能与资源预算，并用 `scripts/browser/browser_tools.py` 验证键盘操作、焦点和导出。
