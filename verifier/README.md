# Verifier

## 一键运行

```powershell
node verifier/run-all.mjs
```

## 两段检查

### `static-check.mjs`

零依赖 Node 脚本，核对结构、配置、三场景文案、三阶段、无障碍语义、控制项、reduced-motion、无外部依赖、无布局型关键帧属性、rAF 时钟等 14 项。写入：

- `verification/static-check.json`
- `verification/static-check.log`

### `rubric-score.mjs`

读 `rubric.json` + `verification/static-check.json` + `verification/browser-check.json`，输出逐项 `Y / N / manual` 与 Gate 结论到 `verification/rubric-score.json/.log`。

### `browser-check.mjs`

优先连接 `http://127.0.0.1:9222`；若没有端点，则用临时 profile（`CHROME_PROFILE` 可覆盖）启动无头 Chrome。使用 Node 内置 `fetch`/`WebSocket` 实现最小 CDP 客户端，不安装 npm 包。

覆盖：

- `file://` 启动与自动进入 drawing；
- speed 2× 到 success=100；
- 暂停冻结、继续恢复；
- 场景与颜色切换；
- reduced-motion 计算样式；
- 120 个 rAF 样本的平均 FPS/P95；
- 390×844 与 768×1024 响应式；
- 未捕获异常与 console error；
- 捕获两张真实 Chrome 截图。

写入：

- `verification/browser-check.json`
- `verification/browser-check.log`
- `verification/loader-desktop-transfer.png`
- `verification/loader-mobile-success.png`

可用环境变量覆盖端点、浏览器和 profile：

```powershell
$env:CHROME_CDP="http://127.0.0.1:9222"
$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
$env:CHROME_PROFILE="$env:TEMP\orbit-loader-cdp-profile"
node verifier\browser-check.mjs
```

验证脚本只读本地页面并调用 Chrome DevTools；不会修改网络配置，也不会访问外部网站。

## 生成清单

最终改动完成后运行：

```powershell
node verifier/build-manifest.mjs
```

它列出除 `manifest.json` 自身以外的全部文件、字节数和 SHA-256。清单无法包含自身的稳定哈希，因此明确只排除这一文件。
