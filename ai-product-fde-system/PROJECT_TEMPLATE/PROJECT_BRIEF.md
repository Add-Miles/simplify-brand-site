# Project Brief

> FDE 关卡 1：Problem Discovery  
> 状态：`[ ] Draft` / `[ ] Review` / `[ ] Locked`  
> 未 Locked 前禁止 Implementation

---

## Meta

| 字段 | 内容 |
|------|------|
| Project Name | |
| Owner | |
| Last Updated | |
| Linked Stage | Problem Discovery |

---

## Goal

一句话：做成后，Primary User 的什么可测结果变好？

```
Goal:
```

非目标（Out of Scope）：

```
- 
```

---

## Primary User

**禁止填写「所有用户」。**

| 字段 | 内容 |
|------|------|
| 角色 | |
| 典型场景 | |
| 决策权 | 能拍板 / 只能提议 / 只执行 |
| 成功时他得到什么 | |

Secondary User（可选）：

| 角色 | 与 Primary 的关系 |
|------|-------------------|
| | |

---

## Problem

用痛苦描述，不用方案名。

**错误示例：** 我要做销售 Agent  
**正确示例：** 销售每天花 3 小时整理客户信息

```
Problem:
```

问题证据（频率 / 成本 / 例子）：

```
Frequency:
Cost:
Example:
```

---

## Current Workaround

用户现在怎么解决？

| 维度 | 内容 |
|------|------|
| 人工流程 | |
| 工具 | |
| 时间成本 | |
| 缺陷 | |

---

## Problem Priority

对候选问题打分（1–5）。本项目只锁定 Top 1。

| 候选问题 | 频率 | 成本 | 商业价值 | 主分 | AI 适配度（参考） | 取舍 |
|----------|------|------|----------|------|------------------|------|
| | | | | | | Top 1 / 暂缓 / 不做 |

**AI 适配度不参与主评分**，只说明这题适合什么解法。适配度低 ≠ 不做。

决策备注：

```
Why this problem first:
```

---

## External Constraints（谁能单方面让这个项目失败）

> 关卡 Constraint。**必答，不允许写「没有」而不论证。**  
> 只问用户和问题是内部视角；让项目归零的往往是你控制不了的第三方。

| 约束方 | 类型 | 规则原文在哪 | 违反后果 | 可逆？ | 强制力档位 |
|--------|------|--------------|----------|--------|------------|
| | 平台 / 监管 / 渠道 / 依赖方 / 自身资源 | | | Yes / No | L1 / L2 / L3 |

**不可逆的约束不得停留在 L3**（见 `ENFORCEMENT.md`）。

由此决定启用哪些插件：

| 插件 | 启用？ | 理由 |
|------|--------|------|
| `AGENT_SPEC.md` | Yes / No | 解法是否含 Agent / Automation |
| `PLATFORM_RULES.md` | Yes / No | 是否跑在第三方平台风控下 |
| `WEBSITE_SPEC.md` | Yes / No | 交付物是否为网站 / 页面 |

---

## Solution Shape（Discovery 后期填写）

**先选交付形态，再谈要不要 AI。** AI 是步骤级选择，不是项目级定性。

| 形态 | 选用？ | 理由 |
|------|--------|------|
| 内容 / 信息（文章、资料包、模板） | Yes / No | |
| 网站 / 页面 | Yes / No | |
| 工具 / 脚本 | Yes / No | |
| 自动化 | Yes / No | |
| Agent | Yes / No | |
| 服务 / 人工交付 | Yes / No | |

选定形态内部，哪些**步骤**用 AI（决策顺序：不用 AI → Automation → Prompt → Agent）：

```
Steps using AI:
Why not simpler:
```

---

## Core Assumptions（把赌注写下来）

> 产品是一组假设的集合。不写下来，就没法被证据打脸——只能被现实打脸，而那更贵。

| ID | 假设 | 为真时会怎样 | 为假时会怎样 |
|----|------|--------------|--------------|
| H1 | | | |
| H2 | | | |

**最risky 的那一条是哪个？** （通常是「有人愿意为此付钱/花时间」）

```
Riskiest assumption:
```

### 开工前证据检验（强制）

用**手头已有的**数据对每条假设检验一次。这是最便宜的证伪机会。

| 假设 | 已有证据 | 支持还是反对 | 结论 |
|------|----------|--------------|------|
| H1 | | | 成立 / 打脸 / 无数据 |

**任一核心假设被已有证据打脸 → 停下来改假设或改方案，不许照原计划开工。**
详细的证伪条件与漏斗归因写在 `EVALUATION.md` → Kill Criteria。

---

## Resource Box（投入上限）

> 防止「做太久」。个人做产品最大的成本不是做错，是不肯停。

| 项 | 上限 | 触发后 |
|----|------|--------|
| 时间投入 | 例：首版 ≤ 14 天 | 停下来重新决策，不自动续 |
| 金钱投入 | 例：≤ ¥0 付费 | 超过需人明确批准 |
| 单个探索任务 timebox | 例：≤ 2 小时 | 超时必须停下向人报告选项（见 SKILL 超时规则） |

具体的放弃条件写在 `EVALUATION.md` → Kill Criteria。

---

## Discovery Checklist

- [ ] Primary User 明确
- [ ] Problem ≠ Solution 名称
- [ ] Current Workaround 完整
- [ ] Top 1 问题已锁定
- [ ] **External Constraints 已列，不可逆项已定档位**
- [ ] **插件启用表已决**
- [ ] Solution Shape 已决策
- [ ] **Core Assumptions 已写，最 risky 一条已标出**
- [ ] **已用手头证据检验过假设；被打脸的未照原样开工**
- [ ] **Resource Box 已填**
- [ ] 可进入 `USER_WORKFLOW.md`
