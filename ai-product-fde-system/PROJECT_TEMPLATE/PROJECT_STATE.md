# Project State

> 进度看板 + 门禁。每次会话开始先读本文件。  
> 会话结束前必须完成文末 **Session Exit Checklist**——这是之前缺失的动作。

---

## Meta

| 字段 | 内容 |
|------|------|
| Project Name | |
| Last Updated | |
| Current Stage | `Discovery` / `Architecture` / `Design` / `Implementation Ready` / `Implementation` / `Operating` / `SPIKE` |

---

## Stage Gate

| Stage | 进入条件 | 状态 |
|-------|----------|------|
| Discovery | 项目启动 | `[ ]` |
| Architecture | Discovery checklist 全绿 | `[ ]` |
| Design | Agent Spec checklist 全绿 | `[ ]` |
| Implementation Ready | Tool + Evaluation Provisional | `[ ]` |
| Implementation | Implementation Ready | `[ ]` |
| **Operating** | 至少跑过一次完整闭环 | `[ ]` |
| SPIKE | 用户显式授权跳过（非生产） | `[ ]` |

**Current Stage 为 Implementation 之前：禁止业务代码。**  
**Operating 是稳态阶段**：重点从「写工件」转为「回流事故、升强制力档位、盯指标」。

---

## Artifact Status

状态用 `Empty / Draft / Review / Provisional / Verified / Locked`：

- **Provisional** = 写完了，可按此开工（未实跑）
- **Verified** = 至少跑过一次闭环，Failure Case 有实跑结果
- **Locked** = 人明确签字不再改范围（通常只用于 BRIEF）

| File | Status | Owner | Notes |
|------|--------|-------|-------|
| PROJECT_BRIEF.md | | | 含 External Constraints / Solution Shape / Resource Box |
| USER_WORKFLOW.md | | | |
| TOOL_MAPPING.md | | | |
| EVALUATION.md | | | 含 Kill Criteria |
| GATE.json | | | **机读放行开关**；未放行 = L1 deny 业务 Write |

### 插件（按 BRIEF 的启用表；用不上就删，不要留空）

| 插件 | 启用？ | Status | 触发条件 |
|------|--------|--------|----------|
| AGENT_SPEC.md | Yes / No | | 解法含 Agent / Automation |
| PLATFORM_RULES.md | Yes / No | | 跑在第三方平台风控下 |
| WEBSITE_SPEC.md | Yes / No | | 交付物是网站 / 页面 |

---

## Master Checklist

```
[ ] Problem Discovery 完成 → PROJECT_BRIEF.md
[ ] External Constraints 完成（谁能让我失败）→ PROJECT_BRIEF.md
[ ] 插件启用表已决 → PROJECT_BRIEF.md
[ ] Workflow Analysis 完成 → USER_WORKFLOW.md
[ ] Opportunity / 步骤分类完成 → USER_WORKFLOW.md
[ ] Solution Shape 完成（形态优先，AI 是步骤级选择）
[ ] Resource Box 已填（时间 / 钱 / 单任务 timebox）
[ ] 已启用插件的规格完成（AGENT_SPEC / WEBSITE_SPEC / …）
[ ] Tool Mapping 完成（含 Enforcement Level + 可逆性）→ TOOL_MAPPING.md
[ ] Evaluation 完成，含 Kill Criteria 与检查日期 → EVALUATION.md
[ ] 每个 Metric 的「现在可采？」已处理
[ ] Human gates 明确
[ ] 不可逆风险均已升到 L1/L2（见 ENFORCEMENT.md）
[ ] 以上全部勾选后 → 才允许 Implementation
[ ] 首枪闭环后 → Operating；Failure Case 回写；工件升 Verified
```

---

## Open Questions

| # | 问题 | 阻塞哪一关 | Owner | Due |
|---|------|------------|-------|-----|
| 1 | | | | |

---

## Decision Log

> 决策是「我们选了什么」。事故另记 Incident Log。

| Date | Decision | Why | Revisit when |
|------|----------|-----|--------------|
| | | | |

---

## Incident Log

> 事故是「现实教了我们什么」。每次事故必须走完回流四步才算结束（见 `ENFORCEMENT.md`）。

| # | Date | 事故 | 直接原因 | 结构原因 | 强制力档位变更 | 已做的修 |
|---|------|------|----------|----------|----------------|----------|
| | | | | | L3→L1 / 新建闸 / 无 | |

回流四步：① 记本表 ② 回写 AGENT_SPEC Failure Case ③ 判定 L1/L2/L3 ④ 做闸并跑回归。

---

## Constraint Log

> 外部依赖的真实行为。跨会话最容易丢、重新试错最贵的东西。  
> 「禁令」写在 SESSION_LOCK；「什么路是通的 / 不通的」写这里。

| Date | 约束 | 证据 | 失效条件 |
|------|------|------|----------|
| | 例：搜索接口对「提示词」类关键词返回 numFound=0 | heat_xxx.json | 平台接口变更 |

---

## Dead-end Log

> 试过什么、为什么不行。避免下个会话重走死路。

| Date | 尝试 | 失败信号 | 正确替代 |
|------|------|----------|----------|
| | 例：DOM 刮搜索页卡片 | 登录墙后是推荐杂货 | 拦截 mtop JSON |

---

## Timebox（当前任务）

> 防止在一条走不通的路上耗一整天。超时**不是**继续硬试的信号，是停下来报告的信号。

| 任务 | 开始 | 上限 | 超时后 |
|------|------|------|--------|
| | | 例：2h | 停下，向人报告：已试什么、失败信号、剩余选项 |

超时行为规则见 `AI_PRODUCT_SKILL.md` → Timebox。

---

## 复检日期（来自 EVALUATION Kill Criteria）

| 检查日期 | 检查什么 | 状态 |
|----------|----------|------|
| | 例：M01 是否 ≥ 1 | 待检 / 已检 |

到期强制复检，结论只有三个：**继续 / 换方向 / 停**。

---

## Next Actions

1. 
2. 
3. 

---

## Session Handoff（给下一个 Agent / 下次会话）

```
Done:
Facts:
Assumptions:
Blocked:
Next:
```

---

## Session Exit Checklist（会话结束前必勾）

```
[ ] 本会话撞到的失败/死胡同 → 已写入 Incident 或 Dead-end / Constraint Log
[ ] 反复错 / 用户不满 / 假完成 → 已写入全局 FEEDBACK_LOG.jsonl
[ ] 声称完成前 selfcheck（物证路径；模板 vs 项目说清）
[ ] 相关 Failure Case → 已回写 AGENT_SPEC
[ ] 新的不可逆风险 → 已判定强制力档位（不得停留在 L3）
[ ] Decision Log 有新增则已登记
[ ] Session Handoff 已更新
```

任意一项未勾，会话不算结束。禁止用「下次再说」收尾。
