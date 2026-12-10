# 素笺 —— 公众号出版级组件库

由 [公众号排版专项](../../skills/laohu-htmlshow-gzh/SKILL.md) 按 [主题索引](theme-index.md) 选中后读取，并配合 [阅读主题适配与装配](wedraft-adaptation.md) 完成装配后返回主入口第 5 步。ID：`wedraft-plain-paper`（温润纸感 · 书信手账风，源自 WeDraft 本地深度演进，来源与 MIT 许可见 [UPSTREAM-SOURCES.md](../UPSTREAM-SOURCES.md)）。

## 设计变量速查表

| 变量 | 值与作用 |
|---|---|
| 风格定位 | 温润纸感 · 书信手账风 |
| 主色 | `#7C634E`，章头、小节、加粗与卡片重点 |
| 页面底盘 | `#FFFDF9`，`max-width:677px;margin:0 auto` |
| 浅色卡片底 | `#FAF6EE`，导语、金句、提示与要点卡片底色 |
| 正文基线 | `#3C352E`，15px，行高 `1.9`，字距 `0.4px`，两端对齐 |
| 正文下划线 | `border-bottom:2px solid #D5C3AA;font-weight:600;`（以 `theme-index.md` 为唯一权威来源） |
| 线条与边框 | `#E5DAC9`，卡片、斑马表与引用边线 |

## 连续手机阅读的主题节奏

暖纸微底 `#FFFDF9` 承托 15px 舒展正文，居中对称书卷章节头配左右短细线定住节奏；开篇可用暖米导语卡收束主题，核心洞察用居中上下双细线金句卡制造停顿呼吸，要点列表用空心暖棕圆环轻底条分层。375 CSS px 连续阅读以温润克制为主，避免连续两屏堆砌同类色块；320 CSS px 核对要点卡片自动折行、宽表与代码块局部滚动。

## 组件 1：全局容器

```html
<section style="max-width:677px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:15px;line-height:1.9;font-weight:400;letter-spacing:0.4px;text-align:justify;color:#3C352E;background-color:#FFFDF9;padding:24px 16px 36px;box-sizing:border-box;overflow-x:hidden;">
  <!-- 全部正文区块放在此容器内 -->
</section>
```

## 组件 2：文章标题（`title`）

```html
<h1 style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:23px;line-height:1.45;font-weight:700;letter-spacing:0.8px;color:#2F2822;text-align:center;margin:0 8px 24px;padding-bottom:16px;border-bottom:1px solid #E5DAC9;"><span leaf="">原文标题占位</span></h1>
```

## 组件 3：开篇导语／提要卡（`lead`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.88;color:#52483E;background-color:#FAF6EE;border:1px solid #E5DAC9;border-radius:10px;padding:15px 18px;margin:0 8px 24px;text-align:justify;"><p style="margin:0;"><span leaf="">原文开篇导语或核心提要占位，仅承载原文已有段落。</span></p></section>
```

## 组件 4：章节标题（`chapter`）

```html
<section style="margin:40px 8px 22px;text-align:center;"><section style="display:flex;align-items:center;justify-content:center;margin-bottom:6px;"><span style="display:inline-block;width:24px;height:1px;background-color:#CBBBA8;"><span leaf=""><br></span></span><span style="display:inline-block;font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:13px;font-weight:600;line-height:1.3;letter-spacing:2px;color:#7C634E;padding:0 10px;"><span leaf="">01</span></span><span style="display:inline-block;width:24px;height:1px;background-color:#CBBBA8;"><span leaf=""><br></span></span></section><h2 style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:20px;line-height:1.5;font-weight:700;letter-spacing:0.6px;color:#332B24;margin:8px 0 10px;text-align:center;"><span style="display:block;"><span leaf="">原文章节标题占位</span></span></h2><section style="width:32px;height:2px;background-color:#CBBBA8;margin:0 auto;border-radius:1px;"><span leaf=""><br></span></section></section>
```

## 组件 5：小节标题（`subheading`）

```html
<h3 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:16px;line-height:1.6;font-weight:700;letter-spacing:0.3px;color:#7C634E;margin:26px 8px 12px;padding-bottom:5px;border-bottom:2px solid #E5DAC9;"><span leaf="">原文小节标题占位</span></h3>
```

## 组件 6：连续正文（`paragraph`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.9;font-weight:400;letter-spacing:0.4px;text-align:justify;color:#3C352E;margin:0 8px 18px;"><span leaf="">原文连续正文段落占位，保持清晰流畅的手机竖屏阅读节奏。</span></p>
```

## 组件 7：核心金句／结论卡（`callout`）

```html
<section style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:15.5px;line-height:1.82;font-weight:700;letter-spacing:0.4px;text-align:center;color:#5C4735;background-color:#FAF6EE;border-top:2px solid #8C735B;border-bottom:2px solid #8C735B;padding:16px 20px;margin:22px 8px;"><p style="margin:0;"><span leaf="">原文独立加粗的核心金句或关键结论占位。</span></p></section>
```

## 组件 8：原文引用（`quote`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.85;font-weight:400;letter-spacing:0.3px;text-align:justify;color:#594E43;background-color:#FFFFFF;border-top:1px solid #E5DAC9;border-bottom:1px solid #E5DAC9;border-left:3px solid #B59E84;padding:13px 16px;margin:22px 8px;"><p style="margin:0;"><span leaf="">原文引语或当事人口述占位。</span></p></section>
```

## 组件 9：原文旁注／说明（`note`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13.5px;line-height:1.8;color:#6E6256;background-color:#FBF8F2;border:1px solid #EAE0D2;border-radius:8px;padding:11px 14px;text-align:left;margin:16px 8px 20px;"><p style="margin:0;"><span leaf="">原文口径说明或补充旁注占位。</span></p></section>
```

## 组件 10：重点提示／避坑卡（`tip`）

```html
<section style="background-color:#FAF3E6;border:1px solid #E2D1B8;border-left:4px solid #7C634E;border-radius:0 10px 10px 0;padding:13px 16px;margin:20px 8px 22px;"><p style="font-size:13.5px;font-weight:700;color:#6E533B;margin:0 0 6px;line-height:1.5;"><span leaf="">原文提示标题占位</span></p><p style="font-size:14px;color:#4F443A;margin:0;line-height:1.82;text-align:justify;"><span leaf="">原文明确提醒或避坑要点占位。</span></p></section>
```

## 组件 11：无序要点列表（`list`, `ordered: false`）

```html
<section style="margin:16px 8px 22px;"><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;margin:0 0 8px;background-color:#FAF7F1;border-bottom:1px solid #E9DFD0;border-radius:6px;"><span style="display:inline-block;width:7px;height:7px;border:2px solid #7C634E;background-color:#FFFDF9;border-radius:50%;margin-top:8px;flex-shrink:0;box-sizing:border-box;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.85;color:#3C352E;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第一条原文要点占位</span></p></section><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;margin:0 0 8px;background-color:#FAF7F1;border-bottom:1px solid #E9DFD0;border-radius:6px;"><span style="display:inline-block;width:7px;height:7px;border:2px solid #7C634E;background-color:#FFFDF9;border-radius:50%;margin-top:8px;flex-shrink:0;box-sizing:border-box;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.85;color:#3C352E;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第二条原文要点占位</span></p></section></section>
```

## 组件 12：有序步骤列表（`list`, `ordered: true`）

```html
<ol style="margin:16px 8px 22px;padding-left:0;list-style-position:inside;"><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.85;color:#3C352E;background-color:#FAF6EE;border:1px solid #E8DEC8;border-left:3px solid #7C634E;border-radius:0 8px 8px 0;padding:10px 14px;margin:0 0 9px;text-align:justify;"><span leaf="">第一步原文操作占位</span></li><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.85;color:#3C352E;background-color:#FAF6EE;border:1px solid #E8DEC8;border-left:3px solid #7C634E;border-radius:0 8px 8px 0;padding:10px 14px;margin:0 0 9px;text-align:justify;"><span leaf="">第二步原文操作占位</span></li></ol>
```

## 组件 13：要点对照卡片组（`cards`）

```html
<section style="display:flex;flex-wrap:wrap;gap:10px;margin:20px 8px 24px;align-items:stretch;"><section style="flex:1;min-width:132px;background-color:#FAF6EE;border:1px solid #E5DAC9;border-top:3px solid #7C634E;border-radius:8px;padding:13px 14px;box-sizing:border-box;"><p style="font-size:14px;font-weight:700;color:#5C4735;margin:0 0 6px;line-height:1.45;"><span leaf="">维度一占位</span></p><p style="font-size:13px;color:#52483E;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section><section style="flex:1;min-width:132px;background-color:#FAF6EE;border:1px solid #E5DAC9;border-top:3px solid #7C634E;border-radius:8px;padding:13px 14px;box-sizing:border-box;"><p style="font-size:14px;font-weight:700;color:#5C4735;margin:0 0 6px;line-height:1.45;"><span leaf="">维度二占位</span></p><p style="font-size:13px;color:#52483E;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section></section>
```

## 组件 14：代码与提示词（`code`）

```html
<section style="margin:20px 8px 24px;"><p style="font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.75;color:#3C352E;background-color:#FAF6EE;border:1px solid #E5DAC9;border-left:3px solid #7C634E;border-radius:0 8px 8px 0;padding:14px 16px;margin:0;white-space:pre-wrap;overflow-x:auto;"><span leaf="">原始代码或提示词占位</span></p></section>
```

## 组件 15：图片与图注（`image`）

```html
<section style="margin:22px 8px;padding:6px;background-color:#FFFFFF;border:1px solid #E5DAC9;border-radius:10px;box-shadow:0 3px 12px rgba(124,99,78,0.08);"><span leaf=""><img src="images/example.jpg" alt="来源替代文本占位" style="display:block;max-width:100%;height:auto;margin:0 auto;border-radius:6px;"></span><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12px;line-height:1.65;color:#7D7265;text-align:center;margin:8px 4px 2px;"><span leaf="">来源图注占位</span></p></section>
```

## 组件 16：斑马纹数据表格（`table`）

```html
<section style="margin:20px 8px 24px;border:1px solid #E5DAC9;border-radius:8px;overflow-x:auto;"><table style="display:table;width:100%;border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-variant-numeric:tabular-nums;"><thead><tr><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#5C4735;background-color:#F4EDE2;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DECDB8;"><span leaf="">原文表头一</span></th><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#5C4735;background-color:#F4EDE2;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #DECDB8;"><span leaf="">原文表头二</span></th></tr></thead><tbody><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#3C352E;background-color:#FFFDF9;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #ECE3D5;"><span leaf="">第一行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#3C352E;background-color:#FFFDF9;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #ECE3D5;"><span leaf="">对应内容占位</span></td></tr><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#3C352E;background-color:#FAF6EE;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #ECE3D5;"><span leaf="">第二行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#3C352E;background-color:#FAF6EE;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #ECE3D5;"><span leaf="">隔行斑马纹占位</span></td></tr></tbody></table></section>
```

## 组件 17：原有来源区与分割线（`references` / `divider`）

```html
<hr style="border:0;border-top:1px solid #CBBBA8;width:48px;font-size:0;line-height:0;height:0;margin:30px auto 22px;">
<section style="padding:14px 16px;margin:24px 8px 16px;background-color:#FAF7F1;border-top:1px solid #D9CCB8;border-radius:0 0 8px 8px;"><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;color:#7C634E;margin:0 0 10px;"><span leaf="">原文参考标题占位</span></p><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12.5px;line-height:1.75;color:#73685D;margin:0 0 6px;white-space:pre-wrap;overflow-x:auto;"><span leaf="">https://example.com/source</span></p></section>
```

## 组件 18：行内语义样式（`strong / mark / underline / delete / code / em`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.9;font-weight:400;letter-spacing:0.4px;text-align:justify;color:#3C352E;margin:0 8px 18px;"><span style="color:#6E533B;font-weight:700;"><span leaf="">主色加粗</span></span><span leaf="">、</span><span style="background-color:#F3E8D5;color:#3C352E;font-weight:600;padding:1px 5px;border-radius:3px;"><span leaf="">柔和荧光高亮</span></span><span leaf="">、</span><span style="border-bottom:2px solid #D5C3AA;font-weight:600;"><span leaf="">主题下划线</span></span><span leaf="">、</span><span style="text-decoration:line-through;color:#888888;"><span leaf="">删除线旧词</span></span><span leaf="">、</span><span style="font-family:Menlo,Consolas,monospace;font-size:13.5px;white-space:pre-wrap;color:#6E533B;background-color:#F4EDE2;padding:1px 5px;border-radius:4px;"><span leaf="">inline_code</span></span><span leaf="">与</span><span style="font-style:italic;"><span leaf="">斜体补充</span></span><span leaf="">。</span></p>
```

## 完整文章模板骨架

全局暖纸 section → 原文章标题（衬线居中底线，存在时）→ 暖米导语卡（承接原文首段提要）→ 居中书卷章节（01 / 02…）＋ 舒展正文 ＋ 按需插入双细线金句卡／柔棕引文／空心环要点条／双列手账卡／米纸提示卡 → 原有参考来源区。 无原文来源的槽位与区块自动省略，不补造英文标签、署名或 CTA；语义块装配脚本 `scripts/render_reading_theme.py` 为确定性输出入口，确保零额外文本节点、兼容画梦枋口播同源对齐。

## 文章类型 → 组件组合配方

| 阅读任务 | 核心组合 | 节奏与补充建议 |
|---|---|---|
| 生活随笔／温暖叙事 | 衬线标题、暖米导语、居中章节、舒展正文 | 每节至多 1 张居中双细线金句卡或柔棕引文，保留纸页留白 |
| 个人复盘／读书笔记 | 居中章节、正文、空心环要点条、双列对照卡 | 用米纸提示卡收纳亲身避坑经验，表格只承接真实对照 |
| 长文观点／深度书信 | 暖米导语、居中章节、双细线金句卡、柔棕引文 | 以主色加粗和柔棕下划线辅助扫读，不逐段套卡 |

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
