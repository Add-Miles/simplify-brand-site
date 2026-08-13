import { loadJson } from "./header-map.js";

function isMediaExempt(category, rules) {
  const c = String(category ?? "").toLowerCase();
  if (!c) return false;
  return rules.media_exempt_categories.some(
    (m) => c === m || c.includes(m) || c.split(/[>/,|]/).some((p) => p.trim() === m)
  );
}

/**
 * Audit normalized rows: who needs rewrite / keep / exempt.
 */
export function auditRows(rows, rules = loadJson("config/ruleset-2026-07-27.json")) {
  const titleMax = rules.title_max ?? 75;
  const summary = {
    ruleset_version: rules.ruleset_version,
    total: rows.length,
    rewrite: 0,
    keep: 0,
    exempt: 0,
  };

  const results = rows.map((row) => {
    const chars = [...row.title].length; // code points; Amazon counts characters incl. spaces
    const mediaExempt = isMediaExempt(row.category, rules);
    let decision = "keep";
    let reason = `title_chars=${chars}≤${titleMax}`;

    if (mediaExempt) {
      decision = "exempt";
      reason = `media_category:${row.category || "(matched)"}`;
      summary.exempt += 1;
    } else if (chars > titleMax) {
      decision = "rewrite";
      reason = `title_chars=${chars}>${titleMax}`;
      summary.rewrite += 1;
    } else {
      summary.keep += 1;
    }

    return {
      row_id: row.row_id,
      sku: row.sku,
      asin: row.asin,
      title: row.title,
      title_chars: chars,
      brand: row.brand,
      category: row.category,
      media_exempt: mediaExempt,
      decision,
      reason,
      item_highlights: row.item_highlights,
      protected_terms: row.protected_terms,
    };
  });

  return { summary, results };
}
