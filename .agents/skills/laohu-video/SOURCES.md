# laohu-video 方法来源与理论台账

本文件仅作方法溯源与维护归档，**日常视频分段与提示词创作 0 加载**。运行期全部可执行判断原理与导演机制均已按内密外透原则显式闭合于主文、按需参考与 5 个正交三级子 Skill 中，执行者无需访问外网。

---

## 1. 电影叙事、镜头语法、剪辑与情绪理论

- **镜头文法、信息 vs 情绪时长与反应镜**：参考 Roy Thompson & Christopher J. Bowen，*Grammar of the Shot* / *Grammar of the Edit*（镜头职能三分：Master / Insert / Reaction、景别推进文法与视听句法）、Edward Dmytryk，*On Film Editing*（信息吸收完毕点 vs 情绪发酵深度、反应镜头是情感核心）、David Bordwell 平均镜长（ASL）影视实证、Ernst Pöppel 心理当下感知窗（Subjective Present）及 Daniel Kahneman 锚定效应与峰值-终值规律（Peak-End Rule，用于破除上限锚定虚高估时与建立情绪保质期判断）。运行态闭合于 `SKILL.md`、`references/prompt-assembly.md`、`references/segmentation-and-handoff.md` 与 `references/benchmark-directors.md`。
- **景别心理序列与空间调度**：参考 Steven Katz，*Film Directing Shot by Shot*、Ken Dancyger，*The Technique of Film and Video Editing*、Gustavo Mercado，*The Filmmaker's Eye*（大→小聚焦收拢、小→大悬念揭晓、客观→主观→反应沉浸代入、构图负空间与框中框压迫）及 Edward T. Hall 空间距离心理与 Bruce Block 视觉对比与亲和律。运行态提纯内化于 `SKILL.md`。
- **空镜情绪原则（枕头镜头）与库里肖夫效应**：参考小津安二郎枕头镜头实践（空镜必载具体情绪，无情绪不空镜）与 Lev Kuleshov 蒙太奇实验（客观细节直撞克制反应镜，逼观众大脑在切镜缝隙中自发补完情绪）。运行态闭合于 `SKILL.md` 与 `references/benchmark-directors.md`。
- **场景价值转向、悬念/惊讶与剪辑冲突优先序**：参考 Robert McKee，*Story*、Alfred Hitchcock 悬念/惊讶分界与 Walter Murch，*In the Blink of an Eye*（情绪 → 故事 → 节奏 → 视线 → 二维平面 → 三维空间六项优先序，以及声音跨切粘合原则）。运行态闭合于 `SKILL.md`、`references/segmentation-and-handoff.md` 与 `references/benchmark-directors.md`。
- **触觉视觉与身体共情**：参考 Laura U. Marks，*The Skin of the Film*（Haptic Visuality，以皮肤与冷/热/湿/糙/锐/重物体的真实物理摩擦唤醒镜像神经元、破除画面塑料抽离感）。运行态闭合于 `SKILL.md`。
- **认知连续性、情境模型与画外空间**：参考 Tim J. Smith，*Attentional Theory of Cinematic Continuity*（AToCC，眼动预测、凝视引导与动作切割掩蔽）、Jeffrey M. Zacks，*Event Segmentation Theory* 与情境模型（Situation Model：时空、主体、目标与因果四维连续更新）、Noël Burch，*Theory of Film Practice*（六向画外空间与景深先兆预埋）、David Bordwell，*Staging in Depth*（纵深主次焦层与*Planet Hong Kong* 的“静—爆—静”*Pause–Burst–Pause* 节律）及 Pat P. Miller，*Script Supervising and Film Continuity*（跨镜守恒与道具/伤痕/轴线连戏账本）。运行态闭合于 `SKILL.md` 与 `references/prompt-assembly.md`。
- **银幕剧作升维、俯视平面调度与镜头光学可见性**：参考 Alexander Mackendrick，*On Film-Making*（双向意志角力 Clash of Wills、前语言空间叙事 Pre-Verbal Storytelling、打破文学字数平摊的戏剧权重弹性剪裁）、David Mamet，*On Directing Film*（动作因果推进替代流水账翻译）、Steven D. Katz，*Film Directing: Shot by Shot*（俯视平面调度图 Overhead Floorplan 与镜头光学可见性 Optical Legibility / 景别匹配微表演）及黑泽明 / 斯皮尔伯格 / 奉俊昊的倾听者反应镜与空间权力几何调度。运行态以四维全闭环原则内化于 `SKILL.md`、`references/prompt-assembly.md` 与三大剧情子模块。

## 2. 表演、声音、动作力学与动画理论

- **任务型演技与单点生理泄密**：参考 Judith Weston，*Directing Actors* 与 Stanislavski / Sanford Meisner 行动体系，并结合视频扩散模型表演实测凝练为“情绪 ＝ 冲动 × 阻力 ＋ 面部松弛底盘 ＋ 单点生理泄密 ＋ 跨镜物理情绪残留”。运行态闭合于 `SKILL.md` 与 `skills/laohu-video-wenxi/SKILL.md`。
- **电影声音增值与声画粘合**：参考 Michel Chion，*Audio-Vision: Sound on Screen*（音画增值、物理门扉声切、静音冲击、主观听觉闭环、J/L-cut 与统一环境声底跨镜粘合）。运行态闭合于 `SKILL.md`、`skills/laohu-video-wenxi/SKILL.md` 与 `references/segmentation-and-handoff.md`。
- **真实物理武打、超现实 VFX 与动画运动**：
  - 动作场面参考 David Bordwell 的香港电影研究，围绕全景定位、错位表演、反应镜头和剪辑节拍组织画面。
  - Zack Snyder 空气动力学变速与中村丰 Sakuga 极差/冲击帧/延迟毁灭，配合 PBR 实体化动态布光，独立闭合于 0 负载专项 `skills/laohu-video-vfxfight/SKILL.md`。
  - Frank Thomas & Ollie Johnston，*The Illusion of Life* 与 Nancy Beiman，*Prepare to Board!* 动画十二法则、L1–L3 弹性、媒介纯度与喜剧哑火静场/滞后反应，独立闭合于 0 负载专项 `skills/laohu-video-animation/SKILL.md`。

## 3. 主流 AI 视频生成模型实证规律与平台适配

- **跨模型提示词物理规律（2025–2026 主流模型官方与实战共识）**：综合参考 OpenAI Sora 2 官方指南（One Shot, One Move, One Action 与跨卡锚点一致）、Google Veo 3 / 3.1 官方指南（单镜单一动作、高信噪比词序权重与独立 `Audio:` 声画协同）、Kling 3.0 官方多镜头动作指南（把打斗拆为 1–3 秒原子短拍、进攻与受击分镜拍、Elements 绑定）、ByteDance Seedance 2.0 / 2.5 全能多模态参考实践（15 秒 5–7 镜甜区、30 秒剧场版高密 10–15 镜快切、图/音/视单主责绑定、防未出场参考污染与视频参考让位）、Runway Gen-4 / 4.5 单动作控制、电影三层纵深调度与图底分离（Deep Staging / Figure-Ground Separation，解决扩散模型多物件尺度惯性膨胀与穿模）、潜在空间概念指针像素锚定实践，以及 AI 电影多段工作流（跨段切在气口换景别硬切 ＋ 前段实片高光抽帧延续光色环境，替代硬接半截动作与滥建死板静态场景资产）。
- **平台专项与光学专项**：隔离于 `references/platform-seedance.md` 与 `references/anamorphic-optics.md`（平时 0 加载）。
- **Video DiT 双向时空注意力、属性绑定与正向传感器成像（防粉红大象）**：综合视频扩散 Transformer 时空一致性与跨模态注意力研究（Yin et al., 2026，Video DiT 跨帧注意力传播机制；跨注意力属性泄漏 / Prompt Bleeding 与就近 Token 绑定规律；Daniel M. Wegner 讽刺过程理论与扩散模型跨注意力否定词激活规律——正文中写入“无某物/不露某面”会反向激活目标实体 Token 造成粉红大象污染），在 `SKILL.md` 与 `references/prompt-assembly.md` 闭合为“正向传感器成像（只拍有、不拍无）× 状态括号与纯净动作流双通道”。

## 4. 演进记录

- `v4`（2026-11-22）：确立默认 15 秒自动分段并直出提示词、纯分段按明确要求止步、裸标号与原剧本格式零改动契约；
- `v5.1`（2026-11-23）：引入造梦框架理论显式化、高潮反转同段闭环与暗场明度分离；
- `v6`（2026-11-24）：分立文戏/武打/VFX/动画四轨并补充宏微表演基调；
- `v7.0`（2026-11-25）：基于真实成片踩坑复盘与四轮第一性原理深度重构——
  1. **架构大瘦身去负资产**：将原 132 KB / 12 个重叠打架子 Skill 大刀阔斧整合为 1 个极精导演主入口 ＋ 5 份按需参考（新增 `references/benchmark-directors.md` 殿堂导演机制定音表）＋ 5 个正交子 Skill（删除 `planning`、`camera`、`editing`、`sound`、`look`、`staging`、`physical` 7 个碎片复读模块），常规热路径上下文负载直降约 60%+；
  2. **彻底扭转视频模型反向假设**：废除“15 秒强压 1–3 镜 / 单镜硬塞整套攻防链 / 单镜 120–180 字工程参数单 / 块内逐镜死时间轴（`0.0–1.5s`）”四大僵化枷锁，确立**一镜一事原子切镜（15 秒文戏 3–6 镜、武打 5–7 镜）、单镜 50–90 字高杠杆钢钉、块内去死时间码改自然节奏词＋活态微动、块外给建议生成总时长区间**；
  3. **打通由里及表的四维情绪与物理控制链**：补齐歌词式大胆质疑输入与剥壳换血、灵魂三问（情绪核 × 情绪阻力 × 唯一视觉母题）、情绪驱动完整分镜文法（主/插/反、大→小/小→大/客观→主观→反应心理原理、信息短情绪长、无情绪不空镜、库里肖夫缝隙与构图压迫）、极轻三链后台逻辑暗检（伏笔因果链 / 手物连戏链 / 2 行空间站位），以及四颗高杠杆钢钉（唯一几何可见面破正面人脸偏置、物理铁证三支点反推发力、面部松弛＋单点生理泄密＋触觉联觉＋跨镜情绪物理残留）；
  4. **升级全模态资产分级与跨 P 无缝衔接正道**：支持图/音/视三模态按段零污染精准引用（只引本段真实出场资产、视频参考清冲突运镜词、实用分级不滥建死板场景与状态资产）；确立跨段绝不劈半截动作、切在回合/气口换景别硬切 ＋ 跨段声桥 ＋ 前段实片高光抽帧延续光色的四档衔接策略。

多参考素材按分段编号，一段内只列出会用到的图像、声音与视频。镜头密度随人物表演、特效和喜剧节拍调整，给资产制作提供可逐项核对的拍摄清单。
- `v8.5`（2026-11-29，正式转正落地版）：对照全面升维的四维十三枝顶层《万能造梦框架》（`docs/governance/universal-dream-framework.md`），经 5 轮缓存沙盒隔离盲测（R5 四题拉丁方匿名盲评 `env-C5 174.5/200` 均 `43.6` 胜现网 `v8.4 156.5/200` 均 `39.1`，净胜 `+18.0` 分；并在 R5 老修表铺 H3 捕获「物件黑名单误杀冷暖反差」与多轮实渲截图验证后完成最终收敛），正式升级落地 6 份运行与台账文件（备份留存 `.cache/restore/laohu-video-v8.4-before-v8.5-20261129/`）：
  1. **灵魂与筋骨（公认骨架谱系 × 四拍呼吸 × 连续感官桥 × 壁纸定格）**：显式并列冲突蓄释、东方「起承转合 / Kishōtenketsu」与意象聚合三大视频宏观骨架；以四拍势能呼吸（积蓄→绷紧→爆发→余韵）× 六维同频交响统筹节奏，补齐局部特写直切大远景的光波/动势/声桥连续承接、重场主角 2–3 秒黄金主角位壁纸级定格构图（Money Shot），并将面向镜头受光面统一绑定屏幕坐标（靠画左/画右、清零地理方位词）消除镜像错光，室内大场面严禁「深空/空域」防跳去室外；
  2. **血肉（辩证审美选材 × 人器物理分界 × 涡心同句绑定 × 零件炸散拼装）**：引入辩证审美选材（淘汰无情绪无反差杂物，同时保留能制造冷暖/市井反差的朴素旧物以寒衬暖、化土为诗）；明确人物肩扛/操控重型机械时完整真人肩臂衣袖手掌与独立握柄/肩托的物理分界（根治臂炮融合畸变）；确立破界一涡一兵且光涡朝向与刺出兵刃同句绑定（根治光圈飘天花板与兵器脱离光圈）、前景主锋精雕＋深景高对比剪影光柱群的画质预算分配，并纳入箱体炸散成独立机械零件凌空拼装与弹舱落弹闭合工艺；
  3. **表皮（重对白控镜防吞词 × 纯文生慎拆段 × 弹性公槽零污染）**：确立 27–30 秒重对白高难特效段控镜在 8–11 镜且长台词给足全程露嘴整镜呼吸、纯文生 15 秒慎拆段防换脸、清零运行态内部代号与软禁令壁垒、确立独立物理/能量声景阶梯优先、多角色参考图初态 4–8 字辨识锚防串人，以及兼容默认顺编与沿用用户跨段固定公槽的零污染绑定。
- `v8.6`（2026-12-01，双向进化正式转正版）：由真实分镜截图暴露的“方向含糊、机位与摆件打架、模板腔趋同”切入，先完成向《万能造梦框架》与自进化三技能的双向反哺，再在隔离沙盒 `.cache/validation/video-bidirectional-20261130/` 经两轮三题材拉丁方匿名盲测（第一轮 `env-C3` 捕获动画喜剧题 H2 轴线跳变与后台检查词泄漏回退；第二轮 `env-C4` 修复后以 `148.5/180` 对现役 `v8.5 110.0/180`、无技能直出 `93.0/180` 达成三题 3–0 全胜与跨题防套路第一，白盒路由 `ROUTE: PASS`，AI 盲评记 `QUALITY: OBSERVE` 待实渲验真），转正前同步抹平盲评指出的 3 处残余小毛边，正式落盘 4 份运行文件与本台账（备份留存 `.cache/restore/laohu-video-v8.5-before-v8.6-20261201/`）：
  1. **新增 `references/surface-language-guide.md`（观众视角空间拓扑 × 7 根写后动态物理探针）**：确立写前 3 条极轻空间与语言直觉（唯一观众取景框坐标系、多主体单 180° 水平主轴守恒、题材独立摄影机性格与实景白描），与写后 7 根幕后摄影指导动态物理探针（取景框与单主轴 / 过肩反打同侧 / 镜面层次与实景手部近景 / 桌案与攻防清障 / 起身跃起画幅余量 / 景别可见度与全景微表情轻推 / 呼吸节奏与题材配乐适配），并严格执行后台检视语域与正文电影实景、块外大白话隔离；
  2. **生成态与检视态分离 × 宏观拓扑硬锁与微观放权**：重写 `SKILL.md` 与 `references/prompt-assembly.md` 为 100% 纯正向表达，删除主文与 `laohu-video-vfxfight` 重复的 600 字炮械光涡补丁实现单一真源，核心必读热路径从 `42.6 KB` 降至 `31.3 KB`（`-26.5%`），计入新增 `surface-language-guide.md` 总计仍轻 `10.5%`；
  3. **清除词汇启动污染与跨题材配乐/运镜僵化**：清理旧版规则与 `laohu-video-wenxi` 中诱发跨题复读的示范口癖词（如“靠画左一侧”“呼吸起伏”“心理气压”“美学血统”及检查标注词），外框导航统一大白话（节奏定位／核心情绪），同时将写实剧纯物理同期声与动画喜剧/奇幻短片轻巧贴拍配乐清晰分治，彻底打破 81% 静态稳机与吐气定格模板腔。
