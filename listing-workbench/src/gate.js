import { loadJson } from "./header-map.js";

/**
 * Deterministic compliance gate (adapted from amazon-title-optimizer validate.mjs).
 * LLM may propose rewrites; THIS module decides whether they ship.
 */

function buildPromoRegexes(patterns) {
  // Patterns are authored as regex fragments (see ruleset); do not wrap again.
  return patterns.map((p) => new RegExp(p, "i"));
}

export function validateTitle(title, brand, options = {}, rules = loadJson("config/ruleset-2026-07-27.json")) {
  const violations = [];
  const maxLength = options.mediaExempt ? Infinity : options.maxLength ?? rules.title_max ?? 75;
  const requireBrand = options.requireBrand !== false;
  const text = title ?? "";

  if ([...text].length > maxLength) {
    violations.push({
      code: "TITLE_TOO_LONG",
      message: `${[...text].length} characters (including spaces); maximum is ${maxLength}.`,
    });
  }

  for (const ch of rules.prohibited_chars ?? []) {
    if (text.includes(ch)) {
      violations.push({
        code: "PROHIBITED_CHAR",
        message: `Prohibited character "${ch}" is not allowed.`,
      });
    }
  }

  if (/\p{Extended_Pictographic}/u.test(text) || /[®™]/.test(text)) {
    violations.push({
      code: "EMOJI_OR_TRADEMARK",
      message: "Emoji and special symbols (like ® or ™) are not allowed.",
    });
  }

  const allow = new Set(rules.acronym_allowlist ?? []);
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const stripped = word.replace(/[.,;:()[\]"']/g, "");
    if (
      stripped.length >= 4 &&
      /^[A-Z0-9-]+$/.test(stripped) &&
      /[A-Z]/.test(stripped) &&
      !allow.has(stripped)
    ) {
      violations.push({
        code: "ALL_CAPS_WORD",
        message: `"${stripped}" is in ALL CAPS; only recognized acronyms may be capitalized.`,
      });
    }
  }

  for (const pattern of buildPromoRegexes(rules.promo_patterns ?? [])) {
    const match = text.match(pattern);
    if (match) {
      violations.push({
        code: "PROMOTIONAL_CLAIM",
        message: `"${match[0]}" is a promotional/subjective claim prohibited by Amazon content policy.`,
      });
    }
  }

  if (requireBrand && brand && !text.toLowerCase().includes(String(brand).toLowerCase())) {
    violations.push({
      code: "BRAND_MISSING",
      message: `Brand "${brand}" must appear in the title.`,
    });
  }

  return { ok: violations.length === 0, violations };
}

export function validateHighlights(highlights, brand, rules = loadJson("config/ruleset-2026-07-27.json")) {
  const base = validateTitle(highlights, brand, {
    maxLength: rules.highlights_max ?? 125,
    requireBrand: false,
  }, rules);
  const violations = base.violations.map((v) =>
    v.code === "TITLE_TOO_LONG" ? { ...v, code: "HIGHLIGHTS_TOO_LONG" } : v
  );

  if (/,,/.test(highlights)) {
    violations.push({
      code: "HIGHLIGHTS_FORMAT",
      message: "Double comma — phrases must be separated by exactly one comma + space.",
    });
  }
  if (/^[\s.,;:]/.test(highlights) || /[\s.,;:]$/.test(highlights)) {
    violations.push({
      code: "HIGHLIGHTS_FORMAT",
      message: "Leading or trailing punctuation/whitespace is not allowed.",
    });
  }

  return { ok: violations.length === 0, violations };
}

function reviewWarnings(row, brand, protectedKeywords) {
  const warnings = [];
  const title = row.title ?? "";
  const highlights = row.highlights ?? "";
  const source = row.source ?? "";

  for (const kw of protectedKeywords) {
    if (source && !source.toLowerCase().includes(kw.toLowerCase())) continue;
    if (!title.toLowerCase().includes(kw.toLowerCase())) {
      warnings.push(`Protected keyword "${kw}" missing from the title.`);
    }
  }

  for (const phrase of row.mustKeep ?? []) {
    const hay = `${title} ${highlights}`.toLowerCase();
    if (!hay.includes(String(phrase).toLowerCase())) {
      warnings.push(`Must-keep "${phrase}" missing from both title and highlights.`);
    }
  }

  if (brand && title && !title.toLowerCase().includes(String(brand).toLowerCase())) {
    warnings.push(`Brand "${brand}" missing from title (also enforced as violation when required).`);
  }

  return warnings;
}

export function validateRow(row, options = {}, rules = loadJson("config/ruleset-2026-07-27.json")) {
  const brand = options.brand ?? row.brand ?? null;
  const protectedKeywords = options.protectedKeywords ?? [];
  const violations = [];

  const titleResult = validateTitle(row.title ?? "", brand, {
    mediaExempt: Boolean(row.mediaExempt),
  }, rules);
  violations.push(...titleResult.violations.map((v) => ({ ...v, field: "title" })));

  if (row.highlights) {
    const hl = validateHighlights(row.highlights, brand, rules);
    violations.push(...hl.violations.map((v) => ({ ...v, field: "highlights" })));
  }

  return {
    sku: row.sku ?? null,
    row_id: row.row_id ?? null,
    title: row.title ?? "",
    titleLength: [...(row.title ?? "")].length,
    highlights: row.highlights ?? "",
    highlightsLength: [...(row.highlights ?? "")].length,
    ok: violations.length === 0,
    violations,
    warnings: reviewWarnings(row, brand, protectedKeywords),
  };
}

export function validateBatch(payload, rules = loadJson("config/ruleset-2026-07-27.json")) {
  const brand = payload.brand ?? null;
  const protectedKeywords = payload.protectedKeywords ?? [];
  const results = (payload.rows ?? []).map((row) =>
    validateRow(row, { brand: row.brand ?? brand, protectedKeywords }, rules)
  );
  const failed = results.filter((r) => !r.ok);
  return {
    ruleset_version: rules.ruleset_version,
    total: results.length,
    passed: results.length - failed.length,
    failed: failed.length,
    results,
  };
}
