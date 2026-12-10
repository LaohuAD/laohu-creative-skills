# `laohu-audio` 理论出处、跨仓蒸馏与技术来源台账

本文件为 0 加载静态来源台账（日常运行态不读取），记录 `laohu-audio` 的经典声学与视听理论锚点、跨仓库吸收蒸馏资产及确定性技术测量脚本的原始许可信息。

---

## 一、经典学科与行业理论锚点

| 理论原名 | 代表学者与著作 | 在本 Skill 中的落位 |
|---|---|---|
| **音画契合与同步点理论（Audio-Vision / Synchresis）** | Michel Chion, *Audio-Vision: Sound on Screen* (1994) | `SKILL.md` 板块一「统一声景气候与三层听觉主次」；`references/deterministic-mix-and-qa.md` 五关实听验收 |
| **声质分析框架（Vocal Profile Analysis / Voice Quality）** | John Laver, *The Phonetic Description of Voice Quality* (1980) | `SKILL.md` 板块一「常态声线母本定音」；`references/vocal-direction-and-brackets.md` 常态母本与单句表演解耦 |
| **音乐期待理论（ITPRA Theory of Expectation）** | David Huron, *Sweet Anticipation: Music and the Psychology of Expectation* (2006) | `SKILL.md` 板块二「情绪推进弧与倒推反转锚点」；`references/music-relay-and-dramatic-arcs.md` 九大戏剧曲线 |
| **语音时域停顿理论（Temporal Structure & Pauses in Speech）** | Brigitte Zellner, *Pauses and the Temporal Structure of Speech* (1994) | `SKILL.md` 板块三「反僵硬 SRT 气口编排与两档调拍」；`references/vocal-direction-and-brackets.md` 三类听觉气口与两档改刀 |
| **潜台词阻力与行动表演体系** | Konstantin Stanislavski, *An Actor Prepares* (1936) | `SKILL.md` 板块三「潜台词阻力与小括号真人级批注」；`references/vocal-direction-and-brackets.md` 小括号安全规则 |
| **生态听觉物理声源模型（Everyday Listening / Sonic Events）** | William W. Gaver, *What in the World Do We Hear? An Ecological Approach to Auditory Event Perception* (1993) | `SKILL.md` 板块三「受力相位同步物理拟音」；`references/physical-foley-lexicon.md` 材质、体量、受力五相位与词典 |
| **信息带宽与听觉掩蔽原理（Communication & Auditory Masking）** | Claude E. Shannon (1948) & Brian C. J. Moore, *An Introduction to the Psychology of Hearing* | `SKILL.md` 板块四「成稿四把正面标尺扫石」；`references/deterministic-mix-and-qa.md` 中高频动态避让与 M/S 净空 |

---

## 二、跨仓库与参考库蒸馏来源

1. **原 `laohu-arrangement/_audio-handoff/`（已迁出清理）**：吸收 `sound-editing-and-mixing.md` 的倒推算拍（Back-timing）、技术净空与戏剧静默区分、口播清晰度分层避让与反抽吸参数、音效分频解耦及五关实听验收，以及 `sfx-selection-and-editing.md` 的画面受力五相位与防机枪连发法则，同时转化 `archived-av-evals.json` 中纯纸面设计零私有泄漏测试意图入 `evals/evals.json`。
2. **原 `laohu-motion` 过渡音频隔离舱（已迁出清理）**：
   - 将原 `laohu-motion/assets/audio/index.json`（137 条本地音效素材、52 项职责角色与 31 个候选组概念）蒸馏提纯为纯正向物理拟音语义词典；
   - 将 `laohu-motion/templates/runtime/laohu-showreel/references/sound.md` 的九大戏剧声音曲线、配器反默认值与 J/L-cut 听觉缝合原则吸收并升维至多模态音频导演层；
   - 迁移并净化 `laohu-motion/scripts/laohu-audio-check.mjs` 与 `evals/laohu-audio-check.test.mjs` 为 `scripts/audio-qa.mjs` 与 `evals/audio-qa.test.mjs`。
3. **老胡画梦枋 32 套视觉风格「声音调色板」**：提取并蒸馏剪纸拼贴、背光纸雕灯箱、档案灯箱、复古半调案卷、丝印海报、木刻版画、钢笔淡彩、水彩手记、蜡笔绘本、工程简报板、爆炸图拆解、数据实体化、积木逐格、等距小世界、激光扫描、显微镜、卫星简报、产品界面重绘、电视／字幕新闻、录像带怪谈与默片等 32 套风格中的物理材质拟音描写，汇入 `references/physical-foley-lexicon.md`。
4. **跨技能方法论复用（原宿主完整保留）**：复用 `laohu-assets/references/voice-handoff-and-output.md` 的常态声线母本与单句表演解耦思想，以及 `laohu-video` / `laohu-video-wenxi` 的情绪阻力、引号外停连控制与纯正向物理声景原则。

---

## 三、第三方开源代码与许可归属

- `scripts/audio-qa.mjs` 中的 `measureLoudness`、`analyseAudio`、波形／频谱渲染段落与 `fft`/`stft` 实现，源自 `ConardLi/garden-skills`（commit `08150e750bdc8c8dc452fb43c8ef5221b71c4308`，`skills/motion-showreel/scripts/audio.mjs` 与 `scripts/lib/fft.mjs`），采用 **MIT License**，文件头完整保留原始许可声明、源码校验哈希及本地视频相对时钟适配说明。
