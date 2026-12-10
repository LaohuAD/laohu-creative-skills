# 本地 Showreel 运行环境、三轨工程入口与极速工具速查

由 [laohu-motion 主文](../SKILL.md) 与各 L3 子技能在**选定工程车道、初始化混合舞台脚手架、切层预处理贴纸、运行冒烟校验、30fps 硬件并发渲染、查询参考库或启用 Showreel 重装管线**时按需读取；完成后带回可验证的工程路径、冒烟结果与实渲 MP4 回流主文验收交付。纯文字方案且不执行命令时保持 0 加载。

所有依赖、浏览器、缓存与成片严格落在已确认 work root 同卷目录，保持技能仓库与系统盘清清爽爽。

---

## 1. 三轨工程入口显式选轨表（按创作自由度、片长与验收需求精准择一）

| 工程车道 | 何时启用（显式条件） | 默认核心工具与自由度 |
|---|---|---|
| **轨 A · 轻 Vibe 原生直出** | **10–45 秒**创意短片、单镜 3D 奇观、实拍+Three.js 混剪、交互模拟器演示或极速风格探索 | 直接在工作目录用最顺手的原生技术栈（单文件 HTML+SVG+CSS3D / Three.js / Canvas 2D / FFmpeg）编写带确定性 `window.render(t)` 的轻工程，直接调 `render.mjs --hw --fps 30` 渲染成片，零多余模板仪式 |
| **轨 B · 混合舞台并发脚手架**<br>（`fast-scaffold.mjs` ＋ `sticker-prep.py`）<br>**口播短片与先导样片首选** | **15–90 秒**带口播 SRT/词锚讲解、30 秒长片先导样片、文章纯视觉演绎，需要一键同步锁定双语字幕、跨镜重叠转场与硬件单遍双出 | `fast-scaffold.mjs init / smoke / render`（内置 **Canvas 2D ＋ DOM/SVG/CSS3D 混合舞台、重叠转场 `activeScenes(t)`、虚拟摄影机、30fps 硬件预览与 16 帧联系表**）＋ `sticker-prep.py` |
| **轨 C · Showreel 重装分章管线**<br>（`laohu-showreel.mjs`） | 命中以下任意一项时**必须切换**：① **> 2 分钟（120s）长片**（按 45–90 秒独立分章 `build-long` 缓存拼装，绝不塞进单一扁平大工程）；② 需拉起 `editor` 本地交互工作台；③ 需 `inspect qa`（`--text-check` / `--loop` / `--determinism`）或 `<screen-text-registry>` 强核验；④ 需离线拷贝完整 Three.js 工程（`--with-three`） | `laohu-showreel.mjs doctor / setup / scaffold / render / editor / build-long / inspect qa` |

---

## 2. 混合舞台快车道一条龙速查（`fast-scaffold.mjs` ＋ `sticker-prep.py`）

在已确认的 **work root** 下运行（支持无缝重叠转场窗口，例如 `s01:0:8.5` 与 `s02:8.0:16.5` 重叠 `0.5s`；默认 30fps 苹果硬件编码单遍双出）：

```sh
# 1. 一键生成混合舞台并行工程（自动编译 timeline.js、拷贝核心字体、生成 Canvas + DOM/SVG 混合舞台）
#    口播片传入 --audio / --srt / --words；无字幕纯视觉片传 --duration <秒> 省略字幕与音频
node {SKILL_DIR}/scripts/fast-scaffold.mjs init \
  --project <project> \
  --title "<片名>" \
  [--duration <秒>] \
  [--audio <音频路径>] \
  [--srt <字幕SRT路径>] \
  [--words <可选words.json路径>] \
  --scenes "s01:0:8.5:钩子反转,s02:8.0:16.5:真相拆解,s03:16.0:23.0:模型亮相,s04:22.5:30.5:五层走读"

# 2. 按需 3 秒完成贴纸物理边缘、多层弧缝精切与同尺寸蓝图提取
python3 {SKILL_DIR}/scripts/sticker-prep.py rim \
  --input <透明PNG或纯白底图> --output <project>/assets/ip-sticker.png --rim 14
python3 {SKILL_DIR}/scripts/sticker-prep.py slice-tiers \
  --input <project>/assets/model.png \
  --out-dir <project>/assets/tiers \
  --cuts "0.26,0.44,0.61,0.77" --arch 0.022 --rim 10

# 3. 编写轻电影底座 shared/theme.js 与短镜分场 scenes/s01.js..s04.js，落盘冒烟校验
node {SKILL_DIR}/scripts/fast-scaffold.mjs smoke --project <project> --samples 10 --size 1920x1080

# 4. 8 并发硬件单遍双出渲染（默认 720p/30fps 丝滑审片版 ＋ 同步输出纯净无声无字幕母带 ＋ 16 帧高清联系表）
node {SKILL_DIR}/scripts/fast-scaffold.mjs render \
  --project <project> --mode preview --workers 8 --hw \
  [--audio <音频>] --also-silent out/silent-no-sub-720p.mp4 --sheet

# 审片定稿后 1080p/30fps 终版（交付 laohu-audio 用 --no-audio --no-subtitles；回流终版音轨前先 sync-subtitles）
node {SKILL_DIR}/scripts/fast-scaffold.mjs sync-subtitles --project <project> --srt <终版双语.srt> [--words <终版words.json>]
node {SKILL_DIR}/scripts/fast-scaffold.mjs render --project <project> --mode final --workers 8 --hw --audio <终版音轨> --out out/final-1080p.mp4 --sheet
```

- 首次在本机使用若尚未缓存 Chromium，先执行 `node {SKILL_DIR}/scripts/laohu-showreel.mjs setup --without-three`（需 Three.js 则省略 `--without-three`），浏览器自动缓存在同卷 `.cache/laohu-showreel/`。

---

## 3. 按需查阅参考资产（外部画梦枋参考库 ＋ 本地 62 款 OFL 字体）

- **画梦枋视觉对标库（OpenMotion 287 套 / 风格画廊 75 套 / Atlas 504 项 / Motion Prompt 240 套）** 由人类在画梦枋工作台初筛点单；仅在用户指定具体 ID 时精准直读：
  ```sh
  python3 {SKILL_DIR}/scripts/laohu-styles.py resource-fulltext --id <具体ID> --level L2
  ```
- **内置开源字体（62 款 OFL）** 位于 `{SKILL_DIR}/assets/typography/`（传入本轮完整原句核字形覆盖）：
  ```sh
  node {SKILL_DIR}/scripts/laohu-showreel.mjs resource-overview --scope fonts
  node {SKILL_DIR}/scripts/laohu-showreel.mjs resource-search --source fonts --query "<气质>" --text "<完整原句>"
  ```

---

## 4. 电影工艺宝典与重装车道直达索引

`templates/runtime/laohu-showreel/` 受 `source-lock.json` SHA-256 锁定为只读工艺真源，其中 **`craft.md` 与 `recipes.md` 在任意车道做创意设计时均可按需翻阅**：

| 遇到哪类专业难题 | 按需直读专业手册 |
|---|---|
| **惊艳公式、虚拟相机、10 种电影转场、极端排版尺度与签名时刻（强推荐按需查阅）** | [craft.md](../templates/runtime/laohu-showreel/references/craft.md) |
| 逐字遮罩、前后沿拉伸、光标拖拽、粒子组字与循环圆噪声代码配方 | [recipes.md](../templates/runtime/laohu-showreel/references/recipes.md) |
| 动态图形/UI/排版/宣传/Logo/循环/年代回顾 10 类用途结构 | [formats.md](../templates/runtime/laohu-showreel/references/formats.md) |
| **> 2 分钟至 20 分钟分章长片构建、章节缓存与接缝审片** | [long-form.md](../templates/runtime/laohu-showreel/references/long-form.md) |
| `inspect qa`、连续帧 `strip`、文字框景与完整交付排错 | [review.md](../templates/runtime/laohu-showreel/references/review.md) |
| 视听交接（导出无声母带交 `laohu-audio`、字幕回流与直封外轨） | [showreel-sound.md](showreel-sound.md) |

重装车道常用命令：
```sh
node {SKILL_DIR}/scripts/laohu-showreel.mjs doctor [--webgl-smoke]
node {SKILL_DIR}/scripts/laohu-showreel.mjs editor <project> [--port <端口>]
node {SKILL_DIR}/scripts/laohu-showreel.mjs build-long <project> chapters.json
node {SKILL_DIR}/scripts/laohu-showreel.mjs inspect qa <project>/out/final.mp4 --out <project>/qa/final \
  --expect-size 1920x1080 --expect-fps 30 --expect-duration <seconds> --audio required|none [--loop]
```
- macOS WebGL 渲染按 Apple Metal → ANGLE → SwiftShader 顺序探测（可用 `SHOWREEL_ANGLE=default|swiftshader` 指定）。
