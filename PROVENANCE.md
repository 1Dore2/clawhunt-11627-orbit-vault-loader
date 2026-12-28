# Provenance — ClawHunt #11627

## 1. 订单来源

2026-12-28 通过平台只读 API `GET /api/v1/problems/11627` 核对。关键字段：

- 状态：`in_progress`
- 托管：`funded`
- 出价：7600 美分（USD 76）
- 分类/难度：`frontend / medium`
- `deadline`: `null`
- `hand_in_window_hours`: 72
- `assignment_deadline`: `2026-12-31T01:07:07.145074`
- 交付通道：`platform_only`

平台工作间只读响应显示没有客户附件。原始字段保存在 `verification/platform_snapshot.json` 与 `verification/workroom_snapshot.json`。

## 2. 题目来源

本题属于平台允许的“由设计师/前端工程师按真实项目制作”一类。Orbit Vault、三轮委托、产品文案、容量、网络延迟和任务场景均为本单原创虚构内容，不冒充真实客户或真实生产数据；难度来自三阶段状态机、交互、响应式、无障碍、性能和可验证性组合。

## 3. 原创资产

| 资产 | 作者方式 | 来源 |
|---|---|---|
| `inputs/reference-storyboard.png` | 本单新制，Pillow 绘制 | `inputs/generate_storyboard.py` |
| inline SVG 图标与轨道 | 本单手写路径/几何 | `reference/index.html` |
| HTML/CSS/JS | 本单新写，无框架 | `reference/` |
| 配置与三场景文案 | 本单虚构 | `inputs/loader-config.json` |
| 测试、rubric、文档 | 本单新写 | 当前目录 |

没有复制第三方图标包、字体、图片、动画库源代码、starter template 或在线生成素材。

## 4. GitHub/开源候选检查

按“先找现成能力”的要求检查了公开候选；搜索受未登录页面结果限制且 GitHub API 曾返回限流，因此只记录能确认的事实：

- 查看了 GitHub 仓库搜索结果页面；结果未覆盖所需的多阶段/交互组合。
- 直接检查 `nzbin/three-dots` 的 `master/LICENSE`，确认 MIT；其定位是 CSS 点状加载器，不是本题所需的状态机和交互演示。
- `tobiasahlin/SpinKit`、`samherbert/SVG-Loaders` 的许可证文件在本次自动抓取中未确认，因此明确未使用其任何代码或资产。
- 最终没有引入第三方运行库。手写最小组件的理由是任务明确要求纯 SVG/CSS/JS、零依赖、可暂停/重播/配速/三场景与 reduced-motion，外部独立 spinner 仍需整套状态机与无障碍层，且会扩大许可证和离线运行面。

证据文件：`verification/github_research.md`。

## 5. 工具链与许可证

以下工具只用于制作或验证，不随包分发其程序本体：

| 工具 | 用途 | 许可证/性质 |
|---|---|---|
| Node.js 24 | 运行静态/CDP 验证脚本 | MIT |
| Python 3.12 | 可选静态服务器、资产生成、清单 | PSF License |
| Pillow | 生成原创分镜 PNG | HPND / PIL-style |
| Google Chrome 158 | 真实浏览器验证与截图 | 专有浏览器，仅本机运行 |
| Git | 版本与发布（如使用） | GPLv2 |

参考网页运行只需要现代浏览器，不需要上面任何命令行工具。

## 6. AI 参与

题包由 AI 编码代理依据订单规格原创制作，执行内容包括需求设计、代码、测试、截图和文档。所有输出均保留可复现脚本或真实日志；没有把生成的推断写成已运行的测试。权利与训练授权见 `AI_TRAINING_GRANT.md` 和 `LICENSE`。

## 7. 隐私与合规

- 无个人姓名、邮箱、电话、账号、设备标识、IP、密钥、令牌或 Cookie。
- 没有读取用户私人资料目录；仅使用任务工作区、公开系统字体/浏览器路径和公开 GitHub 页面。
- 没有调用真实云盘、视频导出或索引服务。
- 没有外部 CDN、分析脚本、远程字体或遥测。
- 没有修改网络适配器、IP、路由、DNS 或防火墙。

## 8. 复用与改写

MIT 许可允许商业与非商业复用、修改、合并和再分发；`AI_TRAINING_GRANT.md` 另明确允许 AI 模型训练、评测、改写与再生成。若使用者添加第三方素材，应自行保留对应许可证并更新 provenance；不要把真实生产数据或受限资产并入本包。
