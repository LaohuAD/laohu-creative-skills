# 本地确定性配声引擎：素材检索、程序化合成与四轨终混（模式二 · 默认首选）

由 [laohu-audio 主文](../SKILL.md) 在进入**模式二（本地配音效与音乐、保留已有原人声、确定性分轨混音）**时按需读取；日常仅走模式一（Seed-Audio-1.5 云端提示词）保持 0 加载。

---

## 一、四步本地配声流水线（先样片、后全片）

中长片（≥ 3 分钟）默认先做 **前 30–70 秒完整分镜黄金样片 ＋ 浏览器试听页**，让创作者亲耳确认 BGM 气质、拟音质感与人声／音乐／音效比例后再铺全片。

### 第 1 步 · 真实物理 Foley 检索与淘汰精选（`scripts/laohu-sound.py`）

优先用真实物理录音撑起 80% 的拟音血肉，淘汰廉价游戏塑料音：

```bash
S={SKILL_DIR}/scripts/laohu-sound.py
python3 "$S" library freesound "<英文关键词>" --license cc0 --sort downloads -n 10 --urls
python3 "$S" library mixkit <单个英文词> -n 10 --urls
python3 "$S" library kenney [pack]                       # 仅用于 UI 点击/开关/轻量提示音
python3 "$S" library get <输出目录> fs:<id> mk:<id> ...  # 合并多条并发下载
```

- **选材排序与质量信号**：
  1. **真实物理拟音**：**Freesound（CC0 优先，`BY` 需署名，商用避开 `BY-NC`）→ Mixkit（精选 WAV/MP3）**。*(注：若某站点受反机器人验证或 Cloudflare 拦截，直接跳过改用开放来源，不执行反爬绕过。)*
  2. **UI 交互音**：从 **Kenney** 同套 pack 成组选取，保持听感一致；不拿复古游戏撞击音冒充纪录片真实材质。
  3. **看懂可信度信号**：高下载／高投票样本优于极少人满分（如 `★4.4(380)` 胜过 `★4.9(6)`）；**细读 Freesound 描述**——标明 Zoom / Sound Devices 等专业录音设备与明确发声物优先，注明 `built-in mic` / `made with my mouth` 直接淘汰；**先看时长并用 `ffprobe`/峰值检测验尾韵**，别把 3 秒低频轰鸣当短促轻敲。
- **个人精选库先查后补与标准标签（`knowledge/assets/audio/`）**：每次配声前**优先检索本地 `knowledge/assets/audio/index.json`**，命中同材质音效直接复用（支持 `±1.5–4.5` 半音微调与双拍轮播防机械感）；缺口再通过 AI `sfx-only` 单枚生成或 Freesound/Mixkit 下载。经实听确认的高品质素材写入受 `.gitignore` 保护的 `knowledge/assets/audio/sfx/` 并登记以下标准标签（未实听标 `candidate-unreviewed`，经人类确认后改 `approved`）：
  `id` · `file` · `label_zh` · `category`（类别：stamp/paper/impact/tick/whoosh/pen/ambience）· `material`（材质：rubber-wood/cotton-paper/cardboard/brass/sub-drum）· `weight`（体量：micro/light/medium/heavy）· `role`（作用/触发画面：印章盖落/转场撕纸/数据定格/连亮勾选/层级叠落）· `style_fit`（适配画风，如 `2.5d-collage`）· `mood`（情绪质感）· `duration_sec` · `hitpoint_sec` · `source`（来源或模型）· `license` · `commercial_ok`（`true/false`）· `pitch_reuse_hint` · `review_status`。项目独有素材放 `<work-dir>/audio/library/`，不把未试听大体积二进制塞进公开 Skill 目录。

### 第 2 步 · 程序化合成精准补位（约 20%，`scripts/sound/kit.py`）

程序化合成**不负责取代整首纪录片原声长曲**，而是专攻真实录音难找、或要求毫秒级贴合帧长的动态卡点件：

- `sub_drop()` 胸腔次低频重击（垫在真实木章／重物落定下方做双层叠音）；
- `noise_sweep(dur, f0, f1)` 与画面时长严丝合缝的反转前倒吸 `riser`（`f1 > f0`）与高速扫风 `whoosh`（`f1 < f0`）；
- `Surge XT` / `sfizz` 渲染音高逐级递增的五层叠落、多点连亮、短促 Stinger 与暗房低频脉动。

**CLI 探测命令**（先激活含 `requirements.txt` 依赖的本地虚拟环境）：

```bash
python "$S" doctor                                # 检查 Python 依赖、VST3 插件、预设与 FFmpeg
python "$S" find "kick" --kind surge              # 检索已安装的 Surge XT 预设或 SFZ 乐器
python "$S" probe "Pads/Film" 57 69               # 探测起音、衰减与早/晚期频谱峰值
python "$S" sfzmap "Suspended Cymbal 1.sfz"       # 查看 SFZ 键位/力度映射
python "$S" check out.wav --bpm 94 --png spec.png # 测峰值、K 加权 LUFS、每拍响度与频谱图
```

**合成避坑清单**：
- **先 `probe` 再编曲**：排查音高漂移（Drift）、单键自带和弦预设（如 `Pads/Film` 叠五度）与八度偏移（如 `VSCO Glockenspiel` +12、`Basses/Rounded` −12），先移调补偿。
- **`t=0` 静音规避**：Surge XT 在精确 `t=0` 触发音符会渲染出静音；`kit.render()` 已内置 0.5 s 前置预热并裁切，直接调用 `backend.render_notes()` 须自行偏移。
- **倒放先裁静默**：反转吊镲／重击用 `ak.reverse()` 自动裁剪首尾静音，避免吸气高潮提前见顶。
- **双层高低通解耦**：表层真实 Foley 约 `350–500 Hz` 高通保脆响，底层 `sub-drop`/重鼓约 `220–280 Hz` 低通保胸腔厚度，合并前留足余量防削波。

### 第 3 步 · 完整长曲 BGM 选配与 `laohu-arrangement` 联动

- **可商用免版权选曲底线**：下载外部配乐**仅选用 CC0 或明确允许商用的免版税长曲**（在 `mix-manifest.json` 完整留存来源、作者与许可条款，避开 `BY-NC` 与版权不明来源）。优先选 **≥ 60 秒的完整长曲**（同调性、同乐器家族，远离 10–30 秒洗脑短 Loop 与廉价企业 PPT 循环曲），按情绪大章选 2–4 首做 J/L-cut 交叉淡化与反转抽空；**同一时段只保留一条旋律配乐**，不把两首不同调性／BPM 的旋律音乐硬叠在一起。
- **双路径供乐（下载 vs `laohu-arrangement` 定制生成）**：既可采用上述可商用免版权长曲下载拼接，也可在找不到足够契合的配乐（或创作者偏好定制原声）时，直接调用 [laohu-arrangement 纯音乐外部调用接口](../../laohu-arrangement/references/ai-generation.md#外部调用接口纯音乐风格与情绪变化提示词供应) 输出纯音乐提示词，由外部音乐模型生成高质量长轨后，**直接替换 `bgm` 轨重新一键终混**（人声与全部精准卡点 SFX 零返工！）。

### 第 4 步 · 确定性 FFmpeg 分轨终混、5 项硬标尺与试听页

保留源素材完好，全程使用 **48 kHz 浮点 WAV** 中间件。终混阶段以经实测校准的 **5 项硬标尺** 作为验收基准：

| 终混标尺 | 推荐硬指标 | 适用口径与异常修正 |
|---|---|---|
| **1. 信息流响度定标** | 信息流短视频与高能知识成片 **`-13.5 ~ -14.0 LUFS-I`**；真峰值 **`≤ -1.0 dBTP`**、**0 削波**；深度访谈／长纪录片保留 **`-16.0 LUFS-I`** 选项 | 显式锁定 **48 kHz / 24-bit WAV**；**硬校验两遍 `loudnorm` 输出 `normalization_type == "linear"`**，若回退 `dynamic` 模式，改用透明峰值保护（true-peak limiter）或微调 `TP` 与预留余量后重跑 |
| **2. 配乐与签名 SFX 能量释放** | 口播活跃期 BGM 相对人声 **`-12 ~ -15 LU`**；句缝回升 **`-6 ~ -10 LU`**；无词沉浸窗推至前景；**签名转场 SFX（斜撕／重击／急刹）峰值放开至 `-8 ~ -14 dBFS`** | 常规口播期微瞬态 SFX 稳在 `-22 ~ -26 LUFS`（峰值居人声下方 `8–14 dB`）；签名转场配合反转前 `0.35–0.50 s` 抽空或绝静窗完整释放，使听感清晰饱满 |
| **3. 主峰帧精确对齐** | 慢起音素材（`riser` / 重击 / 撕纸）按**实测主瞬态峰值帧 `t_peak`** 对齐画面切点，误差 **`≤ ±33 ms`**（`@30fps` 1 帧内） | 画面切点取渲染视频实际亮度／像素变化帧，落轨公式固定为 `target_frame_sec - t_peak`，消除慢起音素材滞后 |
| **4. 频谱净空与高频空气感补全** | **`80–250 Hz` 上低频能量 `≤ 48%`**；低频力量下沉至干净 **`20–80 Hz` Sub**；**取消 SFX 总线无差别 `> 9.5 kHz` 滚降** | 完整保留 48 kHz 真实实录高频细节（`10–16 kHz`）；主轨来自 `Seed-Audio-1.5`（原生 **`12 kHz` 砖墙截断**）时，叠加 48 kHz 实录清脆高频微拟音补回空气感与脆度 |
| **5. 立体声宽度铺开** | 人声稳锁中轴，BGM 与辅音／转场 SFX 适度拉宽；全混 **`Side/Mid` 落在 `-14 ~ -17 dB`** | 可对 BGM 中置（Mid）做 `1.5–2.5 dB` 轻凹为人声腾出中轴前景，让三轨在水平声场中清晰分层 |

按以下 5 个确定性步骤落轨、混音并核验：

1. **像素切点核验 ＋ 主瞬态峰值（`hitpoint`）对齐**：关键转场（撕纸、反色闪切、震屏）以**渲染视频实际亮度／像素变化帧**为准；实测每条 Foley 与慢起音素材（`riser` / 重击 / 撕纸）的主瞬态峰值 `t_peak`，按 `target_frame_sec - t_peak` 精准落轨，将误差锁在 **`≤ ±33 ms`**（1 帧内 `@30fps`）。全程精选真实物理录音素材，保持材质纯正自然。
2. **统一声场胶水 ＋ 高频空气感保留**：依据 **Bregman 听觉场景分析（ASA）**，把不同来源的独立音效融进同一声学空间——对 SFX 总线施以 **`2.4 kHz` 约 `-2.5 dB` 人声辅音让窗** 与 **共享短房间混响**（约 `15–20%` 湿声、`220–4600 Hz` 带通）；**取消对 SFX 总线的无差别 `> 9.5 kHz` 滚降**，完整保留 48 kHz 真实实录的空气脆度（仅个别近麦刺耳毛刺做单枚定向柔修），主动补回 `Seed-Audio-1.5` 原生 **`12 kHz` 砖墙截断**丢失的高频细节。总混求和后可加极轻 `1.3–1.5:1` 总线胶水压缩（增益衰减 `≤ 1 dB`）。
3. **分频净空、反抽吸避让与立体声宽度**：
   - 人声稳锁中轴并保持原生清晰度（原始录音降噪／除混响／去齿音／EQ 修音交 [laohu-asrcut](../../laohu-asrcut/SKILL.md)）；
   - 控制全混 **`80–250 Hz` 上低频能量 `≤ 48%`**（对 BGM 与非 Sub 音效在 `120–240 Hz` 适度柔削防闷糊），将重击与律动下沉至干净 **`20–80 Hz` Sub**；BGM 在人声清晰带 **`1.2–3.8 kHz`** 轻凹 **`2–3.5 dB`**（宽 Q），保留低频弹性与推力；
   - 以人声实时包络**提前 `80–150 ms` 启动避让**（`preRoll >= attack`）：口播活跃期 BGM 相对人声 **`-12 ~ -15 LU`**，`≤ 0.5 s` 短换气稳态保持，`≥ 0.6 s` 句缝回升至 **`-6 ~ -10 LU`**，无词沉浸窗（`1.5–4.0 s`）推至前景或按交接单主动退出；
   - 核心反转前留 **`0.35–0.50 s` 彻底抽空 BGM 或硬断静音**（紧凑急刹可取 `0.2–0.4 s`），让**签名转场 SFX（斜撕／重击／急刹）峰值打到 `-8 ~ -14 dBFS`**，常规口播微瞬态居人声下方 `8–14 dB`；
   - 将 BGM 与辅音／转场 SFX 适度铺宽（中置 M/S 可轻凹 `1.5–2.5 dB`），使成片 **`Side/Mid` 落在 `-14 ~ -17 dB`**。
4. **显式增益汇总与两遍线性 `loudnorm` 硬校验**：
   - 使用 `amix=inputs=N:normalize=0` 或浮点数组精确求和，总线预留 `≥ 6 dB` 余量，单条短拟音按相对听感平衡落轨；
   - 运行 FFmpeg **两遍 `loudnorm`（显式设 `linear=true`）**：信息流短视频与高能知识成片目标 **`-13.5 ~ -14.0 LUFS-I`**（真峰值 **`≤ -1.0 dBTP`**、0 削波），深度访谈／长纪录片保留 **`-16.0 LUFS-I`**（`≤ -1.0 dBTP`），锁定 **48 kHz / 24-bit WAV**；
   - **逐次核查第二遍 `loudnorm` JSON 的 `normalization_type == "linear"`**；若发生向 `dynamic` 模式的回退，改用透明峰值保护或微调 `TP`／余量后重新渲染。
5. **必出四件套 ＋ 交互试听页 ＋ `audio-qa.mjs` 复测**：
   - 独立导出 **`voice.wav` / `bgm.wav` / `sfx.wav` / `mix-master.wav`**（附 `mix-manifest.json` 记录每条素材来源、作者、许可、`loudnorm` 模式与落点）；
   - 生成轻量 HTML 试听页：**主视频对比区一律直接播放封装好的单容器 MP4**（利用原生硬件时钟锁死音画，切方案时切换 `src` 并跳到当前秒数，保持单媒体源播放，彻底消除双标签高频追赶 `currentTime` 产生的噼啪杂音）；下方另附独立 `<audio controls>` 控件试听 `voice / bgm / sfx` 分轨与单枚素材；
   - **先听检再交付**：在具备多模态音频读取能力的环境里，交付前对新生成原音与最终混音做实际抽听核验（检查咬字、音色自然度与电平平衡），封装成片后运行 `scripts/audio-qa.mjs` 核验响度、真峰值、削波数与视频相对时钟偏移，并诚实标注最终听感品质仍以人类实听终审为准。

*(需要单条素材可追溯裁剪／变速／淡入淡出收据时，可调用同目录 `scripts/audio-edit.mjs`。)*

---

## 二、可选本地环境与插件配置速查

| 所需能力 | 安装方式与官方来源 | 环境变量 |
|---|---|---|
| **Python 依赖** | `python3 -m venv .cache/sound/procedural-venv && pip install -r {SKILL_DIR}/scripts/sound/requirements.txt`（含 `numpy`/`scipy`/`soundfile`/`pedalboard`/`pyloudnorm`/`matplotlib`） | — |
| **FFmpeg / ffprobe** | 系统已安装或指定独立可执行路径 | `LAOHU_FFMPEG` / `LAOHU_FFPROBE` |
| **Surge XT 1.3.4（VST3 + 原厂预设）** | `https://surge-synthesizer.github.io/downloads/`（纯 Python 合成可不装；渲染适配针对 1.3.4） | `SOUND_SURGE_PLUGIN` / `SOUND_SURGE_DATA` |
| **sfizz 1.2.3（SFZ 播放 VST3）** | `https://sfz.tools/sfizz/downloads/`（适配 1.2.3 状态格式） | `SOUND_SFIZZ_PLUGIN` |
| **VSCO 2 CE / VCSL（大型原声 SFZ 采样）** | `https://versilian-studios.com/vsco-community/` · `https://versilian-studios.com/vcsl/`（完整解压保留 `.sfz` 与 WAV 相对路径） | `SOUND_SAMPLE_DIR` |

未配置大型插件时，**Freesound / Mixkit 素材检索 ＋ 纯 Python 合成（`sub-drop` / `riser` / `whoosh` / 音高木槌）＋ FFmpeg 确定性四轨终混** 依然可以完整离线交付。
