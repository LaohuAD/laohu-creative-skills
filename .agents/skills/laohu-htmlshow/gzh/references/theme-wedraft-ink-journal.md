# 墨刊 —— 公众号出版级组件库

由 [公众号排版专项](../../skills/laohu-htmlshow-gzh/SKILL.md) 按 [主题索引](theme-index.md) 选中后读取，并配合 [阅读主题适配与装配](wedraft-adaptation.md) 完成装配后返回主入口第 5 步。ID：`wedraft-ink-journal`（当代思想报刊 · 深度特稿风，源自 WeDraft 本地深度演进，来源与 MIT 许可见 [UPSTREAM-SOURCES.md](../UPSTREAM-SOURCES.md)）。

## 设计变量速查表

| 变量 | 值与作用 |
|---|---|
| 风格定位 | 当代思想报刊 · 深度特稿风 |
| 主色 | `#1A1A1A`（配点睛色 `#9A7B4F`），章头、小节、加粗与卡片重点 |
| 页面底盘 | `#FFFFFF`，`max-width:677px;margin:0 auto` |
| 浅色卡片底 | `#F5F4F0`，导语、金句、提示与要点卡片底色 |
| 正文基线 | `#333330`，15px，行高 `1.86`，字距 `0.3px`，两端对齐 |
| 正文下划线 | `border-bottom:2px solid #9A7B4F;font-weight:600;`（以 `theme-index.md` 为唯一权威来源） |
| 线条与边框 | `#D8D6CE`，卡片、斑马表与引用边线 |

## 连续手机阅读的主题节奏

纯白底盘配浓墨宋衬线标题与暗金 `#9A7B4F` 极克制点睛，章节用报刊双轨栏头（顶 2px 粗黑线＋同行等宽暗金编号＋右侧宋衬线大字）立住严肃权威感；核心论断用左粗黑线衬线金句卡，多维数据用经典金融报刊三线斑马表，要点清单用方黑点细线分隔。375 CSS px 保持纸媒特稿干练呼吸，320 CSS px 复查三线表与长链接局部滚动。

## 组件 1：全局容器

```html
<section style="max-width:677px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:15px;line-height:1.86;font-weight:400;letter-spacing:0.3px;text-align:justify;color:#333330;background-color:#FFFFFF;padding:24px 16px 36px;box-sizing:border-box;overflow-x:hidden;">
  <!-- 全部正文区块放在此容器内 -->
</section>
```

## 组件 2：文章标题（`title`）

```html
<h1 style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:24px;line-height:1.45;font-weight:700;letter-spacing:0.4px;color:#1A1A1A;margin:0 8px 24px;padding-bottom:14px;border-bottom:2px solid #1A1A1A;"><span leaf="">原文标题占位</span></h1>
```

## 组件 3：开篇导语／提要卡（`lead`）

```html
<section style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:15px;line-height:1.85;color:#2E2E2B;background-color:#F7F6F2;border-top:2px solid #1A1A1A;border-bottom:1px solid #D8D6CE;padding:15px 18px;margin:0 8px 24px;text-align:justify;"><p style="margin:0;"><span leaf="">原文开篇导语或核心提要占位，仅承载原文已有段落。</span></p></section>
```

## 组件 4：章节标题（`chapter`）

```html
<section style="margin:42px 8px 22px;"><h2 style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:21px;line-height:1.48;font-weight:700;letter-spacing:0.3px;color:#1A1A1A;margin:0;padding:10px 0 12px;border-top:2px solid #1A1A1A;border-bottom:1px solid #D8D6CE;display:flex;align-items:baseline;"><span style="display:inline-block;font-family:Menlo,Consolas,monospace;font-size:13px;font-weight:700;line-height:1.4;color:#9A7B4F;min-width:26px;padding-right:10px;margin-right:10px;border-right:1px solid #D8D6CE;flex-shrink:0;"><span leaf="">01</span></span><span style="display:block;min-width:0;flex:1;"><span leaf="">原文章节标题占位</span></span></h2></section>
```

## 组件 5：小节标题（`subheading`）

```html
<h3 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:16.5px;line-height:1.55;font-weight:700;letter-spacing:0.2px;color:#1A1A1A;margin:26px 8px 12px;display:flex;align-items:center;gap:8px;"><span style="display:inline-block;width:6px;height:6px;background-color:#1A1A1A;flex-shrink:0;"><span leaf=""><br></span></span><span style="display:block;min-width:0;flex:1;"><span leaf="">原文小节标题占位</span></span></h3>
```

## 组件 6：连续正文（`paragraph`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.86;font-weight:400;letter-spacing:0.3px;text-align:justify;color:#333330;margin:0 8px 18px;"><span leaf="">原文连续正文段落占位，保持清晰流畅的手机竖屏阅读节奏。</span></p>
```

## 组件 7：核心金句／结论卡（`callout`）

```html
<section style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:16px;line-height:1.8;font-weight:700;color:#1A1A1A;background-color:#F5F4F0;border:1px solid #DFDDD5;border-left:4px solid #1A1A1A;padding:16px 18px;margin:22px 8px;text-align:justify;"><p style="margin:0;"><span leaf="">原文独立加粗的核心金句或关键结论占位。</span></p></section>
```

## 组件 8：原文引用（`quote`）

```html
<section style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:15.5px;line-height:1.85;font-weight:400;text-align:justify;color:#383835;background-color:#FAF9F6;border-left:2px solid #9A7B4F;padding:12px 16px;margin:22px 8px;"><p style="margin:0;"><span leaf="">原文引语或当事人口述占位。</span></p></section>
```

## 组件 9：原文旁注／说明（`note`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13.5px;line-height:1.8;color:#5E5E59;background-color:#F8F8F5;border-left:2px solid #B5B4AC;padding:10px 14px;text-align:left;margin:16px 8px 20px;"><p style="margin:0;"><span leaf="">原文口径说明或补充旁注占位。</span></p></section>
```

## 组件 10：重点提示／避坑卡（`tip`）

```html
<section style="background-color:#F8F7F3;border:1px solid #DDDBD3;border-top:3px solid #1A1A1A;padding:14px 16px;margin:20px 8px 22px;"><p style="font-size:13.5px;font-weight:700;color:#9A7B4F;margin:0 0 6px;line-height:1.5;letter-spacing:0.5px;"><span leaf="">原文提示标题占位</span></p><p style="font-size:14px;color:#333330;margin:0;line-height:1.8;text-align:justify;"><span leaf="">原文明确提醒或避坑要点占位。</span></p></section>
```

## 组件 11：无序要点列表（`list`, `ordered: false`）

```html
<section style="margin:16px 8px 22px;border-top:1px solid #E5E4DE;"><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 4px;border-bottom:1px solid #E5E4DE;"><span style="display:inline-block;width:6px;height:6px;background-color:#1A1A1A;margin-top:9px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.84;color:#333330;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第一条原文要点占位</span></p></section><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 4px;border-bottom:1px solid #E5E4DE;"><span style="display:inline-block;width:6px;height:6px;background-color:#1A1A1A;margin-top:9px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.84;color:#333330;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第二条原文要点占位</span></p></section></section>
```

## 组件 12：有序步骤列表（`list`, `ordered: true`）

```html
<ol style="margin:16px 8px 22px;padding-left:0;list-style-position:inside;"><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.84;color:#333330;background-color:#F8F8F5;border-bottom:1px solid #DCDAD2;border-left:3px solid #1A1A1A;padding:10px 14px;margin:0 0 8px;text-align:justify;"><span leaf="">第一步原文操作占位</span></li><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.84;color:#333330;background-color:#F8F8F5;border-bottom:1px solid #DCDAD2;border-left:3px solid #1A1A1A;padding:10px 14px;margin:0 0 8px;text-align:justify;"><span leaf="">第二步原文操作占位</span></li></ol>
```

## 组件 13：要点对照卡片组（`cards`）

```html
<section style="display:flex;flex-wrap:wrap;gap:10px;margin:20px 8px 24px;align-items:stretch;"><section style="flex:1;min-width:132px;background-color:#FFFFFF;border:1px solid #DDDCD4;border-top:3px solid #1A1A1A;padding:13px 14px;box-sizing:border-box;"><p style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:14.5px;font-weight:700;color:#1A1A1A;margin:0 0 6px;line-height:1.45;"><span leaf="">维度一占位</span></p><p style="font-size:13px;color:#4F4F4A;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section><section style="flex:1;min-width:132px;background-color:#FFFFFF;border:1px solid #DDDCD4;border-top:3px solid #1A1A1A;padding:13px 14px;box-sizing:border-box;"><p style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:14.5px;font-weight:700;color:#1A1A1A;margin:0 0 6px;line-height:1.45;"><span leaf="">维度二占位</span></p><p style="font-size:13px;color:#4F4F4A;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section></section>
```

## 组件 14：代码与提示词（`code`）

```html
<section style="margin:20px 8px 24px;"><p style="font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.75;color:#2C2C2A;background-color:#F7F6F2;border:1px solid #E2E0D8;border-left:3px solid #1A1A1A;padding:14px 16px;margin:0;white-space:pre-wrap;overflow-x:auto;"><span leaf="">原始代码或提示词占位</span></p></section>
```

## 组件 15：图片与图注（`image`）

```html
<section style="margin:22px 8px;padding:6px;background-color:#FFFFFF;border:1px solid #DFDDD5;"><span leaf=""><img src="images/example.jpg" alt="来源替代文本占位" style="display:block;max-width:100%;height:auto;margin:0 auto;"></span><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12px;line-height:1.65;color:#73736F;text-align:right;margin:8px 4px 2px;"><span leaf="">来源图注占位</span></p></section>
```

## 组件 16：斑马纹数据表格（`table`）

```html
<section style="margin:20px 8px 24px;border-top:2px solid #1A1A1A;border-bottom:2px solid #1A1A1A;overflow-x:auto;"><table style="display:table;width:100%;border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-variant-numeric:tabular-nums;"><thead><tr><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#1A1A1A;background-color:#F5F4F0;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #9E9D95;"><span leaf="">原文表头一</span></th><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#1A1A1A;background-color:#F5F4F0;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #9E9D95;"><span leaf="">原文表头二</span></th></tr></thead><tbody><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333330;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E5E4DE;"><span leaf="">第一行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333330;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E5E4DE;"><span leaf="">对应内容占位</span></td></tr><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333330;background-color:#F9F9F6;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E5E4DE;"><span leaf="">第二行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333330;background-color:#F9F9F6;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E5E4DE;"><span leaf="">隔行斑马纹占位</span></td></tr></tbody></table></section>
```

## 组件 17：原有来源区与分割线（`references` / `divider`）

```html
<hr style="border:0;border-top:1px solid #3A3A38;width:100%;font-size:0;line-height:0;height:0;margin:30px auto 22px;">
<section style="padding:14px 0 4px;margin:24px 8px 16px;border-top:2px solid #1A1A1A;"><p style="font-family:Songti SC,Noto Serif CJK SC,SimSun,serif;font-size:13.5px;line-height:1.6;font-weight:700;color:#1A1A1A;margin:0 0 10px;"><span leaf="">原文参考标题占位</span></p><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12.5px;line-height:1.75;color:#686863;margin:0 0 6px;white-space:pre-wrap;overflow-x:auto;"><span leaf="">https://example.com/source</span></p></section>
```

## 组件 18：行内语义样式（`strong / mark / underline / delete / code / em`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.86;font-weight:400;letter-spacing:0.3px;text-align:justify;color:#333330;margin:0 8px 18px;"><span style="color:#111111;font-weight:700;"><span leaf="">主色加粗</span></span><span leaf="">、</span><span style="background-color:#F3ECE0;color:#1A1A1A;font-weight:600;padding:1px 5px;border-radius:2px;"><span leaf="">柔和荧光高亮</span></span><span leaf="">、</span><span style="border-bottom:2px solid #9A7B4F;font-weight:600;"><span leaf="">主题下划线</span></span><span leaf="">、</span><span style="text-decoration:line-through;color:#888888;"><span leaf="">删除线旧词</span></span><span leaf="">、</span><span style="font-family:Menlo,Consolas,monospace;font-size:13.5px;white-space:pre-wrap;color:#1A1A1A;background-color:#F2F1EC;padding:1px 5px;border-radius:3px;"><span leaf="">inline_code</span></span><span leaf="">与</span><span style="font-style:italic;"><span leaf="">斜体补充</span></span><span leaf="">。</span></p>
```

## 完整文章模板骨架

全局纯白 section → 粗黑底线宋衬线标题（存在时）→ 报刊摘要导语条（存在时）→ 报刊栏头双轨章节（01 / 02…）＋ 15px 干练正文 ＋ 按需插入左粗黑框衬线金句卡／暗金引文／方点细线列表／三线斑马表 → 粗黑顶线参考来源区。 无原文来源的槽位与区块自动省略，不补造英文标签、署名或 CTA；语义块装配脚本 `scripts/render_reading_theme.py` 为确定性输出入口，确保零额外文本节点、兼容画梦枋口播同源对齐。

## 文章类型 → 组件组合配方

| 阅读任务 | 核心组合 | 节奏与补充建议 |
|---|---|---|
| 深度报道／人物特稿 | 宋衬线标题、报刊导语、双轨栏头章节、暗金衬线引文 | 关键原话用暗金竖线引文，核心判断用左粗黑框金句卡 |
| 商业评论／行业分析 | 双轨栏头章节、正文、金融三线斑马表、双列要点卡 | 事实数据走三线斑马表，关键结论配暖金柔底高亮与暗金下划线 |
| 严肃长文／思想专栏 | 报刊导语、双轨栏头、方点细线列表、报刊顶黑线提示卡 | 小节用方黑点锚定逻辑转折，保持克制纸媒秩序 |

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
