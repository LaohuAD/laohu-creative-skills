# 制作协作、交接并发与指挥官硬审闭环

本参考规范工程阶段的三道防返工闸门、定妆帧人工死锁拍板、冻结共享底座后的**按场默认并发加速**、消除“Brief 与执行两张皮”的 **6 项交接前提**，以及**指挥官强制审片打回闭环**（仅建工程、开工作台或并发制作时读取；纯方案策划无需加载）。

---

## 1. 工作台三道防返工闸门

1. **早开一页到底**：确认 work root 后尽早拉起 `editor <project>` 并提供本机 `/progress` 链接，全程刷新同一页，只在真实成果形成时更新，不发占位图或假百分比。
2. **第一道闸门·1920×1080 纯代码定妆帧（死锁人工亲眼拍板 × Luna 严格分权）**：
   - 不闷头一口气写两千行全片代码。先用共享视觉底座针对全片实质不同的核心视觉极性与高难承重态，实渲 **1920×1080 代码 PNG 定妆帧**（连续动态为核心时配 3–6s 探索小样）；
   - **已调动 [laohu-luna](../../laohu-luna/SKILL.md) 时严守分权铁律**：当前窗口担任 Commander，专职导演拆解、派发与独立审片，**定妆关键帧的编码、渲染与返工一律由 Antigravity / Gemini Luna Worker 落地**，绝不自己动手写关键帧再自己验收；
   - **指挥官先拉大原图过真感官三关打回磨硬**（见 [motion-language.md](motion-language.md)），过关后再主动把 1920×1080 原图呈交用户亲眼拍板；未获确认，**严禁私自扩写全片或压 MP4**。
3. **第二道闸门·冻结共享底座 → 按场并发制作 → 指挥官逐场硬审打回**：
   - 用户确认定妆帧后，立即将过审视觉底座冻结进 `shared/`，并拆出独立单场模块（`scenes/s01.mjs`…）共用单一真源 `timeline.js`；
   - **默认按独立场次开启并发加速**（除非用户指定串行或仅有单场）：Commander 按 `laohu-luna` 分工并发派发给干净上下文的 Antigravity / Gemini 审美执行 Worker（每个 Worker 满格注意力只死磕 1 场；纯工程脚手架或 CLI 排错按需配合 GPT/Codex）；
   - **第一版默认视作待找茬粗坯**：每个场次回交后，指挥官亲自拉大 1920×1080 原图 ＋ 带声播动态小样，未过真感官三关直接发像素级打回单回原 Worker 返工复审，逐场过硬再合片。
4. **第三道闸门·终片连看带听确认才导出**：全部场次过审合片并完成终混后，发布带最终混音的当前预览，获用户导出确认后再跑 `build` / `build-long`；工作台调过音轨直接导出当前编辑会话，不拿旧计划覆盖。

---

## 2. 方向探索与全片制作 CLI 节奏

1. **探索 `brief.md`**：完成全片总纲、爆点锁定与代表场升维后，填齐 `<role>`、`<inputs>`、`<direction>`（`direction-name`、`styleframe-source: code`、`resource-mode`、`resource-use`、`motion-probe`、`explore-moment`、`typeface:`）及必要 `<screen-text-registry>`，正文零 `……` 或 `待填`：
   ```text
   direction-name: <简洁中文方向名>
   styleframe-source: code
   resource-mode: 2
   resource-use: <stable-id> — 写清借用的工艺/构图/算法及翻掉的俗套
   motion-probe: required; reason: 验证核心承重动作、扫光或跨场接缝连续性。
   explore-moment: state-a@1.20 — 开场主极性定妆态，核对光学质感、尺度与字幕安全区。
   explore-moment: climax@27.50 — 高潮反转定妆态，核对光影层级、主焦点与情绪冲击。
   ```
   *(注：`--phase explore` 脚本硬校验 `explore-moment` 登记 2–4 个唯一时刻、`probe` 为 3–6 秒且覆盖至少一个 `explore-moment`；这是工具边界，不限制正片呼吸节奏。)*
2. **建探索工程、逐帧单秒实渲回执并呈交用户拍板**：
   ```sh
   node {SKILL_DIR}/scripts/laohu-showreel.mjs scaffold <project> --phase explore --audio <file|none|synth|tone|layer>
   # 每个代码定妆帧须逐帧单秒调用 --still <单秒> 生成独立 singleStill 回执再发工作台
   node {SKILL_DIR}/scripts/laohu-showreel.mjs render <project> --text-direction <方向名> --still <单秒>
   node {SKILL_DIR}/scripts/laohu-showreel.mjs progress <project> --stage style --preview <该帧PNG相对路径> --frame-source code --frame-event <事件ID> --frame-at <单秒>
   node {SKILL_DIR}/scripts/laohu-showreel.mjs probe <project> --text-direction <方向名> --start <秒> --duration <3..6> --selection <范围> --purpose <待验具体动作>
   node {SKILL_DIR}/scripts/laohu-showreel.mjs progress <project> --stage style --preview <生成的WebP相对路径>
   ```
3. **用户拍板后冻结底座并晋级全片生产**：收到用户亲眼看图后的真实确认原话，冻结 `shared/` 底座，定稿完整 `brief.md` 与项目内审稿记录（含 `brief-sha256:`），校验晋级：
   ```sh
   node {SKILL_DIR}/scripts/laohu-showreel.mjs progress <project> --stage style --confirm --evidence-text "<用户确认原话>" --scope "<已确认方向与画面范围>"
   node {SKILL_DIR}/scripts/laohu-showreel.mjs brief-units <project> --final
   node {SKILL_DIR}/scripts/laohu-showreel.mjs promote-production <project> --audit qa/brief-review.md
   ```
   更换主视觉方向、画幅或核心字形须重发 1920×1080 新定妆帧并再次由用户拍板。

---

<a id="方向帧的两种来源与回交"></a>

## 3. 原生代码定妆帧与共享视觉底座冻结

1. **按实质视觉差异选帧**：覆盖本片不同视觉极性、核心主体特写与高潮反转态，同态仅换字幕不重复出帧。
2. **统一原生代码实渲定妆（`styleframe-source: code`）**：告别跨媒介生图代画；以本地实拍参考图与风格样张作像素音叉，直接用选定代码引擎把定妆帧磨到海报水准再呈交用户拍板。
3. **用户自有实图与外部媒体接入**：用户提供的真实照片、头像、品牌 Logo、实拍 A-roll 或真录屏直接高保真合入代码舞台，绝不重绘仿冒。
4. **过审即冻共享底座（防各场画风漂移）**：用户确认定妆帧后，立刻把过审的 `shared/look.css`（色盘/字体/高光切边/双层影基类）与 `shared/look.mjs`（主光参数、相机辅助、材质纹理、物理缓动）冻结锁死；后续所有并发 Worker **必须直接 import 共享底座，严禁私自另起扁平样式**。

---

## 4. 按场并发的 6 项硬交接前提与指挥官打回闭环

### 单场并发派发必锁的 6 项前提（缺一不派）
按可独立验收的大场（连续变形体不硬拆）并发派给多个干净上下文的审美执行 Worker，每份任务包必须锁齐：
1. **已冻结共享视觉底座路径**：`shared/look.css`、`shared/look.mjs`、`timeline.js` 与模块挂载约定（`scenes/sXX.mjs` 导出 `mount(stage)` 与 `render(t, ctx)`，不互相污染全局）；
2. **已过审 1920×1080 定妆帧原图路径**：要求 Worker 开工前先 `read_file` 看过审定妆图，保证光影、切边、字重与留白一脉相承；
3. **本场对标参考原图路径**：附本场 Brief 指定的参考图真实路径及借用的 1–2 招工艺；
4. **本场独立可执行三段式指令**：只喂本场内容，不把全片无关草稿全灌进子 Worker 稀释注意力；
5. **首尾共享接缝端点契约**：精确给出上场尾帧与下场首帧的交接坐标、视角、色块极性或动势相位，保证双端零重演；
6. **可写边界与必交双证**：限定只读写本场模块与静帧目录，交付必同时交 **2–4 张 1920×1080 关键时刻 PNG** ＋ **本场带声连续动态小样（3–6s WebP/MP4）**。

### 指挥官强制审片与打回闭环（4 步）
1. **拉大原图 ＋ 带声播动态小样过真感官三关**：用 `read_file` 打开每张 1920×1080 PNG 并核对实际编码 MP4 边界帧，与过审定妆帧、参考图并排过 [motion-language.md](motion-language.md) 的**真实观众三道真感官关 ＋ 工程卫生 6 关**；
2. **默认先找茬深挖**：带着“第一版一定有发平、卡边、抢跑或偏离 Brief 之处”的批判视角（按需调 [laohu-audit](../../laohu-audit/SKILL.md) / [laohu-analysis](../../laohu-analysis/SKILL.md)），绝不扫一眼缩略图就放行；
3. **出具像素级打回单回原 Worker**：发现任何硬伤，直接向原 Worker 发增量打回单（精确时间码与帧文件 → 肉眼可见缺陷 → 具体改法与复验点），重渲复审直到真正立住；
4. **逐缝合片验收**：全部场次过审后整合回主工程、`timeline.js`、原生字幕与终混，逐缝检查连续性与正常播速，记录 `.showreel-progress/workbench-checks.json`（`segments` 与 `seams`）。

---

## 5. 时间片段与工作台交接

`brief.md` 的 `<structure>` 顶部维护极简 `<production-units>` 投影表，并用 `稳定 ID` 定位紧随其后的 `### [稳定ID] 场名` 单场三段式指令：

```markdown
<production-units>
| 稳定 ID | 段名 | 开始 | 结束 | 制作说明 | 对应片段 ID | 时间依据 | 讲述与字幕 | 关键设计帧 | 制作职责 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| s01 | 开场破题与结构展开 | 0 | 5.38 | 贴脸斜切切入 → 光学切片展开 → 切前射轨移交下场把手。 | | 计划 | 原生字幕轨 | s01-hero@1.90 | 动画 |
</production-units>
```

**字段硬规则**：`开始/结束` 按 `[开始, 结束)` 从 0 连续覆盖全片；`对应片段 ID` 填 `clips.json` 真实编号（待做留空）；`时间依据` 取 `计划` / `待对齐` / `成片@timeline.js#区间ID`（或 `a.t0,b.t1`）/ `成片@voice/timeline.json#occurrence-id`；`讲述与字幕` 取 `原生字幕轨` / `无口播` / `口播待对齐`；`关键设计帧` 取全片唯一 `帧ID@秒` / `沿用@前段帧ID` / `无@原因`；`制作职责` 取 `动画` / `混合` / `视频` / `声音`。随时用 `brief-units <project> [--final]` 核验。

---

## 6. 原版资料的本地适配边界

受保护原版 `templates/runtime/laohu-showreel/references/` 保持原字节与 `source-lock.json` 不动；脚手架生成项目 `brief.md` 副本时自动适配：早开工作台，以 1920×1080 代码定妆帧先获用户亲眼拍板，再冻结共享底座并发分场与指挥官硬审合片。
