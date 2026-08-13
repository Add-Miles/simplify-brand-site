# 全局反馈环（跨对话沉淀）

> 项目内 Incident Log 只记「这个项目出事了」。  
> 本文件管的是：**跨项目、跨会话反复出现的问题 / 你反复不满意的点 / Agent 反复犯的错**。  
> 总入口仍是 `GLOBAL_CHAIN.md`；本环是其中一环，不是旁支备忘录。

---

## 实话边界（先读）

| 能做到 | 做不到（不要假装） |
|--------|-------------------|
| 有统一账本 `FEEDBACK_LOG.jsonl`，可追加、可检索、可在开场注入 | **不会自动扫完你所有历史对话**再入库；新条目靠会话出口写入或你点名 |
| 规则 + sessionStart 提醒「先读未关闭条目」 | **不能在你说「再见」时硬锁会话**；`stop` **禁止**再发 `followup_message`（会 stop→再跑→再 stop 死循环），只写 audit log |
| 要求 Agent 收尾自查，禁止「没做说成做了」 | 自查仍是 L3/L2：靠规则 + 物证；说假话没有代码级测谎仪 |
| 同一错误第二次出现 → 必须升档（规则→闸） | 升档动作仍要人/Agent 执行；账本本身不会自动写 hook |

**诚实原则（硬）：**

1. 「做了」= 有物证（文件路径 / GATE 状态 / hook 回归输出）。没有物证 = **没做**。  
2. 改了模板 ≠ 回填了项目。  
3. 写了 md ≠ 挂了闸。  
4. 不确定就说「未验证」，禁止用「应该已经」代替检查。

---

## 触发：什么时候必须记一条

出现任一情况 → 会话结束前写入 `FEEDBACK_LOG.jsonl`（用 `tools/feedback_log.py add`）：

| 类型 | 代号 | 例子 |
|------|------|------|
| 反复出错 | `repeat_error` | 登录弹窗来回开；跳过目的直接跑技术检查 |
| 用户持续不满 | `user_dissatisfaction` | 「你到底有没有执行」「不要说废话」 |
| 同类事故 ≥2 | `recurring_incident` | 违禁词、封号类 |
| 过度承诺 / 假完成 | `overclaim` | 说流程已强制，实际只有文档 |
| 死胡同 | `dead_end` | 某取数路径耗时过长已确认不通 |
| 正向教训 | `lesson` | 某条闸确实挡住了事故 |

**合并规则：** 同一 `fingerprint` 已存在 → `count++`，更新 `last_seen`，不要开新 ID。

---

## 每条记录必填字段

见 `FEEDBACK_LOG.jsonl`；最少：

```
id, fingerprint, type, symptom, root_cause, fix_status,
enforcement (none|L3|L2|L1), evidence, count, open
```

`fix_status`：

- `logged` — 只记了  
- `ruled` — 写进规则/Skill  
- `gated` — 有 L1/L2 闸  
- `verified` — 回归证明挡住了原错  
- `wontfix` — 明确放弃（要写理由）

**未到 `gated` 或 `verified` 的 `open:true` 条目 = 开场必须先读。**

---

## Agent 强制动作

### 开场

```
1. 读项目根 AGENTS.md（含 §复盘沉淀）
2. 跑：python3 ai-product-fde-system/tools/feedback_log.py open
3. 若有 open 条目：动手前声明「本会话要避开：…」
4. 再读 GLOBAL_CHAIN / GATE
```

### 收尾（顺序不可颠倒 — 用户 2026-08-11 定）

```
1. 扫全局：用户指出的错 + 自查错
2. 【先】在回复里告诉用户：犯了什么 / 为何 / 怎么避免
3. 【后】写入并优化项目根 AGENTS.md → §复盘沉淀（规则化、去重）
4. 同步 FEEDBACK_LOG.jsonl（fingerprint 合并）
5. selfcheck；物证不全不得称完成
```

**禁止：** 只改 md/账本却不先向用户复盘。  
**禁止：** 只口头道歉不落 AGENTS.md。

### 自查口令（声称完成前）

```
物证：
- 改了哪些路径？
- GATE / hook / 测试命令输出是什么？
- 项目实例是否回填？（模板-only 必须明说）
若答不全 → 改口为「未完成 / 部分完成」
```

---

## 与项目 Incident 的分工

| | 全局 FEEDBACK_LOG | 项目 Incident Log |
|--|-------------------|-------------------|
| 范围 | 跨项目、行为模式、Agent 习惯 | 单项目事故 |
| 目的 | 少犯同样的错 | 修这个产品 |
| 升档 | 行为闸 / 全局 rule / hook | 项目脚本 / PLATFORM_RULES |

可同时记：项目事故回写项目 STATE，模式化教训再进全局账本。
