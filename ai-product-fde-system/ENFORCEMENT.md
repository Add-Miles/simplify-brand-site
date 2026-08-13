# Enforcement — 规则怎么才算写进了系统

> 写于 2026-08-10，起因：闲鱼项目因文案含 ChatGPT 被删商品、账号限权 7 天。
> 当时「违禁词检查」已写在 `keyword-slang.md`，开头却写着「本文件不参与执行」；
> TOOL_MAPPING 的 Gaps 表把它标成「不阻塞 MVP」。文字规则存在，执行率是零。

## 核心论断

**写进 md ≠ 写进系统。**

规则要生效，必须在 Agent 的必经之路上，而不是在一个它需要主动想起来去开的文件里。
强制力分三档，可靠性差一个数量级：

| 档 | 形式 | 可靠性 | 例子 |
|----|------|--------|------|
| **L1** | 代码闸：非零退出码 / hook deny / failClosed | 不可协商 | `check_compliance.py`、`~/.cursor/hooks/publish-guard.py` |
| **L2** | 物证闸：必须产出一个具体工件才能进下一步 | 高，可被跳过 | 「发布前必须有合规扫描报告落盘」 |
| **L3** | 文字规则：md / alwaysApply rule / 口头约定 | **随任务长度衰减** | `keyword-slang.md`、`github-skill-first.mdc` |

L3 的失败率不是常数。任务越长、上下文越满，早期约束被稀释得越厉害。
产品全是长任务——所以「写进 md」对短任务够用，对长任务必然漏。

## 不可逆风险规则（硬）

下列风险**不允许停留在 L3**：

- 账号封禁 / 平台处罚
- 花钱（付费 API、投放、采购）
- 对外承诺（发布、签约、公开声明）
- 不可逆删除（账号、数据、在架商品）
- 法律与合规

判定方法：问「做错了能不能撤回」。不能 → 必须升到 L1 或至少 L2。

`TOOL_MAPPING` 的 Gaps 表「是否阻塞 MVP」只问了可延后性，没问可逆性。
风险词扫描被标成 `No`，在那个维度上没错——它确实不阻塞上架。
但它阻塞的是账号存活。**缺的维度是可逆性：可逆的可以延后，不可逆的必须前置。**

## 强制力如何升档

```
L3（文字）
  ↓ 加「必须产出物证」
L2（物证）
  ↓ 把检查做成脚本，挂到执行路径上（publish 前置 / beforeShellExecution hook）
L1（代码闸）
```

升档时必须回答三件事：

1. **触发器是什么？** 不是「属于哪个主题」，而是「在哪个动作之前触发」
2. **失败时发生什么？** deny / 非零退出 / 要求人确认 —— 不能是「提醒一下」
3. **谁能绕过？** L1 默认无人能绕；若必须留后门，后门本身要有人闸

## 失效机制二：可机检项的挤出效应

> 记于 2026-08-11。与「L3 衰减」是**不同**的机制，对策也不同。

L3 衰减是**忘**：规则太软，上下文一长就漏。
挤出效应是**被替代**：能自动验证的任务会把需要判断的任务顶掉。

原因：可机检项有即时反馈、有明确产出、看起来像进展。
需要判断的项要停下来想、常常还要去问人，没有即时反馈。
两者摆在同一份文档里竞争注意力时，前者必胜。

**实例：** `WEBSITE_SPEC.md` 首次使用当天，执行者直接跑了第 6–10 节
（性能 / SEO / 404），产出四条可 `curl` 验证的缺陷，
却完全跳过第 1 节「这个站的目标与主 CTA」——而那才是决定前四条优先级的东西。
文档里两部分都写了，但只有技术那半被执行。

**对策：前置门禁（Prerequisite Gate）**

把判断项设为机检项的前置条件，并写明「顺序不可颠倒」：

```
[ ] 判断项 1（目的是什么）
[ ] 判断项 2（成功长什么样）
      ↓ 未完成则禁止进入
[ ] 机检项（性能 / SEO / 404 / 构建…）
```

判定方法：文档里任何一段**不需要读上文就能独立执行完**的技术清单，
都要问一句「它的前提问题是什么」，并把那个前提设成闸。

**推论：** 一份好文档不是「写全了」，而是**难做的部分拦得住人**。
写全了但可以跳着做，等于只写了容易的那半。

文档按主题归档（BRIEF / WORKFLOW / EVALUATION）是给人读的。
Agent 犯错时不在想主题，它在做动作。发布那一秒，它没有理由去开
「扫榜用」的 `keyword-slang.md`——归档位置跟动作没有任何连线。

每条规则必须写清：

```
Trigger:  <在哪个动作之前>
Level:    L1 / L2 / L3
Artifact: <L2 需要的物证 / L1 的脚本路径>
Fail:     deny | exit N | ask-human
```

主题归档可以保留，但触发器才是执行入口。

## 回流协议（写规则的真正难点）

立项时的 Failure Case 是纸上想的。实跑撞到的才是真的。
**没有回流 = 系统只会立项，不会变稳。**

每次事故或死胡同之后，必须做完这四步才算结束：

1. **记 Incident / Constraint**（发生了什么、外部依赖真实行为是什么）
2. **回写 Failure Case**（进 AGENT_SPEC，取代纸上的假设）
3. **判定强制力档位**（不可逆 → 升 L1；可逆但贵 → L2；便宜 → L3 可留）
4. **做闸**（脚本 / hook / 物证要求），并跑一条回归证明它挡住了原事故

「记了」不等于「修了」。Incident Log  alone 只是墓地。

## 会话协议

### 入口（sessionStart / 人工）

1. `python3 ai-product-fde-system/tools/feedback_log.py open`（全局未关闭教训）
2. 读 `GLOBAL_CHAIN.md` + 项目 `PROJECT_STATE.md`
3. 读当前阶段对应工件 + `docs/fde/GATE.json`
4. 若项目启用了平台插件 → 读 `PLATFORM_RULES.md` + 规则表

### 出口（sessionEnd / 人工）—— 之前完全缺失

会话结束前必须回答：

```
[ ] 本会话撞到的失败/死胡同，已写入 Incident 或 Constraint Log？
[ ] 相关 Failure Case 已回写 AGENT_SPEC？
[ ] 新的不可逆风险，已判定强制力档位（不得停留在 L3）？
[ ] Decision Log 有新增决策？
[ ] Session Handoff 已更新（Done / Facts / Assumptions / Blocked / Next）？
[ ] 反复错 / 用户不满 / 假完成 → 已写入 FEEDBACK_LOG.jsonl？
[ ] 声称「完成」前已 selfcheck（物证路径 + 模板vs项目 说清）？
```

任意一项未勾，会话不算结束。Agent 不得用「下次再说」收尾。  
全局反馈协议全文：`FEEDBACK_LOOP.md`。

**实话：** `stop` hook 只能提醒，**不能阻止会话关闭**；账本靠出口纪律 + 开场注入 open 条，不是测谎仪。

## Locked 的两种语义（必须拆开）

| 状态 | 含义 | 何时用 |
|------|------|--------|
| **Provisional** | 写完了，结构齐全，可按此开工 | Discovery / Design 结束 |
| **Verified** | 至少跑过一次完整闭环，Failure Case 有实跑结果 | 首枪成功或事故回流后 |

现在的 `Locked` 同时表示这两件事，导致纸上的东西被当成验证过的。
模板里用 `Provisional` / `Verified` 取代模糊的 `Locked`。
`Locked` 仅保留给 BRIEF 这类「人明确签字不再改范围」的文件。

## 本系统的 L1 样板（已落地）

### A. FDE 关卡硬闸（2026-08-11 · 全局）

```
总入口：ai-product-fde-system/GLOBAL_CHAIN.md

~/.cursor/hooks.json
  ├── sessionStart  → python3 ./hooks/fde-gate.py
  ├── preToolUse    → python3 ./hooks/fde-gate.py (Write|StrReplace|…) failClosed
  └── beforeShellExecution → publish-guard.py

机读开关：<project>/docs/fde/GATE.json
校验：ai-product-fde-system/tools/check_fde_gate.py
强制根：ai-product-fde-system/GATE_ROOTS.json
全局 Rule：~/.cursor/rules/fde-global-mandatory.mdc (alwaysApply)

未放行时：业务 Write → deny；仅 docs/fde/** 与 FDE 元系统可写。
放行：allow_implementation=true | stage∈Ready/Implementation/Operating | spike=true
```

回归：`ai-product-fde-system/tests/test_fde_gate.py`

### B. 闲鱼发布护栏

```
~/.cursor/hooks.json
  └── beforeShellExecution → python3 ./hooks/publish-guard.py (failClosed)
        ├── 限权期内 → deny
        ├── 命令文本含 block 违禁词 → deny
        ├── 裸 goofish item publish（绕过内联合规闸）→ deny
        ├── 距上次发布 < 10 分钟 → deny
        └── 规则表缺失 → deny（fail closed）
```

回归：`闲鱼/tests/test_publish_guard.py`（八道场景，含 fail-closed）。

这就是「写进系统」的样子：Agent 想跳过关卡写业务代码 / 想违规发布，都被拦下，不依赖它记得去读 md。

## 什么时候用 hook，什么时候用脚本前置

| 场景 | 选型 |
|------|------|
| 约束跨多个 workspace / 命令入口不唯一 | **user hook**（`~/.cursor/hooks`） |
| 约束只属于一个项目、且只有一个入口脚本 | **脚本内前置闸**即可 |
| 两者都要 | hook 做外层，脚本做内层；双闸不怕 |

不可逆风险优先 hook：入口越多，脚本前置越容易被绕过。
