---
name: laohu-arrangement-salsa
description: 用户要 Salsa/萨尔萨合奏时，以两小节 Son clave 朝向组织 montuno、tumbao、打击声部与人声问答。
---

本子级仅在用户明确指定 Salsa / 萨尔萨或要求改编成 Salsa 合奏时由 [主 Skill](../../SKILL.md) 加载；泛提 Latin、Bossa、探戈或单件拉丁打击乐时沿通用底座推进。用户指定 3–2 朝向、rumba clave 或特定录音时优先继承。

# Salsa：两小节 2–3 Son Clave、Cut-Time 真实速度、跨线预奏 Tumbao 与同向 Montuno

## 一、非对称核心骨相（相对通用底座的风格偏移）

1. **恒定朝向的两小节 2–3 Son Clave 与 Cut-Time 真实速度**：
   - 现代标准 Salsa 采用**两小节 = 1 组 Clave 周期（8 个四分音符）的 `4/4` Cut-Time（`2/2` 律动感）记谱**：**第 1 小节（2-side）两击落 `2`、`3` 拍；第 2 小节（3-side）三击落 `1`、`2&`、`4` 拍**。
   - **速度硬基准（保真实舞动速度）**：Son-based Salsa 的真实舞蹈速度按**二分音符宏拍计为 `𝅗𝅥 = 90–100 BPM`**（1 组两小节 Clave 耗时约 2.4–2.7 秒），因此在 `4/4` 记谱、ABC `Q:1/4=` 与 DAW/MIDI 四分音符 Tempo Map 中，四分音符速度严格设为 **`♩ = 180–200 BPM`**（无指定时默认 **`♩ = 184` 或 `192 BPM`，并双标 Cut-Time 宏拍 `𝅗𝅥 = 92` 或 `96 BPM`**），确保直接回放呈现真实活泼舞速而非 48 BPM 半速。
   - 全曲保持同一周期朝向；仅当用户明确指定 3–2 或来源曲确有翻转时才整周期切换。
2. **第 4 拍跨小节线预奏根音的 Bass Tumbao（最核心识别核）**：
   - 标准 son bass **在前一小节第 4 拍提前奏响下一小节目标和弦的根音，并持续跨过小节线、完整占住下一小节第 1 拍**（`onset_qn = cycle_start_qn + 3`，`offset_qn = cycle_start_qn + 5`），随后留空并在下一小节 **`2&`（`+5.5`）** 奏出五度、三度或半音引导音（如 Dm→E7 用 `F→E`、E7→Am 用 `G#→A`）回应；低音优先落在扎实饱满的四弦贝司音域（`E1–A2`）；第一小节起手空出重击第 1 拍或仅极轻引导。
3. **同向双手八度 Piano Montuno 与严守编制的分层打击乐**：
   - 钢琴 montuno/guajeo 贯穿两小节 2–3 周期，在中高音区以双手八度切分填补 clave 空隙、保共同音顺滑换位，且**偶数小节第 4 拍与 bass 同步提前切入下一和弦**；核对 bass 5 音与钢琴色彩音避开刺耳小九度撞车（如 `Am` 下 bass 落 `E2` 时，钢琴上声部配 `[C G]` 或 `[C F#]`，避开 `[C F]`）。
   - conga、bongo、timbales、cowbell（campana）、maracas 各自只扛单一层次——用户限定只配一层关键打击乐（如 Conga Tumbao）时严格守住该编制；大型合奏到 montuno/mambo 高潮段再逐层加入，保持前段通透。
4. **Cuerpo 正文 → Montuno 问答结构**：人声曲遵循正文（cuerpo）交代主旋律 → 短 break 切入高能 montuno → 领唱短句（pregón/guía）与固定合唱（coro）交替呼应，铜管齐奏精准落句尾回应留清词头；器乐循环以和声与律动循环自然推进。

## 二、声音质感与符号/MIDI 编译精确契约

- **物理听感方向**：热烈清脆、层次分明的拉丁合奏现场感——干脆木质 clave、有清晰强弱反差的 conga 拍击（Slap/Open 与 Heel/Tip 鬼音拉开鲜明力度差）、清亮中高频双手八度钢琴切分、温暖饱满跨线低音。
- **AI 生成注意**：`Style Prompt` 用纯正向物理词写清真实 Cut-Time 速度感、两小节 2–3（或指定 3–2）Son clave 周期、同向双手钢琴 montuno、第 4 拍跨线预奏且次小节 `2&` 回应的 bass tumbao、克制打击分层及人声问答（严格保持锁定歌词原语种，纯器乐或非西语词省略西语群唱）。
- **符号谱与 MIDI 硬契约**：
  - **跨小节线延音**：ABC 2.1 / MusicXML 4.0 编译 tumbao 与钢琴跨线音时，拆分为小节线前后同音高并以同音连线（tie，和弦用括号内逐音连线）连接；MIDI 中写成单条连续 Note On → Note Off，保持延音不断裂；
  - **GM1 康加鼓与 Ch 10 精确映射**：GM1 兼容层中，Conga 轻掌鬼音（Heel / Tip）统一映射到闷音 **`62`（Mute Hi Conga）** 靠力度拉开层次，低音 Tumba Open 专用 **`64`（Open Low Conga）**；共享 GM 通道 10（底层 9）的多条打击乐轨在 `tick 0` 保持 `CC7`/`CC10` 单一无冲突，需独立摆位时注明在 DAW 挂独立音源分通道处理。

## 三、脱标盲辨与返回主文

**脱标自检**：遮掉风格名，按谱面 `Q:` 或 MIDI Tempo Map 直接点播放，是否立刻听出真实 90–100 BPM Cut-Time 的活泼 Salsa 舞动感、两小节 2–3 clave 朝向恒定、bass 稳稳在第 4 拍跨线预奏占满次小节第 1 拍、钢琴与打击严丝合缝且无撞音？

将真实 Cut-Time 速度基准（`♩` 与 `𝅗𝅥` 双标）、clave 朝向与两小节拍格、双手 montuno 声部、跨线 tumbao 坐标、打击分工及循环校验点回传主文蓝图。
