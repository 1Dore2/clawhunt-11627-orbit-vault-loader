# Changelog

本包遵循简化的语义版本号。日期使用本地任务日期。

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
