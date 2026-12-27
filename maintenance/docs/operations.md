# 站点维护与性能预算

按[发布规则](../policies/publishing-policy.md)使用 main 的 docs 目录。仓库不配置工作流、自动清理和定时同步。

## 按需增量更新

- 先核实项目目录中的 Git 工作区、远端地址、最新 main 和未发布分支。能读取 GitHub 网页或连接器不代表当前进程能执行 Git、构建或发布。优先使用已验证的工作区，保留已有改动。分别检查 Python、Node 和 Playwright。Windows 使用 UTF-8，浏览器集成检查可选用已安装的 Edge。临时目录须可读写及回收。
- 用 `python scripts/discovery/discovery_coverage.py plan --to YYYY-MM-DD` 获取起止日期。仅在请求检索时用 `python scripts/discovery/academic_index.py --from YYYY-MM-DD --to YYYY-MM-DD` 读取独立索引。工具先按标题检索 OpenAlex，分页核对总数和标识，未完成时尝试 Semantic Scholar 的独立检索。输出仅为研究线索。两者都未完成时返回 2 并保留各自的查询、结果与失败原因。不要拼接两份残页当作完整索引。尊重限流和权限。
- 各渠道分开记录。获取数据后逐篇筛选，核对原文与原表。仍需检索预印本、机器人专题源和官方反向线索。以 `discovery_coverage.py validate` 判定是否完整，以 `apply` 保存审计。缺任一必需渠道则保留上次完整日期。局部检索可交付已核实的笔记与成绩，未经核验的候选不写入文献库。
- 外部依赖受阻时先保存已完成的公开稿件、数据和审计。下次先查现有分支、PR 和应用记录，按编号与来源去重后接续。按[发布规则](../policies/publishing-policy.md)执行完整检查，含 `python scripts/browser/browser_workspace.py` 和本批相关浏览器实测。运行结束、PR 合并、站点生效分别核实。仓库不启动任务。

## 发表状态

API按精确ID、明确Accept访问；406或一般服务异常时用同一官方站点的公开摘要页回退，从Submission history中分别解析v1和最高版本时间。没有明确v1、ID不符、明显标题差异或未来日期则拒绝。403/429不切换端点规避。请求间隔3.1秒、连续3次摘要失败熔断，默认每次最多100篇到期记录、7天轮转。期刊/会议录用仍需一手证据，文章存在不等于已录用。

API失效而回退成功计入明确provider；剩余失败或未到期不混为全库已检查。new version只标needs_review，不升级阅读日期；firstPublished锁不改。来源健康最多100项/180秒，实际剩余明确记录。官方说明：https://info.arxiv.org/help/api/user-manual.html

## 规模与速度

保留既有原始来源证据。首次打开只下载紧凑文献目录，首次检索才加载搜索索引。阅读笔记和查看[成功率榜单](leaderboard-analysis.md)时按需加载相应数据，历史兼容导出不用作主榜来源。

性能测试检查每篇文献的启动开销、内容哈希文件与协议隔离，并用不同规模的模拟文献库验证检索性能。真实移动设备或 CDN 的加载速度需另行测量。

若将来轻量目录本身超过约2MB gzip或真实设备交互明显变慢，再将首页目录按年份/分页构建并做分片检索；不以固定篇数过早引入服务器。图表只在相应视图加载，保留表格/无动画模式，原图许可不明时提供来源链接而非复制大图。
