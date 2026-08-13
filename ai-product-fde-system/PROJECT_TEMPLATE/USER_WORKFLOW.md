# User Workflow

> FDE 关卡 2–3：Workflow Analysis + Opportunity  
> 状态：`[ ] Draft` / `[ ] Review` / `[ ] Locked`

---

## Meta

| 字段 | 内容 |
|------|------|
| Project Name | |
| Primary User | （与 PROJECT_BRIEF 一致） |
| Last Updated | |

---

## End-to-End Flow

用业务语言描述整段流程（3–8 句即可）：

```
Narrative:
```

---

## Step Table

每步只做一件事。类型四选一：

- `Repetitive` → 默认 Automation  
- `Judgment` → AI 辅助 + 人工决策  
- `Creative` → AI 协作  
- `High Risk` → 必须 Human Approval  

| Step | Input | Process | Output | Type | Opportunity (Automation / Prompt / Agent / Human) | Notes |
|------|-------|---------|--------|------|-----------------------------------------------------|-------|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |

（按需加行。禁止整表标成 Agent。）

---

## Pain Hotspots

从步骤中标出最大痛点（对应 Discovery 问题 5）：

| Rank | Step # | 痛点 | 为何痛（时间/错误/依赖） |
|------|--------|------|--------------------------|
| 1 | | | |
| 2 | | | |
| 3 | | | |

---

## Opportunity Summary

| 策略 | Step # 列表 | 说明 |
|------|-------------|------|
| Automation | | 规则稳定、可脚本化 |
| Prompt | | 单次生成/分类即可 |
| Agent | | 多步 + 工具 + 状态 |
| Human only | | 战略/价值/最终选择或 High Risk |

**本轮不做的步骤（及原因）：**

```
Deferred:
```

---

## Automation Candidates

哪些步骤可以 Automation？（Discovery 问题 6）

| Step # | 规则是否稳定 | 输入是否结构化 | 可否无人值守 | 结论 |
|--------|--------------|----------------|--------------|------|
| | Yes / No | Yes / No | Yes / No | Do / Later / Never |

---

## Agent Candidates

哪些需要 Agent？（Discovery 问题 7）

| Step # | 为何不是 Automation/Prompt | 需要的工具方向 | 结论 |
|--------|----------------------------|----------------|------|
| | | | Agent / 降级 / 不做 |

---

## Human Gates

哪些决策必须人工完成？（Discovery 问题 9）

| Step # | 决策内容 | 审批人角色 | 若不人工会怎样 |
|--------|----------|------------|----------------|
| | | | |

---

## Workflow Checklist

- [ ] 每步有 Input / Process / Output
- [ ] 每步已分类
- [ ] 最大痛点已标出
- [ ] Automation / Agent / Human 已分流
- [ ] 可进入 `AGENT_SPEC.md` 与 `TOOL_MAPPING.md`
