# 本地资料库的分层检索与回读

由 [laohu-benchmark 主文](../SKILL.md) 在**轨 5a（只读查库回流）**或上游/下游公开 Skill 面临开放取材与表现选择时按需读取；完成有界检索并回读选中详情后，将匹配方法、适用条件与 1 项真实成品验真点直接带回宿主主文**板块五（下游落地决定）**或原调用 Skill 的对应创作步骤。来源身份与拆解方法见 [SKILL.md](../SKILL.md)；写入、入库方案与采用反馈见 [atom-recording-and-reuse.md](atom-recording-and-reuse.md)。

- **核心锚点**：**渐进式信息披露与信息觅食理论（*Progressive Disclosure & Information Foraging*，Peter Pirolli & Stuart Card）**——先确认库健康度，再看一页有界短卡，最后仅定向展开选中的 1–2 条完整详情，把上下文留给真正改变创作决定的高信噪比依据。

---

## 1. 触发分流与只读安全定界

先按用户当下意图决定停在哪一层，确保查询链路全程轻装、严格只读：

| 当前场景与用户自然意图 | 唯一停靠层级与执行动作 | 边界与跳过条件 |
|---|---|---|
| **查看库是否可用 / 有多少资料**（如“加载素材库”“看看库里有多少”） | 仅运行 `info`，汇报库状态、清单检查时间、`revision` 与计数后止步 | 概念解释、规则讨论、纯技术维护、忠实校对锁定稿或已确认无相关库时直接跳过查库 |
| **按主题或创作决定找招数 / 找材料** | 先核 `info`，再运行一次有界 `query` 返回一页短卡供挑选 | 仅加载当页有界卡片，保持上下文清透 |
| **查看或采用某 1–2 条已选编号** | 仅对选中条目运行 `get-atom`、`get-source` 或 `locate-source` 读取自足详情 | 先读完整详情与适用边界再交回创作决定，仅凭摘要短卡不足以直接采用 |
| **口语查库未指定哪个接收 Skill 的库**（多库速览发现） | 先对与当前任务直接相关的 2–3 个接收 Skill 同级库及根兼容库逐一执行轻量只读 `info`，锁定有记录且状态健康的库再定向 `query` | 始终保持只读小范围探查，定位目标库后按单库标准走分层查询 |

- **全程只读硬契约**：`info`、`query`、`get-atom`、`get-source`、`locate-source` 严格限定为纯只读操作，保持磁盘零写入、零隐式建库、零自动重建缓存、零修改记录、零自动写 usage。

---

## 2. 第一步：入口状态检查（`info`）与陈旧索引提醒

按 [选择研究库](../SKILL.md#选择研究库) 传入实际接收 Skill 的 `SKILL.md` 绝对路径（`--skill-file`）；查旧根库、已确认外部库或已知主库时传 `--library-root "<绝对路径>"`。当前任务尚未确认库状态时先执行：

```bash
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" info
```

| 返回状态 `catalog_state` | 准确含义与解读口径 | 下一步规范动作 |
|---|---|---|
| **`current`** | 仅表示文件 `path/size/mtime_ns` 与清单一致（属于索引清单新鲜度，区别于内容审计或方法质量核验）；材料卡计数可能包含 `whole-source` 回退 | 正常进入第 3 节有界 `query` |
| **`missing`** | 区分目录根缺失 vs 目录根存在但 `catalog.sqlite3` 缺失（且无待恢复事务） | 根存在时仍可按已知 ID 直接回读 JSON 真源；无库时照实说明并继续靠用户材料与领域方法推进 |
| **`stale` / `incompatible` / `invalid` / `pending`** | 派生 SQLite 索引已落后、不兼容、损坏或存在未提交事务 | 照实报告受影响范围并暂停缓存查询（已知 ID 仍可直读 JSON 真源）；在报告末尾顺手附一条可直接复制执行的显式重建确认命令供用户授权，待授权后再由显式 `rebuild-index`（或 `recover`）维护 |

```bash
# 遇 stale/incompatible 时可附给用户确认的显式重建命令（授权前保持只读零执行）
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" rebuild-index
```

---

## 3. 第二步：有界候选查询（`query`）

把当前创作决定压成一条简短自然查询，按需要指定 `--kind all|material|method`，每次只看一页有界卡片：

```bash
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" query "<当前决定短查询>" --kind all --for-consumer laohu-writing --limit 8
```

- **过滤参数精确契约**：
  - `--for-consumer C`：日常检索默认参数，仅作软排序偏好，完整保留尚未登记的新消费者探索候选；
  - `--registered-only`：须配合 `--consumer C`，仅当用户明确限定只要已登记用途时启用；
  - `--consumer C`、`--decision D`、`--stage S`：严格过滤，同时传入多个时须由**同一条 binding** 共同满足；未指定的维度留空不虚构；
  - `--category X`、`--limit N`、`--cursor CURSOR`：游标严格绑定查询词、过滤条件、页大小与库 `revision`，任一条件变化即重新发起查询。
- **结果口径与卡片区分**：返回本页 `revision`、`returned_count`、typed cards、`has_more`、`next_cursor`（底层为词项扫描而非向量语义检索，无命中只说明当前查询词下未扫到，不代表全库绝对没有）。若单卡超出元数据预算，工具返回简短报错，此时按查询失败收窄条件重试并保留完整 ID。明确区分 `material` 候选（含 `source-only` 或 `whole-source` 回退）与 `method` 原子 `binding`；缺少专用单元卡时仅按索引字段范围说明检索覆盖。

---

## 4. 第三步：定向回读自足详情（`get-atom` / `get-source` / `locate-source`）

只打开最终选中的 1 条或少数几条详情，核清完整上下文、适用条件与限制：

```bash
# 方法原子（决策取用读 decision 视图，通读完整细读用 analysis 视图）
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" get-atom ATM-0123456789ABCDEF --view decision --consumer laohu-writing

# 来源材料单元（固定使用卡片返回的稳定 unit 键，按唯一键定位而非数组序号）
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" get-source SRC-0123456789ABCDEF --unit "<unit key>" --view material

# 核对跨库主来源文件路径与 SHA-256
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" locate-source SRC-0123456789ABCDEF
```

- **`get-atom` 回读要点**：可按需传 `--category`、`--consumer`、`--decision`、`--stage`。若单元笔记与原子摘要存在措辞出入，原样披露差异；同时区分本次视图 `revision` 与用于复用校验的 `record_revision` / `basis_revision`。
- **未登记用途的探索边界**：目标用途尚未登记时，工具返回 `not-registered` 与共同上下文——将其按真实探索候选交由目标 Skill 专业方法判断，保持登记状态诚实（检索词 `terms` 含某媒介词仅用于召回，区别于正式已登记 binding；跨媒介转口播时按需核对 [language-analysis.md](language-analysis.md) 听觉顺序与口语展开）。
- **`get-source` 回读要点**：支持 `identity` / `material` / `analysis` 视图；传入 `--unit` 时仅读取该目标单元。若 `material` 视图返回 `raw_excerpt_available=false` 且上下文缺少材料，定向改读同一 unit 的 `analysis` 视图（标明属于分析而非逐字原文）或按 `locator` 核对原件。

---

## 5. 跨步骤轻量复用与交回原创作流程

1. **运行上下文轻量状态（零磁盘过程文件）**：同一任务跨入口流转时，仅在对话上下文沿用最小必要状态——已核实的库路径与 `revision`、查询目的与候选卡、选中 ID 与 `record_revision / basis_revision`、已读视图与当前仍可见的文本范围、接手 `consumer/decision/stage` 与成品验真点。
2. **复用与定向刷新分流**：
   - 目的相同、`revision` 未变且详情正文仍在上下文 → 直接复用；
   - 任务目标或 `consumer` 变更 → 重新评估适用性；
   - 库 `generation/revision` 变更 → 刷新候选 `query` 并弃用旧 `cursor`；`record_revision / basis_revision` 未变且全文仍可见的已选详情继续复用；
   - 上下文压缩、切换执行者或跨对话后，记得 ID 仅代表编号可见，正文缺失时按该 ID 或稳定 `unit` 键定向有界回读所需详情，保持诚实边界。
3. **极简交回与人类审美把关**：最终由负责创作者决定采用、调整、探索或弃用，用户既定锁定项始终享有最高优先级。按主文板块四“跨媒介换轨三笔账”将选中机制译入当前作品，只交回匹配决定、适用条件与 1 项真实成品验真点，保持原创作对话干净顺畅，同时把 `log-usage` 留待真实成品应用且获明确授权后再记录。
