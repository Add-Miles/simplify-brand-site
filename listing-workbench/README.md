# listing-workbench

Amazon **2026-07-27** 标题新规批量作业台 — **MVP 第一步**：表头映射 + 体检 + 硬门禁。  
无 UI、不接店铺、不调 ASIN API。规则来自 [`amazon-title-optimizer`](https://github.com/tripleyak/amazon-title-optimizer) / [`amazon-listing-doctor`](https://github.com/buluslan/amazon-listing-doctor) 思路。

规格见：[`../docs/amazon-listing-batch-workbench-mvp.md`](../docs/amazon-listing-batch-workbench-mvp.md)

## 命令

```bash
cd listing-workbench

# 表头映射
node bin/workbench.mjs map fixtures/sample-catalog.csv

# 体检：谁要改写 / 已合规 / 媒体豁免
node bin/workbench.mjs audit fixtures/sample-catalog.csv --out out/audit

# 门禁：校验拟发布标题
node bin/workbench.mjs gate fixtures/sample-gate-rows.json --out out/gate

# 改写引擎（确定性 MVP，不调 LLM）+ 门禁
node bin/workbench.mjs rewrite fixtures/sample-catalog.csv --out out/rewrite

# 一条龙：摄入 → 体检 → 改写 → 导出 results.csv
node bin/workbench.mjs pipeline fixtures/sample-catalog.csv --out out/pipeline
```

退出码：`0` 全过且可自动通过 · `2` 有门禁失败或需人审 · `1` 用法/解析错误。

导出文件：
- `results.csv` — 全量结果（回传友好列）
- `results-approved.csv` — 门禁通过且 auto_approved
- `results-needs-review.csv` — 人审例外

## 目录

```
config/ruleset-2026-07-27.json   # 规则包版本
config/header-aliases.json       # CLR/常见列名别名
src/header-map.js                # 表头归一化映射
src/ingest.js                    # CSV 摄入
src/audit.js                     # 超限/豁免决策
src/gate.js                      # 确定性门禁
src/rewrite.js                   # 确定性改写引擎（标题≤75 + Highlights）
bin/workbench.mjs                # CLI
fixtures/                        # 样例
```

## 下一步

- 人审例外队列（CLI 标注已有 `needs_review`；可加 approve 命令）
- 可选 LLM 改写后端（替换/增强 `rewrite.js`，门禁不变）
- xlsx 摄入、分批 200 行队列
- （V2）Chrome 插件单页改写