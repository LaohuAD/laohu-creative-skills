# `laohu-htmlshow` 方法论与开源许可台账（0 加载档案）

本文件仅作维护与溯源档案，日常运行时保持 0 加载，不链入 `SKILL.md` 热路径。

---

## 一、浏览器展示页排版与交互经典锚点

- **Robert Bringhurst《字体排印要素》（*The Elements of Typographic Style*, 1992）**：单栏连续阅读理想行长（中文 34–42 汉字，对应约 `680px–760px`）、行高与段距比例秩序、标题层级留白呼吸。
- **Edward Tufte《定量信息的视觉展示》（*The Visual Display of Quantitative Information*, 1983）**：高数据墨水比（*Data-Ink Ratio*）——靠细线、留白与字阶建立信息秩序，去除无信息重量的重阴影、荧光渐变与装饰废框。
- **Richard E. Mayer《多媒体学习》（*Multimedia Learning*, 2001/2009）**：信号原则（*Signaling*）与一致性原则（*Coherence*）——目录联动高亮、搜索筛选与分组标签服务真实阅读与检索任务，远离装饰噪音。
- **W3C WCAG 2.1（2018）**：正文本对比度 ≥ 4.5:1（大字 ≥ 3:1）、320 CSS px 技术回流无整页横向溢出（*Reflow 1.4.10*）、键盘可访问与 `prefers-reduced-motion` 适配。
- **OWASP XSS Prevention & Data-Presentation Separation**：源文展示层与纯净复制数据层物理分离（`<template>` / 转义 `<script type="application/json">`），文本节点严格转义，彻底隔离可执行脚本注入。

---

## 二、微信公众号排版专项（`skills/laohu-htmlshow-gzh/` 与 `gzh/`）开源来源台账

- 11 套公众号主题与确定性脚本的完整上游版本、哈希、AGPL-3.0 与 MIT 许可声明，唯一真源维护于 `gzh/UPSTREAM-SOURCES.md`、`gzh/LICENSE` 与 `gzh/WEDRAFT-LICENSE`。
- 本地深度升级的 WeDraft 5 套出版阅读主题（`wedraft-plain-paper` / `wedraft-ink-journal` / `wedraft-jade-notes` / `wedraft-blueprint` / `wedraft-cinnabar`）通过 `gzh/scripts/render_reading_theme.py` 确定性本地装配，并由 `tests/test_wedraft_themes.py` 回归守门。
