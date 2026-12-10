# 主题索引与选择决策表

本表是主题信息的**单一来源**。工作流第 1 步据此向用户展示选项，第 2 步据"组件库文件"列读取对应库；仅在原文已有下划线或排版确有需要新增强调时，才用"正文下划线 CSS"列取值。色值表只定义视觉外观，不规定每段必须新增标记。

每个主题的**英文标识**（用于产物命名 `{中文名}({标识}).html`、Agent 引用）= "组件库文件"列去掉 `theme-` 前缀与 `.md` 后缀。展示给用户仍用中文名。

## 已注册主题

| 主题 | 主色 | 适用场景 | 组件库文件 | 正文下划线 CSS |
|------|------|---------|-----------|---------------|
| 摸鱼绿 | `#059669` emerald | 教程、测评、清单、工具盘点（卡片丰富、信息密度高，默认推荐） | `references/theme-moyu-green.md` | `border-bottom:2px solid #A7F3D0;font-weight:600;` |
| 红白色系 | `#DC2626` 正红 | 深度分析、观点、力量感话题（经典编辑风，编号章节；仅原文有独立引言时使用引言卡，签名/CTA 仅在原文含对应内容或用户明确要求时使用，红色克制点睛） | `references/theme-red-white.md` | `border-bottom:2px solid #FECACA;font-weight:600;` |
| 石墨极简风 | `#52525B` 石墨灰 | 设计、科技评论、专业观点、高端品牌（极简克制、留白理性、全灰阶；有原文引言时使用引言卡） | `references/theme-graphite-minimal.md` | `border-bottom:2px solid #52525B;font-weight:600;` |
| 留白禅意风 | `#4A5D52` 墨绿 | 禅意冥想、极简生活、深度随笔、艺术留白（呼吸感最强；有原文引言时使用引言卡） | `references/theme-zen-whitespace.md` | `border-bottom:1.5px solid #B5C8BC;font-weight:500;` |
| 摸鱼票据风 | `#059669` emerald | 测评、工具对比、创意评测（票据/门票视觉隐喻、编号+硬阴影卡片；评分只在原文或授权提供时展示） | `references/theme-moyu-ticket.md` | `border-bottom:2px solid #A7F3D0;font-weight:600;` |
| 橄榄手记 | `#1e1f23` 墨黑（配橙 `#ed7b2f`） | 内刊手记、深度评测、案例复盘、系统性说明文档（编辑部内刊质感，分节形式多样，信息密度偏高） | `references/theme-olive-journal.md` | `border-bottom:2px solid #ed7b2f;font-weight:600;` |
| 素笺 | `#7C634E` 陶土暖棕 | 随笔、复盘、深度叙事（温润纸感书信手账风；居中对称书卷章头、双细线金句卡、空心环暖米列表） | `references/theme-wedraft-plain-paper.md` | `border-bottom:2px solid #D5C3AA;font-weight:600;` |
| 墨刊 | `#1A1A1A` 浓墨（配暗金 `#9A7B4F`） | 深度报道、人物特稿、商业评论（当代思想报刊风；双轨衬线栏头、暗金细线引文、方点列表与金融三线斑马表） | `references/theme-wedraft-ink-journal.md` | `border-bottom:2px solid #9A7B4F;font-weight:600;` |
| 青岚 | `#1F6B5C` 松青 | 人文科普、认知思考、读书笔记（东方雅集书院札记风；青竹胶囊章头、玉青圆角金句卡与清雅条目卡） | `references/theme-wedraft-jade-notes.md` | `border-bottom:2px solid #96C7B9;font-weight:600;` |
| 蓝图 | `#2356B8` 理性蓝 | AI 技术拆解、方法论、数据研报（精密工程研报架构风；蓝底序号章头、冰蓝胶囊小节、深色终端代码与蓝表头斑马表） | `references/theme-wedraft-blueprint.md` | `border-bottom:2px solid #93B4EB;font-weight:600;` |
| 朱砂 | `#A63D33` 朱砂（配暖金 `#C88A3B`） | 商业锐评、文化叙事、品牌故事（东方朱印锐利观点风；大衬线朱砂章号配暖金竖杠、宣纸金句卡与朱点卡片） | `references/theme-wedraft-cinnabar.md` | `border-bottom:2px solid #E2ABA1;font-weight:600;` |

## 选择建议

新增五套的 ID 均带 `wedraft-` 前缀，是 WeDraft 阅读模板的本地适配，不是上游引擎的直接输出。用户说“蓝图／WeDraft 蓝图／blueprint”时均选 `wedraft-blueprint`，其余四套按名称或上游 ID 对应本表；运行时先读所选库，再按主入口的语义块装配分支执行。原六套及默认摸鱼绿不变。

- 用户明确要自己挑、查看选项或比较主题时，列出相关选项及适用场景，由用户选择。
- 其他排版请求默认由 AI 选择并执行。判断时先看原文承担的阅读任务和真实结构，不只看题材关键词：连续观点/论证、逐步教程、横向工具比较、系统性案例复盘会需要不同的章节节奏、信息密度和强调方式。
- 多个主题都真实适配时，只比较足以分清选择的候选，通常先对照两项；若差异仍未决，再扩展到必要的其他主题，不为凑数列选项。说明各自会怎样组织这篇原文、读者会怎样跟进或查找，再选一套完整应用并在交付时简要说明。比如“测评”只有在条目密集、需要标签/卡片快速扫描时更偏摸鱼绿；当凭证/门票隐喻、编号评价确实服务全文的比较判断时才偏摸鱼票据风，且没有来源的评分不得出现。“深度分析”可用红白色系突出论点和章节锚点，也可用石墨极简风支持设计/科技评论的克制连续阅读；“系统性说明/案例复盘”只有在需要多种结构块承载流程、对照或状态时才偏橄榄手记。主题名或配色本身不能替代这项取舍。
- 候选差异不影响阅读任务或原文结构时，按表格第一行默认主题继续；不要为常规排版生成多套完整主题。选定后全篇只用该主题的组件和骨架，不混搭；用户之后可以要求换主题。
- 同一篇文章只用一套主题，不混搭。

## 下划线色值的权威性

正文关键词下划线一律用上表"正文下划线 CSS"列的值。组件库里可能有浅色下划线变体，那是可选样式；**正文关键词标记以本表为单一权威来源**，避免双轨。

## 新主题登记流程

1. 把主题组件库写入 `references/theme-{英文标识}.md`（五个必备章节见 `skills/laohu-htmlshow-gzh/SKILL.md` 第 6 节）。
2. 在上表登记一行；首个/最常用主题放第一行作为默认推荐。
3. 跑 `python3 {GZH_ROOT}/scripts/component_lint.py {GZH_ROOT}` 确认 0 ERROR。

> 新风格先按公众号排版专项第 6 节判断产物归属；只有已明确的长期主题建设才按 `references/theme-generator.md` 转换并登记，单篇调整不进入此表。
