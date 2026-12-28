# Orbit Vault Loader — 参考成品

## 启动

无需安装、无需编译：

1. 双击 `index.html`；或
2. 在本目录上一级执行 `python -m http.server 8080`，打开 `http://127.0.0.1:8080/reference/`。

`index.html` 引用的配置来自 `../inputs/loader-config.js`。这是为 `file://` 直接运行而保留的浏览器引导；其内容与 `../inputs/loader-config.json` 一致。

## 操作

- 顶部 **云盘同步 / 视频导出 / 索引构建**：切换三套场景；tab 聚焦后可用左右方向键。
- **重播**：回到 drawing 并从 0 开始。
- **暂停 / 继续**：冻结或恢复活动时钟；完成后按钮禁用。
- **0.5× / 1× / 2×**：改变后续时钟速度，不重置阶段。
- **FULL / REDUCED**：手动切换完整/减少动效；初次值来自系统偏好。
- 非控件区域：`Space` 暂停/继续，`R` 重播。

## 状态机

基线 5200ms：

| 阶段 | 时间占比 | 1× 时长 | 进度 |
|---|---:|---:|---:|
| drawing | 0–25% | 1300ms | 0→18% |
| transfer | 25–80% | 2860ms | 18→96% |
| success | 80–100% | 1040ms | 96→100% |

REDUCED 模式将状态时长缩到 55%，并关闭轨道旋转、中心呼吸、扩散脉冲和扫光。

## 文件职责

- `index.html`：语义结构与原创 inline SVG
- `styles.css`：响应式布局、组件样式、关键帧、reduced-motion
- `loader.js`：rAF 时钟、三阶段映射、重播/暂停/速度/场景/无障碍

## 改动与验证

完成任何改动后，在上一级跑：

```powershell
node verifier\run-all.mjs
```

验证器不读取私有目录，不带第三方 npm 包；浏览器部分只连接/启动 `G:\ChromeDebug` profile 的 CDP 9222 端点。
