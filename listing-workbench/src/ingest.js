import { readFileSync } from "node:fs";
import { mapHeaders, applyRowMapping, loadJson } from "./header-map.js";

const MAX_ROWS = 5000;

/** Minimal CSV parser: supports quoted fields with commas/newlines. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let i = 0;
  let inQuotes = false;

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      cell += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ",") {
      row.push(cell);
      cell = "";
      i += 1;
      continue;
    }
    if (ch === "\r") {
      i += 1;
      continue;
    }
    if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
      continue;
    }
    cell += ch;
    i += 1;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ""));
}

function rowsToObjects(matrix) {
  if (matrix.length === 0) throw new Error("Empty CSV");
  // CLR sometimes has a banner on row 1 — if row0 looks unlike headers, try row1
  let headerIdx = 0;
  const h0 = matrix[0].map((c) => String(c).trim().toLowerCase());
  const looksLikeHeader =
    h0.some((c) => /title|item.?name|sku|asin|product/.test(c)) ||
    h0.some((c) => c.length > 0 && c.length < 40);
  if (!looksLikeHeader && matrix.length > 1) {
    const h1 = matrix[1].map((c) => String(c).trim().toLowerCase());
    if (h1.some((c) => /title|item.?name|sku|asin/.test(c))) headerIdx = 1;
  }

  const headers = matrix[headerIdx].map((c) => String(c).trim());
  const objects = [];
  for (let r = headerIdx + 1; r < matrix.length; r++) {
    const line = matrix[r];
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = line[idx] ?? "";
    });
    objects.push(obj);
  }
  return { headers, objects, headerRowIndex: headerIdx };
}

/**
 * Ingest CSV path → normalized listing rows + mapping report.
 */
export function ingestCsv(filePath, options = {}) {
  const maxRows = options.maxRows ?? MAX_ROWS;
  const text = readFileSync(filePath, "utf8");
  if (!text.trim()) {
    return { ok: false, error: "Empty file", rows: [], report: null };
  }

  const { headers, objects, headerRowIndex } = rowsToObjects(parseCsv(text));
  if (objects.length > maxRows) {
    return {
      ok: false,
      error: `Too many rows (${objects.length}). Split into files ≤ ${maxRows} rows.`,
      rows: [],
      report: null,
    };
  }

  const aliases = options.aliases ?? loadJson("config/header-aliases.json");
  const { mapping, unmatched, conflicts } = mapHeaders(headers, aliases);

  if (!mapping.title) {
    return {
      ok: false,
      error: `No title column found. Headers: ${headers.join(", ")}`,
      rows: [],
      report: { headers, mapping, unmatched, conflicts, headerRowIndex },
    };
  }

  const seen = new Set();
  const rows = [];
  const rejected = [];
  const duplicates = [];

  objects.forEach((raw, idx) => {
    const mapped = applyRowMapping(raw, mapping);
    const title = mapped.title?.trim() ?? "";
    if (!title) {
      rejected.push({ line: idx + headerRowIndex + 2, reason: "missing_title", raw });
      return;
    }

    let rowId =
      mapped.row_id ||
      mapped.sku ||
      mapped.asin ||
      `row-${idx + 1}`;
    rowId = String(rowId).trim();
    if (seen.has(rowId)) {
      duplicates.push({ row_id: rowId, line: idx + headerRowIndex + 2 });
      return;
    }
    seen.add(rowId);

    rows.push({
      row_id: rowId,
      sku: mapped.sku || "",
      asin: mapped.asin || "",
      title,
      brand: mapped.brand || "",
      category: mapped.category || "",
      marketplace: (mapped.marketplace || "US").toUpperCase(),
      item_highlights: mapped.item_highlights || "",
      bullets: mapped.bullets || "",
      protected_terms: mapped.protected_terms || "",
      parent_sku: mapped.parent_sku || "",
      description: mapped.description || "",
      backend_search_terms: mapped.backend_search_terms || "",
    });
  });

  return {
    ok: true,
    rows,
    report: {
      headers,
      mapping,
      unmatched,
      conflicts,
      headerRowIndex,
      total_raw: objects.length,
      accepted: rows.length,
      rejected: rejected.length,
      duplicates: duplicates.length,
      rejected_rows: rejected,
      duplicate_rows: duplicates,
    },
  };
}
