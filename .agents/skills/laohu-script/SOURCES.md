# 剧本方法来源与许可台账

**更新时间：** 2026-11-21（由原 `knowledge/剧本方法来源.md` 迁回本 Skill 目录）
**用途：** 追溯本轮剧本方法来源的固定版本、作者归属、许可文本、书目声明和本地候选去向；本文件不是运行入口，也不复制运行规则。

## 固定来源版本

- **仓库：** [jtydhr88/screenwriting-skills](https://github.com/jtydhr88/screenwriting-skills)
- **固定提交：** [`51115f18d160aa8b2ac5813e4432b6f0b425358f`](https://github.com/jtydhr88/screenwriting-skills/commit/51115f18d160aa8b2ac5813e4432b6f0b425358f)（按已核实的 `main` 固定，不随其后续移动）
- **提交元数据：** author Terry Jia，`2026-09-24T21:33:36Z`；committer Terry Jia，`2026-10-03T01:34:42Z`。
- **Git tree：** `1fc571580b426e431559cab8b660e95352ded850`；recursive tree 126 entries / 91 blobs，未截断。
- **本地原文快照：** `.cache/tmp/screenwriting-source/screenwriting-skills-51115f18d160aa8b2ac5813e4432b6f0b425358f/`。
- **校验清单：** 同目录 `SOURCE-MANIFEST.json`；包含文件路径、字节数、Git blob SHA、本地 SHA-256 与逐文件完整性结果。该快照保存 84 个文本文件：5 个 README、1 个 NOTICE、1 个 LICENSE、26 个 Skill 主文件和 51 个配套 Markdown 文件；不含嵌套 `.git`。

本台账中的包说明和书目均是固定提交内 README 的自述。它们记录作者在该仓库中如何介绍方法来源，不等于本台账逐本核验了原书、原剧本、具体版本或引文。后续若把某一理论作为事实性依据使用，应另核可访问的原始出版物及版本；不得仅凭二手仓库中的书名声称已核对原书。

## 归属与引用边界

仓库作者为 Terry Jia。按该仓库 `NOTICE` 的说明，MIT 所指的仓库原创部分包括其四层组织架构、Skill 切分与编排、编号原则、检查表和工作流、入口与媒介边界表、文件约定、仓库脚本及 README 文本。把这些表达、整理和组织方式归于仓库作者；这不表示其中涉及的剧作理论、戏剧文本或剧本案例均由仓库作者原创。

README 将方法关联到多位编剧理论作者及出版物，也列有出版剧本、戏曲文本、曲谱、译本和现代整理本。NOTICE 明确说明，MIT 不覆盖这些第三方材料的引文、译文或整理本权利；结构统计也只是对出版物的观察，不代替出版物。以下库存的“README 自述来源”因此是归属线索，不是对相关观点、文本版本或授权状态的独立认证。

## 26 个来源包与本地候选对象

本表记录本轮26个来源包的最终去向。维护负责人确认的13个正式方法文件已冻结，Commander 已亲自读取并接受方法字段与语言修订。独立审查确认的是原9个文件维护归属中的7项方法缺项和2项路由／适用条件问题；其中7项方法缺项和2项路由／适用条件问题均已在修订中处理，不能将这两类问题说成9个文件都失败。表中“已写”指所选方法已按去向写入且相关字段与措辞经负责人接受，不表示行为或作品质量通过。没有专门本地对象的包按本轮范围标记“不采纳”，不因此新建能力；四个中国戏曲包保留在来源库存，不扩展本地戏曲能力。

| 固定提交中的包 | 来源类别 | README 自述的主要来源 | 本地候选/已选目的地 | 当前状态 |
|---|---|---|---|---|
| `sw-workflow` | 通用流程编排 | 元 Skill；README 称无新来源 | 本地候选对象：无；本轮不采纳外部项目编排流程。 | 不采纳：不移植外部编排流程。 |
| `sw-story-structure` | 通用结构方法 | Syd Field、Blake Snyder、Robert McKee、Julian Hoxter、Neill D. Hicks、陆军 | 本地候选对象：现有 references/narrative-and-structure.md；本轮不采纳该包新增方法。 | 保留本地现有通用结构；外部包本轮不采纳。 |
| `sw-premise-theme` | 前提与主题 | Lajos Egri、McKee、Lisa Cron、Hicks、Hoxter、Snyder、陆军 | 本地目标：references/story-development.md。 | 已写：通用 Premise 12 步 → `references/story-development.md`。 |
| `sw-character-conflict` | 人物与冲突 | Egri、William Indick、McKee、Hicks、Cron、Snyder、陆军 | 本地目标：references/character-and-relationships.md。 | 已写：仅采用具体 Egri 冲突诊断 → `references/character-and-relationships.md`。 |
| `sw-dialogue` | 对白 | McKee《Dialogue》、Richard Walter、Hicks、陆军、Egri、Snyder、梅峰 | 本地目标：references/dialogue-and-audiovisual.md。 | 已写：六种对白模式 → `references/dialogue-and-audiovisual.md`。 |
| `sw-scene-craft` | 场景写作 | McKee、Field、Hicks、Walter、Wendy Jane Henson、Hoxter、梅峰、陆军 | 本地目标：references/scene-development.md。 | 已写：Walter 的十二地点练习与孔尚任《桃花扇》物件链模型分别落入 `references/scene-development.md`，出处不混归。 |
| `sw-format-adaptation` | 格式与改编 | Henson、Walter、Hicks、Field、McKee、Hoxter、Diamond & Weissman、Eric Bork；README 另称网格、纯文本和亚洲格式属行业惯例 | 本地候选对象：references/script-format-and-delivery.md；本轮不增补格式方法。 | 保留本地格式规则；源包增补不采纳。 |
| `sw-truby-anatomy` | 具名方法 | John Truby《The Anatomy of Story》 | 本地目标：references/narrative-and-structure.md。 | 已写：22 构件、四角、道德链与 scene weave → `references/narrative-and-structure.md`。 |
| `sw-genre-anatomy` | 类型方法 | John Truby《The Anatomy of Genres》 | 本地目标：references/genre-anatomy.md，并由 references/specialized-methods.md 的混合工作单调用。 | 已写：12 类本地完整拍表与主／副类型混合方法 → `references/genre-anatomy.md`，由 `references/specialized-methods.md` 混合工作单调用。 |
| `sw-series-structure` | 系列结构 | Daniel Calvisi、Pamela Douglas、Emmanuel Oberg、Neil Landau、Goldberg & Rabkin、Kam Miller、Richard A. Blum、William Rabkin；README 还列多部剧集的结构统计 | 本地承接：references/series-and-production.md 中的集／幕／landmark／场结构方法；Miller 在此包的内容属于单集结构。 | 保留现有系列结构方法；Miller treatment 十要素与六问不归此包。Landau/Calvisi 仅保留已知部分，不声称完整覆盖。 |
| `sw-series-engine-bible` | 系列引擎、开发文档与 Bible | Rabkin、Landau、Oberg、Douglas、Goldberg & Rabkin、Blum、Miller、Calvisi、Evan S. Smith；README 另称从《黑道家族》《Fleabag》《继承之战》观察系列引擎 | 本地目标：references/series-document-templates.md，由 series 与 sitcom 消费者按需读取。Miller treatment 对应源笔记 `plugins/screenwriting/skills/sw-series-engine-bible/reference-samples.md` 第十二节（§12.1，L117–123）；该笔记将十要素模板指向《The Hero Succeeds》第2章 L0623–641，并将六份 treatment 对照指向附录 L8197–9624。 | 已写：Rabkin 十节默认书面 pitch、Oberg 十二组件默认 Bible、Miller 十要素与六问、Goldberg & Rabkin 两份真实 writers’ guidelines 样本归纳卡 → `references/series-document-templates.md`。 |
| `sw-writers-room` | 编剧室与协作流程 | Goldberg & Rabkin、Douglas、Landau、Smith、Blum；Chase、Armstrong、Prebble、Sorkin、Fellowes、Waller-Bridge 的一手叙述 | 本地目标：无新的编剧室公开入口。 | 不采纳：不移植编剧室协作流程；G&R writers’ guidelines 实物卡归入系列文档模板来源。 |
| `sw-sitcom-comedy` | 情景喜剧 | Evan S. Smith、Waller-Bridge《Fleabag》、Landau、Blum、Douglas、Miller | 本地目标：references/series-document-templates.md；由 skills/laohu-script-sitcom/SKILL.md 与系列 Reference 精确消费。 | 已写：Smith 2009 十一节条件字段 → `references/series-document-templates.md`；保留现有 sitcom 专项路线。 |
| `sw-chinese-opera-banqiang` | 中国戏曲·板腔体方法 | 范钧宏、翁偶虹、刘吉典、樊尚林、张庚与郭汉城、顾仲彝、罗怀臻、陆军；README 称结论还来自戏曲文本语料 | 本地目标：无；本轮不新增戏曲专项或交叉条目。 | 不采纳：不扩展戏曲能力。 |
| `sw-chinese-opera-qupai` | 中国戏曲·曲牌体方法 | 李渔、吴梅、王季烈、孔尚任、关汉卿、汤显祖、魏明伦、罗怀臻 | 本地目标：无；本轮不新增戏曲专项或交叉条目。 | 不采纳：不扩展戏曲能力。 |
| `sw-chinese-opera-banqiang-cases` | 中国戏曲·板腔体剧本与曲谱案例 | 《锁麟囊》《沙家浜》《白蛇传》《朝阳沟》《潘金莲》及罗怀臻地方戏等出版剧本、曲谱与创作记录 | 本地目标：无；本轮不新增戏曲专项或交叉条目。 | 不采纳：不扩展戏曲能力。 |
| `sw-chinese-opera-qupai-cases` | 中国戏曲·曲牌体案例 | 《窦娥冤》《救风尘》《金线池》《牡丹亭》《桃花扇》《长生殿》《巴山秀才》等文本及曲牌分析 | 本地目标：无；本轮不新增戏曲专项或交叉条目。 | 不采纳：不扩展戏曲能力。 |
| `sw-american-case-studies` | 美国电影案例 | 梅峰、Walter、MasterClass、Hoxter、Snyder、Field；README 列举多部电影 | 本地目标：无；本轮不新增美国案例库。 | 不采纳：不导入完整美国案例库。 |
| `sw-japanese-screenwriting` | 日本编剧实践 | 泊贵洋编《从零开始做编剧》、MasterClass | 本地保留：skills/laohu-script-japanese/SKILL.md 与 references/regional-practices.md。 | 保留：现有日本专项路线，不新增或改写其方法。 |
| `sw-korean-french-screenwriting` | 韩国与法国编剧实践 | README 自述为国际 MasterClass 资料 | 本地保留：skills/laohu-script-koreanfrench/SKILL.md 与 references/regional-practices.md。 | 保留：现有韩法专项路线，不新增或改写其方法。 |
| `sw-chinese-series-practice` | 中国电视剧实践与产业流程 | 姚扣根、张巍、张明智与宋培义、赵彬彬；Douglas、Blum 的中译本 | 本地保留：skills/laohu-script-chinese/SKILL.md、references/series-and-production.md 与 references/script-format-and-delivery.md。 | 保留：现有国产剧集专项路线；本轮不扩写其生产/格式方法。 |
| `sw-industry-business` | 编剧行业与商业 | Diamond & Weissman、Bork、Hicks、Walter、Henson、Snyder、Hoxter、梅峰、MasterClass | 本地目标：无行业入口；本轮不新增行业商业方法。 | 不采纳：不增加编剧行业/销售能力入口。 |
| `chekhov-dramaturgy` | 契诃夫剧作语料 | 《契诃夫戏剧全集》（焦菊隐、童道明、李健吾译本） | 本地保留：skills/laohu-script-chekhov/SKILL.md 与 references/named-dramaturgy.md。 | 保留：现有契诃夫专项路线。 |
| `ozu-screenplay-style` | 小津安二郎电影剧本语料 | 《小津安二郎剧本集》 | 本地保留：skills/laohu-script-ozu/SKILL.md 与 references/named-dramaturgy.md。 | 保留：现有小津专项路线；作品提及姓名不构成触发。 |
| `succession-series-writing` | 《继承之战》系列剧本语料 | Jesse Armstrong《Succession: The Complete Scripts》第一至四册；Frank Rich、Lucy Prebble 文章 | 本地保留：skills/laohu-script-power/SKILL.md 与 skills/laohu-script-series/SKILL.md。 | 保留：现有《继承之战》专项路线。 |
| `sw-series-case-studies` | 系列剧集案例语料 | Sorkin、Chase、Fellowes、Waller-Bridge 出版剧本；Calvisi、Landau、Miller、Goldberg & Rabkin、坂元裕二、卢熙京相关案例 | 本地目标：无；本轮不导入完整系列案例集。 | 不采纳完整系列案例库；G&R 两份实物样本另归系列文档模板来源。 |

### Miller treatment 的来源归属更正

Miller 的 treatment 十要素与六问应归入 `sw-series-engine-bible`，不是 `sw-series-structure`。固定快照中的 `plugins/screenwriting/skills/sw-series-engine-bible/reference-samples.md` 第十二节 L117–123 明确列出十要素及六问，并将十要素模板指向 Kam Miller《The Hero Succeeds》(2016) 第2章 L0623–641；六份样本的字段对照来自该书附录 L8197–9624。对应本地卡位于 `references/series-document-templates.md#miller-treatment`。`sw-series-structure` 中关于 Miller 的内容是 episode/act/landmark/scene 结构方法，对应现有 `references/series-and-production.md` 结构材料。这里记录的是固定仓库笔记对书籍来源的归属说明，不代表本台账已逐字核验原书或其版本。

### 其他书目作者名更正（2026-10-14）

- 中间冻结版的 `references/specialized-methods.md`（当时 L112）及 `skills/laohu-script-sitcom/SKILL.md`（当时 L94）把 *Writing Television Sitcoms* 的作者写成 Jim Smith。出版社 Penguin 的[修订版书目页](https://www.penguin.com.au/books/writing-television-sitcoms-revised-9781101151624)列作者 Evan S Smith、ISBN 9781101151624；作者的[个人网站](https://writingsitcoms.com/Home_Page.html)亦称 Evan Smith 为该书作者。应记作 Evan S. Smith。
- 同一 sitcom 子级条目把 *Television and Screen Writing: From Concept to Contract* 写成 Joan Blum。Routledge 的[第4版书目页](https://www.routledge.com/x/x/p/book/9780240803975)列作者 Richard A. Blum、ISBN 9780240803975。应记作 Richard A. Blum。

这两项只校正书目作者身份，不改变所选方法；正式规则文件的文字由其原作者按分工修正。本节依据出版社/作者书目页面核对作者身份，不据此声称已核对书中具体方法、页码或引文。

“README 自述的主要来源”列仅为便于追溯而压缩转述，详情以固定快照 README 的四类技能表及“Source books”为准；出版物版本、原文与引文未在本台账重新核验。

## 来源仓库 LICENSE 原文

以下按固定快照 `LICENSE` 原样保留：

```text
MIT License

Copyright (c) 2026 Terry Jia

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

固定快照中 `LICENSE` Git blob 为 `9a83492645adba94a2bc4885c7e98b7957c2e001`，本地 SHA-256 为 `dcf1862caccc15b318642682e347ae9794ca5d3376ece18a0e94773968959276`。许可原文只按上文保留；第三方书籍、剧本、戏曲文本、译本、现代整理本及其引文不因仓库的 MIT 声明而自动纳入该许可。具体再利用前，应以原材料权利状态和使用内容另行判断，本台账不作法律结论。

## 本轮来源选择与最终方法映射（2026-10-14）

维护负责人确认13个正式方法文件已冻结，Commander 已亲自读取并接受方法字段与语言修订。独立审查的最新追加记录核实：原9个文件维护归属中发现的7项方法缺项与2项路由／适用条件问题，均已由原作者修订；不能据此推导9个文件均存在同类信息损失。本节及表中“已写”只记录来源选择和方法写回状态，不作行为或作品质量通过声明。“保留”表示既有本地路线继续存在，不表示它历史上来自此提交；“不采纳”仅限本轮来源融合。

- **已写：** Premise 十二步 → `references/story-development.md`；Truby 二十二构件、四角、道德链与 scene weave → `references/narrative-and-structure.md`；Truby 类型混合及十二类拍表 → `references/genre-anatomy.md`，由 `references/specialized-methods.md` 中的混合工作单调用；Egri 冲突诊断 → `references/character-and-relationships.md`；六种对白模式 → `references/dialogue-and-audiovisual.md`；Walter 的十二地点练习与孔尚任《桃花扇》物件链模型分别写入 `references/scene-development.md`；物件链按《桃花扇》模型归属，不归 Walter。
- **系列文档已写：** Rabkin 十节默认书面 pitch、Oberg 十二组件默认 Bible、Miller 十要素与六问、Goldberg & Rabkin 两份真实 writers’ guidelines 样本归纳卡，以及 Smith 2009 十一节条件格式 → `references/series-document-templates.md`；按需由现有 `laohu-script-series`、`laohu-script-sitcom` 和系列 Reference 消费。Miller 十要素与六问的源包是 `sw-series-engine-bible`，而 `sw-series-structure` 中 Miller 方法只属 episode/act/landmark/scene 结构。Landau 约二十五个条目/十一问、Calvisi 十七项的原来源并未全量纳入；本地只保留已核到的既有方法，不宣称完整复刻源包。
- **保留：** 现有九条三级专项入口继续保持：`laohu-script-chekhov`、`laohu-script-chinese`、`laohu-script-japanese`、`laohu-script-koreanfrench`、`laohu-script-ozu`、`laohu-script-power`、`laohu-script-segmentation`、`laohu-script-series`、`laohu-script-sitcom`。系列与 sitcom 仅作为上述系列文档精确卡片的消费者，不因此新增入口。
- **本轮不采纳：** 外部总流程包、通用结构包新增方法、格式改编增补、完整美国案例库、行业商业入口、完整系列案例库；四个中国戏曲方法/案例包也不进入本地规则、不新增戏曲能力。现有格式与分段/交接规则维持原边界。

行为探针与作品质量证据另按维护记录分别记录；本台账不把方法写回状态推导为行为或质量 PASS。来源台账只负责来源、许可与去向追溯，不承担运行规则，也不复制方法步骤。

## 十步开发流程的来源边界（2026-10-16）

以下资料用于校准本地十步开发流程的专业方法边界。长短片的字数预算、分档转折/序列数、第二幕扩纲比例、地点记录字段、分场比例及四批正文流程，均为本项目面向用户工作流的明确约定，不归因给这些来源，也不称为行业通用定律。

- **故事概念与 logline：** John August，〈What are loglines, and do they even matter?〉（2020），https://johnaugust.com/2020/loglines。该文将 logline 讨论为一至两句的简短推介；本项目约500字的故事概念是另一个开发产物，不能把500字解释成一句长 logline。只有用户明确要短 logline/提案时才另行采用其短格式。
- **转折点：** Syd Field，〈The Paradigm Worksheet〉（2013），https://sydfield.com/syd_resources/the-paradigm-worksheet/。用于理解真正改变故事行动方向的 plot point；本项目六个结构锚点是本地规划选择，不是 Field 的“六点结构”。
- **序列方法：** Paul Joseph Gulino，*Screenwriting: The Sequence Approach*, 2nd ed.（2024），Bloomsbury，https://www.bloomsbury.com/us/screenwriting-9798765104620/。该书讨论不同数量的序列组织；不能据此声称八序列是所有电影的固定标准。本项目八序列只作为至少60分钟长片的默认起稿数，并允许其他媒介/时长或已选方法改变它。
- **调研：** John August，〈Research〉（2003），https://johnaugust.com/2003/research。用于支持围绕陌生职业、制度或地点实际查证，并认识到资料本身不能代替写作；不支持每项调研的固定数量，也不替本项目规定5–8项工作单。
- **场景写作：** John August，〈How to write a scene〉（2007），https://johnaugust.com/2007/write-scene。用于支持先辨认本场需要完成的事、必要人物/地点/时间，再把简要规划重新写成完整场景；不支持“每分钟几场”的固定行业换算，也不把删除测试升级为所有场景都必须推进外部因果的禁令。
- **传统人物变化叙事：** Craig Mazin，Scriptnotes Episode 403，“How to Write a Movie”（2019-06-13），John August 官方逐字稿：https://johnaugust.com/2019/scriptnotes-ep-403-how-to-write-a-movie-transcript。已按逐字稿第78–79行核对其传统好莱坞电影/传统叙事适用边界。本地仅当所处理故事或人物线以传统因果叙事中的信念变化为承重任务时选用：把中心论点写成可争辩的判断，明确主角起初相信什么、怎样维持现状；设计针对其恐惧与关系的失衡事件，让行动、反例、挫败和短暂试行逐步改变他与该论点的关系，最后以承重选择和行动呈现新立场，并在余波看见新状态。群像、开放结尾、观察式或形式型等作品标签本身不决定适用与否，也不把主题变化强加给不承担此任务的作品。midpoint、low point 或情绪惩罚不作固定配额。它不是通用结构定律；本轮宏观“主要观看体验由关键行动、关系变化和结果逐层成立”的创作链是用户决定，不归因于 Mazin。

本地使用时只把以上来源转成适用条件明确的写作动作；涉及现实制度、年代、地点或专业流程的剧本研究，仍须按本轮实际问题查找并核读可定位资料。模型记忆、搜索结果标题和引用本身都不能代替研究结果。

## 创作链变更的用户决定与来源边界（2026-10-18）

用户明确选择：概念除人物目标和结局外，还须确定主要观看体验如何由关键行动、关系变化和结果成立；结构纲、序列、分场、正文与整稿审读逐层承接并实际使用这项体验/行动任务。该决定写入主 Skill 与故事开发 Reference，不依赖读者或市场数据作普遍效果断言。

Mazin 的 Scriptnotes 403 在叙事与结构 Reference 中提供了有来源边界的传统主角变化路径；John August 已列的 logline、research、scene-writing 页面仍仅在各自适用条件下按本作问题参考。以上来源都不自动成为通用法则。本轮运行文件不新增外链，也不要求执行者为已确认的本地流程读取来源页面；来源 URL 保留在本台账供追溯。


## 徐老师逐字稿101题的实施去向与研究来源（2026-10-18）

为避免把逐题研究重复抄入知识库，以下只给最终去向索引；命题、前提、完整操作次序、来源边界和ASR处理见三份逐题报告：

- 01–27 研究报告：本地验证记录
- 28–60 研究报告：本地验证记录
- 61–101 研究报告：本地验证记录
- 标题、源H1行号、字符半开区间和原文长度的机器索引：本地验证记录。源文件 SHA-256：`efa5f3c6e66c5c88c803adadca24328850b8c5cef2f3a39bdf9db4d3643d7e22`；编号严格按实际H1顺序。此索引处于验证缓存，不是创作时需要读取的生产路径。

路径简称：

`SS` [Skill 主文](SKILL.md)；`SD` story-development（历史路径 `references/story-development.md`，2026-11-26 重构已合并/清理）；`NS` narrative-and-structure（历史路径 `references/narrative-and-structure.md`，2026-11-26 重构已合并/清理）；`CR` character-and-relationships（历史路径 `references/character-and-relationships.md`，2026-11-26 重构已合并/清理）；`SC` scene-development（历史路径 `references/scene-development.md`，2026-11-26 重构已合并/清理）；`DV` dialogue-and-audiovisual（历史路径 `references/dialogue-and-audiovisual.md`，2026-11-26 重构已合并/清理）；`SF` script-format-and-delivery（历史路径 `references/script-format-and-delivery.md`，2026-11-26 重构已合并/清理）；`RR` review-and-revision（历史路径 `references/review-and-revision.md`，2026-11-26 重构已合并/清理）；`SM` specialized-methods（历史路径 `references/specialized-methods.md`，2026-11-26 重构已合并/清理）；`GA` genre-anatomy（历史路径 `references/genre-anatomy.md`，2026-11-26 重构已合并/清理）；`SP` series-and-production（历史路径 `references/series-and-production.md`，2026-11-26 重构已合并/清理）；`SDF` series-document-templates（历史路径 `references/series-document-templates.md`，2026-11-26 重构已合并/清理）；`ES`（历史简写，原指 `exemplar-study`，现已归口 [laohu-benchmark](../laohu-benchmark/SKILL.md)）；`LV` [laohu-video](../laohu-video/SKILL.md)。`新增`指已有生产Reference写入可执行方法；`条件使用/路由`指仅按所列材料/交付触发；`沿用`指原规则已足够或依现行能力完成；`排除`指商业/职业话题不迁入剧作规则。具体最终原句以被链接生产文件为准。

| # | 源标题 | 最终去向与状态 |
|---:|---|---|
| 01 | 短剧小说写作的十二个“雷区” | 沿用：主文人物选择、信息期待、对手、对白和细节审读；短剧目标匹配时选 SP 模板。不把十二项变普遍禁忌。 |
| 02 | 速通爆款短剧的创作术语 | 条件使用：NS 悬念/惊奇/谜题与角色/观众知情；短剧任务匹配时选 SP 条件模板，不承诺爆款。 |
| 03 | ai写剧本的七个缺陷 | 沿用：RR 按原稿定位最早断点；不新设 AI 固定缺陷清单或一概删除书面语、沉默等选择。 |
| 04 | 编剧如何手改ai悬疑剧本 | 沿用：NS 证据链；异常逐步指向主角危险时才读 SM#four-part-suspense-scene。 |
| 05 | 编剧如何写高潮戏 | 新增：NS#主角奋斗型高潮收紧资源假败与经验兑现；保留约三分之二假败及成因修法/退出条件。 |
| 06 | 极简版人物小传怎么写 | 沿用：CR 功能小传与人物卡；只在所选商业短剧路线内调用相应人数/字段参数，不强制五栏。 |
| 07 | 爆款短剧写作的正负一理论 | 新增、可选：SP#commercial-short-drama-templates 的情绪正负一记号；+1/−1/0及三种组合仅随该短剧练习，不作普遍术语。 |
| 08 | 银发经济通过ai剧做商业转化 | 排除：AI剧商业转化话术；银发题材若被用户选为创作对象，再按具体人物材料开发。 |
| 09 | 对比《我不是药神》和《欢迎来龙餐馆》 | 沿用：ES 作品比较按同类节点拆目标、替代选择、代价和角色利益；不固化单一道德结论。 |
| 10 | 编剧如何手改ai剧本 | 沿用：RR/SC/DV 依据用户稿修订动作、关系、道具及后续状态；不为丰富而每句添动作或潜台词。 |
| 11 | 讲故事学编剧能发财吗 | 排除：职业发财预测。 |
| 12 | aigc企业倒闭的真相 | 排除：AIGC企业经营/行业判断。 |
| 13 | 如何写好教师题材剧本（全） | 条件沿用：SD/CR 开发教师人物与职业约束；仅在题材/任务成立时，价值立场由用户和人物材料决定。 |
| 14 | 如何写惊悚恐怖故事情节 | 新增、条件使用：GA#closed-space-horror-chase；仅在封闭空间追逃成立时按安全基线、受困、行动破喘息、追逃与因果闭合起稿。 |
| 15 | 剧本写作：爱上女孩五步法 | 新增、条件使用：GA#adolescent-first-love-recognition；仅适用尚未确认心意的青春初恋认知变化。 |
| 16 | 悲剧的“三翻四抖”怎么写？ | 新增：NS#悲剧压力的跨场累积与不可逆兑现；“三番”不是实数三，压力可跨场递进。 |
| 17 | 学习《漫长的季节》写人物对话 | 新增、按需使用：DV#多人交谈与共同生活材料；源场用正式语体维护受辱后的体面，与日常基线形成反差；本地按人物当下关系和策略选语体。 |
| 18 | 如何避免剧本废话连篇水剧情 | 沿用：SC/DV 按信息、行动、情绪和人物关系功能删减重复；不强制把直说改成动作。 |
| 19 | 剧本如何写出高级画面感 | 新增：SC#显能场的四步对比行为结果见证者变化败者回应；若目标不是压服，末步落在相符关系/行动后果。 |
| 20 | 编剧如何写死亡 | 新增：NS#死亡的四种情绪路径；按已建立的未来期待、判断重释、日常缺席或信念接力择一，不为情绪自动加死亡。 |
| 21 | 短剧前十集怎么写 | 条件路由：SP#commercial-short-drama-templates；通用前三集/复合1–30路线按其条件选用。原讲者4–10集特定顺序不另作普适模板，也不与复合路线混并。 |
| 22 | 短剧前三集怎么写 | 新增、条件使用：SP#commercial-short-drama-templates 通用前三集两拍修订版；至少2拍，不覆盖独立两分钟路线≥3拍等参数。 |
| 23 | 《肖申克的救赎》故事大纲 | 沿用：ES/NS 按作者实际选定的原作序列核查事件句、人物行动与后果；“12段”不称为片方结构。 |
| 24 | 短剧大纲现场练习 | 新增、条件使用：SD#快速故事大纲帽子衣服鞋子；选用时保留帽子/衣服/鞋子功能及各自材料边界。 |
| 25 | 电影《星际穿越》人物小传 | 沿用：CR/ES 把身份事实、影片证据、作者解释与当前行动分栏；不复制人物卡模板。 |
| 26 | 《闻香识女人》人物小传 | 沿用：CR/ES 同上；超出核读原片/剧本的心理和医学解释标作推论。 |
| 27 | 速通故事大纲写法 | 新增、条件使用：SD#快速故事大纲帽子衣服鞋子；讲者字数/序列档仅随对应练习，不改本项目默认概念长度。 |
| 28 | 如何写感人的高潮戏 | 沿用：NS/SC/DV 通用高潮、声画和人物选择方法；不以气味、镜头或固定动作数替代主行动兑现。 |
| 29 | 如何写好短剧爽点 | 条件使用：NS 已有报偿/反转因果；仅商业翻盘承诺成立时取“受压—有据扭转—具象后果”，不把羞辱强度当兑现。 |
| 30 | 如何写感受真实的好故事 | 新增：SC#大刺激后的迟发反应让日常动作承受余震；按人物习惯、未完事务和下一选择决定反应，可直说/立即反应。 |
| 31 | 如何写《千与千寻》人物小传 | 新增、按需使用：CR#人物小传按创作交接功能取舍 与 ES；证据和解释分开，不把影片阐释当事实。 |
| 32 | 如何写家庭伦理戏 | 沿用：CR/SC 家庭冲突按依赖、资源、知识、承诺和行动回应组织；现实取证/制度另行核实。 |
| 33 | 如何写女频爽剧 | 条件路由：SP 短剧模板只按当前商业承诺选用；不固化女频情绪或性别价值模式。 |
| 34 | 如何写男频爽剧 | 条件路由：SP 短剧模板只按当前商业承诺选用；不固化男频题材、能力或惩罚公式。 |
| 35 | 拉片电影《弱点》学编剧技巧 | 沿用：ES 个别场面拉片；只在报告核读的《弱点》厨房/餐桌段落使用，不扩为独立普适法。 |
| 36 | 五分钟速通剧本格式 | 沿用：SF 按用户/接收方格式及当前媒介交付；不规定跨媒介唯一格式。 |
| 37 | 如何写老年题材短剧 | 条件使用：SD 按具体老年人物关系/生活开发；商业短剧集数/场数只在用户选路线时按 SP 参数。 |
| 38 | 如何写感人催泪的戏 | 新增：SC#情绪场景的八种可选建法；八法按各自前提择用，保留条件和顺序，不要求齐用。 |
| 39 | 爆款短剧的三种情绪 | 条件使用：SP 情绪正负一记号作为可选短剧推进法；三种序列不转换成每集情绪指标。 |
| 40 | 爆款短剧女主如何设定 | 沿用：CR 按女主当下目标、选择、限制和关系建模；不以“爆款女主”作统一人物模板。 |
| 41 | 新人编剧如何拿到合作机会 | 排除：新人职业合作机会与编剧就业讨论。 |
| 42 | 短剧怎么给人物起名字 | 新增、按需使用：CR#名字先满足听辨与故事使用；从听辨、时代地域、称呼和协作可读性选择名字，不硬造寓意。 |
| 43 | 短剧如何写一句话故事核 | 沿用：SD 概念/故事核心；500字概念不换成一句logline，也不以单一标题句取代故事目标与变化。 |
| 44 | 短剧主要人物有几个 | 条件使用：CR 按故事功能确定人物；≤4人等只随 SP 已选短剧练习，不当通用人数上限。 |
| 45 | 如何挑选小说改剧本 | 新增、条件使用：SM 跨媒介改编与 SM#novel-to-commercial-short-drama；按目标媒介重排功能，不逐句搬运。 |
| 46 | 人物小传实操课3 | 新增、按需使用：CR#人物小传按创作交接功能取舍；根据交付/交接用途选字段并区分事实、推断和假设。 |
| 47 | 人物小传实操课2 | 新增、按需使用：CR#人物小传按创作交接功能取舍；同46，避免把教学案例或五栏全体强制化。 |
| 48 | 如何写故事大纲2 | 沿用：SD 大纲开发；人物/冲突局部失真时可读 CR#Egri-冲突诊断，按触发、目的、回应、策略和后果修复。 |
| 49 | 如何写故事大纲 | 沿用：SD 大纲开发；CR#Egri-冲突诊断仅在冲突静止、跳跃、递进或预示需校准时局部调用。 |
| 50 | 一句话区分os和vo | 沿用：SF O.S./V.O.及设备声源按本地格式定义；不混并不同声源。 |
| 51 | 如何写好人物动作 | 沿用：SC/DV 写可演动作及动作对象、回应、可见后果；不加固定动作模板。 |
| 52 | 好台词让人物跃然纸上 | 新增、按需使用：DV#把人物卡转成当场的声口与权力动作；沿用已写对白锚点并按关系/风险变化。 |
| 53 | 剧情号剧本怎么写 | 条件路由：主文步骤1–10按用户要求写短内容/剧情号；视频提示词/制作仅在明确下游请求时交 LV，不增加发布频率或平台公式。 |
| 54 | 如何写优质的台词3 | 沿用：DV#从目的写出说法，按事实、人物当下目的和关系决定直说/潜台词。 |
| 55 | 如何写优质的台词2 | 新增、按需使用：DV#让留白可以被看懂；半句/重复须保留所指并改变压力、对象、语气或后果。 |
| 56 | 如何写优质台词 | 新增、按需使用：DV 长思辨/长句由角色知识、经历、听者和当下行动成立；不规定台词必须短或口语。 |
| 57 | 短剧高潮戏怎么写 | 沿用：NS 证据链与高潮主行动结算；揭晓按来源、权限、证据限度、各方知情及后续选择组织，不把身份标记自动当法律证明。 |
| 58 | 剧本课实操：续写悬疑反转戏 | 沿用：NS 区分悬念/惊奇/谜题和知情差；悬疑日常异常递进场面可选 SM#four-part-suspense-scene；不续写成未经源文本支持的剧情事实。 |
| 59 | 爆款女频戏节拍表3 | 新增、条件使用：SP#commercial-short-drama-templates 1–30集复合路线；仅商业/职业权利争夺+亲缘身份谜团+亲密关系三线共存时按每集点数、顺序与情绪任务使用。 |
| 60 | 爆款女频戏节拍表2 | 新增、条件使用：同59；11–20集错误后果、关系/资源状态接续须按当前本作材料落地。 |
| 61 | 爆款女频戏节拍表1 | 新增、条件使用：同59；1–10集顺序与情绪节点按该复合结构/任务选用，不外推女频市场规律。 |
| 62 | 如何写95分以上男频戏前三集 | 新增、条件使用：SP#commercial-short-drama-templates 能力驱动前三集；性别不决定能力、关系或人物价值。 |
| 63 | ai漫剧剧本和成片问题汇总 | 沿用：RR 检查剧本因果/人物知识/连续性；成片一致性与镜头生产仅在下游任务交 LV/资产技能。 |
| 64 | 编剧和ai制作朋友未来五年发展规划 | 排除：编剧与AI制作行业未来五年职业规划。 |
| 65 | 用我的选题思路拿到结果 | 沿用：SD 选题从人物问题/事实材料转化为可写故事；职业业绩与商业转化不承诺。 |
| 66 | 写一场套路化的悬疑戏份 | 新增、条件使用：SM#four-part-suspense-scene；严格保留熟悉日常→时间责任→私人物件异常→熟人异常→个人危险的因果顺序。 |
| 67 | 小说如何改成剧本 | 新增、条件使用：SM#novel-to-commercial-short-drama；改编时保留功能映射、首集和后续节点及适用集长范围，不逐句压缩小说。 |
| 68 | 通过一场悬疑戏学着写剧本 | 沿用：NS 悬念/知情信息路径；SF O.S./V.O.及实际声源按本地定义执行。 |
| 69 | 如何写95分以上的故事结局 | 新增：NS#结尾目标结算失去转化或保留；按已建立目标与价值转向结算，不额外保证分数。 |
| 70 | 编剧三个实用“法宝” | 沿用：SD 主题/灵感材料转行动；ES 带问题核读作品并把观察转为本作选择。 |
| 71 | 人物小传实操课：《阿甘正传》 | 沿用：CR/ES 人物证据、解释、行动分开；原作脚本仅按报告核读的末段，不宣称核完影片全片。 |
| 72 | 张雪峰老师谈编剧，我有话要说 | 排除：行业人物对编剧职业的观点，不据此改写创作流程。 |
| 73 | 张雪峰老师对编剧行业的看法 | 排除：编剧行业预测/职业市场论；可核事实不转成剧作质量原则。 |
| 74 | ai制作不等于短剧 | 沿用、条件交接：NS 按媒介与作品承诺选择；实际视频制作按用户请求交 LV；排除行业趋势判断。 |
| 75 | 如何写出第一个原创本 | 沿用：SD 从用户主题/材料发展首个原创剧本；不施加投稿成功保证。 |
| 76 | 肖申克的救赎，天台戏的四个节拍 | 新增、条件使用：SM#professional-skill-risk-and-mutual-benefit；共享处境、真实需要与专业资源交换条件成立时按四步组织。 |
| 77 | 编剧要学的绝对不是短剧技巧 | 沿用：NS 依媒介/目标选方法；不采纳“绝对不学短剧技巧”的普遍禁令。 |
| 78 | ai漫剧提示词+脚本 | 条件交接：用户要求视频提示词/漫剧制作时交 LV；剧本创作仍在本 Skill 内，不写通用提示词控制参数。 |
| 79 | 剧本的三大天坑 | 新增、按需使用：CR 对手价值/规则立场与行动/资源阻力两轴；可由同一人或不同载体承担，不强造双反派。 |
| 80 | 帮你写好一场甜宠戏 | 沿用：SC/DV 从双方行动、回应和关系状态写甜宠/亲密戏；只有确为暧昧关系未确认时另读 SM#flirtation-four-and-six-stage-route。 |
| 81 | 如何写出前三集爆款短剧 | 新增、条件使用：SP 两分钟单集路线，保留其约450字/分钟、约900字/集、前三集约2700字及其场数/人物/功能拍参数；与通用路线分开。 |
| 82 | 旁白vo，内心独白和画外音os怎么用 | 沿用：SF 按本地定义区分旁白、内心独白、画外音与设备声。 |
| 83 | 剧本创作核心技巧：如何设置反派 | 新增、按需使用：CR 对手价值/规则与行动/资源两轴，回填现有人物卡而非复制系统。 |
| 84 | 剧本创作核心技巧：人物小传写法 | 沿用：CR 人物卡按当前创作/交接需要取字段；姓名与经历不无目的扩写。 |
| 85 | 短剧之后下一个风口：AI互动剧 | 新增、条件使用：SM#interactive-choice-state-branches；只对当前交付确需玩家选择/状态分支的互动作品，保留选项、状态更新、后果及汇合差异。 |
| 86 | ai无法取代编剧：编剧如何使用ai | 沿用：RR 定位与修复、runtime 作者职责及成品保真；不采用AI替代/不可替代的绝对结论。 |
| 87 | 剧本核心创作技巧：精通剧本格式三 | 沿用：SF 按项目/用户格式写场头和动作；不把“精通格式三”升级成普通场景固定镜头规则。 |
| 88 | 剧本创作：直戳人心的电影台词 | 沿用：DV/ES 核读完整对话上下文，抽取人物行动和关系功能；不复制金句入本作。 |
| 89 | 剧本创作核心技巧：精通剧本格式二 | 沿用：SF 按指定/既有格式，保留△和场号接口。 |
| 90 | 剧本创作核心技巧：精通剧本格式一 | 沿用：SF 同89；用户/接收方指定优先。 |
| 91 | AI影视行业分析：团队和个人案例解析 | 排除：团队/个人案例的AI影视行业经营分析。 |
| 92 | 新人编剧遇到了最好的时代 | 排除：行业机会/“最好时代”职业观点；项目给实际限制时按约束执行。 |
| 93 | 剧本创作核心技巧：剧本格式速通 | 沿用：SF 基本剧本格式；不强制另加人物表、镜头或情绪批注。 |
| 94 | ai制作公司的出路：原创精品系列内容 | 条件路由：系列项目需 Bible/开发包时读 series-and-production.md#series-bible-and-development-package 与 series-document-templates.md；行业“原创精品”盈利路径不入创作规则。 |
| 95 | 我们搞一部中医电影 | 沿用：用户选择中医题材时用 SD 构思，并在步骤3核医学/行业事实；不让故事服从未经证实的疗效宣传。 |
| 96 | 为什么没有中医题材的好电影 | 沿用：SD+步骤3调研，先定义作品范围/“好”的判据并区分未检索到与不存在；医疗结论需权威证据。 |
| 97 | 影视行业干货：未来发展的三个方向 | 条件使用：NS 按用户选择视听奇观/长线陪伴/交互承诺；交互仅局部读 SM#interactive-choice-state-branches，不采纳行业趋势断言。 |
| 98 | AI影视行业分析：到底谁能盈利 | 排除：AI影视盈利模型、产量和分账；真实项目规格仅作当轮输入。 |
| 99 | 中国喜剧的四大宗师：他们的“武功秘籍”是什么 | 新增、条件使用：SM#comedy-scene-mechanism；本轮喜剧承诺与场面需要具体笑点/反应路径时轻量使用，不启动 sitcom 全流程。 |
| 100 | 剧本创作核心技巧：男女暧昧戏怎么写 模板直接拿去用！ | 新增、条件使用：SM#flirtation-four-and-six-stage-route；仅关系由未确认走向可辨暧昧时使用；不同意愿和关系边界依人物前提写。 |
| 101 | 创作干货知识：五个方法帮编剧和导演找灵感 有时间去试试吧 | 沿用/按需：SD+ES 创作卡住时从身体状态或带问题读原作生成候选材料，再以目标/阻碍/选择/代价筛回本作；Stanford 证据仅支持步行对特定发散任务的可选启动。 |

### 本轮逐题研究实际核读来源与边界

以下仅汇总本轮新增/复核的实际阅读范围；逐题报告列有具体标题对应来源。报告按长段字符切块回读源文，不以H1标题或搜索摘要代替全文；全片未核的案例均不写成原作事实。

- **01–27：** Aristotle《诗学》MIT 英译 VII–XI 全段；Brewer 与 Lichtenstein 1982 技术报告 PDF 第12–17页（印刷页10–15）；Hitchcock 1937 “My Own Methods” BFI 重刊全文；Truby、Syd Field、McKee 作者官网对应方法页与 Egri 出版社简介；Mirowski 等2022论文全文研究设计/结果；Li 等2026 ConStory-Bench 摘要/结果；村寨“包袱”相声术语文章及其引用信息。直接出处：[Poetics VII–XI](https://classics.mit.edu/Aristotle/poetics.1.1.html)、[Brewer/Lichtenstein PDF](https://files.eric.ed.gov/fulltext/ED222854.pdf)、[Hitchcock/BFI](https://www.bfi.org.uk/sight-and-sound/features/alfred-hitchcock-my-own-methods)、[Truby](https://truby.com/the-anatomy-of-story/)、[Syd Field](https://sydfield.com/syd_resources/the-paradigm-worksheet/)、[McKee](https://mckeestory.com/do-your-scenes-turn/)、[Egri/S&S](https://www.simonandschuster.net/books/Art-Of-Dramatic-Writing/Lajos-Egri/9780671213329)、[Mirowski et al.](https://arxiv.org/abs/2209.14958)、[Li et al.](https://aclanthology.org/2026.findings-acl.410.pdf)、[云村寨“包袱”](https://www.yuncunzhai.com/book/160389.jhtml)。作品资料只核Sony《一个都不能少》、YTV《名侦探柯南》第50集、Universal/AFI《闻香识女人》、Paramount《星际穿越》、Disney《复仇者联盟4》官方剧本PDF、DC《小丑》与湖北长江电影集团《欢迎来龙餐馆》官方页面：[Sony](https://www.sonypictures.com/movies/notoneless)、[YTV](https://www.ytv.co.jp/conan/archive/k19970303.html)、[Universal](https://www.universalpicturesathome.com/movies/scent-of-a-woman)、[AFI](https://catalog.afi.com/Film/59384-SCENT-OF-A-WOMAN)、[Paramount](https://www.paramountpictures.com/movies/interstellar)、[Disney剧本PDF](https://disneystudiosawards.s3.amazonaws.com/avengers-endgame/Avengers_Endgame.pdf)、[DC](https://www.dc.com/movies/joker-2019)、[湖北长江电影集团](https://www.hbfilm.com.cn/News/2026080618464350467502)。上述页面不能替代未逐场观看原片。逐题报告（本地验证记录）记录每个来源具体支撑和不支撑之处。
- **28–60：** Aristotle《诗学》Perseus 英译 VII–XI；Egri 出版社版本说明；Peter Brooks《The Melodramatic Imagination》Yale 出版社简介；Academy/Nicholl 格式页；Studio Ghibli 官方《千与千寻》作品页和公司资料页（仅作品身份/署名/年份/时长）；Hitchcock BFI 自述相应章节；《弱点》IMSDb剧本中厨房—餐桌片段及 Script City 版本资料；《雷雨》可定位节选和学术期刊摘要（没有通读全剧）。直接出处：[Poetics VII–XI/Perseus](https://beta.perseus.tufts.edu/urn:cts/greekLit/tlg0086.tlg034.butcher1911-eng2:7/)、[Egri/S&S](https://www.simonandschuster.com/books/The-Art-of-Dramatic-Writing/Lajos-Egri/9781439123799)、[Brooks/Yale UP](https://yalebooks.yale.edu/book/9780300065534/the-melodramatic-imagination/)、[Academy/Nicholl](https://www.oscars.org/nicholl/screenwriting-resources)、[Ghibli《千与千寻》](https://www.ghibli.jp/works/chihiro/)、[Ghibli公司资料](https://www.ghibli.jp/profile/)、[Hitchcock/BFI](https://www.bfi.org.uk/sight-and-sound/features/alfred-hitchcock-my-own-methods)、[《弱点》剧本片段](https://imsdb.com/scripts/Blind-Side,-The.html)、[剧本版本资料](https://www.scriptcity.com/blind-side.html)、[《雷雨》节选](https://hantang.github.io/yuwen/高中必修下册/第二单元/雷雨（节选）/原文/)、[学术摘要](https://jysh.cbpt.cnki.net/portal/journal/portal/client/paper/5eb839213b566c28faa4446f22a78a84)。原作片段之外的心理推断均按报告保留为讲者解释/假设。逐题报告（本地验证记录）列出逐项范围。
- **61–101：** Aristotle《诗学》MIT 英译 VI–XI；Hitchcock BFI 自述有关《Sabotage》的段落；《肖申克的救赎》Daily Script 屋顶段对应场次57–60及Warner作品页；Eric Roth《阿甘正传》公开剧本末段；Oppezzo/Schwartz 2014 Stanford论文全文11页（摘要、方法、实验结果、讨论）；Hutcheon《A Theory of Adaptation》Routledge 出版社简介和目录（未读整书）；《Hamlet on the Holodeck》MIT Press 出版社简介；香港电影资料馆周星驰条目；WeTV《漫长的季节》官方页仅核剧集身份/集数/类型，未定位题中暧昧戏；中医题材使用国家电影局备案、河南官方、广州中医药大学、新影集团页面核作品/项目存在，不证明医学疗效、市场热度或“题材空白”。直接出处：[Poetics VI–XI/MIT](https://classics.mit.edu/Aristotle/poetics.1.1.html)、[Hitchcock/BFI](https://www.bfi.org.uk/sight-and-sound/features/alfred-hitchcock-my-own-methods)、[《肖申克的救赎》剧本](https://www.dailyscript.com/scripts/shawshank.html)、[Warner作品页](https://www.warnerbros.co.jp/home_entertainment/ur43pbq5w9-c/)、[《阿甘正传》剧本末段](https://www.dailyscript.com/scripts/forrest_gump.html)、[Oppezzo/Schwartz Stanford论文](https://aaalab.stanford.edu/assets/papers/2014/Give_your_ideas_some_legs.pdf)、[Hutcheon/Routledge](https://www.routledge.com/A-Theory-of-Adaptation/Hutcheon/p/book/9780415539388)、[Hamlet on the Holodeck/MIT Press](https://mitpress.mit.edu/9780262631877/hamlet-on-the-holodeck/)、[香港电影资料馆周星驰条目](https://www.filmarchive.gov.hk/documents/6.-Research-and-Publication/06-02-Filmmakers-Search/English/Stephen-CHOW_e.pdf)、[WeTV《漫长的季节》](https://wetv.vip/en/play/srw3kfh68aa9y3b/a0046nn1ili)、[国家电影局备案](https://www.chinafilm.gov.cn/dybalxgs/202210/t20221013_585299.html)、[河南官方《医圣》简介](https://ny.rootinhenan.gov.cn/sitesources/ny/page_pc/whwht/articlee8fea68572db4b84b6b07491752a94a4.html)、[广州中医药大学](https://www.gzucm.edu.cn/info/1091/113211.htm)、[新影集团](https://www.cndfilm.com/2026/01/11/ARTIeTXa5rGFYe50VlSrkYXt260111.shtml)。逐题报告标记每页/段的支持边界及未定位的原作场面。研究报告（本地验证记录）。

Brewer/Lichtenstein关于信息叙述顺序的阅读只支持悬念、惊奇、好奇各有不同的观众知情关系与兑现方式；它不把三者规定为全剧唯一目标。Hitchcock文章明确区分已拍方法与未采用构想；讲者/来源的具体路线被保留为有触发条件的起稿法，不将未验证的“爆款”、评分、受众效果或市场数字登记为质量证据。无真实读者/观众/制作接收结果，本轮不记 ROUTE、BEHAVIOR 或 QUALITY PASS。

## 表演括注：选择性强调与可执行提示（2026-10-18）

用户最新决定：表演括注只在需要着重突出情绪或表演转向时出现；普通台词不逐句添加。此决定取代上一轮“每段必填”，不取消实际声源需要的 O.S.、V.O. 或设备标记。上一轮22段全部带括注只证明旧格式覆盖，不能证明表演有效；随后用户明确反馈括注宽泛、缺乏作用，不能继续以覆盖率验收情绪质量。

- Judith Weston，本人网站《Top 10 Ideas from Directing Actors》，核读第1–3点。https://judithweston.com/web/archive/top-10-ideas-directing-actors 。过程工具包括动词、事实、意象、身体生活和事件；人物关系及彼此影响是工作对象，逐个表情与读法的微观控制可能导致僵硬。本地适配为先由情境、对人目的与情绪形成必要表演区别，再选局部信号；不是把所有形容词判错，也不是每句强制写一个行动动词。未取得该书试读PDF，未声称通读全书。
- John August、Craig Mazin，Scriptnotes第533期《We See and We Hear》（2022-02-02），核读逐字稿关于括注/动作的第212–225行。https://johnaugust.com/2022/scriptnotes-episode-533-we-see-and-we-hear-transcript 。括注影响台词读法、停顿、语气与意图，极短且紧贴台词的小动作也可放入；独立或多角色动作展开在动作块。本地不照搬英文词数经验，不以括注长短直接判质量。
- John August，《Big Fish》FINAL PRODUCTION DRAFT，作者官网Library提供的最终拍摄稿，第194场，PDF第121页（零基页120）。https://johnaugust.com/library ；PDF：https://johnaugust.com/downloads_ripley/big-fish.pdf 。核读父亲去世后儿子进入走廊打电话的连续上下文：括注“voice cracking”与短短开口、前后的眼泪和身体遮掩共同呈现悲伤失控，未逐句说明情绪。只迁移把情绪落实为说话中发生的可听变化及其与动作块的分工，不复制对白或规定所有人都要哽咽。
- 曹禺《雷雨》，人教版《语文·必修下册》第5课节选，注明取自《曹禺选集》人民文学出版社2004年版、有改动。教材镜像PDF：https://files.rdfzer.com/original/2X/f/f05bf0b295dfb0a5b14019dbb1db83d41fcd6ef5.pdf 。核读搜索索引返回的相认前后连续节选（教材第30页附近），非全书；网页PDF直接打开因24.6MB大小限制失败。短提示“忽然严厉地”接在身份逐渐明朗及比较相貌之后，标明对人态度的突变。它说明简短情绪词能由上下文取得具体含义，不能归纳成“形容词全无效”或一律加细碎动作；这里只作选段文本及本地分析的依据，不证明普遍表演效果。

运行方法唯一写在 references/script-format-and-delivery.md（历史路径 `references/script-format-and-delivery.md`，2026-11-26 重构已合并/清理） 的台词行与表演括注；主文起草、对白方法、审稿及相关评测接回该处。方法来源不替代当前作品实际审读，真人演出效果未验证。
## 2026-11-21 重构剥离的书目版次与归属边界

本节集中收纳从 `laohu-script` 六份专项/路由参考文件与对应 L3 子技能中剥离出的书目版次、样本文本尺度及归属边界，使运行时参考保持高密度正向可执行，同时保证全部出处可追溯（仓库根许可见 [LICENSE](../../../LICENSE)）：

- **类型拍序与混合（genre-anatomy.md（历史路径 `references/genre-anatomy.md`，2026-11-26 重构已合并/清理）、specialized-methods.md（历史路径 `references/specialized-methods.md`，2026-11-26 重构已合并/清理））**：
  - 十二类模型、拍序、哲学及分支据 John Truby, *The Anatomy of Genres*（2022）；六步混合工作单为 `screenwriting-skills` 对书中 Rule 2 与类型表的流程编排，中文表按源包 `reference.md` 与 `reference-cases.md` 汇编，非原书逐字直译。
  - 源书案例以电影与小说为主；明确论及的剧集应用仅四项（Crime 季级道德序列、Gangster 凡人史诗、Comedy 至少四位平等自发人物、Fantasy 锦标赛结构），其余向剧集迁移属本地适配。
  - 封闭空间追逃与青春初恋认知五步来自教学拆解迁移（原课分别论及《名侦探柯南》与《怦然心动》片段），只迁移功能次序，不照搬原片剧情。
- **系列开发、情景喜剧与开发文档模板（series-and-production.md（历史路径 `references/series-and-production.md`，2026-11-26 重构已合并/清理）、series-document-templates.md（历史路径 `references/series-document-templates.md`，2026-11-26 重构已合并/清理）、[laohu-script-series](skills/laohu-script-series/SKILL.md)、laohu-script-sitcom（历史路径 `skills/laohu-script-sitcom/SKILL.md`，2026-11-26 重构已合并/清理））**：
  - 核心书目与版次：William Rabkin, *Writing the Pilot: Creating the Series*（2017，含附录 Mooresville Pitch 十节实物）；Emmanuel Oberg, *Writing a Successful TV Series*（2023，第三章十二组件，原书仅列 Series Title 与创作者署名为唯一强制项）；Kam Miller, *The Hero Succeeds*（2016，第二章十要素与附录六份学生 treatment 样本）；Lee Goldberg & William Rabkin（2003，《Diagnosis Murder》四页版与《Martial Law》十页版两份实务指南，本地归纳为八栏协作卡及职务介入授权四问）；Evan S. Smith, *Writing Television Sitcoms*（2009，第二十章十一节与附录 A 英文排版）；Neil Landau, *The TV Showrunner’s Roadmap*（2014/2022 版次须区分）；Pamela Douglas, *Writing the TV Drama Series*（3rd ed., 2011）；Richard A. Blum, *Television and Screen Writing*（4th ed., 2001）；Daniel Calvisi（Pilot/Story Map）。
  - 模板完整度边界：本地未载齐 Landau 约 25 项 Essential Guideposts / 11 项 pitch 配方及 Calvisi 17 栏完整 Story Map 原表，仅保留已核方法，不冒称完整原表。
  - 历史格式尺度边界：2001–2014 年美式广播剧页数、幕数（teaser+4/5/6 幕）、多机 standing sets 数量与英文词数/页数上限（如 Oberg 3 词标题、Miller 30 词 logline、Smith 10–15 页与 8–10 条 springboards）均属对应年代美式英文语境，不机械换算为中文字符或国产剧时长。
  - 拍摄稿案例边界：*The West Wing Script Book*（Newmarket, 2002，带原生 ACT 标）；*The Sopranos: Selected Scripts from Three Seasons*（Warner, 2002，无原生 ACT 标）；*Downton Abbey: The Complete Scripts, Season Two*（含 Fellowes 脚注）；Phoebe Waller-Bridge, *Fleabag: The Scriptures*（2019，两季 12 集）。凡原剧本无幕标而按分析拆幕者，须标明分析者推断。
  - 商业短剧参数边界：前三集三路线、情绪 `+1/−1/0` 记号、1–30 集权利/亲缘/亲密复合骨架及小说转 60–100 集 90 秒短剧均属条件化起稿练习参数（详见上节徐老师逐字稿台账），原课堂市场定位标签不作性别定律，项目合同与接收方规格优先。
- **国产剧集实践（series-and-production.md（历史路径 `references/series-and-production.md`，2026-11-26 重构已合并/清理）、laohu-script-chinese（历史路径 `skills/laohu-script-chinese/SKILL.md`，2026-11-26 重构已合并/清理））**：
  - 姚扣根《电视剧写作概论》（上海人民出版社，2016，六件立项策划包与 45 分钟分段结构）；张巍等《电视剧改编教程》（中国电影出版社，2014，五类扩容改编与长篇容量）；张明智、宋培义主编《电视剧出品人与制片人教程》（中国广播影视出版社，2016 年 10 月第 1 版，评审与制片文件链）。旧书所载机构名、播出惯例、法规与字数容量均属出版时点参照。
- **具名戏剧与地域实践（named-dramaturgy.md（历史路径 `references/named-dramaturgy.md`，2026-11-26 重构已合并/清理）、regional-practices.md（历史路径 `references/regional-practices.md`，2026-11-26 重构已合并/清理） 及对应 L3 子技能）**：
  - 契诃夫：《契诃夫戏剧全集》（焦菊隐、童道明、李健吾译本）剧作语料比较，入口见 laohu-script-chekhov（历史路径 `skills/laohu-script-chekhov/SKILL.md`，2026-11-26 重构已合并/清理）。
  - 小津/野田：《小津安二郎剧本集》及 Donald Richie 英译 *Tokyo Story*（Stone Bridge Press, 2003）等语料观察（含《晚春》《麦秋》《东京物语》《浮草》《秋日和》《秋刀鱼之味》场次定位数据），入口见 laohu-script-ozu（历史路径 `skills/laohu-script-ozu/SKILL.md`，2026-11-26 重构已合并/清理）。
  - 权力群像：Jesse Armstrong 等署名 *Succession: The Complete Scripts* 四卷（Faber & Faber, 2023）、前言与 Note on the Text，及 Frank Rich、Lucy Prebble 编剧室记述，入口见 laohu-script-power（历史路径 `skills/laohu-script-power/SKILL.md`，2026-11-26 重构已合并/清理）。
  - 日本编剧实践：泊贵洋编《ゼロからの脚本術：10人の映画監督・脚本家のプロット論》（誠文堂新光社，2010，ISBN 978-4-416-81053-8）及《故事创作大师班·国际卷》日本章节与旧工作单，入口见 laohu-script-japanese（历史路径 `skills/laohu-script-japanese/SKILL.md`，2026-11-26 重构已合并/清理）。
  - 韩法编剧实践：刘大鹏编《故事创作大师班（国际卷）》（北京联合出版公司／后浪电影学院，2021，ISBN 9787559656414）吴胜郁、崔石焕、弗雷德里克·奥比坦讲者章节（另见奉俊昊 2019 年 BAFTA 编剧讲座关于《寄生虫》人物互动的说明），入口见 laohu-script-koreanfrench（历史路径 `skills/laohu-script-koreanfrench/SKILL.md`，2026-11-26 重构已合并/清理）。
- **造梦框架同步升维（2026-11-23）**：吸收新版《万能造梦框架》协同留白媒介定位（给演员表演、镜头停顿与剪辑留呼吸空位）、题材质地分流与立意海拔轻自检、爆点场与铺垫场两阶段解耦、核心母体以少总多、2–3 处黄金记忆锚点（与场尾锤自然合一）、高阶对标快校开关及放飞—扫疤物理分离，增量融合至 `SKILL.md`、`pre-design.md`、`scene-development.md`、`dialogue-and-audiovisual.md` 与 `review-and-revision.md`。

- **造梦框架全维大重构与四大品类专项重组（2026-11-26）**：按最新版万能造梦框架做热路径大瘦身（从 26 文件/285 KB 精简为 9 文件/83.3 KB）：① 立起“默认共创升维态（大胆质疑平庸输入并块外坦诚说明）vs 锁定保真态”；② 对齐五大心理原力 × 蓄满直爆/阻滞内收平级双轨，根除隐性文艺克制偏置，正面破除 AI 伦理和稀泥与第一顺位烂梗；③ 合并仁义礼智信五维内骨执念与生活毛边外肉，将既有大师剧作理论与徐老师 101 篇逐字稿中被淡化的实战机制（AI 七死穴、正当自私、主动割肉、好人撞好人 50 度灰、动态博弈、大师台词四把刀、事与愿违换轨结局）按目标—判断—行动—结果实战化；④ 原生打通给 `laohu-video` 的六项纯剧本视听供血与新版制片附录；⑤ 抽干原五项小众大师/地域子技能的跨品类通用机制并清理冗余壳子，将 11 个旧子技能重组为四大互斥高频品类三级专项：`laohu-script-shortdrama`、`laohu-script-cinema`、`laohu-script-animation`、`laohu-script-series`。
- **档二保核结构整理与独立台词工坊升维（2026-12-03）**：
  - 依新版进化铁三角 v2.2（`laohu-audit` / `laohu-analysis` / `laohu-evolution`）完成保核结构整理，主文由四维平铺重构为「终端成品 6 板块顺序 × 单点轻锚应用型自然语言」，全包 96 处强负向禁令转纯正向立枝与正向定界，补齐显式选轨（含跨品类 1 主＋1 副双轨如 AI 漫剧爽剧），拆分 `review-and-genre.md` 为高内聚的 `genre-engines.md` 与 `review-and-revision.md`，精炼 `scene-and-dialogue.md` 为 `scene-craft.md`，并在 `format-and-handoff.md` 独立制作附录补入“剧情消费红线 vs 下游美术开放升维区”分界。
  - 独立抽离内部三级父级方法模块 `skills/laohu-script-dialogue/SKILL.md`（台词声口与对白淬火工坊），引入经核实之社会语言学、语用学与剧作对白权威出处：
    - Bernard Bloch, *"A Set of Postulates for Phonemic Analysis"*, *Language*, 1948（正式界定个人方言 *Idiolect*）；
    - Robert McKee, *Dialogue: The Art of Verbal Action for Page, Stage, and Screen*（2016，对白即言语行动与六种对白模式）；
    - H. P. Grice, *"Logic and Conversation"*（1975，会话合作原则与会话含义 *Conversational Implicature* 解释潜台词违背机制）；
    - Harvey Sacks, Emanuel A. Schegloff & Gail Jefferson, *"A Simplest Systematics for the Organization of Turn-Taking for Conversation"*, *Language*, 1974（自然对话话轮、打断与沉默停顿机制）；
    - John J. Gumperz, *Discourse Strategies*（1982，语码转换 *Code-Switching* 与语境化线索 *Contextualization Cues*）；
    - Howard Giles, *Speech/Communication Accommodation Theory*（1973，沟通适应理论中的趋同 *Convergence* 与偏离 *Divergence*）；
    - Penelope Brown & Stephen C. Levinson, *Politeness: Some Universals in Language Usage*（1987，面子威胁行为与礼貌策略切换解释客套防御与翻脸骤切）；
    - David Mamet, *Three Uses of the Knife: On the Nature and Purpose of Drama*（1998，反说明台词原则与言语行动经济性，消除角色替编剧背设定与散文金句腔）；
    - David Trottier, *The Screenwriter's Bible*（动作行精准动词原则 *Action-Line Economy*，配 Noam Chomsky / Charles Fillmore 选择限制 *Selectional Restrictions* 确立 `△` 感官同域白描实词底盘与目标时长容量预算）；
    - Marie-Laure Ryan, *"Fiction, Non-Factuals, and the Principle of Minimal Departure"*（1980，可能世界最小偏离原则）与 Leonid Hurwicz 激励相容原理（1972），支撑板块六成稿物理/温度/声压/行业常识与反派专业复核智商硬核检视；
    - 地域方言内在风格化（*Dialect Stylization*）：七分靠地域语序、节奏与处事脾气，三分靠极克制地域点缀（单场控频防词元贴片），替代难读视觉方言（*Eye Dialect*）。


- **全情绪光谱一镜入魂开场 × `jtydhr88/screenwriting-skills` 最新版（`81110874`）深度转化吸收（2026-12-03）**：
  - **来源仓库最新核读与许可边界**：于 `.cache/tmp/screenwriting-skills-latest/` 克隆核读 [jtydhr88/screenwriting-skills](https://github.com/jtydhr88/screenwriting-skills) 提交 `81110874ee98d4415f86efb8310e06b0e778e2d9`（2026-11-24，27 个包，含新增 `sw-character-bio`）。严格遵守其 `NOTICE` 许可边界，仅抽取公有剧作方法原理并全部以本仓“单点经典理论锚点 ＋ 应用级自然语言”原创重写，不复制第三方版权书目或出版剧本原引文，明确舍弃行业合同、投稿字数、广电旧规、英文排版及纯戏曲格律。
  - **全情绪光谱高能开场权威学理锚点**：
    - James A. Russell, *"A Circumplex Model of Affect"*, *Journal of Personality and Social Psychology*, 1980（效价 Valence × 唤醒度 Arousal 正交双轴，确立极致温热治愈、极致喜感、极致奇观与极致冲突在唤醒度上完全平级）；
    - Ed S. Tan, *Emotion and the Structure of Narrative Film: Film as an Emotion Machine*（1996，阐明影视靠声画在瞬间直接触发情绪反应，区别于线性纯文字小说的媒介特性）；
    - Noël Carroll, *"Film, Emotion, and Genre"*（1999）/ *The Philosophy of Motion Pictures*（2008，标准前聚焦 *Criterial Prefocusing*，确立顺时空首镜直锁高对比情绪触发动作并折叠环境与初见的开场方法，彻底取代中性监控巡检式报幕）。
  - **8 项高杠杆转化落位**：
    - `SKILL.md`（板块二/三/五/六）与 `references/scene-craft.md`：顺时空五种一镜入魂开场切口、先落手上活再落思想争、孔尚任《桃花扇》他者改义物件链、关汉卿〔换科〕当众偷换与可见倒计时计量器、《朝阳沟》同路反走回收、多样化五法收尾破单一背影离场模具；
    - `references/pre-design.md`：John Truby *The Anatomy of Story*（2007，设计原则 *Designing Principle*、四角对立 *Four-Corner Opposition*、道德议题行动链 *Moral Argument*、假盟友对手）、魏明伦每级失败必获新知律、田汉动摇型人物上下限、人物小传工作稿与交付稿两层分离及三级分档、压缩改编与真实事件改编；
    - `skills/laohu-script-dialogue/SKILL.md`：Robert McKee 三边对话（*Trialogue*）与动名词节拍及句尾焦点词、小津/契诃夫/Succession 暗涌对白五招（最小音节、移置争吵、单词反转、对手代说独白、极痛极简）、吴梅单字性情定首句、魏明伦去成套大话，以及 Evan S. Smith *Writing Television Sitcoms*（2009，两段式平常铺垫、笑眼词置句尾 *Last Things Last*、落笑即止、Topper 递进补刀上限两次、人物固定笑法指纹）；
    - `skills/laohu-script-cinema/SKILL.md`：升级强对抗人性锋（含 McKee 负向四层深度与契诃夫正直迫害者）× 静观温热人情锋（善意错位、镜像未来人、反应排队、社交→空镜递减收尾）双锋并立，补顾仲彝三结构选型与魏明伦支点动作法；
    - `skills/laohu-script-animation/SKILL.md`：轨 C 治愈绘本动画校准为第 1 镜高唤醒温暖定焦，轨 A 喜剧联动 `dialogue` 笑点力学；
    - `skills/laohu-script-series/SKILL.md`：记账式单元、引擎失压测算（Jesse Armstrong）vs 多集产能检验二选一、同一本事第 N 种用法分季板块、潜台词地雷挂总悬念、主角最强项即最大软肋、流媒体隐形幕三重判据与仪式容器集/压力舱/羞辱向下传导链、国产 41.5 分钟与字数折算及三节点、情景喜剧共处装置（*Proximity*）与关键戏剧瞬间落大喜剧场及 Fleabag 打破第四面墙季弧装置；
    - `references/review-and-revision.md`：五级不可颠倒改稿序、“一场至少干两件事”删并迁移法，以及剧本 × 人物小传四向对账表。

- **三件套溯源 × `P-5` 刚柔三区定向解绑 × 活人大白话压舱石（2026-12-04）**：
  - 依据第 3 轮隔离盲测复盘与 `laohu-audit` / `laohu-analysis` / `laohu-evolution` 溯源，清除沙盒 7 份文件中 17 处机械字数/行数/段数压缩限制（Beilock & Carr 外显监控理论 *Explicit Monitoring Theory*），对齐 `docs/governance/dream-branches/surface.md` `P-5` 刚柔三区与 `laohu-writing` 现代汉语自然惯用语底盘（John Sinclair *Idiom Principle*），将刚性压舱石焊死在“首镜 0 秒两股力量正面撞出情绪电压、有感官温度的可拍 `△`、活人当代大白话与性格声口分化、物理常识与纯净格式契约”，把单段感官丰度、句长呼吸与自然篇幅定向解绑给模型自由发挥（靠控回合数防注水而非压扁活戏）。经第 4 轮 4 组无污染盲测（含 3 组同题 A/B 复测与 1 组全新留出题）并获维护者审定后正式并入本目录。
- **商业分集跨集原生断崖原理 × 五维人格联动生发 × 完整商业剧本书双块成品体例（2026-12-04）**：
  - **跨集反转与商业快节奏第一性原理**：依据预期违背理论（Judee Burgoon）、蔡格尼克效应（*Zeigarnik Effect*）、已知–未知线性推进（Haviland & Clark *Given → New*）与 Gérard Genette 叙事时距解耦（*Duration*, 1980），在 `laohu-script-shortdrama`、`laohu-script-series` 与 `SKILL.md` 建立“先坐实预期 → 从本集因果与人物缺陷原创长出认知翻面 → 切在后果悬停半空的断崖半秒 → 下集第 0–5 秒承接同一刀的后半截物理落势”跨集咬合原理，同时明确快节奏靠跳过不改写格局的废拍而非压扁活人台词。
  - **仁义礼智信五维联动生发坐标系**：在 `references/pre-design.md` 与 `SKILL.md` 将传统五维从单维择一裂缝升维为全五维水位组合透视（守正/过载/缺失/异化互相碰撞生发核心欲望、盲区、声口与全剧弧光），明确“后台五维析因、前台自然语言血肉呈现”双层分离原则。
  - **完整商业剧本书双块分轨体例**：参考国产剧制片文档链（姚扣根/张巍/张明智）、行业微短剧与影视立项规范，在 `references/format-and-handoff.md` 新增第五节与显式双轨交付边界（常规创作默认维持单块纯净正文不变；明确要求完整商业剧本书成品时，按双块分轨交付“块一：基本信息＋分级自然语言人物小传＋三幕与分集大纲”＋“块二：纯净分集剧本正文”，并设长多集防截断分批护栏）。
