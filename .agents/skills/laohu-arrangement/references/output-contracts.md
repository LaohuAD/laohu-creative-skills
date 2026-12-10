# 乐谱、MIDI、和弦歌词表与音频循环输出契约

由 [主文](../SKILL.md) 在**轨 3（完整制作人编曲总表）**或**轨 4（通用 ABC 2.1、MusicXML 4.0、SMF MIDI、ChordPro、领奏／伴奏谱或无缝音频循环）**确定直接接收者后按需读取；编译完成后回流至主文**板块七**完成格式核验与证据分界声明再交付（常规 AI 音乐生成包与纯思路讨论保持 0 加载）。格式转换专注编译已确立的音乐事件，让每一类产物忠实对应其真实承载边界。

- **核心锚点**：**单一真源模型（*Single Source of Truth*, SSOT）**——多格式交付统一先确立一份精确绝对拍轴事件底稿，再分别投影到各符号谱或 MIDI，确保多份产物严丝合缝、零互相改写。

---

## 一、交付物能力边界速查

| 交付类型 | 实际承载内容 | 严格区分（互不冒名） |
|---|---|---|
| **编曲方案 / 声音蓝图** | 段落职务、听觉重心、声部分工、频谱让位、能量落差与接手动作 | 属设计决策蓝图，与符号谱、MIDI 或已混音音频严格分界 |
| **和弦歌词表（ChordPro）** | 歌词精准位置上的和弦符号与段落标记 | 不含精确旋律音高与节奏，明确标作和弦歌词表而非领奏谱 |
| **领奏谱 / 伴奏谱 / 简谱** | 承诺声部的实音高（或首调级数）、精确节奏时值、拍调与歌词对齐 | 仅凭实际音高与时值成立，与纯和弦名或文字描述分界 |
| **通用 ABC 2.1 / MusicXML 4.0** | 可供记谱软件或解析器导入的规范符号乐谱 | 通用语法与 YuE2 受限双声部 profile 严格分轨；解析通过不等同听感或版面定稿 |
| **Standard MIDI File（`.mid`）** | 实际生成的二进制同步多轨事件文件 | 事件表、JSON 或生成脚本明确标作规格／源码，与二进制 `.mid` 严格区分 |
| **音频 / 分轨 / 无缝循环** | 经真实渲染、录制或生成保存的音频文件 | 参数表与导出回执只证明技术存在，听感以亲耳试听为准 |

---

## 二、多格式同源：共用音乐事件底稿

当同一作品需同时输出多种符号谱或 MIDI 格式时，先以一份精确事件底稿统一全部音乐事实，再分别投影到各目标格式（目标格式无法表达的控制项保留在蓝图说明中）：

- **`onset_qn` / `offset_qn`**：从曲首起算的绝对四分音符位置，采用**精确分数文本**（如 `"3/2"`）消除浮点累积误差；谱面时值 = `offset_qn - onset_qn`。
- **`pitch_sounding_midi`**：实际发声音高（整数 0–127），为跨格式对齐真源；`pitch_concert_spelling` 负责读谱拼写。
- **`midi_gate_qn`**（可选）：MIDI 键按发声时长，与谱面占位时值彼此独立；调整 gate 保持下一起音位置不变，且不自动推导谱面跳音记号。谱面时值、演唱气尾释放与实际休止三者清晰分开。
- **有词对齐**：歌词按真实发音音节绑定音符（连音、延音、一字多音据实标记）；仅当影响下游决策时加标可选 `phrase_id`、`lyric_anchor`。
- **独立控制轨**：CC、Pitch Bend（标清弯音范围并在无关下句前回中）、Keyswitch 统一写入独立 `controls` 轨道，与 `events.kind` 彻底分家；`CC11` 专指 Expression，与奏法切换区分。无音高打击乐在 MIDI 写清角色→键号/通道映射，谱面按目标软件支持的 percussion map 表达。

```yaml
spec_version: "1"
title: "REPLACE_TITLE"
key_concert: "REPLACE_KEY_OR_NULL"
meter_default: "REPLACE_METER"
tempo_map: [{ at_qn: "0", bpm: REPLACE_BPM }]
meter_map: [{ at_qn: "0", meter: "REPLACE_METER" }]
sections:
  - { id: "S1", name: "REPLACE_SECTION", start_qn: "0", end_qn: "REPLACE_RATIONAL_QN" }
parts:
  - id: "P1"
    name: "REPLACE_PART_NAME"
    role: "REPLACE_PART_ROLE"
    voice_id: "V1"
    staff_id: "ST1"
    notation_pitch: "concert" # concert | written
    transpose_semitones_written_to_sounding: null # sounding = written + transpose
    midi_channel_user_1_16: null
    midi_program_0_based: null
events:
  - part_id: "P1"
    voice_id: "V1"
    staff_id: "ST1"
    section_id: "S1"
    kind: "note" # note | rest | chord-symbol | structural
    onset_qn: "REPLACE_RATIONAL_QN"
    offset_qn: "REPLACE_RATIONAL_QN"
    midi_gate_qn: null
    pitch_sounding_midi: null
    pitch_concert_spelling: null
    chord_symbol: null
    velocity_1_127: null
    tie_to_next: false
    articulation: null
    lyric: { text: null, syllabic: null, melisma: false, phrase_id: null, lyric_anchor: null }
controls:
  - part_id: "P1"
    channel_user_1_16: null
    at_qn: "REPLACE_RATIONAL_QN"
    controller_type: "cc | pitch_bend | keyswitch | target_specific"
    controller_number_or_note: null
    value: null
    pitch_bend_range_semitones: null
    return_to_center_at_qn: null
    target_mapping: "REPLACE_VERIFIED_MAPPING"
```

---

## 三、编曲方案交接骨架（按任务体量弹性伸缩）

面向制作人交付的编曲蓝图聚焦真正改变听感的音乐决定：用途与来源状态、锁定保护项、声音气候与听觉重心、核心动机演变、速度拍号与律动互锁、各段主导变化、频谱让位与人声协作、开放变量及待试听核对点。

- **完整多段歌曲**：可用下方紧凑分段表或清晰分段条目交付，直接省略不适用列（如纯器乐省略人声让位列）；
- **方向探索、4–8 小节短循环或局部改稿**：直接呈现核心决策、互斥路线代价或局部修改前后对照，保持轻盈干练。

```markdown
| 段落 | 起止/小节 | 职务与情绪动作 | 听觉中心与核心动机 | 律动/低频与和声支点 | 主导变化与声场开合 | 声部进退与频谱让位 | 待试听/核对 |
|---|---|---|---|---|---|---|---|
| <段名> | <起止> | <进入→落点→交接> | <主线材料与回返变化> | <拍感/低频/和弦> | <1–2项主导推进轴> | <各层进退及1–4kHz让位；纯器乐省略> | <具体验听点> |
```

---

## 四、符号记谱与 MIDI 精确硬契约

### 1. 通用 ABC 2.1（非 YuE2）
- 文件头包含 `%abc-2.1` 与 `X / T / M / L / Q / K` 及分声部 `V:`；**`%%score` 置于 `K:` 之前的头部区**保障广泛解析器兼容；全部尖括号占位替换完成后方为合法谱面。
- **谱表分组 `%%score`**：未分组声部各占一谱表；`%%score (V1 V2)` 圆括号合并至同谱表；`{V1 V2}` / `[V1 V2]` 连组多谱表但不合表（区分正文连线 `(...)`）；大谱表 `{RH LH}` 内两行仅声明一次缩略轨名 `snm` 避免排版重印。
- **实音与八度精确对齐**：
  - 音高 `A–G` 低组、`a–g` 高组、`,` 降八度、`'` 升八度；升降还原 `^ / _ / =`；休止 `z` 实占拍格；同音延音用 `-`，三连音等用 `(3` 或 `(p:q:r`；引号 `"..."` 专作和弦标记并贴紧和弦切入拍；
  - 同时发声多音用 `[...]`，跨小节线和弦延音在括号内逐音连线，**全谱统一和弦时值写法**（如统一外置 `[d-f-]2 | [df]` 与 `[ce]2`）；
  - 贝司或移调乐器要么**直接按实音高记谱**与 MIDI 整数 100% 一致，要么在 `V:` 中写入解析器可执行的 `clef=bass-8` / `octave=` / `transpose=`，确保播放八度准确。
- 歌词行 `w:` 对齐前一声部音符：`-` 拆同词音节、`_` 延音至后音、`*` 跳音符、`~` 同单元空格、`|` 进下一小节。完成后逐小节核平总时值并在目标解析器验证。

### 2. MusicXML 4.0（`score-partwise`）
- `<part-list>` 与 `<part id>` 一一对应；`<divisions>` 定义每四分音符整数单位，每个音符/休止的 `<duration>` 与 `<type>`、`<dot/>` 及 tuplet 精确吻合，小节总时值核平。
- 同小节多声部用 `<backup>` 回退游标写另一 voice，`<forward>` 跨空白（保留 `<rest/>` 独立语义）；同时起音后续和弦音标 `<chord/>`。
- 歌词用 `<syllabic>`（`single/begin/middle/end`）及 `<extend type="start|continue|stop"/>` 标一字多音。文本节点按 XML 规范转义 `& < >` 与引号，UTF-8 保存；`.mxl` 须含规范 `META-INF/container.xml` 压缩容器。
- **移调方向公式**：`sounding = written + <transpose>`（例：降 B 调单簧管记谱 C 实音为 Bb，写 `<chromatic>-2</chromatic>`、`<diatonic>-1</diatonic>`）。实音总谱省略移调块；逐音交叉核对 MusicXML 实音与 MIDI 音符号完全一致。
- 打击乐用 `<unpitched>` + `display-step/octave`、`instrument id` 指向 `score-instrument` 及 `midi-unpitched`（MusicXML 1–128 对应 raw MIDI 0–127）。

### 3. Standard MIDI File（SMF）
- 多声部默认 SMF Type 1（共用零点起点与 Tempo/Meter Map）；绝对四分拍按 `absolute_tick = onset_qn × PPQ` 换算后转每轨 delta-time/VLQ（遇非整 tick 时提高 PPQ 或显式记录量化误差；微偏移人性化保持全部事件 `tick >= 0`）。
- **编号与通道精确约定**：
  - 通道界面 1–16 对应底层 status 0–15（GM 鼓常用界面 10 = 底层 9）；Program Change 数据值 0–127 对应界面 1–128，映射表明标基准；Bank Select（CC0/CC32）置于 Program Change 之前；**明标中央 C 八度基准**（如 Logic/ABC `C4=60` vs Ableton/Cubase `C3=60`）。
  - 多轨共享 GM 通道 10 时保持 `tick 0` 通道级 `CC7`/`CC10` 唯一无冲突，需要独立混音摆位时注明在 DAW 挂独立音源分通道处理。
- **音符配对、同音重触发与循环尾对齐**：
  - 每个 Note On 严格配对 Note Off（或 velocity 0 Note On）；**同轨同通道同音高在同 tick 重触发时（逐音排查跨小节线和弦延音与下一拍重合的单个共同音），先序列化 Note Off 再写 Note On，或将前音门长提前缩 15–20 ticks**；
  - **各轨 `End of Track`（`FF 2F 00`）统一对齐循环或全段末尾精确拍点 tick**；无缝循环展开至第 2 圈时显式核查第 1 小节首拍冷启动音与尾小节跨界延音的衔接；交付文字规格时为全部主力旋律、和声、低音与打击轨写明基准力度范围。
- 实际生成 `.mid` 后用 MIDI 解析器重读核验头信息、轨同步、音符成对与尾音，再于目标 DAW/音源实播确认音色与奏法。

### 4. 和弦歌词表（ChordPro）、领奏谱与伴奏／简谱
- **ChordPro**：用 `{title:}`、`{key:}`、`{time:}`、`{tempo:}`、`{start_of_verse}` 与内联 `[Chord]` 贴紧和弦生效的歌词位，无和弦处保持留白。
- **领奏谱 / 伴奏谱 / 简谱**：写清实音高（简谱明标首调 `1=` 主音与八度点线）及精确节奏时值、休止、拍号与歌词对齐；表格仅作中间核对底稿。

---

## 五、音频分轨与无缝循环交付规格

1. 音频或分轨交付据实注明实际文件名、格式、采样率、位深、声道、共同零点同步基准（各分轨统一保留完整前导起对齐零点）、时长与尾音处理，数据均取自实际导出文件。
2. **无缝循环四选一策略**（按整小节/拍轴定精确样本范围 `[start_sample, end_sample)`，连续重复实听确认顺滑无咔哒声、脉冲稳固且混响不叠爆）：
   - **和声/尾音兼容接缝**：循环尾与首拍兼容，湿声连续处理；
   - **交叉淡化**：明确交叠样本与曲线，核查无相位梳状、音量中凹或额外拍数；
   - **干声循环 ＋ 独立湿声轨**：干声严丝合缝回环，湿声轨跨界自然延续；
   - **非循环自然尾音**：保留完整余响，明标单次播放适用。
3. **跨格式验收分界**：解析通过、导入无错、演奏可唱与听感合格四者各自独立；交付时如实列明已跑工具版本、格式损失项与尚未完成的人耳或软件验证。
