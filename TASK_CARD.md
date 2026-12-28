# TASK CARD

## ClawHunt #11627

| 字段 | 值 |
|---|---|
| 标题 | Orbit Vault 多阶段加载体验 |
| 场景 | Visual Coding · SVG 与动画 · 加载动画 |
| 难度 | 中等 |
| 主技术 | HTML / CSS / inline SVG / vanilla JavaScript |
| 运行时依赖 | 0 |
| 参考任务时长 | 未以主观猜测填报；需完成 3 阶段状态机、3 场景、交互、a11y、响应式和验证 |
| 包版本 | 1.1.0 |
| 许可 | MIT + explicit AI training/evaluation grant |

## 给答题者的一句话

把“等待”做成可解释的三段反馈：描边证明连接，轨道与进度证明工作仍在继续，完成态在不干扰的情况下明确接管。

## 必须完成

1. 一个可直接打开的三阶段 SVG 加载器；
2. 云盘同步、视频导出、索引构建三场景；
3. 重播、暂停/继续、0.5×/1×/2×；
4. `prefers-reduced-motion` 与手动 reduced 切换；
5. progressbar、live region、skip link、键盘与清晰焦点；
6. 桌面/平板/手机不溢出；
7. 无外部依赖、无网络、无敏感数据；
8. 可复现运行说明与检验证据。

## 核心 Gate

- V03：三个阶段视觉上真的不同；
- F01：file:// 干净启动；
- F05/Q02：速度与状态时长一致；
- F07：减少动效关闭无限运动但保留状态反馈；
- Q01：目标 60fps 的 120 帧实测；
- Q04：无异常、配置完整。

详细条件见 `rubric.md`，完整规则见 `task_brief.md`。
