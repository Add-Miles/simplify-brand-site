#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ingestCsv } from "../src/ingest.js";
import { auditRows } from "../src/audit.js";
import { validateBatch, validateTitle } from "../src/gate.js";
import { rewriteBatch } from "../src/rewrite.js";
import { loadJson } from "../src/header-map.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const RESULT_COLUMNS = [
  "row_id",
  "sku",
  "asin",
  "original_title",
  "original_title_chars",
  "new_title",
  "new_title_chars",
  "new_item_highlights",
  "new_item_highlights_chars",
  "decision",
  "review_status",
  "confidence",
  "gate_result",
  "gate_errors",
  "gate_warnings",
  "deferred_keywords",
  "notes",
];

function usage() {
  console.log(`listing-workbench — Amazon 2026-07-27 batch workbench (no UI)

Usage:
  node bin/workbench.mjs map <file.csv>
  node bin/workbench.mjs audit <file.csv> [--out dir]
  node bin/workbench.mjs gate <rows.json|file.csv> [--out dir]
  node bin/workbench.mjs rewrite <file.csv> [--out dir]
  node bin/workbench.mjs pipeline <file.csv> [--out dir]

  map       Header mapping report
  audit     Who needs rewrite / keep / exempt
  gate      Compliance gate on proposed titles
  rewrite   Deterministic rewrite + gate (MVP engine)
  pipeline  ingest → audit → rewrite → export results.csv

Exit: 0 all gate-pass · 2 some gate-fail/needs_review · 1 usage error
`);
}

function ensureOut(dir) {
  mkdirSync(dir, { recursive: true });
  return dir;
}

function writeJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function toCsv(rows, columns) {
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [columns.join(",")];
  for (const r of rows) {
    lines.push(columns.map((c) => esc(r[c])).join(","));
  }
  return lines.join("\n") + "\n";
}

function writeResults(dir, rewritten) {
  writeJson(join(dir, "rewrite.json"), rewritten);
  writeFileSync(join(dir, "results.csv"), toCsv(rewritten.results, RESULT_COLUMNS), "utf8");
  const approved = rewritten.results.filter(
    (r) => r.review_status === "auto_approved" && r.gate_result === "pass"
  );
  const review = rewritten.results.filter((r) => r.review_status === "needs_review");
  writeFileSync(join(dir, "results-approved.csv"), toCsv(approved, RESULT_COLUMNS), "utf8");
  writeFileSync(join(dir, "results-needs-review.csv"), toCsv(review, RESULT_COLUMNS), "utf8");
}

function mustIngest(file) {
  const ingested = ingestCsv(resolve(file));
  if (!ingested.ok) {
    console.error(ingested.error);
    if (ingested.report) console.error(JSON.stringify(ingested.report, null, 2));
    process.exit(1);
  }
  return ingested;
}

function cmdMap(file) {
  const ingested = ingestCsv(resolve(file));
  if (!ingested.ok && !ingested.report) {
    console.error(ingested.error);
    process.exit(1);
  }
  console.log(JSON.stringify(ingested.report ?? { error: ingested.error }, null, 2));
  if (!ingested.ok) process.exit(1);
}

function cmdAudit(file, outDir) {
  const ingested = mustIngest(file);
  const audited = auditRows(ingested.rows);
  console.log(JSON.stringify(audited.summary, null, 2));
  if (outDir) {
    const dir = ensureOut(resolve(outDir));
    writeJson(join(dir, "mapping.json"), ingested.report);
    writeJson(join(dir, "audit.json"), audited);
    writeFileSync(
      join(dir, "audit.csv"),
      toCsv(audited.results, [
        "row_id",
        "sku",
        "asin",
        "title_chars",
        "decision",
        "reason",
        "media_exempt",
        "brand",
        "category",
        "title",
      ]),
      "utf8"
    );
    console.error(`Wrote ${dir}/audit.*`);
  }
  return { ingested, audited };
}

function gateFromCsv(file) {
  const ingested = mustIngest(file);
  const { results: auditResults } = auditRows(ingested.rows);
  const byId = new Map(auditResults.map((r) => [r.row_id, r]));
  return {
    rows: ingested.rows.map((r) => {
      const a = byId.get(r.row_id);
      return {
        row_id: r.row_id,
        sku: r.sku || r.row_id,
        brand: r.brand || undefined,
        title: r.title,
        highlights: r.item_highlights || "",
        source: r.title,
        mediaExempt: Boolean(a?.media_exempt),
        mustKeep: (r.protected_terms || "").split(/[\s,|]+/).filter(Boolean),
      };
    }),
  };
}

function cmdGate(file, outDir) {
  const abs = resolve(file);
  const payload = abs.endsWith(".json")
    ? JSON.parse(readFileSync(abs, "utf8"))
    : gateFromCsv(abs);
  const result = validateBatch(payload);
  console.log(
    JSON.stringify(
      {
        ruleset_version: result.ruleset_version,
        total: result.total,
        passed: result.passed,
        failed: result.failed,
      },
      null,
      2
    )
  );
  if (outDir) {
    const dir = ensureOut(resolve(outDir));
    writeJson(join(dir, "gate.json"), result);
    writeFileSync(
      join(dir, "gate.csv"),
      toCsv(
        result.results.map((r) => ({
          row_id: r.row_id,
          sku: r.sku,
          ok: r.ok,
          titleLength: r.titleLength,
          highlightsLength: r.highlightsLength,
          violations: r.violations.map((v) => `${v.field}:${v.code}`).join(";"),
          warnings: r.warnings.join(";"),
          title: r.title,
          highlights: r.highlights,
        })),
        [
          "row_id",
          "sku",
          "ok",
          "titleLength",
          "highlightsLength",
          "violations",
          "warnings",
          "title",
          "highlights",
        ]
      ),
      "utf8"
    );
    console.error(`Wrote ${dir}/gate.*`);
  }
  process.exit(result.failed > 0 ? 2 : 0);
}

function cmdRewrite(file, outDir) {
  const ingested = mustIngest(file);
  const audited = auditRows(ingested.rows);
  const rewritten = rewriteBatch(ingested.rows, audited.results);
  console.log(JSON.stringify(rewritten.summary, null, 2));
  if (outDir) {
    const dir = ensureOut(resolve(outDir));
    writeJson(join(dir, "mapping.json"), ingested.report);
    writeJson(join(dir, "audit.json"), audited);
    writeResults(dir, rewritten);
    console.error(`Wrote ${dir}/results.csv (+ approved / needs-review splits)`);
  }
  const hardFail = rewritten.summary.gate_fail > 0 || rewritten.summary.needs_review > 0;
  process.exit(hardFail ? 2 : 0);
}

function cmdPipeline(file, outDir) {
  const dir = ensureOut(resolve(outDir || join(ROOT, "out", "pipeline")));
  const ingested = mustIngest(file);
  const audited = auditRows(ingested.rows);
  const rewritten = rewriteBatch(ingested.rows, audited.results);

  writeJson(join(dir, "mapping.json"), ingested.report);
  writeJson(join(dir, "audit.json"), audited);
  writeResults(dir, rewritten);

  console.log(
    JSON.stringify(
      {
        audit: audited.summary,
        rewrite: rewritten.summary,
        out: dir,
        exports: ["results.csv", "results-approved.csv", "results-needs-review.csv"],
      },
      null,
      2
    )
  );

  // Exit 2 if anything needs human attention or failed gate
  const needsAttention =
    rewritten.summary.gate_fail > 0 || rewritten.summary.needs_review > 0;
  process.exit(needsAttention ? 2 : 0);
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    usage();
    process.exit(0);
  }
  const cmd = args[0];
  const file = args[1];
  const outIdx = args.indexOf("--out");
  const outDir = outIdx >= 0 ? args[outIdx + 1] : null;

  if (!file) {
    usage();
    process.exit(1);
  }

  switch (cmd) {
    case "map":
      cmdMap(file);
      break;
    case "audit":
      cmdAudit(file, outDir);
      break;
    case "gate":
      cmdGate(file, outDir);
      break;
    case "rewrite":
      cmdRewrite(file, outDir || join(ROOT, "out", "rewrite"));
      break;
    case "pipeline":
      cmdPipeline(file, outDir);
      break;
    case "check-title": {
      const title = args[1];
      const brand = args.includes("--brand") ? args[args.indexOf("--brand") + 1] : null;
      const r = validateTitle(title, brand);
      console.log(JSON.stringify(r, null, 2));
      process.exit(r.ok ? 0 : 2);
      break;
    }
    default:
      usage();
      process.exit(1);
  }
}

main();
