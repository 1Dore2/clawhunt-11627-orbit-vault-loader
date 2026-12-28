/* Generated from loader-config.json for file:// compatibility. */
globalThis.ORBIT_LOADER_CONFIG = {
  "version": "1.0.0",
  "component": "Orbit Vault Loader",
  "baseDurationMs": 5200,
  "reducedDurationScale": 0.55,
  "phaseBounds": { "drawing": 0.25, "transfer": 0.8, "success": 1 },
  "defaultScenario": "cloud",
  "scenarios": [
    {
      "id": "cloud", "name": "云盘同步", "eyebrow": "正在同步云盘",
      "accent": "#c9ff6a", "accentSoft": "#8be6d0", "size": "1.8 GB",
      "items": "34 项", "metric": "21 MS · 3.2 MB/S",
      "stages": {
        "drawing": { "title": "建立安全连接", "detail": "正在验证节点与连接…", "chip": "正在连接" },
        "transfer": { "title": "同步内容与版本", "detail": "文件正从本地工作区安全传输…", "chip": "正在同步" },
        "success": { "title": "已与云端同步", "detail": "34 项内容已更新，版本记录已创建。", "chip": "同步完成" }
      }
    },
    {
      "id": "export", "name": "视频导出", "eyebrow": "正在导出短片",
      "accent": "#ffb45f", "accentSoft": "#ffe09a", "size": "4K / 00:48",
      "items": "H.264 + AAC", "metric": "00:48 · 24 FPS",
      "stages": {
        "drawing": { "title": "准备渲染页面", "detail": "正在载入时间线与媒体素材…", "chip": "初始化" },
        "transfer": { "title": "渲染并封装视频", "detail": "正在合成画面、字幕与音轨…", "chip": "正在渲染" },
        "success": { "title": "导出文件已就绪", "detail": "渲染和封装完成，可以安全关闭页面。", "chip": "导出完成" }
      }
    },
    {
      "id": "index", "name": "索引构建", "eyebrow": "正在整理知识库",
      "accent": "#71d4ff", "accentSoft": "#b9efff", "size": "2,860 文档",
      "items": "14 个空间", "metric": "42 MS · 1,184 TOKENS",
      "stages": {
        "drawing": { "title": "读取文档结构", "detail": "正在识别页面、附件与引用关系…", "chip": "正在读取" },
        "transfer": { "title": "生成检索索引", "detail": "正在切分内容并写入向量存储…", "chip": "正在构建" },
        "success": { "title": "知识库已更新", "detail": "2,860 篇文档可被搜索与引用。", "chip": "构建完成" }
      }
    }
  ]
};
