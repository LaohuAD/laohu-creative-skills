# 资产方法来源与历史适配台账

本文件记录 `laohu-assets` 的行业参考、公认经典理论原著出处、可迁移边界及写实生物旧平台历史适配注记，**仅在回溯出处或适配指定旧模型时查阅，日常任务 0 加载**。

## 1. 连续性、资产组织与多视角四宫格实践来源

- **ScreenSkills（Script Supervisor / Costume Supervisor Skills, Scripted Film and TV）**：*Continuity Breakdown* 交叉记录演员、动作、服装、道具、场景与故事日并随剧本变动更新。本地适配为按故事真实时间线归并对象、核对场景固定空间锚点、四去向留存裁定与逐 P 关系映射。
- **OpenUSD 官方 Glossary（*VariantSet*）与 Edsger W. Dijkstra（*Separation of Concerns*, 1974）＆ David Parnas（*Information Hiding*, 1972）**：以基础对象保持、离散替代可切换组织资产变体，将稳定母本与单场瞬态、资产设计内部细节与下游极薄引用卡接口清晰解耦。
- **Stephen C. Levinson（*Space in Language and Cognition*, 2003）与 Barbara Tversky（*Spatial Mental Models*, 1993）**：区分观察者中心相对参照系（*Relative Frame of Reference*）与客体自身参照系，以及三维空间心理模型构建。本地适配为四宫格与多机位场景统一采用「观众正对画格屏幕」唯一原点做正侧背镜像互证与对角机位投影复算。
- **Irving Biederman（*Recognition-by-Components*, 1987）、Campbell ＆ Robson（*Spatial Frequency Channels*, 1968）与 Aude Oliva ＆ Philippe Schyns（*Coarse-to-Fine Scene Perception*, 1997）**：跨视角与跨尺度识别依赖少量稳定几何主构件及低/中空间频率的大剪影与明度块。本地适配为核心物理辨识点四关承压测试、3 秒黑剪影与四宫格 1/6 小格缩图特征存活压测。
- **老胡一线多视角资产图实践（四宫格直出与单图转四宫格）**：基于人物上排 1/3 高清头肩大头照（微仰左侧 ＋ 正面）、下排 2/3 全身正背且左下正面全身脸部平滑朦胧无五官（局部空间注意力隔离，防止小尺度人脸污染下游面部一致性参考）的 `9:16` 无缝布局，以及道具 `9:16`/`16:9` 四向结构与场景 `16:9` 四向全景重叠互证实践。本地升格为默认多视角资产主模式，转为适配全媒介的纯正向表达，保留单张静态图显式切换与参考图转四宫格路径。
- **Cheryl Cabrera（*An Essential Introduction to Maya Character Rigging with DVD*, pp. 12–15）与 Toon Boom 访谈 Seth Lanki（*Fechin the Wizard*）**：模型表与比例参考线用于跨视角一致性生产；T-pose 属三维绑定条件，本地不将其设为通用展示默认，仅按实际遮挡与下游需求增补额外局部视图。

## 2. 概念美术、新鲜度、色彩媒介与在场编译理论来源

- **Heinrich Wölfflin（*Principles of Art History*, 1915）与 Clement Greenberg（*Medium Specificity*, 1960）＆ Liang et al.（*Modality Gap*, *NeurIPS* 2022）**：高级整体感来自同一美学血统下光、色、线、材的同构耦合；不同感官模态与绘画/光学媒介须严守各自原生语汇纯度（纯平面 2D 与立体光学分谱、声学与视觉分谱）。
- **Disney 造型传统（Walt Stanchfield, *Drawn to Life* / *Shape Language & Appeal*）、*Encanto* 与 *Raya and the Last Dragon* 概念设计实践**：以圆弧/方正/锐角几何形、头身比与个体体态动作外化角色性格与群体权力对位，不复制其文化符号，也不将色温或几何机械绑定善恶。
- **Raymond Loewy（*MAYA: Most Advanced, Yet Acceptable*）与 Roland Barthes（《明室》*Punctum* 偶然刺点, 1980）**：本地内化为八分信服两分拧偏（守常识底盘、关键处拧偏半寸破公版套路），以及提纯后刻意留出 1 处无需说教却带真实生活史的微小习惯或破绽，彻底打破无菌样板感。
- **T.S. Eliot（*Objective Correlative*, 1919）、Wolfgang Iser（接受美学召唤空白）与 Ernest Hemingway（冰山理论）**：本地内化为跨资产视觉母题、整体氛围场与场景/道具环境叙事留白。
- **James Gurney（*Color and Light*）、Stephen E. Palmer ＆ Karen B. Schloss（*Ecological Valence Theory*, 2010, *PNAS*）与 Pixar Color Script 实践**：以 60/30/10 弹性色彩主次、黑白灰 1-2-3 明度分离与自然生态愉悦色域把关色彩层次，使暗调与旧物同样清透可读；本地严格服从用户既有色板、单色或暗调要求。
- **Pixar *Luca*、RenderMan *Creating a French Bakery* 与 Don Norman（*Affordance* 示能性）**：手作感 3D 保留绘制形面与真实受力磨损而不过度物理写实模拟；道具人机尺度与受力结构直接说明握持与使用方式。
- **Collins ＆ Loftus（*Spreading Activation*, 1975）、Daniel Wegner（*Ironic Process Theory*, 1994）、Marshall McLuhan（媒介特异性）与 Eric Horvitz（*Principles of Mixed-Initiative User Interfaces*, 1999）**：本地内化为纯正向在场实体白描（远离不在场词根与旧态对照词防幽灵生成）、精确文字 UI/色卡异构双引擎分流、海量参考人眼初筛分治与首轮快版真图对齐。

## 3. 声音身份与试音分离来源

- **John Laver（*The Phonetic Description of Voice Quality*, 1980 / *Vocal Quality Profile*）**：从发声器官习惯、共鸣位置、音高重心、气息与咬字节奏独立界定稳定声音质地，脱离外貌刻板印象。
- **ElevenLabs 官方 Voice Design 文档**：将声线身份描述与 *Text to preview* 试音文本分离，并指出试音文本本身的语气与内容会影响预听中的语速与情绪表现。
- **Qwen3-TTS README（*Voice Design then Clone*）**：先形成设计参考音频，再建立供后续复用内容的 *voice clone prompt*。
- **本地适配边界**：采用七层对象分界、声线与试音分块、纯声学模态编码及五阶真实进度口径，不把单一厂商参数固化为通用接口。

## 4. 原创写实生物旧平台历史适配注记

以下记录原写实生物三阶段照片化流程在早期特定平台上的实操搭配，供明确指定沿用同一旧工具的项目回查。新项目以通用模型无关三阶段工艺（见 [laohu-assets-creature](skills/laohu-assets-creature/SKILL.md#写实生物参考制作分支)）为准，按当前实际工具支持的画幅、参考上限、保形与编辑能力执行，不将旧平台名写入通用提示词。

- **历史灰模阶段（2k）**：曾轮换 `seedream_5_5`（默认，优先用于精确解剖、复杂与巨型生物及服装组织）、`recraft_v4_1`（轮廓干净但圆润造型易偏卡通且偶尔误加文字，旧适配需加写实非卡通声明并明确无标题）、`soul_2`（擅长人脸与姿势，遇到多肢、大角易简化，且易输出双主体或转面图，历史开头使用 ZBrush 哑光灰泥雕塑措辞并强调单个形体、单一视图）。
- **历史面貌供体与材样阶段（2k）**：成年人类供体采用 `2:3` 头肩照，使用 `soul_2`（自然成人脸）或 `soul_cinematic`（个性更强，偏漫画感时切回 `soul_2`）；微距材料样本采用 `soul_2` 制作 `1:1` 写实近照，至少一张、优先两张，同会话复用。
- **历史照片化合成阶段（2k）**：使用 `seedream_5_5`，最多接入六张参考，顺序为图 1 灰模、A/C 轨图 2 供体、其后为各部位材料样本。该旧模型自行生成人皮时易出蜡质塑料感，因此强制拆出独立供体；C 轨仅作一次皮肤处理以保护稳定脸貌；出现微缩摆件感时靠真实取景、地面落点、日常物件尺度及实景转化语句修正。
