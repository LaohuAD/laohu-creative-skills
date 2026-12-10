# 蓝图 —— 公众号出版级组件库

由 [公众号排版专项](../../skills/laohu-htmlshow-gzh/SKILL.md) 按 [主题索引](theme-index.md) 选中后读取，并配合 [阅读主题适配与装配](wedraft-adaptation.md) 完成装配后返回主入口第 5 步。ID：`wedraft-blueprint`（精密工程 · 研报架构风，源自 WeDraft 本地深度演进，来源与 MIT 许可见 [UPSTREAM-SOURCES.md](../UPSTREAM-SOURCES.md)）。

## 设计变量速查表

| 变量 | 值与作用 |
|---|---|
| 风格定位 | 精密工程 · 研报架构风 |
| 主色 | `#2356B8`，章头、小节、加粗与卡片重点 |
| 页面底盘 | `#FFFFFF`，`max-width:677px;margin:0 auto` |
| 浅色卡片底 | `#F2F6FD`，导语、金句、提示与要点卡片底色 |
| 正文基线 | `#333C4A`，15px，行高 `1.85`，字距 `0.35px`，两端对齐 |
| 正文下划线 | `border-bottom:2px solid #93B4EB;font-weight:600;`（以 `theme-index.md` 为唯一权威来源） |
| 线条与边框 | `#CFE0F7`，卡片、斑马表与引用边线 |

## 连续手机阅读的主题节奏

理性蓝 `#2356B8` 与冰蓝浅底构建清晰工程研报骨架：章节采用顶细轨配冰蓝横幅＋实底蓝等宽编号块，小节用冰蓝左竖条胶囊标签，结论用带微阴影顶蓝线研报卡，代码块默认深蓝灰终端风提升技术可读性，表格采用蓝底白字表头配冰蓝斑马纹。375 CSS px 优先服务快速定位与数据扫读，320 CSS px 重点检查代码块、长 URL 与多列表格横向局部滚动。

## 组件 1：全局容器

```html
<section style="max-width:677px;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:15px;line-height:1.85;font-weight:400;letter-spacing:0.35px;text-align:justify;color:#333C4A;background-color:#FFFFFF;padding:24px 16px 36px;box-sizing:border-box;overflow-x:hidden;">
  <!-- 全部正文区块放在此容器内 -->
</section>
```

## 组件 2：文章标题（`title`）

```html
<h1 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:23px;line-height:1.45;font-weight:800;letter-spacing:0.2px;color:#16243E;margin:0 8px 24px;padding-left:14px;border-left:5px solid #2356B8;"><span leaf="">原文标题占位</span></h1>
```

## 组件 3：开篇导语／提要卡（`lead`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.86;color:#263650;background-color:#F2F6FD;border:1px solid #CFE0F7;border-left:4px solid #2356B8;border-radius:0 10px 10px 0;padding:15px 18px;margin:0 8px 24px;text-align:justify;"><p style="margin:0;"><span leaf="">原文开篇导语或核心提要占位，仅承载原文已有段落。</span></p></section>
```

## 组件 4：章节标题（`chapter`）

```html
<section style="margin:40px 8px 22px;padding-top:12px;border-top:1px solid #DCE7F8;"><h2 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:19px;line-height:1.48;font-weight:800;letter-spacing:0.2px;color:#16243E;margin:0;padding:10px 14px;background-color:#F2F6FD;border-left:4px solid #2356B8;border-radius:0 8px 8px 0;display:flex;align-items:center;"><span style="display:inline-block;font-family:Menlo,Consolas,monospace;font-size:12px;font-weight:700;line-height:1.3;color:#FFFFFF;background-color:#2356B8;padding:3px 8px;border-radius:4px;min-width:24px;text-align:center;margin-right:12px;flex-shrink:0;"><span leaf="">01</span></span><span style="display:block;min-width:0;flex:1;"><span leaf="">原文章节标题占位</span></span></h2></section>
```

## 组件 5：小节标题（`subheading`）

```html
<h3 style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15.5px;line-height:1.5;font-weight:700;color:#2356B8;background-color:#EDF3FC;border-left:3px solid #2356B8;border-radius:0 6px 6px 0;padding:5px 12px;margin:24px 8px 12px;display:inline-block;"><span leaf="">原文小节标题占位</span></h3>
```

## 组件 6：连续正文（`paragraph`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.85;font-weight:400;letter-spacing:0.35px;text-align:justify;color:#333C4A;margin:0 8px 18px;"><span leaf="">原文连续正文段落占位，保持清晰流畅的手机竖屏阅读节奏。</span></p>
```

## 组件 7：核心金句／结论卡（`callout`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15.5px;line-height:1.8;font-weight:700;color:#193D85;background-color:#EFF5FE;border:1px solid #C1D6F5;border-top:3px solid #2356B8;border-radius:8px;padding:15px 18px;margin:22px 8px;text-align:justify;box-shadow:0 3px 12px rgba(35,86,184,0.07);"><p style="margin:0;"><span leaf="">原文独立加粗的核心金句或关键结论占位。</span></p></section>
```

## 组件 8：原文引用（`quote`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.84;font-weight:400;text-align:justify;color:#38465B;background-color:#F8FAFE;border-left:3px solid #7BA0DE;border-radius:0 8px 8px 0;padding:12px 16px;margin:22px 8px;"><p style="margin:0;"><span leaf="">原文引语或当事人口述占位。</span></p></section>
```

## 组件 9：原文旁注／说明（`note`）

```html
<section style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13.5px;line-height:1.8;color:#4E5C70;background-color:#F6F9FD;border:1px solid #D9E4F5;border-radius:6px;padding:11px 14px;text-align:left;margin:16px 8px 20px;"><p style="margin:0;"><span leaf="">原文口径说明或补充旁注占位。</span></p></section>
```

## 组件 10：重点提示／避坑卡（`tip`）

```html
<section style="background-color:#F1F6FE;border:1px solid #BFD4F4;border-left:4px solid #2356B8;border-radius:6px;padding:13px 16px;margin:20px 8px 22px;"><p style="font-size:13.5px;font-weight:700;color:#2356B8;margin:0 0 6px;line-height:1.5;"><span leaf="">原文提示标题占位</span></p><p style="font-size:14px;color:#2B384B;margin:0;line-height:1.8;text-align:justify;"><span leaf="">原文明确提醒或避坑要点占位。</span></p></section>
```

## 组件 11：无序要点列表（`list`, `ordered: false`）

```html
<section style="margin:16px 8px 22px;"><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 14px;margin:0 0 8px;background-color:#F8FAFE;border:1px solid #DCE7F7;border-radius:6px;"><span style="display:inline-block;width:7px;height:7px;background-color:#2356B8;border-radius:2px;margin-top:8px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.84;color:#333C4A;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第一条原文要点占位</span></p></section><section style="display:flex;align-items:flex-start;gap:10px;padding:10px 14px;margin:0 0 8px;background-color:#F8FAFE;border:1px solid #DCE7F7;border-radius:6px;"><span style="display:inline-block;width:7px;height:7px;background-color:#2356B8;border-radius:2px;margin-top:8px;flex-shrink:0;"><span leaf=""><br></span></span><p style="font-size:14.5px;line-height:1.84;color:#333C4A;margin:0;flex:1;min-width:0;text-align:justify;"><span leaf="">第二条原文要点占位</span></p></section></section>
```

## 组件 12：有序步骤列表（`list`, `ordered: true`）

```html
<ol style="margin:16px 8px 22px;padding-left:0;list-style-position:inside;"><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.84;color:#333C4A;background-color:#F4F8FE;border:1px solid #CFE0F7;border-left:3px solid #2356B8;border-radius:0 6px 6px 0;padding:10px 14px;margin:0 0 8px;text-align:justify;"><span leaf="">第一步原文操作占位</span></li><li style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:14.5px;line-height:1.84;color:#333C4A;background-color:#F4F8FE;border:1px solid #CFE0F7;border-left:3px solid #2356B8;border-radius:0 6px 6px 0;padding:10px 14px;margin:0 0 8px;text-align:justify;"><span leaf="">第二步原文操作占位</span></li></ol>
```

## 组件 13：要点对照卡片组（`cards`）

```html
<section style="display:flex;flex-wrap:wrap;gap:10px;margin:20px 8px 24px;align-items:stretch;"><section style="flex:1;min-width:132px;background-color:#F7FAFE;border:1px solid #CFE0F7;border-top:3px solid #2356B8;border-radius:8px;padding:13px 14px;box-sizing:border-box;"><p style="font-size:14px;font-weight:700;color:#1E4699;margin:0 0 6px;line-height:1.45;"><span leaf="">维度一占位</span></p><p style="font-size:13px;color:#3B4759;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section><section style="flex:1;min-width:132px;background-color:#F7FAFE;border:1px solid #CFE0F7;border-top:3px solid #2356B8;border-radius:8px;padding:13px 14px;box-sizing:border-box;"><p style="font-size:14px;font-weight:700;color:#1E4699;margin:0 0 6px;line-height:1.45;"><span leaf="">维度二占位</span></p><p style="font-size:13px;color:#3B4759;margin:0;line-height:1.75;text-align:left;"><span leaf="">原文对应说明占位。</span></p></section></section>
```

## 组件 14：代码与提示词（`code`）

```html
<section style="margin:20px 8px 24px;"><p style="font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.75;color:#E2E8F0;background-color:#1E293B;border:1px solid #334155;border-top:3px solid #3B82F6;border-radius:8px;padding:14px 16px;margin:0;white-space:pre-wrap;overflow-x:auto;"><span leaf="">原始代码或提示词占位</span></p></section>
```

## 组件 15：图片与图注（`image`）

```html
<section style="margin:22px 8px;padding:6px;background-color:#FFFFFF;border:1px solid #D3E1F5;border-radius:10px;box-shadow:0 3px 12px rgba(35,86,184,0.08);"><span leaf=""><img src="images/example.jpg" alt="来源替代文本占位" style="display:block;max-width:100%;height:auto;margin:0 auto;border-radius:6px;"></span><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12px;line-height:1.65;color:#64748B;text-align:center;margin:8px 4px 2px;"><span leaf="">来源图注占位</span></p></section>
```

## 组件 16：斑马纹数据表格（`table`）

```html
<section style="margin:20px 8px 24px;border:1px solid #C8DAF4;border-radius:8px;overflow-x:auto;"><table style="display:table;width:100%;border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-variant-numeric:tabular-nums;"><thead><tr><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#FFFFFF;background-color:#2356B8;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #1C4596;"><span leaf="">原文表头一</span></th><th style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;font-variant-numeric:tabular-nums;color:#FFFFFF;background-color:#2356B8;padding:10px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #1C4596;"><span leaf="">原文表头二</span></th></tr></thead><tbody><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333C4A;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E1EAF7;"><span leaf="">第一行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333C4A;background-color:#FFFFFF;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E1EAF7;"><span leaf="">对应内容占位</span></td></tr><tr><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333C4A;background-color:#F4F8FE;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E1EAF7;"><span leaf="">第二行占位</span></td><td style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.7;font-weight:400;font-variant-numeric:tabular-nums;color:#333C4A;background-color:#F4F8FE;padding:9px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid #E1EAF7;"><span leaf="">隔行斑马纹占位</span></td></tr></tbody></table></section>
```

## 组件 17：原有来源区与分割线（`references` / `divider`）

```html
<hr style="border:0;border-top:1px solid #CBDDF6;width:100%;font-size:0;line-height:0;height:0;margin:30px auto 22px;">
<section style="padding:14px 16px;margin:24px 8px 16px;background-color:#F6F9FD;border:1px solid #D9E4F5;border-radius:8px;"><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:13px;line-height:1.6;font-weight:700;color:#2356B8;margin:0 0 10px;"><span leaf="">原文参考标题占位</span></p><p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:12.5px;line-height:1.75;color:#58677E;margin:0 0 6px;white-space:pre-wrap;overflow-x:auto;"><span leaf="">https://example.com/source</span></p></section>
```

## 组件 18：行内语义样式（`strong / mark / underline / delete / code / em`）

```html
<p style="font-family:-apple-system,BlinkMacSystemFont,&#x27;PingFang SC&#x27;,&#x27;Hiragino Sans GB&#x27;,&#x27;Microsoft YaHei&#x27;,sans-serif;font-size:15px;line-height:1.85;font-weight:400;letter-spacing:0.35px;text-align:justify;color:#333C4A;margin:0 8px 18px;"><span style="color:#1D4AA8;font-weight:700;"><span leaf="">主色加粗</span></span><span leaf="">、</span><span style="background-color:#E2ECFC;color:#16243E;font-weight:600;padding:1px 5px;border-radius:3px;"><span leaf="">柔和荧光高亮</span></span><span leaf="">、</span><span style="border-bottom:2px solid #93B4EB;font-weight:600;"><span leaf="">主题下划线</span></span><span leaf="">、</span><span style="text-decoration:line-through;color:#888888;"><span leaf="">删除线旧词</span></span><span leaf="">、</span><span style="font-family:Menlo,Consolas,monospace;font-size:13.5px;white-space:pre-wrap;color:#1D4AA8;background-color:#EDF3FC;padding:1px 5px;border-radius:4px;"><span leaf="">inline_code</span></span><span leaf="">与</span><span style="font-style:italic;"><span leaf="">斜体补充</span></span><span leaf="">。</span></p>
```

## 完整文章模板骨架

全局纯白 section → 左蓝厚边研报标题（存在时）→ 冰蓝左厚边提要卡 → 蓝底编号横幅章头（01 / 02…）＋ 15px 紧凑清晰正文 ＋ 按需插入顶蓝线结论卡／冰蓝胶囊小节／蓝色方点列表／深色终端代码／蓝表头斑马表 → 冰蓝边框来源区。 无原文来源的槽位与区块自动省略，不补造英文标签、署名或 CTA；语义块装配脚本 `scripts/render_reading_theme.py` 为确定性输出入口，确保零额外文本节点、兼容画梦枋口播同源对齐。

## 文章类型 → 组件组合配方

| 阅读任务 | 核心组合 | 节奏与补充建议 |
|---|---|---|
| AI 技术拆解／架构教程 | 蓝底横幅章头、冰蓝胶囊小节、深色终端代码、有序步骤条 | 架构对照用双列／三列工程卡片，排错边界用蓝边提示卡 |
| 行业研报／数据评测 | 提要卡、蓝底横幅章头、蓝表头斑马表、顶蓝线结论卡 | 关键指标用深蓝加粗与冰蓝高亮，来源区完整保留可复制链接 |
| 方法论 SOP／效率指南 | 提要卡、蓝底横幅章头、有序蓝边步骤条、参数提示卡 | 流程步骤与避坑提示严格分块，方便读者截图留存 |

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
