# 时间线编排、审阅页与动画交接

由 [laohu-asrcut 主文](../SKILL.md) 在**落盘修订剪辑计划、编译唯一时间轴、插入无源展示时段、交由 `laohu-htmlshow` 制作 `review.html` 审阅页，或作为 `laohu-motion` 上位输入派生导演级动画交接包**时按需读取；完成后带着已核验的 `edit-plan`、`timeline`、审阅页或 `animation-handoff.json` 回流至主文**板块五（纯净双轨交付）**，需要渲染真实媒体时转入 [媒体导出与交换](media-export.md)。纯聊天虚拟剪辑保持 0 加载。

- **核心锚点**：**关注点分离与接口不变式（*Separation of Concerns & Information Hiding*, David Parnas）**——剪辑决定真源、唯一编译器时钟、局部旁注层与下游导演情报各自解耦、以加密哈希互锁，避免下游私算时间或版本漂移。

---

## 1. 两份 JSON、全源覆盖账本与双哈希状态

- **`edit-plan.json`（剪辑决定真源）**：记录项目 ID 与 `revision`、源媒体与原始识别、轨道同步、授权开关、`coverage`、`sequence`、`decisions`、待确认 `questions`、`spokenCorrections`、`displayText`、局部 `annotations` 及导演与节奏元数据。`/1` 仅排源片段，`/2` 交错排布 `source` 与无源 `presentation`。
- **`timeline.json`（唯一编译器派生时钟）**：由 `compilePlan` 确定性生成，输出整数半开采样区间 `[startSample, endSample)`、总样本数、`clips`、`/2` 连续 `units`、删段与词句映射。下游（HTML、Motion、字幕、导出）全部直读 `targetRange`，保持全链路单一时钟。
- **双哈希与状态分离**：`planSha256` 排除自身、`state`、`review` 与旁注；`annotationSha256` 独立校验局部旁注。改源、剪辑或显示决定须递增 `revision` 并重算 `planSha256`；写入旁注保持剪辑哈希不变，仅更新 `annotationSha256`。`state`（`draft` / `frozen`）标明版本稳定性，`review.status`（`approved` 须绑定当前 `planSha256`）标明人工审阅，二者独立陈述；仅在实跑唯一编译器并核对同版产物后报告已编译。
- **全源覆盖账本、重复溯源与重剪披露**：
  - 每个纳入处理的源在已知范围内由连续无重叠的 `retain` / `delete` / `unresolved` 完整覆盖（含头尾静默）；仅选段或 SRT 时限定实际范围并登记未知缺口。已知词时码的切点始终落在整词边界之外。
  - 因重复内容而删的区间标 `relation: "repeated-content"`，并绑定真正保留该信息的 `keptOccurrenceIds` 与 `keptTokenIds`（句段级词列表留空）。
  - 实际删除时长占本轮纳入处理且已知的总源时长超过 25% 时，单独列明重剪删减清单与理由（总源时长未知时仅列删段清单，留空比例）。

---

## 2. 用声明式编辑操作单修订计划

将剪辑决定写成 `format: "laohu.asrcut.edit-ops/1"`（绑定 `expectedRevision` 与 `expectedPlanSha256`），交 `apply-edits` 确定性拆分 `coverage`、保序分配 `tokenIds`、校验整词与微停保护，并输出下一版 `draft`（默认写入同目录新路径以保相对路径有效；同目录原位更新仅在显式传入 `--update-plan` 时执行）：

| `op` | 除唯一 `id` 外必填与关键字段 |
|---|---|
| `delete-range` | `sourceId`、`sourceRange`、`reason`。因重复删除另带 `relation: "repeated-content"`、`keptOccurrenceIds`、`keptTokenIds`。 |
| `trim-pause` | `sourceId`、`sourceRange`、`reason`、`pauseRange`、`pauseKind`，命令附匹配 `--silence-map`。短于 `350 ms`（`natural` 档 `600 ms`）的合法气口例外使用 `pauseException: "retake-adjacent" \| "speech-error-adjacent" \| "thinking-pause"`。 |
| `reorder` | `occurrenceIds`（当前全部源实例精确新排列）、`reason`，须已具备本轮重排授权。 |
| `repeat` | `occurrenceId`、`newOccurrenceId`、`reason`，须已具备本轮重复播放授权。 |
| `spoken-correction` | `sourceId`、`segmentId`、可选 `tokenId`、`spokenText`（默认 `candidate`；核听确认填 `status: "confirmed"` 与 `verification`）。 |
| `set-display-text` | `segmentId`、`text`、可选 `tokenIds`，仅更新显示文字层。 |

**顶层导演与节奏元数据**（可随操作单或空 `operations: []` 写入，完整定义见 [asrcut.schema.json](../schemas/asrcut.schema.json)）：
- `pacingProfile`：`standard-narration` / `compact` / `natural`。
- `pauseWindows[]`：`{id, sourceId, sourceRange, pauseKind, reason, function?}`。`pauseKind` 支持八类，`function` 支持五类功能保护（详见 [pause-and-pacing.md](pause-and-pacing.md)）；一旦标记功能保护，后续修订全程保持完整范围。
- `narrativeBeats[]`：`{id, sourceId, segmentIds, role, emotion?, energy?, pacingNote?}`（`segmentIds` 为原源内连续无重叠段落；`energy` 取 `low` / `medium` / `high` / `peak`）。
- `visualCues[]`：`{id, sourceId, segmentId, tokenIds?, category, note?}`（由剪辑师主动精选高价值语义锚点，`category` 取 `attention` / `step` / `comparison` / `turn` / `concept` / `data` / `emotion` / `conclusion`）。
- 剪口 `delete-range` / `trim-pause` 可附 `visualSeamRisk` 与 `visualMaskHint`。

**例外停顿覆盖（`pauseVerification`）**：当实听确认某免动刀窗内存在明显杂音、拖沓，或用户为该处明确指定了目标节奏时，在 `trim-pause` 附 `verification`：
- 实听依据：`{method: "audio-listening", listeningStatus: "listened", reviewedBy, finding, sourceSha256, sourceRange}`（移除局部干扰时切口两端均落在同源实测低能量窗内）；
- 用户指定节奏：`{method: "user-direction", userNoteId, excerpt, sourceSha256, sourceRange, targetDurationSamples}`（精确引用同源相邻用户备注原句）。

```bash
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs apply-edits \
  --plan edit-plan.json --ops edit-ops.json --silence-map silence-map.json --out revised-plan.json
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs validate --plan revised-plan.json
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs compile --plan revised-plan.json --out timeline.json
```

---

## 无源展示时段

完整声画制作中，若画面读图、等待操作结果、片头视觉导入或片尾结论定格确实需要额外停讲时间，**先扣减同版剪后已保留且探针核实可用的源停顿**，仅针对净缺口申请独立 `presentation`（以编译后真实源停顿核算，留白估算与 ASR 空隙分开）。若新增时段与用户锁定的原音或总长目标冲突，先交用户裁决。

`presentation.json` 绑定 `expectedRevision` 与 `expectedPlanSha256`，含 `id`、`decisionId`、`reason`、`sceneId`、正整数 `durationSamples` 及二选一定位字段（`afterOccurrenceId` 或 `position: "before-first" | "after-last"`）：
- 同步填写 `visualHandoff: {focus, entryState, exitCondition}` 与 `audioHandoff: {role, rationale}`（`role` 取 `continue-bed` / `bed-duck` / `sound-effect` / `quiet` / `none`）。

```bash
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs insert-presentation \
  --plan edit-plan.json --spec presentation.json --out revised-plan.json --authorize-presentation-timing
```

整条时间线至少保留一个真实源；多源项目先完成合并再插入展示时段，新增后同步重编 `timeline`、字幕清单与下游绑定。

---

## HTML 视图与反馈

由 [laohu-htmlshow](../../laohu-htmlshow/SKILL.md) 读取同版 `edit-plan` 与 `timeline` 渲染本地可打开的 `review.html`：
- 默认按剪后顺序呈现保留口播、目标时间与关键未决项；支持展开原顺序删除线对照、源范围、`coverageId` / `decisionId`、改动理由、重剪比例、节奏档、停顿差、跳剪风险、重排前后对照及撤回记录。
- 无源 `presentation` 行清晰标出目标范围、场景、观看预算与音画交接信息，并注明无源录音。
- 原音播放与剪后播放各自独立绑定真实存在且经核验的媒体文件；缺少任一实体文件时禁用对应控件并明示原因，保持实播证据纯粹。
- 局部旁注通过 `annotate --plan ... --annotation annotation.json --out ...` 写入稳定 ID（`userNote` / `analysisNote` / `motionDirection` / `motionBinding` 各守其责，保持剪辑哈希不变）；页面依据 `resolvedTargets` 定位当前位置，已删段落标 `not-in-retained-timeline`。完整动画视觉设计仍归唯一 `brief.md`。
- 页面导出的审阅反馈携带项目 ID、`revision`、`planSha256`（含旁注时另附 `annotationSha256`）及精确实例 ID，经编辑者核对后走正式版本修订。

---

## 动画交接

作为 `laohu-motion` 上位输入时，先在冻结版计划里装实**四类导演级时间情报**，再派生只读 `animation-handoff.json`（保持 `timeline.json` 字节与哈希零改动）：

1. **情绪与节拍骨架（`narrativeBeats`）**：除段落讲述作用 `role` 外，尽量写明听辨或通读得出的情绪基调 `emotion`、能量档位 `energy`（`low`/`medium`/`high`/`peak`）与节奏提示 `pacingNote`，让下游一眼看清蓄力、反转与落定节点。
2. **现成可用呼吸与落版窗（`availablePauseWindows`）**：把剪后保留的关键换段、整句或情绪强调停顿登记进 `pauseWindows` 并附匹配 `--silence-map`，编译器会自动筛出剪后 `≥ 0.45 s` 且探针证实干净的窗交出，减少多余无源展示时段把节奏拉散。
3. **精选语义视觉锚点（`visualCues` → `visualCueCandidates`）**：主动把关键概念、数据冲击、逻辑反转、对比起点与界面指引词写入 `visualCues`，超越脚本的少量兜底关键词正则，让下游只为真正有解释作用的词设动画。
4. **跳剪风险与无源净预算（`visualSeamRisks` 与 `presentation`）**：标明长删剪跳剪处的遮蔽方案（录屏特写、动效卡片、微推景别）；若原停顿确实不够读图，与下游核算净缺口后回到同一计划插入 `presentation`。

```bash
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs export-handoff \
  --plan frozen-plan.json --timeline timeline.json --silence-map silence-map.json --out animation-handoff.json
```

下游 `laohu-motion` production plan `/4`、`/5` 在 `inputs.asrcut.animationHandoff` 绑定 `{path, sha256}`（带探针时同附 `silenceMap`）。`measured`/`aligned` 词锚支持精准词级动作，`utterance`/`estimated` 仅用于粗精度句段范围；任何剪辑修订均须重新冻结并刷新交接件。
