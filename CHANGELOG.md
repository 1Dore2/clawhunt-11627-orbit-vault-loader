# Changelog

本包遵循简化的语义版本号。日期使用本地任务日期。

## 1.2.0 — 2026-12-28

### Added

- `design-tokens.json`：从 `reference/styles.css` 与 `inputs/loader-config.json` 提取的设计令牌（颜色、字体、字号、圆角、动效时长与缓动、断点、场景强调色）。
- 静态检查 S15：核对 design tokens 与 CSS 自定义属性、场景强调色、时长配置一致（共 15 项）。
- 浏览器检查 B19：一次完整运行中进度单调非降（共 19 项）。
- `verifier/reward.mjs`：由 `rubric-score.json` 计算 RL 奖励标量（`reward_auto_scope` / `reward_conservative` / `reward_if_manual_pass`），Gate 失败归零，输出 `verification/reward.json/.log`。
- V05 改为自动项（证据 B19）。

## 1.1.0 — 2026-12-28

### Added

- `rubric.json`：20 项 rubric 的机器可读镜像（id / layer / gate / title / method / evidence）。
- `verifier/rubric-score.mjs`：读 `static-check.json` + `browser-check.json` 逐项判定 Y/N/manual，输出 `verification/rubric-score.json/.log`，自动项或 Gate 失败即非零退出。
- 浏览器检查新增 B16（重播归零）、B17（三档速度与互斥）、B18（场景 tab 方向键），共 18 项。
- rubric 增加「代码层 / 视觉层」分层说明。

### Changed

- `browser-check.mjs` 默认 Chrome profile 改为系统临时目录（`CHROME_PROFILE` 可覆盖），文档不再出现本机私有路径 `G:\ChromeDebug`。
- `build-manifest.mjs` 跳过 `.git` / `node_modules`。
- 包版本 1.0.0 → 1.1.0。

## 1.0.0 — 2026-12-28

### Added

- 三轮委托 `task_prompt.md` 与完整 `task_brief.md`。
- 原创 1800×1020 三阶段分镜、生成脚本、三场景 JSON/JS 配置与视觉方向。
- 零依赖参考实现：inline SVG、深色响应式界面、drawing/transfer/success 状态机。
- 三场景、重播、暂停/继续、0.5×/1×/2×、FULL/REDUCED。
- progressbar、live region、skip link、tab 键盘方向和 reduced-motion。
- 20 项二元 rubric、平台验收矩阵、题卡、数据表、来源和 AI 训练授权。
- 14 项静态检查和 15 项真实 Chrome/CDP 检查。
- 120 帧 rAF 采样、390×844 和 768×1024 视口断言、两张真实截图。
- 全文件 SHA-256 `manifest.json`。

### Fixed during development

- 场景选择器曾把主卡片的 `data-scenario` 也当成 tab，点击速度按钮时冒泡导致自动切换场景；改为只选 `[role="tab"][data-scenario]`。
- SVG 环半径读取由错误的 `ring.baseVal.value` 修正为 `ring.r.baseVal.value`，消除初始化异常。
- 重播时同步切到 drawing，避免首帧前短暂残留 idle。
- 移动截图改为等待进度 100% 且按钮禁用后再捕获，避免出现 success 阶段但仍是 97% 的误导性证据。

### Verified

- 真实结果以 `verification/static-check.log` 与 `verification/browser-check.log` 为准。
