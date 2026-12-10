# 经典理论出处与专业适配归属台账

本文件为 0 加载的学术出处与全仓适配索引台账（运行态不预载，仅供维护溯源与查阅），记录 `laohu-benchmark` 核心拆解与迁移方法所锚定的公认经典学科理论，以及各领域按需适配手册所对接的仓内公开 Skill 分工。各专业成稿与验收方法仍由对应公开 Skill 自身唯一维护；跨领域正式评测与防污染口径见 [评估与验证协议](../../../docs/governance/evaluation-protocol.md)。

---

## 1. 核心公认经典理论出处

| 理论锚点（中文 / 英文原名） | 代表学者与经典著作 / 年份 | 在本 Skill 承担的机制边界 |
|---|---|---|
| **受控对比与混杂变量控制** (*Controlled Comparison & Confounding Control*) | John Stuart Mill (*A System of Logic*, 1843) / Judea Pearl (*Causality*, 2000) | 寻标筛噪时剥离主体光环、平台推流与时机红利，筛出结构同构可比样本 |
| **金字塔原理** (*Minto Pyramid Principle*) | Barbara Minto (*The Pyramid Principle*, 1987) | 面向人类创作者的案头拆解报告开篇直给核心发现，结论先行 |
| **信源批判与认识论精度** (*Source Criticism & Epistemic Precision*) | 历史文献学 / 现代认识论传统 | 严格区分原作实读、二手转述、未定构想与新增建议，守住证据分层 |
| **穆勒差异法** (*Method of Difference*) | John Stuart Mill (*A System of Logic*, 1843) | 批量灵感先独立拆解异质机制再比对差异，以及同类多样本横排对撞 |
| **故事与情节二分** (*Fabula vs. Syuzhet*) | Viktor Shklovsky / 俄国形式主义 (1917–1925) | 忠实锁定原话已确认的事件主体、对象与先后次序，区分发生序与呈现序 |
| **读者反应与接受美学** (*Reader-Response Theory*) | Wolfgang Iser (*The Act of Reading*, 1978) / Stanley Fish | 沿着最小完整上下文一拍拍还原接收者的实时预期建立与偏移轨迹 |
| **结构主义替换检验** (*Commutation Test*) | Louis Hjelmslev (*Prolegomena to a Theory of Language*, 1943) | 通过最小删改与替换验证真正承重的核心机制，筛除无实际损失的虚标签 |
| **结构映射理论** (*Structure-Mapping Theory*) | Dedre Gentner (*Cognitive Science*, 1983) | 剥离原作表层专名与独占壳，只迁移底层可复用关系并标清失效边界 |
| **变革性创造力** (*Transformational Creativity*) | Margaret Boden (*The Creative Mind*, 1990 / 2004) | 高杠杆改写处境、规则与预期变量的真变招压测，淘汰换皮全排列 |
| **符号间翻译** (*Intersemiotic Translation*) | Roman Jakobson (*On Linguistic Aspects of Translation*, 1959) | 跨媒介换轨三笔账（原媒介红利 → 目标媒介原生重建 → 诚实认损） |
| **渐进式信息披露与信息觅食** (*Progressive Disclosure & Information Foraging*) | Peter Pirolli & Stuart Card (*Psychological Review*, 1999) | 本地库 `info → query → get-*` 只读分层检索与轻量上下文复用 |
| **信息隐藏与单一真源不变式** (*Information Hiding & SSOT*) | David Parnas (1972) | 面向人的 5 项决策方案与底层 4 份机器 Schema 分离，一机制一 ID 多端复用 |
| **选择限制与同域搭配** (*Selectional Restrictions*) | Noam Chomsky (1965) / Charles Fillmore (*Frame Semantics*, 1982) | 交付前自然人话扫石：抽象概念守抽象量纲、实体守物理常识、明喻明立明收 |

---

## 2. 按需适配手册与仓内公开 Skill 归属总览

具体每个消费者“重点拆什么、返回什么”的详细条目，唯一维护在对应领域适配手册文末速查表与机器导航文件 [consumer-map.json](consumer-map.json) 中，本表只记宏观分工归属（工程协调入口 `laohu-archive`、`laohu-update`、`laohu-luna` 仅承担容器路径、仓库维护与调度，不套用艺术评价判据）：

| 按需适配手册 | 适配核心领域 | 对接的仓内公开 Skill 入口 |
|---|---|---|
| [narrative-analysis.md](references/narrative-analysis.md) | 叙事四线、行动条件变化与公平揭晓 | [laohu-story](../laohu-story/SKILL.md)、[laohu-script](../laohu-script/SKILL.md)、[laohu-novel](../laohu-novel/SKILL.md)、[laohu-writing](../laohu-writing/SKILL.md)、[laohu-video](../laohu-video/SKILL.md) |
| [language-analysis.md](references/language-analysis.md) | 现场言语行动、替换实测与非语言转词句 | [laohu-writing](../laohu-writing/SKILL.md)、[laohu-lyrics](../laohu-lyrics/SKILL.md)、[laohu-arrangement](../laohu-arrangement/SKILL.md)、[laohu-title](../laohu-title/SKILL.md) |
| [visual-analysis.md](references/visual-analysis.md) | 双重识别、观看路径编码与连续转静图 | [laohu-cover](../laohu-cover/SKILL.md)、[laohu-image](../laohu-image/SKILL.md)、[laohu-assets](../laohu-assets/SKILL.md)、[laohu-motion](../laohu-motion/SKILL.md)、[laohu-video](../laohu-video/SKILL.md)、[laohu-htmlshow](../laohu-htmlshow/SKILL.md) |
| [time-and-sound-analysis.md](references/time-and-sound-analysis.md) | 可读时长划界、多维节奏、声线锚点与 ASR 停顿 | [laohu-arrangement](../laohu-arrangement/SKILL.md)、[laohu-lyrics](../laohu-lyrics/SKILL.md)、[laohu-assets](../laohu-assets/SKILL.md)、[laohu-video](../laohu-video/SKILL.md)、[laohu-asrcut](../laohu-asrcut/SKILL.md)、[laohu-motion](../laohu-motion/SKILL.md) |
| [animation-analysis.md](references/animation-analysis.md) | 动效连续帧、声画时码、源码核验与私库分离 | [laohu-motion](../laohu-motion/SKILL.md)、[laohu-analysis](../laohu-analysis/SKILL.md) |
| [topic-and-presentation-analysis.md](references/topic-and-presentation-analysis.md) | 读者入口咬合、起点预期偏离反转核验与页面呈现 | [laohu-topic](../laohu-topic/SKILL.md)、[laohu-title](../laohu-title/SKILL.md)、[laohu-writing](../laohu-writing/SKILL.md)、[laohu-htmlshow](../laohu-htmlshow/SKILL.md)、[laohu-audit](../laohu-audit/SKILL.md)、[laohu-analysis](../laohu-analysis/SKILL.md)、[laohu-evolution](../laohu-evolution/SKILL.md) |
