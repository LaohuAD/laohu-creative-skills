# 口播时间轴与语义动画锚点

由 [laohu-motion 主文](../SKILL.md) 或 L3 子技能（`laohu-motion-explainer` / `laohu-motion-longform`）在**输入包含已录口播、克隆音转出的 SRT、`words.json` 或 `laohu-asrcut` 编译时间轴与交接包**时按需读取；将核实后的时间精度、语义词锚与镜头切点写入唯一 `timeline.js` 与 `brief.md` 后，回流主文进入脚手架初始化与分场制作。无口播无时间轴的文章纯视觉演绎或无声动效保持 0 加载。

- **核心锚点**：**视听契合理论（*Synchresis*, Michel Chion）**——画面动作的落定帧与话语重音在时间轴上精准重合时，观众大脑会把声音的能量与视觉实体自然焊接为一体。

---

## 1. 两种时间轴去向（先定清音频跟不跟 Motion 走）

拿到口播时间轴或 SRT 后，先明确这条时间轴在制作完成后的去向（两者共用完全相同的画面踩点方法）：

| 时间轴去向 | 适用情境 | Motion 的交付动作 |
|---|---|---|
| **去向 A · 仅作视觉节奏指挥棒，成片交 `laohu-audio` 精配声（默认首选）** | 先用克隆音或草录经过 `laohu-asrcut` 产出草稿 SRT/时间轴锁稳讲述节奏，Motion 照此做完画面后，再交由 [laohu-audio](../../laohu-audio/SKILL.md) 导演生成最终配音、拟音与配乐 | 严格按 SRT/词锚做画面；定稿后导出 **1080p 无声无字幕纯净母带 ＋《视听动作提示清单》**（详见 [showreel-sound.md](showreel-sound.md)）；拿到终版音频与经 `laohu-asrcut` 反推的新双语 SRT 后，用 `fast-scaffold.mjs sync-subtitles` 回流压制终版成片 |
| **去向 B · 已有成品人声轨，直接封装成片** | 输入音频本身就是最终成片要保留的原声人声或终混音轨 | 画面与字幕挂载同一 `timeline.js`，校验时长一致后渲染传 `--audio <外部音频>` 无损封装成片 |

---

## 2. 优先消费 ASRcut 导演级交接与四档时间精度

读取与当前录音文件身份（路径/版本/哈希）完全匹配的 ASRcut 输出（协议见 [ASRcut 时间轴与动画交接](../../laohu-asrcut/references/timeline-and-handoff.md)）：

1. **编译时间轴为唯一时钟底盘**：从 `timeline.units[]`、`clock.sampleRateHz` 与 `targetRange` 读取成片绝对秒数（`targetSample / sampleRateHz`），画面事件、分层动效与字幕统一读写同一份 `timeline.js`，不另行估算总时长。
2. **直接消费导演级情绪与词锚信号**：若 `animation-handoff.json` 包含 `narrativeBeats[]` 与 `visualCueCandidates[]`，直接读取 `emotion`、`energy`、`pacingNote` 驱动镜头张力与切换密度，读取 `visualCueCandidates`（含 `targetRange`、`phraseRange`）作为实体落位、对应层点亮与重点圈注的精准触发源。
3. **严格区分四档时间精度（实测、句段、展示与预算各自归位）**：

| 时间精度档位 | 真实来源依据 | 允许驱动的画面动作颗粒度 |
|---|---|---|
| **`measured` / `aligned` 词级实测** | 与当前音频匹配的 ASRcut 词锚、`words.json` 或人工听标 | 精准词级触发：重音词落下瞬间完成实体拍定、对应层微弹点亮、报号头像弹出、红圈闭合或转场撕页 |
| **`segment` 句段 / SRT 精度** | 句段级 SRT 或分段 TTS 时间戳 | 按句段起落编排画面推进；句内预估节点显式标注 `~预算 [待词锚校准]`，不按字数均摊拆伪词时码 |
| **`presentation` 无源展示时段** | `laohu-asrcut` `/2` 显式插入的无声画面消化停顿 | 合法成片时间，专供画面演透复杂关系或留白消化，保持无字幕干净呈现 |
| **仅有文稿、尚未出音或 SRT** | 纯口播待录文稿 | 标明暂定语义预算与待对齐状态；拿到真实音频或 SRT 后全量重算 `timeline.js` |

---

## 3. 声画逐词咬合四正律

将标志概念引入、层阶展开、因果转折、个人报号或结论落点的关键节点注册进 `timeline.js`，落实四条节奏律：

1. **言到形立，逐项序列响应**：点名核心架构或模型时，第一时间在 1–2 秒内以利落拼合立住完整高颜值实体全貌；后续逐项拆解、并列动作与本人账号报号头像，严格踩准实测词锚依次独立响应——先念 A 再念 B，画面就先演完 A 再响应 B。视觉动作起势可提前 `0.06–0.12s`（或使用 `revealOn` 倒推），让**视觉落定帧**而非起势帧精准砸死实词重音。
2. **认知转向才切景，同对象大胆跨句延续**：转场服从认知或情绪转向，同一对象连续演进时让一个镜头跨越多句字幕，拒绝按字幕行机械翻页。
3. **转场引导瞬时借力**：承担跨场视线牵引的箭头、翻页边或撕页卷角只在切景前最后短瞬（通常参考 `0.25–0.65s`）干脆现身并一笔带入下一场，干净利落。
4. **审阅帧忠实还原时间轴与重复词去重**：所有抽样帧与定妆截图严格取自 `render(t)` 在对应实测时刻的原生状态；同一录音多次剪入以 `clipOccurrenceId` 区分，同句重复词以真实 `tokenId`（或明确段内 `occurrence` 序号）精确定位。

---

## 4. 口播节奏紧凑时的画面消化三步法与修订同步

保持原声时长忠于音频真源，画面信息来不及消化时按以下顺序腾出呼吸空间：
1. **善用原录音自然气口**：优先消费 ASRcut `availablePauseWindows` 或紧随关键句之后的真实停顿，让刚落定的图像增量停留半拍；
2. **收束同屏元素密度**：精简辅助短注，将同屏元素收束在 3–5 枚核心焦点内，提升单眼扫读效率；
3. **确需净增无声画面消化窗**：向 `laohu-asrcut` 提出明确的 `presentation` 授权请求（附边界前 `occurrenceId`、观看任务与预算），重编时间轴后同步更新 `timeline.js` 与字幕。

- **未剪原录音需词锚时**：经 `laohu-asrcut` 原样导入并核查本地 ASR 提供方（遵守 [输入与 ASR 证据](../../laohu-asrcut/references/input-and-asr.md) 授权边界），仅提取词时码、原声保持原样。
- **时间轴修订后全量重算**：只要口播时间轴修订（`revision` 或 `planSha256` 变化），立即同步刷新 `timeline.js`、场景切点与双语字幕，并在首帧、关键词锚与接缝处核查。确定性求帧规范见 [motion-language.md](motion-language.md#1-确定性-rendert-编码契约)；锁定上游旁白参考见 [narration.md](../templates/runtime/laohu-showreel/references/narration.md)。
