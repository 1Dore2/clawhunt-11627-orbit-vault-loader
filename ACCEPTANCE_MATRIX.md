# 验收矩阵 — ClawHunt #11627

状态口径：`VERIFIED` 表示本包已有可复现命令与真实输出；`SCOPED` 表示需求明确不包含；未运行过的浏览器不写成已验证。

## 1. 平台五条验收

| 平台条款 | 交付证据 | 判定条件 | 状态 |
|---|---|---|---|
| A1 一道完整题，原始需求/素材/参考/rubric 齐全 | `task_prompt.md`、`task_brief.md`、`inputs/`、`reference/`、`rubric.md`，均在 `11627/` | 四部分位于同一目录且入口可从 README 找到 | VERIFIED |
| A2 参考成品可在干净环境运行，逐条对应且达交付水准 | `reference/` 零依赖；浏览器检查覆盖 file://、三阶段、交互、a11y、响应式与 60fps | `node verifier/run-all.mjs` 全部通过；无 console/exception error | VERIFIED |
| A3 rubric 覆盖视觉/功能/定量，且可判二元结果 | `rubric.md` 20 项：视觉 8、功能 8、定量 4；每项含测试与通过条件 | Y/N 无部分分；自动项映射到检查 ID | VERIFIED |
| A4 素材来源、授权、训练与改写明确 | `PROVENANCE.md`、`LICENSE`、`AI_TRAINING_GRANT.md`、`DATA_SHEET.md`、`manifest.json` | 原创/工具/第三方候选区分明确；MIT + AI grant；全部文件可哈希 | VERIFIED |
| A5 属指定场景与题型，不与 14733 重复 | 本单为 SVG/加载动画/三阶段状态机；14733 是横版格斗/Unreal 游戏 | 场景、技术栈、输入、参考产物和 rubric 均无主题复用 | VERIFIED |

## 2. 原始需求到证据

| 规则 | 要求摘要 | 实现位置 | 自动/人工证据 | 状态 |
|---|---|---|---|---|
| R-01 | v1→v3 真实委托口吻 | `task_prompt.md` | 三轮增量需求，虚构数据已声明 | VERIFIED |
| R-02 | 原创分镜、配置、视觉说明 | `inputs/` | 分镜 1800×1020；JSON 3 场景；视觉方向 | VERIFIED |
| R-03 | SVG 圆形结构与品牌视觉 | `reference/index.html`、`styles.css` | S11；B01；V01/V02 截图证据 | VERIFIED |
| R-04 | drawing→transfer→success | `reference/loader.js` | B02/B04；V03/V05 | VERIFIED |
| R-05 | 进度 0→100 且保持完成 | `progressAt()`、完成分支 | B04/B05；Q02 | VERIFIED |
| R-06 | 三场景内容、图标、颜色联动 | `inputs/loader-config.*`、`applyScenario()` | S03/S04；B08 | VERIFIED |
| R-07 | 重播、暂停/继续 | `replayAnimation()`、`togglePause()` | B06/B07；F03/F04 | VERIFIED |
| R-08 | 0.5×/1×/2× | `setSpeed()`、状态时钟 | F05；Q02；DOM 时间为 10.4/5.2/2.6s | VERIFIED |
| R-09 | reduced-motion 与手动切换 | CSS reduced override、`setMotion()` | S09；B09/B10；F07 | VERIFIED |
| R-10 | 桌面/平板/手机响应式 | CSS 960/720 断点 | B12/B13；V06 | VERIFIED |
| R-11 | progressbar/live/skip/键盘/ARIA | HTML 结构与 JS | S06；F06/F08 | VERIFIED |
| R-12 | 零外部依赖、file:// 可直接开 | HTML/CSS/JS + config bootstrap | S02/S13；B01；Q03 | VERIFIED |
| R-13 | 目标 60fps、无异常 | rAF 状态机 | B11 120 帧；B14/B15；Q01/Q04 | VERIFIED |
| R-14 | 可重复验证 | `verifier/` | `node verifier/run-all.mjs`；JSON/log/截图 | VERIFIED |

## 3. 自动化证据组

| 证据组 | 覆盖 | 真实结果文件 |
|---|---|---|
| 静态 14 项 | 结构、配置、依赖、语义、性能实现约束 | `verification/static-check.json/.log` |
| Chrome 交互 18 项 | file://、状态机、交互、场景、reduced、FPS、移动/平板、重播/速度/键盘、异常 | `verification/browser-check.json/.log` |
| Rubric 计分 | 20 项逐条 Y/N/manual + Gate 结论 | `verification/rubric-score.json/.log`、`rubric.json` |
| 视觉证据 | 桌面 transfer 帧、移动 success=100 帧 | `verification/*.png` |
| 平台事实 | 订单状态、托管、截止时间、工作间 | `verification/platform_snapshot.json`、`workroom_snapshot.json` |

最终通过数与 Chrome 版本以 `verification/*.json` 的 `generatedAt` 记录为准；数值不在文档中手工覆盖测试结果。

## 4. Rubric 判定说明

- Q01 以 120 个连续 rAF 间隔计算平均值与 P95；不按单张截图的“看着流畅”判分。
- V06 在 390×844 与 768×1024 两个视口验证，视觉裁切再由移动截图辅助。
- F05 的名义时长由配置和速度直接核对；B04 另测 2× 实际到完成约 2.6s。
- V03、V07 必须看稳定帧；`loader-mobile-success.png` 在进度 100% 且按钮已禁用时捕获。

## 5. 已知边界与未覆盖项

| 项 | 状态 | 说明 |
|---|---|---|
| Firefox / Safari 实机 | NOT RUN | 未装/未运行，不宣称通过 |
| 后端真实进度 | SCOPED OUT | 题目明确为前端视觉与交互 |
| 错误/取消/离线恢复状态 | SCOPED OUT | 三阶段范围固定；在 brief 中明示非目标 |
| 第三方 npm 依赖 | NONE | 无需 `npm install` |
| 制作期 Pillow 脚本 | OPTIONAL | 只为复现分镜；参考成品运行不依赖 |
| 截图字体差异 | 环境差异 | Windows 系统字体；其他平台会回退 |
