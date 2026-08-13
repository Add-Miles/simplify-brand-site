# MVP Spec · Amazon 新规 Listing 批量改写作业台

> 形态：网站作业台（表进表出）  
> 范围：按 2026-07-27 新规改写现有 Listing（主：标题；次：Item Highlights；可选：五点）  
> 不做：店铺授权、回写 Seller Central、对话选品、UI 实现  
> Skill 依赖：`amazon-title-optimizer`（改写+门禁）· `amazon-listing-doctor`（体检）· `amazon-catalog-cli`（超限筛查，可选）

---

## 1. 用户路径（定稿）

```
导出 CLR / 自有 CSV
  → 上传
  → 体检（谁要改 / 豁免 / 缺字段）
  → 批量改写（分批）
  → 硬门禁（不过不放行）
  → 人审例外
  → 下载结果表 → 用户自行回传后台
```

---

## 2. 上传表（Input）

编码：UTF-8。格式：`.csv` / `.xlsx`。  
表头支持别名映射（Seller Central CLR 常见列名可映射到标准字段）。

### 2.1 必填

| 标准字段 | 类型 | 说明 |
|---|---|---|
| `row_id` | string | 行稳定 ID；无则系统生成（建议用 SKU 或 ASIN） |
| `title` | string | 当前标题 |

### 2.2 强烈建议（影响改写质量 / 门禁）

| 标准字段 | 类型 | 说明 |
|---|---|---|
| `sku` | string | 卖家 SKU |
| `asin` | string | 可选；仅作关联，不强制调 API |
| `brand` | string | 标题必留品牌 |
| `marketplace` | enum | 默认 `US`；影响语言/规则覆盖 |
| `category` | string | 用于媒体类目 75 字豁免判断 |
| `item_highlights` | string | 现有亮点（可空） |
| `bullets` | string | 五点；可用 ` \| ` 或换行分隔 |
| `protected_terms` | string | 空格分隔；永不丢的词（品牌外） |

### 2.3 可选

| 标准字段 | 说明 |
|---|---|
| `description` | 描述（MVP 可不改写，仅作上下文） |
| `backend_search_terms` | 后台词（MVP 可不改写） |
| `parent_sku` / `variation_theme` | 变体家族一致性 |
| `language` | 默认随站点 |

### 2.4 上传校验

- 无 `title` → 行拒绝，计入 `rejected`
- 重复 `row_id` → 保留首行，其余标 `duplicate`
- 空文件 / 超限（建议单文件 ≤ 5000 行，更大拆批）→ 拒收并提示拆分

---

## 3. 作业状态机

| status | 含义 |
|---|---|
| `queued` | 已接收 |
| `auditing` | 体检中 |
| `rewriting` | 改写中 |
| `validating` | 门禁中 |
| `needs_review` | 进人工例外队列 |
| `approved` | 可导出 |
| `failed` | 失败（可重试） |
| `skipped` | 本已合规或豁免，不改写 |

建议分批：默认 **200 行/批**（可配 100–500）。

---

## 4. 结果表（Output）

下载一份「回传友好」主表 + 一份「审计明细」附表（或同文件多 sheet）。

### 4.1 主表（卖家回传用）

| 字段 | 说明 |
|---|---|
| `row_id` / `sku` / `asin` | 对齐原表 |
| `original_title` | 原文标题 |
| `original_title_chars` | 原字数 |
| `new_title` | 新标题（≤75，门禁通过才非空） |
| `new_title_chars` | 新字数 |
| `new_item_highlights` | 新亮点（聚合字段，≤125） |
| `new_item_highlights_chars` | 亮点字数 |
| `new_bullets` | 可选；未启用则空 |
| `decision` | `rewrite` / `keep` / `exempt` / `rejected` |
| `review_status` | `auto_approved` / `needs_review` / `human_approved` / `human_rejected` |
| `confidence` | `high` / `medium` / `low` |
| `gate_result` | `pass` / `fail` |
| `gate_errors` | 失败原因（分号分隔） |
| `notes` | 给卖家的短说明（如：次要词已下移 Highlights） |

### 4.2 审计附表（对内/对运营）

| 字段 | 说明 |
|---|---|
| `overflow_terms` | 标题溢出、建议下移的词 |
| `deferred_keywords` | 未塞进标题、待 Highlights/后台的词 |
| `compliance_flags` | 原标题违规点 |
| `variant_family_id` | 变体族 ID |
| `variant_consistency` | `ok` / `conflict` |
| `doctor_score_summary` | 可选：改前/改后合规 PASS·FAIL |
| `batch_id` / `model_version` / `ruleset_version` | 溯源 |

---

## 5. 规则层（分析规则怎么落地）

`ruleset_version` 示例：`amazon-title-2026-07-27.v1`

MVP 硬规则（脚本判定，不靠模型目测）：

1. 非媒体类目：`new_title` 字符数 ≤ 75（含空格）  
2. 禁促销措辞 / 主观夸大词（词表可配置）  
3. 禁 ® ™ 及门禁脚本列出的符号  
4. 避免无意义 ALL-CAPS 词堆砌  
5. `brand` 若提供，必须出现在 `new_title`  
6. `protected_terms` 必须保留在标题或 Highlights（策略可配：默认优先标题）  
7. Item Highlights 聚合 ≤ 125  
8. 媒体类目（Books/Music/DVD/Video 等）→ `exempt`，不强制 75  

政策变更 → 只升 `ruleset_version`，不改作业台主流程。

---

## 6. 改写层（按规则改标题/内容）

信息再分配，禁止纯截断：

```
原标题
  → new_title：品牌 + 主意图 + 关键规格（≤75）
  → new_item_highlights：次要卖点 / 场景（≤125）
  → new_bullets（可选）：细节与顾虑
```

每行输出至少 1 个候选；MVP 可只保留门禁通过的最佳 1 条，其余进 `candidates_json`（内部字段，可不导出）。

---

## 7. 人审例外规则（何时必须人看）

自动进入 `needs_review`（不可 auto_approved）：

| 条件 | 原因 |
|---|---|
| `confidence = low` | 模型自我把握不足 |
| `gate_result = fail` 且重试 ≥2 仍失败 | 需人工改词或放宽 protected |
| 丢弃了任一 `protected_terms` | 业务红线 |
| 变体家族内标题结构冲突 | `variant_consistency = conflict` |
| 原标题含明显合规高风险（绝对化疗效等） | 需人确认删改 |
| 用户标记的品牌/SKU 白名单强制人审 | 账户策略 |

人审动作：

- `human_approved` → 可进导出  
- `human_rejected` → 保留原文或退回重写  
- `edit_then_approve` → 人改 `new_title` / Highlights 后必须再跑门禁  

**默认策略：** high 置信 + 门禁通过 → `auto_approved`（卖家可在设置里改为「全部人审」）。

---

## 8. 批量性能（卖家侧体感）

| 项 | MVP 建议 |
|---|---|
| 单文件 | ≤ 5000 行 |
| 执行分批 | 200 行/批 |
| 并发 | 按模型配额限流；失败行可单行重试 |
| 进度 | 按批更新：已完成 / 待审 / 失败 |
| 导出 | 仅 `approved` + 可选附带 `skipped(keep/exempt)` |

---

## 9. 非目标（防范围膨胀）

- 不授权店铺、不自动写回 Amazon  
- 不做选品/竞品调研对话  
- 不做广告/库存  
- MVP 不强制 ASIN 数据 API（粘贴/导出表即可）  
- 浏览器插件列为 V2 增强（单页就地改），不挡 MVP  

---

## 10. 建议实现顺序

1. Input schema + 表头映射  → **已落地** `listing-workbench/`（`map` / `audit` / `gate` / `rewrite` / `pipeline`）  
2. 体检（超限/豁免/缺字段） → **已落地** `audit`  
3. 接入改写 + validate 门禁 → **已落地** 确定性 `rewrite.js` + `gate.js`（LLM 改写可后置替换）  
4. 结果表导出 → **已落地** `results.csv` / `results-approved.csv` / `results-needs-review.csv`  
5. 人审例外队列 → 状态已标 `needs_review`；approve CLI 下一步  
6. （可选）listing-doctor 改前/改后对比  
7. （V2）Chrome 插件改当前页  

本地运行：

```bash
cd listing-workbench
node bin/workbench.mjs pipeline fixtures/sample-catalog.csv --out out/pipeline
```

---

## 11. 一句话验收标准

卖家上传一份超限标题目录后，能在**不登录 Amazon**的前提下，拿到一份**门禁已通过、例外已隔离、可直接用于后台批量更新**的结果表。
