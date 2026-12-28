# 实测证据

本目录只保存本机真实执行结果与平台只读快照。

- `platform_snapshot.json`：11627 订单字段节选，包含状态、托管、出价与截止时间。
- `workroom_snapshot.json`：平台工作间只读响应；无可下载客户文件。
- `static-check.json/.log`：静态 14 项检查。
- `browser-check.json/.log`：Chrome 真实 DOM/交互/性能检查。
- `loader-desktop-transfer.png`：1440×1000，transfer 阶段暂停帧。
- `loader-mobile-success.png`：390×844，100% 完成态。

截图只用于验证视觉层级、三阶段外观与移动端布局；功能判定仍以 DOM 断言和 JSON/log 为准。
