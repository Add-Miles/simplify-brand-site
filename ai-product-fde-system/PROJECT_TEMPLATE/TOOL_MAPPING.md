# Tool Mapping

> FDE 关卡：Tool  
> 状态：`[ ] Draft` / `[ ] Review` / `[ ] Provisional` / `[ ] Verified`

---

## Meta

| 字段 | 内容 |
|------|------|
| Project Name | |
| Last Updated | |

---

## Principle

```
Agent 没有工具 = 多半不该是 Agent（退回 Prompt / 人工流程）
先映射已有工具，再提新建；每个工具写清权限与失败行为
不可逆风险的工具必须标 Enforcement Level，且不得停留在 L3
（强制力定义见 ai-product-fde-system/ENFORCEMENT.md）
```

---

## Tool Inventory

| Tool ID | Name | Owner Capability | Purpose | Input | Output | Auth | Failure Behavior | Enforcement | Status |
|---------|------|------------------|---------|-------|--------|------|------------------|-------------|--------|
| T01 | | | | | | | retry / skip / escalate / deny | L1 / L2 / L3 | Existing / Build / Buy |
| T02 | | | | | | | | | |
| T03 | | | | | | | | | |

**Enforcement 列**：这个工具本身是闸（L1），还是只产生物证（L2），还是文字约定（L3）。  
做「发布 / 付钱 / 对外」的工具，Enforcement 必须是 L1 或调用方有 L1 前置闸。

---

## Gaps

缺什么工具会卡住闭环？**两维判定，不可只看 MVP。**

| Gap | 阻塞哪个 Goal | 临时替代 | 阻塞 MVP？ | **可逆？** | 处置 |
|-----|---------------|----------|-----------|-----------|------|
| | | | Yes / No | Yes / No | 阻塞 MVP → 必须做；不可逆 → **即使不阻塞 MVP 也必须做**（升 L1/L2） |

### 可逆性判定（抄自 ENFORCEMENT）

做错了能不能撤回？

- 不能（封号、花钱、对外承诺、不可逆删除）→ **不可逆** → 不得标「延后」
- 能（慢一点、体验差一点、多一步人工）→ 可逆 → 可按 MVP 优先级延后

**反面教材（2026-08-10）：**「描述风险词扫描脚本」被标「不阻塞 MVP → No」，
结果上架后账号被封。不可逆风险被当成可延后优化，是结构错误，不是执行疏忽。

---

## Non-Tools（明确不做）

| 曾考虑的能力 | 不做原因 | 替代方案 |
|--------------|----------|----------|
| | | |

---

## Mapping Checklist

- [ ] 每个 Capability 的 Tools 字段都能在本表找到 ID
- [ ] 每个工具有失败行为
- [ ] 每个涉及发布/付钱/对外的工具有 Enforcement = L1（或调用方有 L1 前置闸）
- [ ] Gaps 表的「可逆？」列已填；所有「不可逆」项已处置或升档，无「延后」
- [ ] MVP 阻塞型 Gap 已处理或明确延后（且可逆）
- [ ] 可进入 Evaluation / Implementation
