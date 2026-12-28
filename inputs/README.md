# 输入素材

本目录的内容全部为本单原创制作，供候选实现理解和复现任务；不包含真实客户数据、账号、凭据或个人隐私。

| 文件 | 用途 | 来源与权利 |
|---|---|---|
| `reference-storyboard.png` | 三阶段视觉分镜与方向参考（1800×1020） | 本单原创，MIT；由 `generate_storyboard.py` 生成 |
| `generate_storyboard.py` | 分镜的可复现生成脚本 | 本单原创代码；仅制作期依赖 Pillow |
| `loader-config.json` | 参考实现的规格化场景配置 | 本单虚构产品数据，MIT |
| `loader-config.js` | 与 JSON 等价、兼容 `file://` 加载的浏览器引导文件 | 本单原创 |
| `visual-direction.md` | 视觉、层级、字体与栅格说明 | 本单原创文档 |

`reference-storyboard.png` 是“参考方向”，不是要求像素级复刻的资产。实现者可以使用分镜、JSON 与文字规格，也可以重绘全部 SVG。

运行参考成品不需要运行生成脚本，也不需要安装 Pillow；成品只使用浏览器原生 SVG、CSS 和 JavaScript。
