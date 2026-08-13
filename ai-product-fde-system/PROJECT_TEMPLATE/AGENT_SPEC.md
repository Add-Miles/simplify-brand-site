# Agent Spec（条件插件）

> **仅当 Solution Shape 含 Agent 或 Automation 时才填。**  
> 内容 / 网站 / 服务类项目：**删除本文件**，改填对应插件（网站 → `WEBSITE_SPEC.md`）。
> 留一个全空的 AGENT_SPEC 比没有更糟——它会让门禁看起来没过，也会诱导你硬凑 Agent。
>
> FDE 关卡 Spec：Agent Design / Multi-Agent / Orchestrator / Human-AI Boundary  
> 状态：`[ ] Draft` / `[ ] Review` / `[ ] Provisional` / `[ ] Verified`  
> 启用后：缺任一必填字段 = 禁止实现

---

## Meta

| 字段 | 内容 |
|------|------|
| Project Name | |
| Architecture | Single Agent / Multi-Agent + Orchestrator |
| Last Updated | |

---

## Architecture Decision

### 是否拆多个 Agent？

拆分依据（至少勾选 2 项才允许 Multi-Agent）：

- [ ] 不同目标
- [ ] 不同工具
- [ ] 不同评价标准
- [ ] 不同领域知识

**禁止：** 为复杂而拆。默认先单 Agent。

```
Decision:
Rationale:
```

---

## Orchestrator（若需要）

| 字段 | 内容 |
|------|------|
| Goal | |
| 理解目标的方式 | |
| 拆任务规则 | |
| 调度策略 | |
| 状态存哪里 | |
| 如何检查结果 | |

**Orchestrator 不负责：**

```
- 专业执行（列出具体不碰的事）
```

---

## Agent Cards

每个 Agent 复制一块。字段全部必填。

### Agent: `<Name>`

| 字段 | 内容 |
|------|------|
| **Goal** | |
| **Responsibility** | 负责：… / **不负责**：… |
| **Input** | 对象、字段、来源、前置条件 |
| **Output** | 对象、字段、格式、下游 |
| **Tools** | 见 TOOL_MAPPING 中的 ID 列表 |
| **Knowledge** | 文档 / 规则 / 示例 / 禁忌 |
| **Boundary** | 不能做什么；越界如何停/升级 |
| **Evaluation Metric** | 可测指标（与 EVALUATION.md 对齐） |
| **Failure Case** | 见下表 |

Failure Case（至少 3 条）：

| # | 失败场景 | 检测信号 | 应对（重试 / 降级 / 人工） |
|---|----------|----------|----------------------------|
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

### Agent: `<Name>`（按需复制）

| 字段 | 内容 |
|------|------|
| **Goal** | |
| **Responsibility** | |
| **Input** | |
| **Output** | |
| **Tools** | |
| **Knowledge** | |
| **Boundary** | |
| **Evaluation Metric** | |
| **Failure Case** | （上表同结构） |

---

## Human–AI Boundary

| 类型 | 归属 | 本项目具体项 |
|------|------|--------------|
| 搜索 | AI | |
| 分析 | AI | |
| 生成 | AI | |
| 执行（授权内） | AI | |
| 战略 | Human | |
| 价值判断 | Human | |
| 最终选择 | Human | |

High Risk 步骤的审批点：

| Step / 决策 | 提案方 | 批准方 | 记录位置 |
|-------------|--------|--------|----------|
| | AI / Human | | |

---

## Agent Spec Checklist

- [ ] 架构决策已写，Multi-Agent 有 ≥2 条依据或明确单 Agent
- [ ] 每个 Agent 九字段齐全
- [ ] 每个 Agent ≥3 Failure Case
- [ ] Orchestrator（若有）不承担专业执行
- [ ] Human gates 与 USER_WORKFLOW 一致
- [ ] 可进入 `TOOL_MAPPING.md` / `EVALUATION.md` 定稿
