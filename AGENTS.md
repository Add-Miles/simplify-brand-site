# AGENTS.md — 本仓库 Agent 强制规范

> **最高优先级：必须走 FDE。**  
> 总入口：[`ai-product-fde-system/GLOBAL_CHAIN.md`](./ai-product-fde-system/GLOBAL_CHAIN.md)  
> 冲突时以 GLOBAL_CHAIN + 本文件为准。

---

## 强制：凡产品必走 FDE

适用于：产品 / 网站 / 内容 / 服务 / Agent / 自动化 / 选品·定价·定位·市场进入。不限 AI。

### 开场（不可跳）

1. 读本文件（尤其 **§复盘沉淀**）+ `GLOBAL_CHAIN.md`
2. `python3 ai-product-fde-system/tools/feedback_log.py open`
3. 读/建 `docs/fde/GATE.json`
4. 读 `.cursor/skills/ai-product-fde/SKILL.md`

### 关卡（不可跳）

```
Problem → Constraint → Workflow → Solution Shape → [Spec]
  → Tool → Evaluation → Implementation → Operating
```

- 目的 + 唯一成功动作未清 → Discovery 未过 → 禁止业务代码
- GATE 未放行 → 只改 `docs/fde/**`、本文件、`ai-product-fde-system/**`
- 放行：`allow_implementation=true` 或 stage∈Ready/Implementation/Operating 或 SPIKE

### 回答纪律

- 第一性原理；先结论后证据；不说废话
- 状态题首句：有 / 没有 / 部分，再列物证

### 硬禁止

- `需求 → 直接写代码`
- 无物证称已执行/已完成（模板≠项目；md≠闸）
- FDE 元任务扯无关产品（如个人站）
- 绕过 fde-gate / publish-guard
- **会话结束只改账本、不先向用户复盘**（顺序见下）

---

## 会话结束复盘（强制 · 顺序不可颠倒）

每次对话结束必须：

```
1. 扫全局：本会话用户指出的错 + 自查错（对照 §复盘沉淀 与 feedback_log open）
2. 先口头告诉用户：犯了什么 / 为何 / 怎么避免（可短表）
3. 用户可见复盘之后，再写入：
   - 本文件 §复盘沉淀（优化规则，去重合并）
   - FEEDBACK_LOG.jsonl（fingerprint 合并 count）
4. selfcheck：物证不全不得称完成
```

自查至少问：是否假完成？是否绕弯答状态？是否搅范围？是否该走 FDE 却没走？

---

## 复盘沉淀（持续优化 · 新教训追加/合并到此）

| 教训 | 避免 |
|------|------|
| 状态题不置顶坏消息 | 首句有/没有/部分 + 物证 |
| 改模板 ≠ 已执行 FDE | 查 GATE/hook/项目回填再回答 |
| 元任务禁止扯个人站 | 主线是全局 FDE 就只谈 FDE |
| stop 禁止 followup_message | 只回 `{}`，防死循环 |
| 回答禁止废话 | 第一性原理，只答所问 |
| 结束必须先复盘再写 md | 本§顺序；禁止静默改文档 |

机读明细：`ai-product-fde-system/FEEDBACK_LOG.jsonl`  
协议：`ai-product-fde-system/FEEDBACK_LOOP.md`

### 窄例外

用户原文 `SPIKE` / `NO-PROD` → STATE + GATE `"spike": true`。

---

## 路径

| 用途 | 路径 |
|------|------|
| 总链路 | `ai-product-fde-system/GLOBAL_CHAIN.md` |
| 强制力 | `ai-product-fde-system/ENFORCEMENT.md` |
| 反馈协议 | `ai-product-fde-system/FEEDBACK_LOOP.md` |
| 机读闸 | `docs/fde/GATE.json` |

L1：`~/.cursor/hooks/fde-gate.py` · `publish-guard.py` 
全局 Rule：`~/.cursor/rules/fde-global-mandatory.mdc`

---

## Cursor Cloud specific instructions

本仓库有两个可运行产物，都**零外部依赖**（无 `npm install`，无 lockfile）：

- **Simplify 品牌静态站**（根目录 `index.html` + `css/` + `js/` + `assets/` + `en/`）。用纯静态服务器跑，见 `README.md`：`python3 -m http.server 5173` → `http://localhost:5173/`（英文版 `http://localhost:5173/en/`）。无构建步骤，改文件后刷新即可。`deploy-flashlaunch/` 是另一份可独立静态托管的站点。
- **`listing-workbench/`** Node CLI（Amazon 标题批处理，`type: module`，仅用 Node 内置模块）。命令见 `listing-workbench/README.md`。注意退出码语义：`0`=全过、`2`=有门禁失败或需人审、`1`=用法错误——所以 `gate` 样例返回 `2` 是**预期正常**，不是环境故障。

无 lint、无自动化测试、无构建配置（不存在 eslint/jest/vitest 等）。CLI 输出写到 `listing-workbench/out/`，该目录未被 `.gitignore` 忽略，跑完记得清理，勿提交。
