# 青岚 —— 公众号出版级组件库

由 [公众号排版专项](../../skills/laohu-htmlshow-gzh/SKILL.md) 按 [主题索引](theme-index.md) 选中后读取，并配合 [阅读主题适配与装配](wedraft-adaptation.md) 完成装配后返回主入口第 5 步。ID：`wedraft-jade-notes`（东方雅集 · 书院札记风，源自 WeDraft 本地深度演进，来源与 MIT 许可见 [UPSTREAM-SOURCES.md](../UPSTREAM-SOURCES.md)）。

## 设计变量速查表

| 变量 | 值与作用 |
|---|---|
| 风格定位 | 东方雅集 · 书院札记风 |
| 主色 | `#1F6B5C`，章头、小节、加粗与卡片重点 |
| 页面底盘 | `#FFFFFF`，`max-width:677px;margin:0 auto` |
| 浅色卡片底 | `#EEF6F3`，导语、金句、提示与要点卡片底色 |
| 正文基线 | `#33423C`，15px，行高 `1.92`，字距 `0.5px`，两端对齐 |
| 正文下划线 | `border-bottom:2px solid #96C7B9;font-weight:600;`（以 `theme-index.md` 为唯一权威来源） |
| 线条与边框 | `#C4DDD4`，卡片、斑马表与引用边线 |

## 连续手机阅读的主题节奏

清透纯白底盘配松青 `#1F6B5C` 与柔玉青浅底，15px 正文配合 1.92 舒展行距与 0.5px 字距减轻长读疲劳；章节用柔青圆角胶囊编号配渐变青竹短条形成清雅路标，小节用松青左竖条，核心结论用圆角玉青金句卡，并列要点用带松青竖条的浅青圆角条目卡与轻阴影要点卡。375 CSS px 注重留白与圆角卡片张弛交替，320 CSS px 复查卡片折行与表格滚动。

## 组件 1：全局容器

```html
<section style="max-width:677px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:15px;line-height:1.92;font-weight:400;letter-spacing:0.5px;text-align:justify;color:#33423C;background-color:#FFFFFF;padding:24px 16px 36px;box-sizing:border-box;overflow-x:hidden;">
  <!-- 全部正文区块放在此容器内 -->
</section>
```

## 组件 2：文章标题（`title`）

```html
<h1 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:23px;line-height:1.48;font-weight:800;letter-spacing:0.4px;color:#163F37;margin:0 8px 24px;padding-bottom:14px;border-bottom:2px solid #C4DDD4;"><span leaf="">原文标题占位</span></h1>
```

## 组件 3：开篇导语／提要卡（`lead`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.9;color:#2E4A43;background-color:#F1F8F5;border:1px solid #C4DDD4;border-radius:12px;padding:16px 18px;margin:0 8px 24px;text-align:justify;"><p style="margin:0;"><span leaf="">原文开篇导语或核心提要占位，仅承载原文已有段落。</span></p></section>
```

## 组件 4：章节标题（`chapter`）

```html
<section style="margin:40px 8px 22px;"><h2 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:20px;line-height:1.52;font-weight:800;letter-spacing:0.3px;color:#194A40;margin:0;"><span style="display:inline-block;font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:11px;font-weight:700;line-height:1.3;letter-spacing:1.5px;color:#1F6B5C;background-color:#E6F3EE;border:1px solid #B6D6CB;border-radius:999px;padding:2px 10px;margin-bottom:9px;min-width:22px;text-align:center;"><span leaf="">01</span></span><span style="display:block;"><span leaf="">原文章节标题占位</span></span></h2><section style="width:46px;height:3px;margin-top:10px;border-radius:2px;background:linear-gradient(to right,#1F6B5C,#8DC4B4);"><span leaf=""><br></span></section></section>
```

## 组件 5：小节标题（`subheading`）

```html
<h3 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:16.5px;line-height:1.55;font-weight:700;letter-spacing:0.3px;color:#1F6B5C;margin:26px 8px 12px;padding-left:10px;border-left:3px solid #1F6B5C;"><span leaf="">原文小节标题占位</span></h3>
```

## 组件 6：连续正文（`paragraph`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.92;font-weight:400;letter-spacing:0.5px;text-align:justify;color:#33423C;margin:0 8px 18px;"><span leaf="">原文连续正文段落占位，保持清晰流畅的手机竖屏阅读节奏。</span></p>
```

## 组件 7：核心金句／结论卡（`callout`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15.5px;line-height:1.82;font-weight:700;color:#175347;background-color:#EAF5F1;border:1px solid #C0DDD2;border-left:4px solid #1F6B5C;border-radius:0 12px 12px 0;padding:15px 18px;margin:22px 8px;text-align:justify;"><p style="margin:0;"><span leaf="">原文独立加粗的核心金句或关键结论占位。</span></p></section>
```

## 组件 8：原文引用（`quote`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.88;font-weight:400;text-align:justify;color:#334942;background-color:#F4F9F7;border-left:3px solid #73AB9C;border-radius:0 10px 10px 0;padding:13px 16px;margin:22px 8px;"><p style="margin:0;"><span leaf="">原文引语或当事人口述占位。</span></p></section>
```

## 组件 9：原文旁注／说明（`note`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13.5px;line-height:1.82;color:#4E665E;background-color:#F6FBF9;border:1px solid #D5E8E1;border-radius:10px;padding:11px 14px;text-align:left;margin:16px 8px 20px;"><p style="margin:0;"><span leaf="">原文口径说明或补充旁注占位。</span></p></section>
```

## 组件 10：重点提示／避坑卡（`tip`）

```html
<section style="background-color:#EDF7F3;border:1px solid #B8D8CC;border-radius:12px;padding:14px 16px;margin:20px 8px 22px;"><p style="font-size:13.5px;font-weight:700;color:#1F6B5C;margin:0 0 6px;line-height:1.5;"><span leaf="">原文提示标题占位</span></p><p style="font-size:14px;color:#2E463F;margin:0;line-height:1.84;text-align:justify;"><span leaf="">原文明确提醒或避坑要点占位。</span></p></section>
```

## 组件 11：无序要点列表（`list`, `ordered: false`）

```html
<section style="margin:16px 8px 22px;"><section style="display:flex;align-items:flex-start;gap:10px;padding:11px 14px;margin:0 0 9px;background-color:#F6FBF9;border:1px solid #D7E9E2;border-radius:10px;"><span style="display:inline-block;width:4px;height:14px;background-color:#1F6B5C;border-radius:2px;margin-top:5px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.86;color:#33423C;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第一条原文要点占位</span></p></section><section style="display:flex;align-items:flex-start;gap:10px;padding:11px 14px;margin:0 0 9px;background-color:#F6FBF9;border:1px solid #D7E9E2;border-radius:10px;"><span style="display:inline-block;width:4px;height:14px;background-color:#1F6B5C;border-radius:2px;margin-top:5px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.86;color:#33423C;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第二条原文要点占位</span></p></section></section>
```

## 组件 12：有序步骤列表（`list`, `ordered: true`）

```html
<ol style="margin:16px 8px 22px;padding-left:0;list-style-position:inside;"><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.86;color:#33423C;background-color:#F4FAF7;border:1px solid #CFE5DC;border-left:3px solid #1F6B5C;border-radius:0 10px 10px 0;padding:10px 14px;margin:0 0 9px;text-align:justify;"><span leaf="">第一步原文操作占位</span></li><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.86;color:#33423C;background-color:#F4FAF7;border:1px solid #CFE5DC;border-left:3px solid #1F6B5C;border-radius:0 10px 10px 0;padding:10px 14px;margin:0 0 9px;text-align:justify;"><span leaf="">第二步原文操作占位</span></li></ol>
```

## 组件 13：要点对照卡片组（`cards`）

```html
<section style="display:flex;flex-wrap:wrap;gap:10px;margin:20px 8px 24px;align-items:stretch;"><section style="flex:1;min-width:132px;background-color:#F3F9F6;border:1px solid #C6DFD5;border-radius:12px;padding:13px 14px;box-sizing:border-box;box-shadow:0 2px 8px rgba(31,107,92,0.06);"><p style="font-size:14px;font-weight:700;color:#1F6B5C;margin:0 0 6px;line-height:1.45;"><span leaf="">维度一占位</span></p><p style="font-size:13px;color:#395149;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section><section style="flex:1;min-width:132px;background-color:#F3F9F6;border:1px solid #C6DFD5;border-radius:12px;padding:13px 14px;box-sizing:border-box;box-shadow:0 2px 8px rgba(31,107,92,0.06);"><p style="font-size:14px;font-weight:700;color:#1F6B5C;margin:0 0 6px;line-height:1.45;"><span leaf="">维度二占位</span></p><p style="font-size:13px;color:#395149;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section></section>
```

## 组件 14：代码与提示词（`code`）

```html
<section style="margin:20px 8px 24px;"><p style="font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.75;color:#26433A;background-color:#F3F8F6;border:1px solid #CCE2D9;border-radius:10px;padding:14px 16px;margin:0;white-space:pre-wrap;overflow-x:auto;"><span leaf="">原始代码或提示词占位</span></p></section>
```

## 组件 15：图片与图注（`image`）

```html
<section style="margin:22px 8px;padding:6px;background-color:#FFFFFF;border:1px solid #C8E0D7;border-radius:12px;box-shadow:0 3px 12px rgba(31,107,92,0.08);"><span leaf=""><img src="images/example.jpg" alt="来源替代文本占位" style="display:block;max-width:100%;height:auto;margin:0 auto;border-radius:8px;"></span><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12px;line-height:1.65;color:#5E756C;text-align:center;margin:8px 4px 2px;"><span leaf="">来源图注占位</span></p></section>
```

## 组件 16：斑马纹数据表格（`table`）

```html
<section style="margin:20px 8px 24px;border:1px solid #C8E0D7;border-radius:10px;overflow-x:auto;"><table style="display:table;width:100%;border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-variant-numeric:tabular-nums;"><thead><tr><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#164A3F;background-color:#E8F4EF;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #B8D6CB;"><span leaf="">原文表头一</span></th><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#164A3F;background-color:#E8F4EF;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #B8D6CB;"><span leaf="">原文表头二</span></th></tr></thead><tbody><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#33423C;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DEECE6;"><span leaf="">第一行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#33423C;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DEECE6;"><span leaf="">对应内容占位</span></td></tr><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#33423C;background-color:#F5FAF8;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DEECE6;"><span leaf="">第二行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#33423C;background-color:#F5FAF8;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DEECE6;"><span leaf="">隔行斑马纹占位</span></td></tr></tbody></table></section>
```

## 组件 17：原有来源区与分割线（`references` / `divider`）

```html
<hr style="border:0;border-top:2px solid #C4DDD4;width:64px;font-size:0;line-height:0;height:0;margin:30px auto 22px;">
<section style="padding:14px 16px;margin:24px 8px 16px;background-color:#F5FAF8;border:1px solid #D5E8E1;border-radius:10px;"><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;color:#1F6B5C;margin:0 0 10px;"><span leaf="">原文参考标题占位</span></p><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12.5px;line-height:1.75;color:#586F66;margin:0 0 6px;white-space:pre-wrap;overflow-x:auto;"><span leaf="">https://example.com/source</span></p></section>
```

## 组件 18：行内语义样式（`strong / mark / underline / delete / code / em`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.92;font-weight:400;letter-spacing:0.5px;text-align:justify;color:#33423C;margin:0 8px 18px;"><span style="color:#1B5E50;font-weight:700;"><span leaf="">主色加粗</span></span><span leaf="">、</span><span style="background-color:#DFF0E9;color:#194A40;font-weight:600;padding:1px 5px;border-radius:4px;"><span leaf="">柔和荧光高亮</span></span><span leaf="">、</span><span style="border-bottom:2px solid #96C7B9;font-weight:600;"><span leaf="">主题下划线</span></span><span leaf="">、</span><span style="text-decoration:line-through;color:#888888;"><span leaf="">删除线旧词</span></span><span leaf="">、</span><span style="font-family:Menlo,Consolas,monospace;font-size:13.5px;white-space:pre-wrap;color:#1F6B5C;background-color:#EAF4F0;padding:1px 5px;border-radius:4px;"><span leaf="">inline_code</span></span><span leaf="">与</span><span style="font-style:italic;"><span leaf="">斜体补充</span></span><span leaf="">。</span></p>
```

## 完整文章模板骨架

全局纯白 section → 淡竹底线大标题（存在时）→ 柔玉青圆角导语卡 → 青竹胶囊章头（01 / 02…）＋ 舒展正文 ＋ 按需插入圆角玉青金句卡／松青竖条要点卡／札记提示卡／玉青相框图 → 柔青圆角来源区。 无原文来源的槽位与区块自动省略，不补造英文标签、署名或 CTA；语义块装配脚本 `scripts/render_reading_theme.py` 为确定性输出入口，确保零额外文本节点、兼容画梦枋口播同源对齐。

## 文章类型 → 组件组合配方

| 阅读任务 | 核心组合 | 节奏与补充建议 |
|---|---|---|
| 人文科普／认知长文 | 柔青导语卡、胶囊章头、舒展正文、圆角玉青金句卡 | 复杂机制搭配双列／三列札记卡与玉青相框信息图 |
| 读书笔记／思维方法 | 胶囊章头、松青左竖条小节、竖条条目卡、札记提示卡 | 引录原著用柔青引文块，个人提炼用左侧双色圆角金句卡 |
| 学习教程／拆解手记 | 胶囊章头、有序松青色条步骤卡、清雅代码块、斑马表 | 重点概念用浅玉青柔底高亮或松青加粗，避免刺眼亮色 |

## Markdown → 组件映射规则

| 源内容 | 组件／语义块 |
|---|---|
| `#`、`##`、`###` | `title`、`chapter`、`subheading`；逐字保留原文 |
| 首段破题或提要段 | `lead`（原文存在独立导语／摘要段时使用） |
| 普通连续段落与硬换行 | `paragraph`；显式硬换行输出 `<br>` |
| 独立成段的 `**核心金句**` | `callout`（高辨识视觉锚点卡） |
| `>` 原文引句 | `quote`，不补署名、引号或评语 |
| 原文说明／旁注 | `note`；明确避坑或实操提醒用 `tip`（标题仅取原文） |
| `-` 无序列表 ／ `1.` 有序步骤 | `list`（`ordered: false / true`），保留原顺序 |
| 2–3 项简短并列要点或对照 | `cards`（每卡含 `title` 与 `text`，窄屏自动折行） |
| 围栏代码／命令／Prompt | `code`，原字符单 leaf 零损保留 |
| 图片／GIF | `image`，来源 `alt` 与可选 `caption` 分离 |
| 数据表格 | `table`，表头主题色＋偶数行斑马纹，宽表局部滚动 |
| 原有来源／分割线 | `references`／`divider`；URL 保持可见可复制 |
| 行内加粗／高亮／下划线／删除／代码／斜体 | `strong / mark / underline / delete / code / em`，语义不互换 |

JSON 字段规范、校验顺序与五套横比详述统一见 [阅读主题适配与装配](wedraft-adaptation.md)。
