# Feedback Index（自动生成 · 勿手改）

源：`FEEDBACK_LOG.jsonl` · 更新：2026-08-11

## Open（开场必读）

| ID | count | type | symptom | enforcement | fix_status |
|----|-------|------|---------|--------------|------------|
| FB001 | 3 | overclaim | 用户再次要求实话实说/自查；本会话建立反馈环时须避免把账本写成已自动防撒谎 | L2 | ruled |
| FB002 | 3 | repeat_error | 用户追问：做产品时应详细分析目的；目的只说清一半（缺主CTA/知识库是否进站）时不得当Discovery完成 | L2 | ruled |
| FB003 | 3 | repeat_error | 登录/搜数反复弹窗、多开浏览器、未持久化仍声称已登录 | L3 | ruled |
| FB007 | 2 | user_dissatisfaction | 用户要求反馈机制+自查实话实说 | L2 | gated |
| FB005 | 1 | user_dissatisfaction | Kill Criteria写成截止日期，不检验产品有没有用 | L3 | ruled |
| FB009 | 1 | user_dissatisfaction | 用户问FDE有没有强制执行时，未开场直说「没有」，绕一圈后被追问才说没有 | L3 | ruled |
| FB010 | 1 | repeat_error | 用户在调全局FDE/Cursor强制链路时，Agent扯到mileswang.world目的/主CTA，造成混淆 | L3 | ruled |
| FB011 | 1 | overclaim | 用户已要求FDE覆盖整个Cursor、凡产品必走；被问是否执行时实际未强制，且未当场按FDE跑元任务本身 | L1 | gated |
| FB013 | 1 | overclaim | 日本差评几页就收敛狗耐咬并倾向拍板，用户指出不完整太快、未答别人为何早赚完 | AGENTS.md 复盘 + PROJECT_BRIEF 撤回过早收敛 | documented |
| FB014 | 1 | lesson | Agent用搜索引擎做多平台市场调研并倾向定切口；用户指出目的搞偏：市场调研不是自动化该做的事 | AGENTS.md 角色边界+复盘沉淀; 禁止再开多平台差评代调研 | enforced |

## Closed

- **FB004** (verified/L1): 不可逆风险必须L1/L2；PLATFORM_RULES插件。
- **FB006** (gated/L1): 关卡要机读GATE+hook；问强制与否时先跑回归再回答。
- **FB008** (gated/L1): stop 只回 {}；Exit 靠规则+开场 open+收尾自觉，不靠 followup 拉起
- **FB012** (ruled/L3): 顺序：扫→告诉用户→写AGENTS§复盘沉淀+FEEDBACK_LOG；禁止静默改文档
