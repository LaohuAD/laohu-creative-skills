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
| **情绪环形模型（Circumplex Model of Affect）** | James A. Russell, *A Circumplex Model of Affect* (1980) | `SKILL.md` 三态导演裁决；`references/vocal-direction-and-brackets.md` §0 效价 × 唤醒度六大题材坐标与对角线情绪跳转 |
| **主观写实拟音与强弱对比律（Designing a Movie for Sound / Dense Clarity）** | Randy Thom (1999) & Walter Murch | `references/physical-foley-lexicon.md` §1.5 拟音情绪态度（体量克制 ≠ 情绪冷淡）；`references/music-relay-and-dramatic-arcs.md` 强弱对比与前 3 秒钩子起势 |

---

## 二、跨仓库与参考库蒸馏来源

1. **原 `laohu-arrangement/_audio-handoff/`（已迁出清理）**：吸收 `sound-editing-and-mixing.md` 的倒推算拍（Back-timing）、技术净空与戏剧静默区分、口播清晰度分层避让与反抽吸参数、音效分频解耦及五关实听验收，以及 `sfx-selection-and-editing.md` 的画面受力五相位与防机枪连发法则，同时转化 `archived-av-evals.json` 中纯纸面设计零私有泄漏测试意图入 `evals/evals.json`。
2. **原 `laohu-motion` 过渡音频隔离舱（已迁出清理）**：
   - 将原 `laohu-motion/assets/audio/index.json`（137 条本地音效素材、52 项职责角色与 31 个候选组概念）蒸馏提纯为纯正向物理拟音语义词典；
   - 将 `laohu-motion/templates/runtime/laohu-showreel/references/sound.md` 的九大戏剧声音曲线、配器反默认值与 J/L-cut 听觉缝合原则吸收并升维至多模态音频导演层；
   - 迁移并净化 `laohu-motion/scripts/laohu-audio-check.mjs` 与 `evals/laohu-audio-check.test.mjs` 为 `scripts/audio-qa.mjs` 与 `evals/audio-qa.test.mjs`。
3. **老胡画梦枋 32 套视觉风格「声音调色板」**：提取并蒸馏剪纸拼贴、背光纸雕灯箱、档案灯箱、复古半调案卷、丝印海报、木刻版画、钢笔淡彩、水彩手记、蜡笔绘本、工程简报板、爆炸图拆解、数据实体化、积木逐格、等距小世界、激光扫描、显微镜、卫星简报、产品界面重绘、电视／字幕新闻、录像带怪谈与默片等 32 套风格中的物理材质拟音描写，汇入 `references/physical-foley-lexicon.md`。
4. **跨技能方法论复用（原宿主完整保留）**：复用 `laohu-assets/references/voice-handoff-and-output.md` 的常态声线母本与单句表演解耦思想，以及 `laohu-video` / `laohu-video-wenxi` 的情绪阻力、引号外停连控制与纯正向物理声景原则。
5. **官方多模态音频模型公开提示词规范（2026-12-07 档二保核升级对齐）**：
   - 火山引擎火山方舟官方《Doubao-Seed-Audio-1.5 音频生成与音频分轨提示词指南》（`https://docs.volcengine.com/docs/ark/seed-audio-1-5-prompt-guide?lang=zh`）及文档内公布的官方 `seed-audio-1-5-pe` 提示词规范：对齐三种描写粒度（简单描述／连续声音脚本／时间轴声音脚本 `[起点s:终点s]` 与 `[整体要求]/[Speakers]/[Timeline]`）、单次 ≤ 6 分钟（360 秒）与单条 ≤ 10,000 字符双上限、`@音频1..6` 参考音频规范与视频自动读取机制、整句完整引号与朗读范围声明、单场 3–5 个关键音效预算、强制「人声优先、音乐垫底」、不支持独立纯音乐与配乐歌唱的边界，以及音频分轨提示词（≤ 6 轨、45–60 秒推荐切片、可听特征与长音频原话定位）。
   - BytePlus ModelArk 官方英文指南《Seed-Audio-1.5 Prompt Guide》（`https://docs.byteplus.com/en/docs/ModelArk/seed-audio-1-5-prompt-guide`）：交叉核验 TAV2A / 多角色参考、英文 `[Timeline]` 结构与分轨原话锚点规则。
6. **老胡实听迭代沉淀（2026-12-07 v1.2 融合升级）**：依据 Seed-Audio-1.5 真实对比试听反馈，确立「增强中文三段式宏观骨架（`【基础设定】`/`【整体情绪与音乐走向】`/`【分时声音内容】`）＋ 第三段官方 `[起点s:终点s]` 与整句完整引号（重音外置 `「...」`）」融合架构，解决纯精简版宏观情绪弧与动感偏弱的问题；并沉淀「中频让窗不降能量、反逐行弱化词堆砌、按场景能量分级（3–5 / 5–8）双层物理拟音、微观乐器卡点响应、按完整分镜边界切分」五条实听法则。
7. **本地确定性配声引擎集成（2026-12-07 v2.0 双模式升级）**：
   - 将原 `laohu-arrangement` 硬化版 `scripts/laohu-sound.py`、`scripts/sound/`（`backend.py`、`kit.py`、`library.py`、`requirements.txt`）、`assets/EqualTemperament.scl` 与 `scripts/audio-edit.mjs` 正式统一迁入 `laohu-audio` 作为**模式二（默认首选 · 本地素材检索＋程序化合成＋确定性四轨终混）**，并与 `Sound-Skills-20261115.zip`（来源 `https://github.com/sxhzju/sound`，commit `11f673bfda422b27a4d467e38f72fc72d24724e8`）交叉核验同源（`backend.py` / `kit.py` 核心渲染器 SHA-256 与上游一致，`library.py` 保留本仓 SSL 降级、Kenney 新接口、Zip-Slip 防护、同卷缓存隔离与防覆写加固）；同时吸收 `audio-mixing` 的 FFmpeg 两遍线性 `loudnorm` 规范写入 `references/local-sound-engine.md`。
   - **授权说明**：上游 `sxhzju/sound` 源码包未附带 `LICENSE` 文件；仓库维护者（老胡）已于 2026-12-07 明确声明其已付费购买 `Sound-Skills-20261115.zip` 使用与公开授权并指示集成入 `laohu-audio`。第三方下载素材（Freesound / Mixkit / Kenney）仍须逐条核验原始页面许可证（商用避开 `BY-NC`，`CC-BY` 保留署名）。
   - **大型二进制与插件策略**：Surge XT、sfizz 插件及 VSCO 2 CE / VCSL 采样库不随仓库打包；经人耳精选的常用音效／音乐资产沉淀于受 `.gitignore` 保护的 `knowledge/assets/audio/`，避免未试听大文件膨胀仓库。
8. **官方指南复核与纯人声情绪向实测校准（2026-12-08 `AUD-20261208-02`）**：复核火山方舟《Seed-Audio-1.5 提示词指南》（页面更新 `2026.12.08 13:22:56`）关于三种粒度、单人干声“句间自然衔接不留长停顿”及非语言动作仅按剧情细致表演点缀的规范，结合 `laohu-asrcut` 紧凑基准（`0.20s`）确立常规口播 0 生理呼吸动作词原则。
9. **三轨高对比自媒体情绪升维（2026-12-08 `AUD-20261208-03`）**：基于同句 `s05` 实听与声学基频对比（`part01` `jimeng` vs `29.0s` 纯干声；`test-26s` `voice_only` vs `sep_track1` 跨轨牵引实测 `+0.71 st` / `+4.5 Hz`），根治礼貌安全词洗淡情绪与粗粒度整句平均态问题：补齐 Russell 六大题材情绪坐标、纯干声情绪补偿法则、意群 8–24 字细切 × 紧缝衔接（`0.08–0.22s`）、弹性语速、`「关键词」` 砸点、拟音情绪态度（Murch/Thom）与音乐六类题材性格表。

---

## 三、第三方开源代码与许可归属

- `scripts/audio-qa.mjs` 中的 `measureLoudness`、`analyseAudio`、波形／频谱渲染段落与 `fft`/`stft` 实现，源自 `ConardLi/garden-skills`（commit `08150e750bdc8c8dc452fb43c8ef5221b71c4308`，`skills/motion-showreel/scripts/audio.mjs` 与 `scripts/lib/fft.mjs`），采用 **MIT License**，文件头完整保留原始许可声明、源码校验哈希及本地视频相对时钟适配说明。
