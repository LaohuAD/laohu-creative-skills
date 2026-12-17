# Codex CLI 任务包、角色部署与可选传输手册

由 [laohu-luna 主文](../SKILL.md) 在需要运行 `laohu-luna.sh` / `laohu-luna.ps1` 任务包启动器、部署 Codex 独立 TOML 角色、在 Codex 宿主缺少注册角色时直启通用原生 Agent，或用户显式选用外部纯文本 API（`diy-openai`）与浏览器桥（`chatgpt-web`）时按需读取；完成后带着真实运行结果或配置状态回流主文第 2 节第 4 步实物硬审（或第 1 节路由确认）。在 Antigravity 或 Claude Code 中直接派发原生子 Agent 时保持 0 加载。

---

## 1. Codex 宿主缺失注册角色时的初始直启规则

在 Codex 宿主下执行软件工程任务时，按以下显式优先级选路（区分「初始选路」与「已选路线执行失败」）：

| 当前宿主状态 | 初始路由动作 | 证据与停止边界 |
|---|---|---|
| 已实际加载配置一致的 `laohu_luna_worker` 角色 | 直接派发该注册角色 | 仍以当次实际宿主运行记录验证模型与档位 |
| 角色未注册、或宿主缓存仍显示旧配置，且**用户未强制指定必须用注册角色** | 简短声明将走配置化通用原生 Agent 路线后**直接启动**（不发冗余设置问卷）：从 `{SKILL_DIR}/agents/luna-worker.toml` 读取 `model`、`model_reasoning_effort` 与 `developer_instructions`，随自包含任务包一并传入，按宿主接口设置 `fork_turns=none` 与显式模型覆盖 | 明确区分任务消息指令与注册角色级开发者指令的优先级差异；不顺手修改全局角色文件 |
| 用户本轮**明确要求使用注册角色**，或**已选定的执行路线真实报错失败** | 停止依赖该路线的执行，如实回报具体错误与可选后续路线，等待用户拍板 | 保持零静默切换，绝不自动回退到通用 Agent、CLI、浏览器或外部 API |

---

## 2. Codex / GPT 任务包启动器（`laohu-luna.sh` / `laohu-luna.ps1`）

适用于需要落盘 SHA-256 单读绑定任务包并经 `local-worker`、`diy-openai`、`web-manual` 或 `chatgpt-web` 派发的场景。

- **配置真源与覆盖**：`local-worker` 默认读取 `{SKILL_DIR}/agents/luna-worker.toml` 中的 `model` 与 `model_reasoning_effort`，可通过环境变量 `LAOHU_LUNA_MODEL` / `LAOHU_LUNA_EFFORT` 显式覆盖。
- **状态机与防篡改**：任务包状态机严格限定为 `new → done → ingested → summarized`；派发与导入均做单读快照 SHA-256 校验，哈希不匹配即拒绝执行。`doctor` 仅检测 CLI、配置与登录状态，不代表账号具备目标模型配额或实际执行成功。
- **Spec JSON 契约**：在 `{WORK_ROOT}/.cache/laohu-luna/spec.json` 中准备平面 JSON，必须包含 9 个字段：`goal`、`scope`、`inputs`、`acceptance`、`constraints`、`files`、`symptom`、`root_cause`、`evidence`（空数组项显式写 `[]`，数组元素文本中避免包含字面量 `", "`）。

```bash
SCRIPT="{SKILL_DIR}/scripts/laohu-luna.sh"
bash "$SCRIPT" doctor
bash "$SCRIPT" new-packet --spec "$PWD/.cache/laohu-luna/spec.json"
# 取上一步输出的实际任务 ID
ID="<实际任务ID>"
bash "$SCRIPT" dispatch --id "$ID" --transport local-worker
bash "$SCRIPT" status --id "$ID"
bash "$SCRIPT" ingest --id "$ID" --result "$PWD/.cache/laohu-luna/results/$ID.result.md"
bash "$SCRIPT" summary --id "$ID" --text-file "$PWD/.cache/laohu-luna/summary.md"
```

Windows 使用 `{SKILL_DIR}/scripts/laohu-luna.ps1` 及对应参数（`-SpecFile`、`-Id`、`-Transport`、`-ResultFile`、`-TextFile`）；显式启用外部纯文本 API 时传 `--transport diy-openai`（Windows 传 `-Transport diy-openai`）。

- **多切片 CLI 滚动波次并发**：`laohu-luna.sh` 为每个任务包生成唯一 ID（时间戳＋8 位随机串）与独立原子锁 `lock-<id>.json`，原生支持多包并行。处理独立多切片（如 `v02..vNN` 或多模块）时，为每个切片准备独立 `spec-<slice>.json` 并按安全波宽（默认 `3–6`）后台并发 `dispatch`，回收后逐包 `ingest`：

```bash
# 示例：当前波次 3 个独立切片并发派发与等待回收（每片独立 spec 与 packet ID）
PIDS=()
for s in v02 v03 v04; do
  ID="$(bash "$SCRIPT" new-packet --spec "$PWD/.cache/laohu-luna/spec-$s.json" | awk '/^created:/{print $2}')"
  bash "$SCRIPT" dispatch --id "$ID" --transport local-worker &
  PIDS+=("$ID:$!")
done
wait
```

---

## 3. Codex 独立 TOML 角色部署（`role-setup.py`）

仅当宿主明确支持独立 TOML 角色、且用户授权写入本机个人配置时启用。本脚本按预览 → 授权写入单文件模式部署 `{SKILL_DIR}/agents/luna-worker.toml` 为独立的 `laohu_luna_worker.toml`（权限 `0600`）：

```bash
python3 "{SKILL_DIR}/scripts/role-setup.py" status
python3 "{SKILL_DIR}/scripts/role-setup.py" preview install
python3 "{SKILL_DIR}/scripts/role-setup.py" install --write
# 卸载前同样先预览，确认 exact copy 备份后再加 --write
python3 "{SKILL_DIR}/scripts/role-setup.py" preview remove
python3 "{SKILL_DIR}/scripts/role-setup.py" remove --write
```

- **安全与边界**：只操作单个受管角色文件，保持其余个人角色与符号链接原封不动；检测到同名角色冲突、内容修改或目录符号链接时立刻中止并保留原件。已退役的旧 `init` 命令保持禁用，绝不复制第二份 Skill 或向业务项目 `AGENTS.md` 追加协作规则。
- **区分落盘与生效**：安装脚本退出码为 0 仅证明文件已写入，修改角色配置后须按宿主机制重载并以真实启动记录复验可用性。需要全局注册老胡仓库公开入口时，按 [入口安装](../../laohu-update/references/installation.md) 走预览 → 授权写入流程。

---

## 4. 显式可选传输边界（`diy-openai` 与 `chatgpt-web`）

以下传输默认保持关闭，仅当用户本轮**显式点名选用**时按对应硬边界执行，历史遗留配置字段（如 `replace_luna`）保持惰性、不改变默认路由：

| 可选传输 | 配套文件与配置位置 | 能力硬边界与合规交接 |
|---|---|---|
| **`diy-openai`**（OpenAI 兼容纯文本 API） | `scripts/openai-diy.py`（内置按需适配 `scripts/wechat-chatapi.py`）、`config/diy-settings.example.json`、`scripts/diy-settings.ps1`；实时配置存于忽略目录 `{WORK_ROOT}/.cache/laohu-luna/diy.json` 或环境变量 `LAOHU_LUNA_API_KEY` | **纯文本收发，无本地文件读写、终端或工具循环**。启用时如实声明当前 provider 与 model；若任务涉及修改本地代码或跑测试，仅将 API 返回的文本建议交 Commander 审阅，再另行打包派发给具备本地工具权限的 Worker 落盘与实测，绝不宣称 API 已直接改文件或跑通测试 |
| **`chatgpt-web`**（可选浏览器桥，归档保留） | `scripts/chatgpt-web.py`（仅在用户显式指定且本机环境具备时启用） | 仅连接本机 `127.0.0.1` 调试端口或独立持久化 profile，用于当前用户本人账号；页面改版或未登录时按退出码显式报错停止，浏览器内选中模型由用户负责并如实回报可观察到的模型信息 |
