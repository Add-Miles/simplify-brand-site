# AI FDE Principles

> AI 不是万能的工具，而是放大器。
>
> 在使用 AI 之前，首先要明确自己想解决什么问题。
>
> 如果问题还没有想清楚，那么这次 AI 对话的目的不是直接得到答案，而是帮助自己澄清问题。
>
> 慢一点定义问题，反而会让后面的执行更快。

**总入口（最高优先级）：** [`GLOBAL_CHAIN.md`](./GLOBAL_CHAIN.md)  
配套：`ENFORCEMENT.md` · `AI_PRODUCT_SKILL.md` · `PROJECT_TEMPLATE/`（含 `GATE.json`）· `PROJECT_REGISTRY.md`

```
GLOBAL_CHAIN.md          ← 全局链路汇总【冲突以此为准】
        ↓
AI_FDE_PRINCIPLES.md     ← 本文件：理念 + 项目流程
        ↓
ENFORCEMENT.md + L1 hooks（fde-gate / publish-guard）
        ↓
AI_PRODUCT_SKILL.md      ← Agent 行为
        ↓
docs/fde/GATE.json → PROJECT_TEMPLATE / 项目执行 → PROJECT_REGISTRY.md
```

## 强制适用范围

本文件是工作区**产品标准**，不是可选参考。

**适用于任何要交付给别人的东西**：产品、网站、内容、服务、Agent、自动化、线下生意。
不限于 AI 项目——AI 只是可能的解法之一，不是前提。

| 场景 | 要求 |
|------|------|
| **新开项目**（任何形态） | 启动即复制 `PROJECT_TEMPLATE/` → `docs/fde/`，按 Part B 过关；并登记到 `PROJECT_REGISTRY.md` |
| **现有项目回补** | 同样走 Part B；未知处标未知，不跳关；更新 Registry 状态 |
| **Cursor Agent** | 触发产品意图时必须读本文件 + 执行 `AI_PRODUCT_SKILL.md`；门禁未过禁止写业务代码 |

工作区规则：`.cursor/rules/ai-fde-standard.mdc`（alwaysApply）

### 核心 vs 插件

核心七问对任何形态都成立，必答。插件按项目类型启用，**用不上就删掉，不要留空装样子**。

| 插件 | 何时启用 | 文件 |
|------|----------|------|
| Agent / Automation 规格 | 解法含 Agent 或自动化 | `AGENT_SPEC.md` |
| 平台约束 | 跑在第三方平台风控下（电商/社区/应用商店） | `PLATFORM_RULES.md` |
| 网站 / 前端 | 交付物是网站或页面 | `WEBSITE_SPEC.md` |

**旧版问题：** `AGENT_SPEC` 曾是不可跳的必经关卡，导致做网站这类项目全程空转。
现已降级为条件插件。

---

# Part A — 理念

## A1. 不要从解决方案开始

错误：`我想做一个 AI Agent` → 直接开发  
结果：不知道为什么做、解决谁的问题、成功标准是什么 → 只会反复改 AI 输出。

正确：

```
目标 → 问题 → 用户 → 当前流程 → 痛点 → AI 机会 → 解决方案
```

## A2. AI 的真正价值

AI 最大的价值不是替代思考，而是**降低信息处理成本**。

| AI 可以 | AI 不应替代 |
|---------|-------------|
| 搜索、总结、发现规律 | 战略判断 |
| 生成方案、执行重复任务 | 商业选择、价值判断、最终决策 |

> AI 帮助降低认知成本，而不是替代人的责任。

## A3. 先判断自己在哪个阶段

| 阶段 | 状态 | AI 角色 | 目标 | 典型问题 |
|------|------|---------|------|----------|
| **Exploration** | 还不知道问题是什么 | 顾问 | 发现问题 / 机会 / 方向 | 行业有什么机会？哪些问题值得解决？ |
| **Definition** | 有方向，未成形 | 产品经理 | 用户 / 场景 / 痛点 / 工作流 / MVP | 解决谁的问题？核心流程？第一版做什么？ |
| **Execution** | 目标明确 | 工程师 | 开发 / 测试 / 部署 / 优化 | 如何实现？测试？优化？ |

阶段错位 = 用错 AI。探索期不要催代码；执行期不要反复空谈战略。

## A4. 个人开工清单

不要马上打开 Cursor。先答完：

1. 我要解决什么问题？
2. 谁的问题？
3. 当前怎么解决？
4. 哪一步最痛？
5. 哪些可以 Automation？
6. 哪些需要 Agent？
7. 哪些必须我自己决定？
8. 成功标准是什么？

## A5. 最终原则

> 慢下来想清楚问题，再让 AI 加速执行。  
> 没有思考的 AI，只会帮助你更快地产生普通结果。  
> 有清晰目标和流程的 AI，才能形成真正的个人杠杆。

---

# Part B — 项目流程（每天用）

## 使用方式

```
新项目启动
  → 复制 PROJECT_TEMPLATE/ 到目标仓库（建议 docs/fde/）
  → 按关卡逐关填写
  → Agent 只允许在当前关卡要求的文件里写内容
  → 关卡未过 = 禁止写业务代码
```

**关卡顺序（不可跳）：**

```
Problem → Constraint → Workflow → Solution Shape → [Spec 插件] → Tool
       → Evaluation(含 Kill) → Implementation → Operating
```

| 关卡 | 问什么 | 产出 |
|------|--------|------|
| Problem | 谁的什么痛苦，证据 | `PROJECT_BRIEF.md` |
| **Constraint** | **谁能单方面让这个项目失败** | `PROJECT_BRIEF.md` + 决定启用哪些插件 |
| Workflow | 现在怎么做，哪一步最痛 | `USER_WORKFLOW.md` |
| Solution Shape | 用什么形态解（**不预设 AI**） | `PROJECT_BRIEF.md` |
| Spec（条件） | 该形态的规格 | `AGENT_SPEC.md` / `WEBSITE_SPEC.md` / … |
| Tool | 用什么工具，谁是闸 | `TOOL_MAPPING.md` |
| Evaluation | 怎么算成功、**什么时候放弃** | `EVALUATION.md` |
| Implementation | 按规格执行 | 代码 / 内容 / 页面 |
| Operating | 事故回流、升强制力档位、盯指标 | `PROJECT_STATE.md` |

每关产出落到 `PROJECT_TEMPLATE/` 对应文件。空字段 = 未完成。

---

## B1. FDE 是什么

| 角色 | 默认问题 | 默认产出 |
|------|----------|----------|
| 程序员 | 怎么实现？ | 代码 |
| FDE | 业务里哪一步值得上 AI？边界在哪？怎么证明有效？ | 问题定义 → 流程 → Agent 规格 → 评测 → 再实现 |

五项核心能力（缺一不可）：

1. **理解业务** — 先问「解决什么问题」，不是「做什么功能」
2. **拆解流程** — Input → Process → Output，逐步可观察
3. **找 AI 价值点** — Prompt / Automation / Agent / 不上 AI
4. **设计 Agent 边界** — Goal / Responsibility / Tools / Failure / Human gate
5. **建立反馈系统** — 执行 → 数据 → 分析 → 反馈 → 优化

禁止路径：`需求 → AI 写代码`  
正确路径：与上方关卡一致。上一层未填完，下一层不允许开始。

---

## B2. Problem Discovery

> 产出：`PROJECT_BRIEF.md`  
> 答不出 = 项目未启动。

### 用户是谁？

拒绝「所有用户 / 所有人 / 企业客户」。锁定 **Primary User**。

```
Primary User:
  角色：
  场景：
  决策权：能拍板 / 只能提议 / 只执行
  成功时他得到什么：
```

### 用户的问题是什么？

| | 错误 | 正确 |
|---|------|------|
| 表述 | 我要做销售 Agent | 销售每天花 3 小时整理客户信息 |
| 类型 | Solution 伪装成需求 | 可观察的 Problem |

检查：句中有「Agent / App / 平台 / 自动化」→ 可能是 Solution，继续追问痛苦。

### 当前解决方式

禁止「目前没有流程」一句带过。

| 维度 | 要写什么 |
|------|----------|
| 人工流程 | 谁、顺序、材料 |
| 工具 | Excel / 聊天 / CRM / 脚本 / 无 |
| 时间成本 | 单次多久、频率 |
| 缺陷 | 慢、错、不可复制、依赖某人、无法规模化 |

### 问题优先级（1–5）

| 维度 | 含义 | 权重 |
|------|------|------|
| 频率 | 多常发生 | 主 |
| 成本 | 时间 / 金钱 / 错误代价 | 主 |
| 商业价值 | 对收入 / 效率 / 风险的影响 | 主 |
| AI 适配度 | 是否重复、可数据化、可验证 | **参考项，不参与主评分** |

- 频率与成本都低 → 不做
- 只保留 **Top 1 Problem** 进入下一关
- AI 适配度低 **不是**不做的理由，只说明这题该用别的解法

> **旧版问题：** AI 适配度曾是四个主评分维度之一，规则是「≤2 → 本轮不做 AI」。
> 这会把人推向「怎么用上 AI」，而不是「这件事该怎么做」。先判值不值得做，再挑解法。

---

## B2.5 外部约束（谁能单方面让我失败）

> 产出：`PROJECT_BRIEF.md` → External Constraints；决定启用哪些插件

Discovery 只问用户和问题是不够的——那全是内部视角。任何交付给外界的东西，
都有一个你控制不了、却能让项目归零的第三方。

必答一问：**谁能单方面让这个项目失败？**

| 类型 | 例子 | 失败长什么样 |
|------|------|--------------|
| 平台 | 电商、内容社区、应用商店 | 下架、限权、封号 |
| 监管 / 法律 | 行业许可、内容合规、隐私 | 罚款、勒令停止 |
| 渠道 | 支付、物流、发行 | 收不到钱、发不出货 |
| 依赖方 | 某个 API、某个供应商、搜索引擎 | 涨价、限流、改接口、掉排名 |
| 你自己 | 时间、精力、账号信用 | 做不下去、资源耗尽 |

对每个答案追问三件事：

```
1. 它的规则写在哪？（拿到原文，不靠猜）
2. 违反了会怎样？可逆吗？
3. 这条约束现在是 L1 / L2 / L3？（不可逆 → 必须 L1，见 ENFORCEMENT.md）
```

答案决定启用哪些插件。**没有外部约束方的项目极少；答「没有」通常是没想。**

---

## B3. Workflow Analysis

> 产出：`USER_WORKFLOW.md`

任何业务拆成 `Input → Process → Output`，按 Step 1…N，每步只干一件事。

| 类型 | 定义 | 默认策略 |
|------|------|----------|
| **Repetitive** | 规则清晰、重复执行 | Automation |
| **Judgment** | 需要判断、有灰色地带 | AI 辅助 + 人工决策 |
| **Creative** | 生成、构思、表达 | AI 协作（人定方向） |
| **High Risk** | 钱、合规、对外承诺、不可逆 | **必须 Human Approval** |

口诀：

```
能写成 if/else 且稳定     → Repetitive → Automation
需要「看情况」但不致命   → Judgment  → AI + Human
产出是草稿/创意          → Creative  → AI 协作
错了代价大 / 不可逆      → High Risk → Human gate，AI 最多提案
```

禁止把整条链路标成「全是 Agent」。必须逐步分类。

---

## B4. Solution Shape（用什么形态解）

先选**交付形态**，再谈要不要 AI。绝大多数项目的答案不是 Agent。

| 形态 | 交付物 | 典型 | 启用插件 |
|------|--------|------|----------|
| **内容 / 信息** | 文章、资料包、课程、模板 | 提示词包、指南 | — |
| **网站 / 页面** | 可访问的站点 | 个人站、品牌站、落地页 | `WEBSITE_SPEC.md` |
| **工具 / 脚本** | 能跑的程序 | CLI、小工具、插件 | — |
| **自动化** | 无人值守的流程 | 定时抓取、批处理 | `AGENT_SPEC.md` |
| **Agent** | 有目标、会选路径的系统 | 多步 + 工具 + 状态 | `AGENT_SPEC.md` |
| **服务 / 人工** | 你亲自交付 | 咨询、代做、社群 | — |

选完形态，再决定这个形态**内部**哪些步骤用 AI。AI 是步骤级的选择，不是项目级的定性。

### 步骤级：Prompt / Automation / Agent

对每个高价值步骤，默认选最简：

| 模式 | 是什么 | 何时用 | 何时不用 |
|------|--------|--------|----------|
| **Prompt** | 人主动触发的一次性请求 | 单次生成/改写/分类；无状态；无工具链 | 多步状态、调系统、长期目标 |
| **Automation** | 输入/规则/输出都固定 | 规则稳定、可无人值守 | 需要语义理解或柔性判断 |
| **Agent** | 目标明确、路径不固定；可选用工具、判断、调整 | 多步目标、要选工具、有中间状态 | 见下方「何时不用」 |

决策顺序（强制）：

```
不用 AI 能做？   → 不用
能 Automation？ → Automation
能单次 Prompt？ → Prompt
必须多步 + 工具 + 状态？ → 再上 Agent
```

出现任一条，**先不要 Agent**：

1. 单次 Prompt 就能交付可接受结果
2. 规则引擎 / 脚本能稳定跑通
3. 没有可调用工具，Agent 只能「聊天」
4. 成功标准说不清，无法 Evaluation
5. 全链路都是 High Risk → 做成「人驱动 checklist + AI 草稿」即可
6. 为了「看起来智能」而套 Agent 外壳

---

## B5. Agent 设计（条件插件）

> 产出：`AGENT_SPEC.md`  
> **仅当 Solution Shape 含 Agent 或 Automation 时才填。** 其它形态直接跳过本节，
> 改填对应插件（网站 → `WEBSITE_SPEC.md`）。  
> 启用后：缺一项 = 规格未完成 = 禁止实现。

| 字段 | 必须回答 |
|------|----------|
| **Goal** | 成功时世界变成什么样？（一句话，可验证） |
| **Responsibility** | 只负责什么？明确「不负责」 |
| **Input** | 对象、字段、来源、前置条件 |
| **Output** | 对象、字段、格式、下游谁用 |
| **Tools** | 可调用工具清单（无工具则解释为何还是 Agent） |
| **Knowledge** | 文档、规则、示例、禁忌 |
| **Boundary** | 不能做什么；越界如何停/升级给人 |
| **Evaluation Metric** | 如何打分/抽检 |
| **Failure Case** | 至少 3 个失败场景 + 应对 |

最小合格示例：

```
Agent: ResearchDraftAgent
Goal: 在 5 分钟内产出可评审的竞品摘要草稿
Responsibility: 检索与摘要；不负责最终对外发布
Input: 竞品名 + 关注维度列表
Output: markdown 摘要 + 来源链接列表
Tools: web_search, fetch_url
Knowledge: 公司竞品分析模板
Boundary: 不编造无来源数据；置信度低则标记 [uncertain]
Evaluation Metric: 来源可点击率 ≥ 90%；关键遗漏 ≤ 1（人工抽检）
Failure Case:
  - 搜索无结果 → 返回「信息不足」并列出已尝试 query
  - 页面打不开 → 跳过并记录
  - 多来源冲突 → 并列展示，不擅自裁决
```

---

## B6. Multi-Agent

不要因为复杂就拆。仅当满足 **至少两条**：

1. **不同目标** — 成功定义不同（如：市场发现机会 vs 运营提升转化）
2. **不同工具** — 工具集基本不重叠（如：数据库 vs 平台接口）
3. **不同评价标准** — 度量不同（如：点击率 vs 成交率）
4. **不同领域知识** — 知识库 / 规则集不同

禁止：为架构图好看而拆；「一步一个 Agent」（那是函数）；拆完仍共享同一模糊 Goal。

默认：先 1 个 Agent 跑通闭环 → 度量卡在哪 → 再按目标/工具/评价/知识拆。

---

## B7. Orchestrator

负责理解目标、拆任务、调度 Agent、管理状态、检查结果。是「项目经理」，不是「最强员工」。

**负责：** 意图 → 可执行目标；子任务；选谁做；状态与阻塞；对照 Evaluation。  
**不负责：** 专业执行细节；替人做战略与价值判断。

| 检查 | 合格标准 |
|------|----------|
| 单点协调 | 只有一个 Orchestrator 拥有全局状态 |
| 可替换执行者 | 换掉某个 Worker，协议不变 |
| 可中断 | 任意步可暂停并交给 Human |
| 可回放 | 状态与产物可追溯 |

---

## B8. Human + AI 分工

写进 `AGENT_SPEC.md` Boundary，并在 `EVALUATION.md` 列人工闸门。

| AI 负责 | 人负责 |
|---------|--------|
| 信息收集、数据分析 | 战略方向、商业判断 |
| 方案生成、边界内重复执行 | 最终选择、高风险决策 |

闸门：

```
High Risk  → 默认 Human Approval，AI 只出提案
Judgment   → AI 给选项 + 理由，人选定
Repetitive → 可无人值守，但要有失败告警
Creative   → AI 出草稿，人定调性与取舍
```

---

## B9. Evaluation Loop

> 产出：`EVALUATION.md`

```
执行 → 数据 → 分析 → 反馈 → 优化 → 再次执行
```

没有反馈：只是自动化。有反馈：才接近智能系统。

| 组件 | 最低要求 |
|------|----------|
| 执行 | 可重复跑的任务定义 |
| 数据 | 输入、输出、工具调用、耗时、人工判定（若有） |
| 分析 | 成功率、失败类型分布、人工修改率 |
| 反馈 | 失败进 case 库；规则/Prompt/工具缺口进 backlog |
| 优化 | 每轮只改一个主因假设，改完复测同一批样例 |

差：`体验更好`、`更智能`  
好：`人工修改率 < 20%`、`端到端完成率 ≥ 80%`、`高风险误放行 = 0`

```
没有 Evaluation Metric → 禁止 Implementation
没有失败用例 → 禁止 Implementation
```

---

## B10. Operating + Enforcement（立项之后才是产品）

> 产出持续写入：`PROJECT_STATE.md` Incident / Constraint / Dead-end Log  
> 强制力定义：`ENFORCEMENT.md`

Implementation 不是终点。产品要稳定，绝大部分时间在 Operating：

```
事故 / 死胡同
  → 记 Incident 或 Constraint / Dead-end
  → 回写 AGENT_SPEC Failure Case（取代纸上假设）
  → 判定强制力档位（不可逆不得停留在 L3）
  → 做闸（脚本 / hook / 物证）并跑回归
  → 工件从 Provisional 升 Verified
```

三条硬规则：

1. **写进 md ≠ 写进系统。** L3 文字规则随任务长度衰减；不可逆风险必须 L1/L2。
2. **「不阻塞 MVP」≠「可以不做」。** Gaps 必须同时看可逆性。
3. **会话没有出口协议 = 知识不会回流。** 结束前必须勾 Session Exit Checklist。

平台风控类项目启用可选插件 `PLATFORM_RULES.md`；不涉及则不启。

---

## 关卡检查表（复制到 PROJECT_STATE.md）

```
[ ] Problem Discovery 完成 → PROJECT_BRIEF.md
[ ] Workflow Analysis 完成 → USER_WORKFLOW.md
[ ] Opportunity / 步骤分类完成 → USER_WORKFLOW.md
[ ] Solution Decision 完成（Prompt / Automation / Agent）
[ ] Agent Spec 完成（含 Boundary / Failure / Metric）→ AGENT_SPEC.md
[ ] Tool Mapping 完成（含 Enforcement Level + 可逆性）→ TOOL_MAPPING.md
[ ] Evaluation 完成 → EVALUATION.md
[ ] Human gates 明确
[ ] 不可逆风险均已升到 L1/L2（见 ENFORCEMENT.md）
[ ] 以上全部勾选后 → 才允许 Implementation
[ ] 首枪闭环后 → Operating；Failure Case 回写；工件升 Verified
```

## 文件地图

| 关卡 | 文件 |
|------|------|
| Problem | `PROJECT_BRIEF.md` |
| Workflow + Opportunity | `USER_WORKFLOW.md` |
| Agent + Orchestrator + Boundary | `AGENT_SPEC.md` |
| Tool | `TOOL_MAPPING.md` |
| Evaluation | `EVALUATION.md` |
| 进度与门禁 + 回流 | `PROJECT_STATE.md` |
| 强制力 / 回流协议 | `ENFORCEMENT.md` |
| 平台约束（可选插件） | `PLATFORM_RULES.md` |

Agent 行为规则见：`AI_PRODUCT_SKILL.md`。
