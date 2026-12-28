# ClawHunt #11627 — Orbit Vault 多阶段加载动画题包

一道完整的 Visual Coding「SVG 与动画 · 加载动画 · 中等」任务：给定真实口吻的三轮委托、原创分镜与 JSON 配置，要求实现一个三阶段、可交互、可访问、零依赖的加载体验。

## 快速运行

参考成品不需要安装或构建。任选一种：

```powershell
Set-Location <解压后的 11627 目录>
Start-Process ".\reference\index.html"
```

或：

```powershell
Set-Location <解压后的 11627 目录>
python -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/reference/
```

## 自动验证

```powershell
Set-Location <解压后的 11627 目录>
node verifier\run-all.mjs
```

脚本先跑静态结构检查，再用本机 Chrome（临时 profile，可用 `CHROME_PROFILE` 覆盖）+ CDP `9222` 执行真实 DOM、交互、可访问性、移动端与 120 帧性能检查。若 9222 尚未启动，脚本会以无头模式启动该临时 profile；不会修改网络配置。

预期末行：

```text
ALL CHECKS PASSED
```

`run-all.mjs` 依次执行 `static-check.mjs`（15 项）、`browser-check.mjs`（19 项）、`rubric-score.mjs`（20 项 rubric → S/B 证据，输出 `verification/rubric-score.json/.log`）、`reward.mjs`（把 rubric 结果压成 0–1 奖励标量，输出 `verification/reward.json/.log`）。设计令牌在 `design-tokens.json`。

本次参考环境实测记录在 `verification/`，不要把其他浏览器上的推断当作本机实测。

## 四部分入口

1. **原始需求**：`task_prompt.md`（v1→v3 真实委托演化）
2. **完整规格**：`task_brief.md`
3. **输入素材**：`inputs/`（原创分镜、配置、视觉方向）
4. **参考成品**：`reference/`（HTML + CSS + vanilla JS + SVG）
5. **验收 Rubric**：`rubric.md`（20 项二元判定）

## 目录

| 路径 | 内容 |
|---|---|
| `reference/` | 可直接运行的参考网页与运行说明 |
| `inputs/` | 分镜 PNG、生成脚本、配置、视觉方向 |
| `verifier/` | 零依赖静态检查与 Chrome CDP 浏览器检查 |
| `verification/` | 实测 JSON / 日志、两张真实截图、平台快照 |
| `ACCEPTANCE_MATRIX.md` | 平台验收条款与证据逐条映射 |
| `PROVENANCE.md` | 来源、外部调研取舍、授权与隐私 |
| `DATA_SHEET.md` | 素材与演示数据说明 |
| `AI_TRAINING_GRANT.md` | AI 训练、评测、改写授权 |
| `TASK_CARD.md` / `task_card.json` | 题卡的人类与机器可读版本 |
| `manifest.json` | 其余全部交付文件的 SHA-256 清单 |

## 设计一句话

把一个等待控件做成可解释的状态机：先证明“在连接”，再证明“在工作”，最后清楚地说“已完成”。

## 已知边界

- 实测浏览器为 Chrome 158.0.8127.89；Firefox 与 Safari 未实机运行。
- 分镜生成脚本的制作期依赖是 Pillow；参考成品运行不需要 Pillow。
- 页面展示的是虚构任务，不连接真实云盘、媒体渲染器或索引服务。
