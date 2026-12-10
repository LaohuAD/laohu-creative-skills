---
name: laohu-asrcut-captions
description: 由 laohu-asrcut 在已有经校验的 edit-plan 与 timeline、需要设计并编译屏显字幕清单（caption-manifest）与同源 SRT 时加载；按语义组块与中英双语默认规则编译，独立于剪辑哈希。
---

# 屏显字幕设计与编译

由 [laohu-asrcut 主文](../../SKILL.md) 在已有经校验的 `edit-plan` 与 `timeline`、且本轮明确要求生成字幕清单或同源 SRT 时加载。无口播的纯画面或说明标签需求保持 0 加载，由对应写作或动画入口直接处理屏显文字。独立字幕任务交付清单与同源 SRT 即止步；若作为 `laohu-motion` 完整口播动画的上游配字幕，则保持与动画 `brief.md` 术语及镜头读时口径一致后交回下游。若承接由 [laohu-audio](../../../laohu-audio/SKILL.md) 配合音频模型生成的**终版人声分轨**做精准字幕回流，按零剪辑路径反推词时码并编译 `/2` 中英双语 SRT，交回 `laohu-motion`（`fast-scaffold.mjs sync-subtitles`）压制最终成片。

---

## 板块 B1 · 语义分屏与双语同窗编排（*Cognitive Load & Syntactic Chunking*）

- **按语义、呼吸与完整意群切屏（每屏必须完整，严禁残词孤挂）**：依据口语完整意思、真实气口与观众单眼扫读负荷划分每屏字幕，让每条 cue 都是屏幕上一眼能独立读懂的**完整分句或完整句子**——优先在真实句读（句号、问号、叹号、分号、逗号）与自然停顿处切屏，完整守住词语本身、转折、条件、否定、数字单位、专有名词，以及**定语＋中心语**（`的/地/得` 紧连后词）和**介词/连词＋宾语**（`把/被/将/在/从/对/向/给/和/与/及/或` 留在下句句首）；16:9 横屏单行在安全区内可从容容纳至约 28–32 个中文字，优先保整句完整而非为机械字数上限硬切词中或句尾孤挂虚词。短承接语在读速允许时并入相邻分句，连续画面动作可自然跨越多条字幕，字幕换屏与镜头切点各自独立。
- **中文讲解默认 `/2` 中英双语同窗**：新建中文口播字幕且用户未指定单语或例外时，填写真实 `sourceLanguage`（如 `zh-Hans`），默认设置 `displayLanguages: [sourceLanguage, "en"]`。中文放 `lines`，简练英文放 `translations`，每屏源文与译文各占一行、共用同一真实显示时窗；英文忠实保住原意、否定、条件与专名，按英语屏幕阅读习惯压缩精炼。机译译文标 `origin: "machine-assisted"`、`status: "draft"`，经语言与读速复核后升为 `reviewed`。
- **用户锁定、版本兼容与哈希隔离**：用户指定单语、特定语种或逐字锁定时严格遵从；既有 `caption-design/1` 与 `caption-manifest/1` 维持原格式与哈希兼容。字幕层完全独立产出，保持 `edit-plan` 的 `rawText`、`displayText`、音频切口与 `planSha256` 零改动。

---

## 板块 B2 · 屏显减负标点、真实锚定与读速验真（*Subtitle Legibility & Reading Speed*）

- **屏显标点策略分流**：
  - **`zh-caption/2`（新中文双语默认）**：屏显中文省略全角逗号、句号与屏末顿号（省略全角逗号、句号、分号、冒号、弯引号或屏末顿号时，在 cue 记录 `punctuationDecision`），保留短并列内部顿号、问号、叹号以及小数点、网址、代码等半角字符。短气口相邻两条字幕顺滑接续，长气口按表达与画面需要决定是否留白。
  - **`verbatim/1` 与既有 `zh-caption/1`**：用户锁定原始标点字句时选用 `verbatim/1`；既有工程沿用原选 profile。
- **真实可读性验收**：用实际渲染字体、字号与播放宽度实测单行不溢出，并按正常播放速度声画合看确认观众从容读完。新 Showreel 动画使用 [原生字幕 helper](../../../laohu-motion/templates/runtime/native-presentation/README.md) 实测字宽并守住单语单行。
- **唯一实例定位、完整覆盖与显示时窗护栏**：
  - 每条 cue 绑定唯一 `occurrenceId` ＋ 源序连续 `tokenIds[]`，或单个真实 `segmentId`（二选一）。重复句凭各自 `occurrenceId` 精确区分；仅有句段时间时保持 `utterance` 整句显示。剪辑改版后同步重编过期锚点。
  - 正式完整字幕采用 `coveragePolicy: "all-retained-speech/1"`（省略或置空 `exclusions`），按剪后顺序完整覆盖全部保留口播。
  - `displayWindow.range` 为同一 `timeline` 时钟上的整数半开区间，精确等于锚定 `speechSpan` 前扩 `leadSamples`（`≤ 500 ms`）加后扩 `holdSamples`（`≤ 2000 ms`）；非零扩展写明 `reason`，各窗顺序无重叠，译文与源文共享时窗。上下限仅作工程护栏——读时偏紧时优先调整语义分屏，确需净增停讲时间则申请授权的 [无源展示时段](../../references/timeline-and-handoff.md#无源展示时段) 并重编。

### 设计输入结构与编译命令

完整 Schema 见 [caption.schema.json](../../schemas/caption.schema.json)，项目 ID、`revision`、`planSha256` 与 `timelineSha256` 须与当前版本严格一致：

| 对象 | 核心字段 |
|---|---|
| `caption-design/1` | `format`、`projectId`、`revision`、`planSha256`、`timelineSha256`、`profile`、`coveragePolicy`、`cues`、可选 `exclusions` |
| `caption-design/2` | 同上，格式改为 `/2`，新增 `sourceLanguage` 与无重复有序 `displayLanguages` |
| 单条 cue | `id`、`occurrenceId`、`tokenIds[]` 或 `segmentId`、`lines`、`displayWindow`、`segmentationDecision`、`reason`、可选 `punctuationDecision`；`/2` 另带 `translations[]` |
| `/2` 译文项 | `language`、`lines`、`sourceCueId`、`sourceTextSha256`（由 `hashCaptionLines(lines)` 计算，中文改动须同步更新）、`provenance: {origin, status, revision}` |

编译时 manifest 将原始 ASR/SRT 换行保留在 `rawText`，移除排版换行生成 `lexicalText` 并记录 `line-breaks-are-layout/1`；工作词文仅采纳经实听确认的 `spokenText`（核听字段见 [输入与识别证据](../../references/input-and-asr.md#1-识别输入分流与三层文本证据)）并记 `correctionProvenance`，候选勘误维持原词。

```bash
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs compile-captions \
  --plan edit-plan.json --timeline timeline.json --design caption-design.json \
  --out caption-manifest.json --srt captions.srt
node .agents/skills/laohu-asrcut/scripts/asrcut.mjs export-srt \
  --plan edit-plan.json --timeline timeline.json --manifest caption-manifest.json --out captions.srt
```

`export-srt` 按 `displayLanguages` 在同时间块输出源文与译文；字体、字号与屏幕排布归 manifest 与下游渲染消费者管理。
