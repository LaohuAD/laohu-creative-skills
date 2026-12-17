# 本地 Showreel 运行环境、三轨工程入口与极速工具速查

由 [laohu-motion 主文](../SKILL.md) 或各 L3 子技能在**选定工程车道、初始化混合舞台脚手架、切层预处理贴纸、运行冒烟校验、并发硬件渲染或启用 Showreel 重装管线**时按需读取；完成后带回可验证的工程路径、冒烟结果与实渲 MP4 回流主文验收。纯文字方案保持 0 加载。

所有依赖、浏览器、缓存与成片严格落在已确认 work root 同卷目录，保持技能仓库与系统盘洁净。

---

## 1. 三轨工程入口显式选轨表

| 工程车道 | 何时启用（显式条件） | 默认核心工具与自由度 |
|---|---|---|
| **轨 A · 轻 Vibe 原生直出** | **10–45 秒**创意短片、单镜 3D 奇观、实拍+Three.js 混剪、交互模拟器或极速风格探索 | 直接在工作目录用原生栈（单文件 HTML+SVG+CSS3D / Three.js / Canvas 2D / FFmpeg）编写确定性 `window.render(t)`，直调 `render.mjs --hw --fps <24\|30\|60>` 出片 |
| **轨 B · 混合舞台并发脚手架**<br>（`fast-scaffold.mjs` ＋ `cinema-kit.js` ＋ `sticker-prep.py`）<br>**口播短片与先导样片首选** | **15–90 秒**口播讲解、30 秒长片先导样片、文章纯视觉演绎，需要一键同步双语字幕、重叠转场、Three.js 挂载与硬件单遍双出 | `fast-scaffold.mjs init / smoke / render / sync-subtitles`（内置 Canvas 2D ＋ DOM/SVG/CSS3D ＋ 可选 `--with-three` 舞台、重叠转场 `activeScenes(t)`、虚拟相机与 `scripts/cinema-kit.js` 光影后期库） |
| **轨 C · Showreel 重装分章管线**<br>（`laohu-showreel.mjs`） | 命中任意一项时切换：① **> 2 分钟（120s）长片**（按 45–90 秒独立分章 `build-long` 缓存拼装）；② 拉起 `editor` 本地交互工作台；③ 需 `inspect qa`（`--text-check` / `--loop` / `--determinism`）或 `<screen-text-registry>` 强核验 | `laohu-showreel.mjs doctor / setup / scaffold / render / editor / build-long / inspect qa` |

---

## 2. 首次环境准备（默认包含 Three.js）

首次在本机尚未缓存 Chromium 或离线 Three.js 时，直接执行默认安装（自动包含 Three.js，缓存在同卷 `.cache/laohu-showreel/`）：

```sh
node {SKILL_DIR}/scripts/laohu-showreel.mjs setup
node {SKILL_DIR}/scripts/laohu-showreel.mjs doctor [--webgl-smoke]
```

- macOS WebGL 渲染按 **Apple Metal → ANGLE → SwiftShader** 顺序探测（可用 `SHOWREEL_ANGLE=default|swiftshader` 指定）。

---

## 3. 混合舞台快车道一条龙（`fast-scaffold.mjs` ＋ `cinema-kit.js` ＋ `sticker-prep.py`）

在已确认 **work root** 下运行（支持无缝重叠转场窗，如 `s01:0:8.5` 与 `s02:8.0:16.5` 重叠 `0.5s`；按气质显式传 `--fps 24|30|60`，详见 [lighting-and-shaders.md](lighting-and-shaders.md)）：

```sh
# 1. 初始化混合舞台工程（按需加 --with-three 挂载离线 Three.js；自动引入 cinema-kit.js 能力）
node {SKILL_DIR}/scripts/fast-scaffold.mjs init \
  --project <project> \
  --title "<片名>" \
  [--fps 30] [--size 1920x1080] [--with-three] \
  [--duration <秒>] [--audio <音频路径>] [--srt <字幕SRT>] [--words <words.json>] \
  --scenes "s01:0:8.5:钩子反转,s02:8.0:16.5:真相拆解,s03:16.0:23.0:模型亮相,s04:22.5:30.5:五层走读"

# 2. 贴纸物理边缘与单图多层弧缝精切
python3 {SKILL_DIR}/scripts/sticker-prep.py rim \
  --input <透明PNG或纯白底图> --output <project>/assets/ip-sticker.png --rim 14
python3 {SKILL_DIR}/scripts/sticker-prep.py slice-tiers \
  --input <project>/assets/model.png --out-dir <project>/assets/tiers \
  --cuts "0.26,0.44,0.61,0.77" --arch 0.022 --rim 10

# 3. 冒烟校验（验证 READY 锁、字体与无报错）
node {SKILL_DIR}/scripts/fast-scaffold.mjs smoke --project <project> --samples 10 --size 1920x1080

# 4. 硬件并发单遍双出（审片版 ＋ 无声无字幕母带 ＋ 联系表）
node {SKILL_DIR}/scripts/fast-scaffold.mjs render \
  --project <project> --mode preview --workers 8 --hw --fps 30 \
  [--audio <音频>] --also-silent out/silent-no-sub-720p.mp4 --sheet

# 5. 终版高画质母带（按需开启胶片颗粒、运动模糊子帧、超采样与 PNG 序列）
node {SKILL_DIR}/scripts/fast-scaffold.mjs sync-subtitles --project <project> --srt <终版双语.srt> [--words <words.json>]
node {SKILL_DIR}/scripts/fast-scaffold.mjs render \
  --project <project> --mode final --workers 8 --hw --fps <24|30|60> \
  [--grain 5] [--subframes 4] [--shutter 0.5] [--dpr 2] [--crf 16] [--png] \
  [--audio <终版音轨> | --no-audio --no-subtitles] \
  --out out/final-1080p.mp4 --sheet
```

### `fast-scaffold.mjs` 新增与核心画质参数速查

| 参数 | 阶段 | 作用与取值范围 |
|---|---|---|
| **`--with-three`** | `init` | 离线挂载 Three.js/WebGL2 运行时与共享相机桥接，支持 PBR 与体积雾 |
| **`--fps <24\|30\|60>`** | `init / render` | 帧率选型：`60` 高燃 UI/3D · `30` 常规默认 · `24` 复古胶片（范围 `1–240`） |
| **`--grain <0-100>`** | `render` | 确定性时域胶片微颗粒强度（常用 `3–6`，对应 `0.03–0.06` 质感） |
| **`--subframes <1-32>`** | `render` | 帧内子帧累积运动模糊（高速运镜常用 `2–4`） |
| **`--shutter <0-1>`** | `render` | 快门开角占比（默认 `0.5` 即 180° 电影快门），配合 `--subframes` |
| **`--dpr <1-4>`** | `render` | 超采样像素比（如 `1.5` 或 `2`），提升细线与斜边锐度 |
| **`--crf <0-51>`** | `render` | 软编恒定画质因子（越小越清晰，母带常用 `14–18`） |
| **`--png`** | `render` | 导出无损 PNG 帧序列，供外接调色或逐帧核查 |

- **共享光学与转场工具库 `scripts/cinema-kit.js`**：提供双层阴影、体积光束、三层 Bloom、亮底暗晕、纸纹吸墨、胶片颗粒、暗角、安全闪切、线稿安全着色、2D 后期画布及 4 套空间转场原语；完整函数表与参数区间见 [lighting-and-shaders.md](lighting-and-shaders.md)。

---

## 4. 按需查阅参考资产（画梦枋参考库 ＋ 本地 62 款 OFL 字体）

- **画梦枋视觉对标库**（OpenMotion 287 / 风格画廊 75 / Atlas 504 / Motion Prompt 240）由人类在工作台初筛点单；仅在指定具体 ID 时精准直读：
  ```sh
  python3 {SKILL_DIR}/scripts/laohu-styles.py resource-fulltext --id <具体ID> --level L2
  ```
- **内置开源字体（62 款 OFL）**位于 `{SKILL_DIR}/assets/typography/`，检索时传入本轮完整原句核验字形：
  ```sh
  node {SKILL_DIR}/scripts/laohu-showreel.mjs resource-overview --scope fonts
  node {SKILL_DIR}/scripts/laohu-showreel.mjs resource-search --source fonts --query "<气质>" --text "<完整原句>"
  ```

---

## 5. 电影工艺宝典与重装车道直达索引

`templates/runtime/laohu-showreel/` 受 `source-lock.json` SHA-256 锁定为只读真源，以下手册任意车道均可按需查阅：

| 遇到哪类专业难题 | 按需直读专业手册 |
|---|---|
| 光影色温、双层影、Bloom、景深、PBR、后期与 `cinema-kit.js` | [lighting-and-shaders.md](lighting-and-shaders.md) |
| 惊艳公式、虚拟相机、10 种电影转场与签名时刻 | [craft.md](../templates/runtime/laohu-showreel/references/craft.md) |
| 逐字遮罩、前后沿拉伸、光标拖拽与循环圆噪声配方 | [recipes.md](../templates/runtime/laohu-showreel/references/recipes.md) |
| 动态图形/UI/排版/宣传/Logo/循环/年代回顾 10 类结构 | [formats.md](../templates/runtime/laohu-showreel/references/formats.md) |
| **> 2 分钟至 20 分钟分章长片构建、章节缓存与接缝审片** | [long-form.md](../templates/runtime/laohu-showreel/references/long-form.md) |
| `inspect qa`、连续帧 `strip`、文字框景与交付排错 | [review.md](../templates/runtime/laohu-showreel/references/review.md) |
| 视听交接（导出无声母带交 `laohu-audio`、字幕回流与直封外轨） | [showreel-sound.md](showreel-sound.md) |

重装车道常用命令：

```sh
node {SKILL_DIR}/scripts/laohu-showreel.mjs editor <project> [--port <端口>]
node {SKILL_DIR}/scripts/laohu-showreel.mjs build-long <project> chapters.json
node {SKILL_DIR}/scripts/laohu-showreel.mjs inspect qa <project>/out/final.mp4 --out <project>/qa/final \
  --expect-size 1920x1080 --expect-fps <24|30|60> --expect-duration <seconds> --audio required|none [--loop]
```
