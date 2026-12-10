---
name: laohu-asrcut-audio
description: 由 laohu-asrcut 在独立口播声音诊断与后期修音，或剪辑前先修连续原音时加载；按实听症状单步处理底噪、频响、齿音、动态与响度，交付新 WAV 与等响度 A/B 审阅页，无需 ASR 或剪辑计划。
---

# 口播声音诊断与后期处理

由 [laohu-asrcut 主文](../../SKILL.md) 在本轮要求**独立修复、清理、塑形或统一口播音质**，或在剪辑前**先修连续原音**时加载。纯口播修音直接基于可访问的连续原音运行，保持 0 ASR、0 `edit-plan`，交付五件套即止步；先修连续原音再进剪辑导出时，完成后带着修音三件套回流至 [已处理连续音源绑定](../../references/media-export.md#5-已处理连续音源绑定)。仅有转写而缺原音时，明确说明缺少修音与声学测量依据，独立虚拟剪辑照常推进。

---

## 板块 A1 · 音源体检与保护界定（*ITU-T P.835: SIG / BAK / OVRL*）

动任何滤镜前，沿用稳定的来源身份、哈希、音轨索引、采样率与同步偏移；多轨、麦克风声与系统声分别识别，未知轨道或偏移保持未知并诚实记录，所有处理产物写入全新路径。

- **三维度独立审听与保护底线**：按语音信号自然度（SIG）、背景噪声（BAK）与整体听感（OVRL）分开判断，全程保护说话者本人音色身份、实际口语内容、精确总样本数与同步关系——保留自然换气，对背景音乐、系统提示音和现场演示声先核用途、与底噪清澈分界；变调、换声、神经重建与加配乐/混响均处于本入口范围之外。
- **多模态实听与诚实分界**：具备真实听音能力时，抽取代表性原音段（含底噪、正常发声、强发声、齿音、呼吸与剪口）直接实听诊断，处理后复听等响度 A/B 副本自主查伪影迭代；无法听音时严格区隔客观测量、用户描述与推测，仅报告已核实的事实。
- **干净录音直接旁路**：每项处理仅在对应问题确有实听或客观测量依据时按需启用；本身干净耐听的录音保持旁路即可，省去无意义的默认滤波链。

---

## 板块 A2 · 连续源单步按症修复（*Single-Variable Acoustic Isolation*）

降噪、高通、均衡、去齿音与压缩均依赖连续底噪与尾音上下文，**一律在裁成碎段前对连续原音完成**。每次仅启用一步或微调单个变量，确认产生净改善再留存，出现伪影立即减弱或撤回；回听时放回完整前后词句与无话背景，确保整体自然。脚本内置三点有声片段延迟校准，保证采样率、声道与精确总样本数零漂移（校准未通过时自动阻断绑定，确保精确长度）。

| 实听或实测症状 | 审慎试做方向 | 处理后必查人耳损伤 |
|---|---|---|
| **持续平稳底噪** | 先参考 `probe-silence --noise-db auto` 实测底噪地板，用轻量 `denoise` 试探（取样前保持原底噪电平未经门限或自动增益改写） | 辅音、尾音与自然呼吸是否完整，有无金属水下感或抽吸，有用环境声是否被连带掏空 |
| **低频嗡声、低中频浑浊或偏暗** | 用 `highpass` 或窄带小幅 `equalizer` 定点试切，按实际频响定参（低音丰满本身无需硬削，EQ 仅微调已有频段） | 清晰度是否真提升、底噪有无被连带放大、人声是否变薄发刺或不像本人 |
| **特定字词齿音刺耳** | 仅在确已妨碍聆听时轻试 `deesser` 针对高频瞬态处理，保持全句明亮度 | `s / shi` 辨字线索是否清晰，有无大舌头或局部发闷 |
| **句内强弱起伏过大影响听清** | 完成源修复与音色调整后，按普通词与强发声电平轻设 `compressor` 阈值，守住有意重音 | 情绪重音是否被压扁、呼吸声是否被抬太响、有无泵动感 |
| **情绪重音或瞬态峰值顶天花板** | 组合轻量 `gain` 与柔和真峰值保护 `limiter`（`limitDbtp` 设于目标 `maxTruePeakDbtp` 下方约 `0.5 dB` 留插值余量），末端接 `normalize` | 瞬态是否发毛削波、主体口播动态是否保持鲜活自然 |
| **明显房间混响、混轨语音分离或复杂爆音** | 当前本地 FFmpeg 白名单专注常规线性/动态修复，尚未接入神经去混响或语音隔离后端（如 RNNoise / DeepFilterNet / NARA-WPE / VoiceFixer）；此时如实说明能力边界并退出受依赖分支，保护原声免受过度降噪损伤 | 守住原声自然度，待专业外部工具处理 |

---

## 板块 A3 · 动态响度分治与等响度 A/B 终审（*Loudness-Matched A/B Auditioning*）

- **片段平衡与整片响度分开**：剪接后再统一各段主观电平与最终交付响度；用户或平台有明确规范时按要求执行，无强制规范时可选可撤销工作目标或保持原响度试听，按实际用途灵活定标而非全用途一刀切 `-14 LUFS`。
- **等响度 A/B 比较原则**：对比两版严格锁定同一内容、同一区间与对齐响度，并同步核查真峰值（任一版逼近天花板时双双同降至共同安全响度），消除“声音更大被误听为音质更好”的心理声学偏误。具备听音能力时直接实听 `ab-source.wav` 与 `ab-match.wav` 复核吞字、金属音、泵动、音色变薄与本人相似度，并在交付中将 AI 实听自查与用户本人终审分开汇报。

### Schema 白名单与执行命令

编写 `audio-plan.json` 前核对 [asrcut.schema.json](../../schemas/asrcut.schema.json) 的 `$defs.audioPlan` 与 `$defs.audioPlanStep`（支持 `denoise`、`highpass`、`equalizer`、`deesser`、`compressor`、`limiter`、`gain`、`normalize`；`normalize` 至多 1 项且位于末尾）：

```bash
# 独立修音或剪辑前先修连续原音（绑定既有剪辑时追加 --source-id）
node .agents/skills/laohu-asrcut/scripts/audio-postprocess.mjs create-plan \
  --input original.wav --out audio-plan.json
node .agents/skills/laohu-asrcut/scripts/audio-postprocess.mjs process \
  --plan audio-plan.json --out processed.wav --tmp-dir .cache/tmp/asrcut-audio
```

剪后整轨微调模式（白名单限定为 `gain`、`limiter`、`normalize`）：

```bash
node .agents/skills/laohu-asrcut/scripts/audio-postprocess.mjs create-plan \
  --mode compiled-timeline --input cut.wav \
  --edit-plan frozen-plan.json --timeline timeline.json \
  --receipt cut.wav.artifact.json --out cut-audio-plan.json
```

运行 `process` 交付完整五件套：新处理 WAV、回执 `processed.wav.audio.json`、等响度对照副本 `*.ab-source.wav` / `*.ab-match.wav` 以及可打开的 `processed.wav.review.html`（初始听审状态标 `not_auditioned`）。
