# FDE Project Registry

> 哪些项目已按 `AI_FDE_PRINCIPLES.md` 走过关卡。  
> 新项目启动、或现有项目回补完成后，更新本表。

**最高优先级总入口：** [`GLOBAL_CHAIN.md`](./GLOBAL_CHAIN.md)  
标准文档：[`AI_FDE_PRINCIPLES.md`](./AI_FDE_PRINCIPLES.md)  
工件模板：[`PROJECT_TEMPLATE/`](./PROJECT_TEMPLATE/) · 机读闸：[`GATE_ROOTS.json`](./GATE_ROOTS.json)

---

## 状态说明

| 状态 | 含义 |
|------|------|
| `Not started` | 尚未按 FDE 走 |
| `Discovery` | 在填 Brief / Workflow |
| `Architecture` | Agent Spec 中 |
| `Design` | Tool + Evaluation 中 |
| `Implementation Ready` | 门禁全绿，可写代码 |
| `Implementation` | 按规格实跑中 |
| `Operating` | 至少一次闭环；重心在回流事故、升强制力档位、盯指标 |
| `SPIKE` | 显式跳过（非生产） |

---

## 新项目（启动即登记）

| 项目 | 路径 / 仓库 | FDE 文档目录 | 状态 | 上次更新 | 备注 |
|------|-------------|--------------|------|----------|------|
| 美国宠物玩具 DTC 独立站 | `/Users/wangdingwen/海外电商` | `docs/fde/` | **Discovery** | 2026-08-11 | 主体=香港公司。External Constraints 已完成：美国 de minimis 全面取消（中港 2025-05-02 / 全球 2025-08-29）定 L1，1688 直邮低客单玩具模型被已有证据打脸（H1）。阻断项：Goal 无可测结果、Primary User 停在「猫狗都有」、Resource Box 空。GATE `allow_implementation=false`，建站不放行 |

---

## 现有项目回补（待你逐个走）

把已有产品/Agent/自动化项目列在这里，按 `AI_FDE_PRINCIPLES.md` Part B 重走一遍。

| 项目 | 路径 / 仓库 | FDE 文档目录 | 状态 | 上次更新 | 备注 |
|------|-------------|--------------|------|----------|------|
| 闲鱼 / XianYu Market | `/Users/wangdingwen/闲鱼`（Add-Miles/xianyu-market-desk） | `docs/fde/` | **Operating** | 2026-08-10 | I01 封号回流 → PLATFORM_RULES + L1 publish-guard hook；限权至 08-17；文案 v2 待解限 |
| simplify-net-redesign（品牌站） | 本仓库 | | Not started | | 站点改版；启用 `WEBSITE_SPEC.md` 插件 |
| mileswang.world（个人站） | 线上，本机未找到仓库 | `~/mileswang-world/docs/fde/` | **Discovery** | 2026-08-11 | WEBSITE_SPEC 已填。最大问题不是技术：目的之一「内容/知识库沉淀」在站上无落点；主 CTA 三个并列待拍板。技术项按 bio-link 入口重排，preload 升第一、SEO 降末位。本次验证给模板回补 5 项缺陷（含前置门禁、访问环境） |
| listing-workbench | `listing-workbench/` | | Not started | | Amazon listing 工具 |
| deploy-flashlaunch | `deploy-flashlaunch/` | | Not started | | 部署包 |
| mileswang-skill | `_mileswang-skill/` | | Not started | | Skill 包本身 |

> 回补顺序建议：你当前最想厘清问题定义的项目优先，不必按表从上到下。

---

## 回补最小动作

对每一个现有项目：

1. 复制 `PROJECT_TEMPLATE/` → 该项目 `docs/fde/`
2. 按 Part B 关卡填空（允许先标「已知 / 未知」）
3. 未知项进 `PROJECT_STATE.md` Open Questions，不假装已过关
4. 本表状态从 `Not started` 推进到实际阶段
5. 未过 Evaluation 前：新功能仍按门禁，禁止无规格扩 scope
