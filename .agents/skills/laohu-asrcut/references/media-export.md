# 媒体导出、逐缝核听、NLE 交换与撤回操作

由 [laohu-asrcut 主文](../SKILL.md) 在本轮已获明确导出授权，需渲染真实 WAV/MOV、导出逐缝 `2.5 s` 核听切片、生成 NLE 剪辑交换件（FCPXML / OTIO / EDL）、接入已修连续音源或撤回既往删除时按需读取；完成后带着实测回执与逐缝复核发现回流至主文**板块四（逐缝扫疤与四遍验真）**与**板块五（双轨交付）**。纯纸面或虚拟剪辑保持 0 加载。

- **核心锚点**：**等能量声学无缝拼接与分通道感官验收（*Equal-Power Crossfade & Multi-Pass QC*）**——靠原录音余量等能量交叉淡化守住采样零漂移与底噪连续，再把每道接缝单独拎到耳朵底下过关。

---

## 1. 导出前核验、长素材快版样段与完整命令链

导出前逐项核对：冻结版 `edit-plan` 与同版 `timeline`、源媒体与原始转写字节哈希、全源连续覆盖、真实时钟与零阻断 `questions`；WAV 与视频须已具备 `authorization.mediaExport`。所有输出媒体、回执与 `--tmp-dir`（与输出同盘）均写入全新路径，保持原媒体与旧版完好。

- **长素材 30 秒极速快版试听闭环（推荐用于 > 5 分钟长录音/录屏）**：面对超 5 分钟且已获导出授权的长素材，优先挑出最具代表性的 30–60 秒核心切片（覆盖 1 处思考卡顿抽紧 ＋ 1 处重音留白 ＋ 1 处删废话接缝）极速出样试听，先与用户对齐本轮松紧手感再推完其余全片；3 分钟以内短口播直接一步到位。

```bash
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs freeze --plan revised-plan.json --out frozen-plan.json
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs compile --plan frozen-plan.json --out timeline.json
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs export-audio \
  --plan frozen-plan.json --timeline timeline.json --out cut.wav --seam-crossfade-ms 12
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs extract-seams \
  --plan frozen-plan.json --timeline timeline.json --audio cut.wav --out-dir seams
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs export-video \
  --plan frozen-plan.json --timeline timeline.json --fps 30 --audio cut.wav \
  --audio-receipt cut.wav.artifact.json --out cut.mov
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs export-nle \
  --plan frozen-plan.json --timeline timeline.json --fps 30 --format fcpxml --out edit.fcpxml
```

---

## 2. 音频导出、零漂移交叉淡化与底噪补桥

- **推荐开启 `--seam-crossfade-ms 10..15`（合法范围 `0..30`）**：从切口两侧未删尽的原录音余量借半窗执行等能量交叉淡化（`acrossfade` quarter-sine），**保持总样本数零漂移、全部词锚零偏移，同时消除切口咔嗒爆音与底噪掉坑**；当源起止边界确实无余量可借时自动安全退回边缘淡化。旧参数 `--seam-fade-ms 0..30` 保留向后兼容（与 `--seam-crossfade-ms` 互斥单选），旧参数在切口淡至静音再淡起，底噪较明显时可能带出轻微抽气感。
- **回执与核听初始态**：输出 `.artifact.json` 记录输出哈希、精确样本数、淡化/交叉淡化明细，初始听审状态固定记 `auditionStatus: "not_auditioned"`。`/2` 回执另记 `units` 与保守 `voiceWindows`（含原留白，非逐帧语音活动检测）。
- **无源展示时段原声底噪补桥**：`presentation` 区间默认写精确零样本（最终混音按成片需要决定）。需用原声底噪平滑铺桥时，传 `--room-tone request.json --silence-map silence-map.json --authorize-room-tone`；
  - 请求格式为 `laohu.asrcut.room-tone/1`（绑定 `projectId`、`revision`、`planSha256` 与 `replacements: [{presentationId, sourceId, roomToneSourceRange}]`），取相邻保留源经核实的等长稳定底噪配合 `--seam-crossfade-ms` 衔接。

---

## 3. 逐缝切片与多模态实听扫疤

`extract-seams` 基于同版冻结计划、时间线、剪后 WAV 与回执，向新目录导出每条不连续接缝前后各 `1.25 s` 的独立切片（近边界据实裁切）与 `seams-manifest.json`（含各切片哈希与 `seamOffsetSamples`；连续同源区间不标缝）。

具备真实听审能力的多模态执行者，导出后直接逐条实听 `seams/` 中的接缝切片与成品语流，排查吞字、双词、残句、底噪断层、咔嗒爆音、语调轮廓断崖与悬空编号；发现真硬伤立刻微调切点重新导出，再回流主文交付并将 AI 实听自查与用户本人终审清晰分列。获准短窗重转写时可辅查跨界疑似双词（整片重转写会掩盖剪口，仍以逐缝核听为准）。

---

## 4. 视频导出与 NLE 交换件

- **视频导出（`export-video`）**：须已核实视频轨与主音轨同步偏移（未知偏移阻断），按累计绝对目标时间量化帧边界消除漂移，音频全程保持样本级精确时钟。帧率支持整数或分数（如 `30000/1001`），多视频流用 `--video-streams sourceId=全局流索引` 指定。
  - 支持复用已核 WAV 与回执、传入连续修音三件套或直接从冻结计划按 `--seam-crossfade-ms` 渲染；输出 `.mov` 与 `.video-artifact.json`（记帧率、总帧数、尾帧与音轨差值，初始标 `viewingStatus: "not_viewed"`、`auditionStatus: "not_auditioned"`；无源时段黑帧占位）。
- **声画错切能力边界**：本地视频导出按音频时钟同帧硬切音画；需要声先画后的 J/L 错切或复杂跳剪遮蔽时，口播动画交给 `laohu-motion` 视觉层，实拍精剪导出 NLE 工程进专业剪辑软件精调。
- **NLE 交换件（`export-nle`）**：直接由冻结时间线编译，无需先行渲染成片：
  - `fcpxml`（1.10）：含视频、跳剪与旁注标记及按帧对齐的可编辑主音轨；
  - `otio`：独立视频与主音轨，完整保留主音轨样本级定时与流索引元数据；
  - `edl`（CMX 3600）：单视频轨、源与项目同帧率、NDF、最多 999 事件、含 LOC 标记与黑场占位；
  - 交换件在目标剪辑软件中的媒体回链与导入效果以实机打开验证为准。

---

## 5. 已处理连续音源绑定

经 [独立口播声音处理](../skills/laohu-asrcut-audio/SKILL.md) 修完连续原音后，接回剪辑导出时在 `export-audio`（或 `export-video`）成套传入 `--audio-plan`、`--processed-source` 与 `--audio-receipt`（当前支持单源显式绑定）。脚本严格核对来源 ID、原音与处理源哈希、采样率、声道、精确样本数与三点延迟校准，再按既有时间线裁切，回执记 `renderedBeforeTimelineRanges: true`。任一计划、时间线或修音更新后均须重新核绑。

---

## 6. 撤回一条已确认的删除

审阅后决定恢复某条既往删除片段时，使用 `delete-range` 配合 `restore: true` 与 `revertedFromDecisionId`（程序在原序位置唯一可定位时执行恢复，并保留旧删除记录作完整追溯）：

```bash
node --input-type=module - revised-plan.json delete-draft-1 '恢复此句，保留操作条件' restore-ops.json <<'JS'
import {readFile, writeFile} from 'node:fs/promises';
const [planPath, decisionId, reason, outPath] = process.argv.slice(2);
const plan = JSON.parse(await readFile(planPath, 'utf8'));
const matches = plan.coverage.filter(r => r.disposition === 'delete' && r.decisionId === decisionId);
if (matches.length !== 1) throw new Error('请选定恰好一条当前删除范围');
const [{sourceId, sourceRange}] = matches;
const spec = {
  format: 'laohu.asrcut.edit-ops/1',
  expectedRevision: plan.project.revision,
  expectedPlanSha256: plan.integrity.planSha256,
  operations: [{op: 'delete-range', id: `restore-${decisionId}-r${plan.project.revision + 1}`, sourceId, sourceRange, reason, restore: true, revertedFromDecisionId: decisionId}]
};
await writeFile(outPath, JSON.stringify(spec, null, 2) + '\n', {flag: 'wx'});
JS
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs apply-edits --plan revised-plan.json --ops restore-ops.json --out restored-plan.json
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs compile --plan restored-plan.json --out restored-timeline.json
```

恢复后同步更新审阅页、字幕清单与动画交接件。

---

## 7. 公共脚本 API 速查

- [asrcut.mjs](../scripts/asrcut.mjs)：`importAsrJson`、`importSrt`、`mergePlans`、`upsertAnnotation`、`insertPresentationInterval`、`verifyPlanEvidence`、`validatePlan`、`hashPlan`、`compilePlan`、`freezePlan`、`authorizeReview`、`exportAudio`。
- [audio-probe.mjs](../scripts/audio-probe.mjs)：`probeSilence`、`verifySilenceMap`、`verifyRoomToneCandidate`、`inspectMediaSummary`。
- [edit-operations.mjs](../scripts/edit-operations.mjs)：`applyEdits`、`verifyProbeAcoustics`。
- [video-and-nle.mjs](../scripts/video-and-nle.mjs)：`extractSeams`、`exportVideo`、`exportNle`。
- [animation-handoff.mjs](../scripts/animation-handoff.mjs)：`compileAnimationHandoff`、`verifyAnimationHandoff`。
- [audio-postprocess.mjs](../scripts/audio-postprocess.mjs)：`createAudioPlan`、`validateAudioPlan`、`processAudioPlan`、`verifySourceTreatment`。
