# 原子记录、入库方案与使用反馈

由 [laohu-benchmark 主文](../SKILL.md) 在**轨 5b（拆解并收录进库 / 记录真实采用反馈）**启用——当用户明确要求把拆解成果沉淀到本地资料库、更新已有原子（如追加新消费者或补录翻车失效红线 `limits`）或登记真实作品采用反馈时按需读取；读完带着 5 项可拍板方案回流主文**板块五 · 5.2**等待确认，获准后完成写入、校验与回读验真。只读查库见 [library-retrieval.md](library-retrieval.md)；来源身份、拆解方法与研究库归属见 [SKILL.md](../SKILL.md)。

- **核心锚点**：**信息隐藏与单一真源不变式（*Information Hiding & SSOT Invariant*，David Parnas）**——人类拍板看到的是自然直白的决策方案，磁盘落盘严守 4 份机器 Schema 唯一真源，一份机制全库只存一次、按多端绑定复用，保证长期可回读、零失真、零重复复制。

---

## 1. 记录粒度、退路与翻车反例分流表

沉淀入库前，先按材料的成熟度与用途性质选定唯一正确的记录形态：

| 遇到的材料形态与成熟度 | 正确记录动作 | 边界与保真守则 |
|---|---|---|
| **仅做局部解释或临时探讨** | 只在聊天交付锋利拆解，免建原子卡 | 真正需要长期查用时才进入入库方案流程 |
| **独立可采纳的单一关系机制** | 沉淀为 1 条独立方法原子；必须耦合才生效的多步操作合并留在同一原子内，唯有能分别指导不同创作决定时才拆分 | 跨消费者复用同一机制只留**同一 `ATM-ID`**，以多条完整 7 字段 `consumer_bindings[]` 表达 |
| **来源有价值但机制尚未成熟** | 在方案中明确提出 **`source-only` 暂留方案**（`put` 省略 `atoms` 或传 `atoms: []`） | 保留来源与完整分析，保持零空类别、零凑数原子、零 usage；缺必填来源身份时如实标明缺口 |
| **批量口述灵感与多条变体** | 逐项保留每条独立灵感的具体内容、定位与纠错依据；未成原子的条目稳留 `provenance.independent_units[]`（含完整 `analysis`） | 灵感素材完整留存，免受方法去重误伤；未改底层结构的换皮变体不另建原子，形成新独立关系时单列新候选 |
| **翻车案例 / 东施效颦反例** | 精准定位抽掉了哪条隐性前提导致机制崩塌——若库中已有对应正向原子，获准后直接补充进其 `conditions.limits` 字段；若为全新失效模式，可作带明确边界的观察来源或反例说明留存 | 沿用既有 `atom.schema.json` 的 `limits` 字段（零改 Schema）；先备份原 JSON 再更新，保持原 `ATM-ID` 与既有细读完好；外部翻车案例独立于自身成品采用日志 `log-usage`、单篇作品档案 `works/benchmark/` 与共享规则修改（`laohu-evolution`） |

---

## 2. 写入前硬门禁：交付 3 秒好拍板的 5 项入库方案

普通“拆解并收录”请求，在同轮交完完整分析后，先通过只读查询完成盘点与查重，紧接着用自然清晰的顺畅人话交付**完整的 5 项可拍板入库方案**（让用户看清要存什么、存哪、怎么找回，再爽快拍板；确认前严格保持零 `put`、零 `rebuild-index`、零 `log-usage`、零容器 `--write`，也不预先编造新 ID）：

1. **目标库位置与查重结论**：明确实际目标库路径（遵循 [选择研究库](../SKILL.md#选择研究库)）、拟用类别及只读查重结果——哪些拟新增、哪些复用已有 ID（附真实 ID）、哪些拟获准追加 `binding` / 补录 `limits`，或走 `source-only` 暂留。
2. **来源身份与全文/分支去向**：交代材料身份、读取范围、原文或短摘录保存边界、完整分析存放字段；若剥离出未发生构想或待发展分支，单列分支去向并配好自身材料检索词以便日后单独召回。
3. **拟拆出的完整原子草案与证据成熟度**：交付每条拟建原子的完整独立内容（承重关系、拆合理由、可换表层与不可丢前提，让用户脱离标题也能独立看懂）。**证据成熟度严格对齐材料身份**：仅凭二手转述、未核原片或构想提炼的候选，显式标为候选/观察级（`candidate` / `observed` / `method-candidate`），`method-ready` 严格留给已核原作完整上下文且边界清晰的成熟方法。
4. **未来适用决定与跨媒介边界**：用直白人话写清它帮哪个具体专业决定、进入目标媒介要保留/重建/认损什么、以及何时不适用（写盘时内部对齐完整 7 字段 `consumer_bindings[]`）。
5. **检索入口词与写后回读验真法**：列出拟写入来源、单元与原子检索卡的材料词、关系词和未来普通问法词，并交代写入后用什么关键词跑 `query` 与 `get-*` 核实找得回。

用户明确接受当前方案后，一次性完成写入、校验与回读核验；用户只批准部分范围则严格按获准部分执行；仅当用户明确要求跳过确认直接收录，或正在执行本轮已确认的方案时，按授权直接落盘。

---

## 3. 组装可独立回读的记录（严守既有 4 份 Schema）

严格对齐 `schemas/` 下 4 份既有 Schema（`source`、`atom`、`usage-input`、`usage`），保持顶层字段完全合规，用好允许扩展的嵌套字段：

- **真源分工与防重复**：
  - `source_material`：只存明确来源引用、版本、读取范围及获准留存的必要原文或短摘录（受保护作品限于短引，整库原文只存一次，与分析正文彻底分离）；
  - 完整分析：存放在 `source.provenance.full_analysis`；批量材料已逐项存在 `source.provenance.independent_units[].analysis` 时直接沿用免重复；每条原子 `analysis` 自足保留理解该关系所需的上下文、细读、固定/开放变量与边界，确保正式记录完全脱离聊天记录或 `.cache/` 独立可读；
  - 可选跨媒介评估：仅当多端适配差异会实质影响未来采用时，在 `atom.analysis` 内填写可选数组 `transfer_assessments[]`（含 `consumer / decision / stage / binding_status(registered|exploratory) / source_relation / preserve / rebuild_or_change / cannot_transfer_or_loss / conditions / evidence`）。标为 `registered` 的条目须与一条既有 7 字段 `consumer_bindings[]` 精确对应。
- **独立材料单元与检索卡契约**：
  - 仅在来源确有需分别查找回读的独立子单元时写入 `provenance.independent_units[]`，为每个单元赋唯一、非空、非序号的稳定 `unit` 键，并配自身 `index_card`（`title` 具象、`summary` 控制在 200 字符以内专作摘要而不压缩正文、`terms` 只收本单元材料词与未来普通问法词，与合集 `source.notes` 彻底隔离）；
  - `verified_span` 仅在源版本、精确起止偏移与 SHA-256 全部实核后填写，其余情况保留实际 `locator` 并省略该字段；
  - `atom.analysis.observed_unit.source_unit_ref.unit_key` 仅当该原子明确对应单个独立单元时填写；
  - 合写口述来源自拟标题只写准确身份说明，保持简洁纯净免堆子素材词；真实作品标题保持原真；`source.notes` 保持单行简短目录说明。
- **三类检索字段各司其职**：`category` 管存放类别，`consumer / decision / stage` 管严格专业过滤，`terms` 管自然问法召回（未来问法词留在 `terms`，与原作事实和机制证据隔离，不设硬性词数配额）。
- **写前原句回指校验**：JSON 组装完毕、落盘之前，回到当前源单元逐项核对一遍——原话已确认的主体与时序保持锁定未降级、新增建议与原话边界清楚、各字段口径完全一致。

---

## 4. 归类、写入、更新与写后回读验真（`library.py` 写入命令）

- **类别复用规则**：优先沿用用户指定或已有承接主要用途的类别（先只读 `stats` 或 `query --kind method` 查看现状，同义词如 `lyrics / music` 复用已有类）；确无匹配类时拟简短小写 slug，随首条获准原子自动建立，保持零空类别。
- **既有记录防覆盖与受控更新**：`put` 默认拒绝覆写已有记录。获准更新既有原子（如追加新消费者 `binding` 或向 `conditions.limits` 补录翻车边界）时，先将原 JSON 备份至 `.cache/restore/`，保留稳定 `ATM-ID` 与既有细读，更新后执行 `validate` 与 `rebuild-index`。
- **一源多域提交顺序**：先向主库提交来源，再向接收库提交 `source_links`（含已核 `source_id` 与 `owner_root`，同仓自动存相对路径）及该库独立原子。

```bash
# 1. 按确认方案写入（新域库首写自动建立；source-only 可省 atoms）
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" put --input "<bundle.json>"
# 2. 校验真源完整性、引用与索引新鲜度
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" validate
# 3. 统计 / 显式重建缓存 / 显式回滚未完成事务
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" stats
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" rebuild-index
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收 Skill 的 SKILL.md 绝对路径>" recover
```

- **写后必做回读验收**：`put` 与 `validate` 通过后，按 [library-retrieval.md](library-retrieval.md) 用有区分力的材料词或关系词实跑 `query --kind material|method`，并用返回的稳定 `unit` 键或 `ATM-ID` 执行 `get-source` / `get-atom` 核实全文与条件均可完整取回；若本轮检索词放错位引起无关召回，及时修正本轮记录说明并保持真实来源与未授权旧记录原样。
- **洁净落地汇报**：交代实际文件路径与真实 ID、完整分析保存处、保留的方法与分支、实测检索命中范围及仍未验证的外部受众效果（本轮已交完整分析时直接指向保存位，免重复粘贴全文）。

---

## 5. 真实采用反馈（`log-usage`）

仅在用户明确要求或当前任务已获授权记录**真实作品采用结果**时执行（单纯搜索、推荐、读卡或尚未落地成品保持零写入）：

```bash
python3 "{SKILL_DIR}/scripts/library.py" --skill-file "<接收或引用 Skill 的 SKILL.md 绝对路径>" log-usage --input "<event.json>"
```

- `consumer`、`decision`、`stage` 须与同一条既有 `consumer_bindings[]` 精确一致（引用库按同 ID 提交时，工具自动写入原子主库）；
- 按本次真实情境显式填写 `required_context`、`adaptation`、`return`、`check` 与可核对的 `case_ref` / `result_evidence`，反映真实改写与检验事实；
- 默认 `usage_id` 按内容生成幂等键，两次不同的实际采用需提供不同 `case_ref` 或调用方稳定 `usage_id`；
- 单次 `applied / adapted / rejected / not-used / pending` 仅忠实记录该次事实，原子成熟状态升级另按整体证据核定，且与来源事实严格分界。
