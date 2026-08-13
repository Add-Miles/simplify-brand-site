import { loadJson } from "./header-map.js";
import { validateRow } from "./gate.js";

/**
 * Deterministic rewrite engine (MVP).
 * Follows amazon-title-optimizer allocation rules without calling an LLM:
 * - Title: brand + product-type head + key differentiators / protected terms (≤75)
 * - Highlights: secondary benefit / use-case phrases from overflow (≤125)
 * - Never invent attributes; only reshuffle source tokens
 * - Strip promo claims & prohibited chars before allocation
 */

const STOP = new Set(
  `a an the and or for with of to in on at by from into onto over under as is are was were be been being this that these those it its your our their`.split(
    " "
  )
);

const CONNECTORS = new Set(["and", "or", "with", "for", "of", "to", "in", "on", "by", "from"]);

function loadRules() {
  return loadJson("config/ruleset-2026-07-27.json");
}

function charLen(s) {
  return [...s].length;
}

function buildPromoRegexes(rules) {
  return (rules.promo_patterns ?? []).map((p) => new RegExp(p, "i"));
}

function stripPromo(text, rules) {
  let out = text;
  for (const re of buildPromoRegexes(rules)) {
    out = out.replace(re, " ");
  }
  return out;
}

function stripProhibited(text, rules) {
  let out = text;
  for (const ch of rules.prohibited_chars ?? []) {
    out = out.split(ch).join(" ");
  }
  out = out.replace(/[®™]/g, " ");
  out = out.replace(/\p{Extended_Pictographic}/gu, " ");
  // Normalize fancy dashes/quotes to plain separators
  out = out.replace(/[–—―]/g, " ");
  out = out.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  return out;
}

function collapseSpace(text) {
  return text.replace(/\s+/g, " ").trim();
}

function titleCaseToken(token, allow) {
  if (!token) return token;
  const bare = token.replace(/[.,;:()[\]"']/g, "");
  if (allow.has(bare.toUpperCase()) && /^[A-Za-z0-9-]+$/.test(bare)) {
    return bare.toUpperCase();
  }
  // Keep size/model-ish tokens (30oz, 316) as-is if mixed alnum
  if (/\d/.test(bare) && /[a-zA-Z]/.test(bare)) return bare;
  if (/^\d+$/.test(bare)) return bare;
  // Fix ALL CAPS words → Title Case
  if (/^[A-Z]{4,}$/.test(bare)) {
    return bare.charAt(0) + bare.slice(1).toLowerCase();
  }
  return token;
}

function tokenize(text, rules) {
  const allow = new Set(rules.acronym_allowlist ?? []);
  return collapseSpace(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => titleCaseToken(t, allow));
}

function parseProtected(row) {
  const fromField = String(row.protected_terms ?? "")
    .split(/[\s,|]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return fromField;
}

/** Score a token for title priority (higher = keep in title). */
function tokenPriority(token, ctx) {
  const t = token.toLowerCase().replace(/[.,;:()[\]"']/g, "");
  if (!t || STOP.has(t)) return -10;
  if (ctx.brand && t === ctx.brand.toLowerCase()) return 1000;
  if (ctx.protected.has(t)) return 900;
  if (/\d/.test(t)) return 80; // sizes / materials grades like 316, 30oz
  if (["insulated", "stainless", "steel", "bottle", "tumbler", "leakproof", "vacuum"].includes(t))
    return 70;
  if (t.length >= 6) return 40;
  if (t.length >= 4) return 25;
  return 10;
}

function joinFit(tokens, maxChars) {
  const out = [];
  let len = 0;
  for (const tok of tokens) {
    const add = out.length === 0 ? charLen(tok) : charLen(tok) + 1;
    if (len + add > maxChars) break;
    out.push(tok);
    len += add;
  }
  // Trim trailing connectors
  while (out.length && CONNECTORS.has(out[out.length - 1].toLowerCase())) out.pop();
  return out.join(" ");
}

function buildHighlights(overflowTokens, existingHighlights, titleTokens, maxChars) {
  const titleSet = new Set(titleTokens.map((t) => t.toLowerCase().replace(/[.,;:()[\]"']/g, "")));
  const phrases = [];

  const existing = String(existingHighlights ?? "")
    .split(",")
    .map((p) => collapseSpace(p))
    .filter(Boolean)
    .filter((p) => !/\bpacks?\s+of\s+\d+\b/i.test(p) && !/\b\d+\s?(pack|count|pk)\b/i.test(p));

  for (const p of existing) {
    const toks = p.split(/\s+/).map((x) => x.toLowerCase().replace(/[.,;:()[\]"']/g, ""));
    if (toks.length && toks.every((t) => titleSet.has(t))) continue; // only repeats title
    phrases.push(p);
  }

  // Chunk overflow into short attribute phrases (2–4 tokens)
  const cleaned = overflowTokens.filter((t) => {
    const x = t.toLowerCase().replace(/[.,;:()[\]"']/g, "");
    return x && !STOP.has(x) && !titleSet.has(x);
  });

  for (let i = 0; i < cleaned.length; ) {
    const n = Math.min(3, cleaned.length - i);
    const chunk = cleaned.slice(i, i + n).join(" ");
    i += n;
    if (!chunk) continue;
    if (/\bpacks?\s+of\s+\d+\b/i.test(chunk)) continue;
    phrases.push(chunk);
    if (phrases.length >= 6) break;
  }

  // Fit comma-separated within max
  const kept = [];
  let len = 0;
  for (const p of phrases) {
    const piece = kept.length === 0 ? p : `, ${p}`;
    if (len + charLen(piece) > maxChars) break;
    kept.push(p);
    len += charLen(piece);
  }
  return kept.join(", ");
}

/**
 * Rewrite one listing row.
 * @returns {{ decision, new_title, new_item_highlights, deferred_keywords, confidence, notes, gate, original_title }}
 */
function scrubHighlights(text) {
  return String(text ?? "")
    .split(",")
    .map((p) => collapseSpace(p))
    .filter(Boolean)
    .filter((p) => !/\bpacks?\s+of\s+\d+\b/i.test(p) && !/\b\d+\s?(pack|count|pk)\b/i.test(p))
    .join(", ");
}

/** Only keep protected phrases that already appear in the source title (never invent). */
function activeProtected(protectedList, source) {
  const src = source.toLowerCase();
  return protectedList.filter((p) => src.includes(p.toLowerCase()));
}

export function rewriteRow(row, auditDecision, rules = loadRules()) {
  const titleMax = rules.title_max ?? 75;
  const hlMax = rules.highlights_max ?? 125;
  const original = row.title ?? "";
  const brand = row.brand?.trim() || "";
  const protectedAll = parseProtected(row);
  const protectedList = activeProtected(protectedAll, original);
  const protectedSet = new Set(
    protectedList.flatMap((p) => p.toLowerCase().split(/\s+/)).filter(Boolean)
  );

  const base = {
    row_id: row.row_id,
    sku: row.sku,
    asin: row.asin,
    original_title: original,
    original_title_chars: charLen(original),
    brand,
    category: row.category,
    decision: auditDecision?.decision ?? "rewrite",
  };

  // keep / exempt: still clean policy issues if gate fails on original
  if (auditDecision?.decision === "exempt") {
    let cleaned = collapseSpace(stripProhibited(stripPromo(original, rules), rules));
    if (brand && !cleaned.toLowerCase().includes(brand.toLowerCase())) {
      // Prefer brand prefix when it fits; otherwise flag for review without inventing long title
      const withBrand = collapseSpace(`${brand} ${cleaned}`);
      cleaned = withBrand;
    }
    const highlights = scrubHighlights(row.item_highlights || "");
    const gate = validateRow({
      row_id: row.row_id,
      sku: row.sku,
      brand,
      title: cleaned || original,
      highlights,
      source: original,
      mediaExempt: true,
      mustKeep: protectedList,
    });
    return {
      ...base,
      decision: "exempt",
      new_title: cleaned || original,
      new_title_chars: charLen(cleaned || original),
      new_item_highlights: highlights,
      new_item_highlights_chars: charLen(highlights),
      deferred_keywords: "",
      confidence: gate.ok ? "high" : "medium",
      notes: "Media category exempt from 75-char cap; promo/symbols scrubbed; brand ensured when provided.",
      review_status: gate.ok ? "auto_approved" : "needs_review",
      gate_result: gate.ok ? "pass" : "fail",
      gate_errors: gate.violations.map((v) => `${v.field}:${v.code}`).join(";"),
      gate_warnings: gate.warnings.join(";"),
      gate,
    };
  }

  if (auditDecision?.decision === "keep") {
    // Policy-scrub short titles (promo hiding in ≤75)
    let candidate = collapseSpace(stripProhibited(stripPromo(original, rules), rules));
    if (brand && !candidate.toLowerCase().includes(brand.toLowerCase())) {
      candidate = collapseSpace(`${brand} ${candidate}`);
    }
    candidate = joinFit(tokenize(candidate, rules), titleMax);
    const highlights = scrubHighlights(row.item_highlights || "");
    const gate = validateRow({
      row_id: row.row_id,
      sku: row.sku,
      brand,
      title: candidate,
      highlights,
      source: original,
      mediaExempt: false,
      mustKeep: protectedList,
    });
    const changed = candidate !== original || highlights !== (row.item_highlights || "");
    return {
      ...base,
      decision: changed ? "rewrite" : "keep",
      new_title: candidate,
      new_title_chars: charLen(candidate),
      new_item_highlights: highlights,
      new_item_highlights_chars: charLen(highlights),
      deferred_keywords: "",
      confidence: gate.ok ? "high" : "low",
      notes: changed
        ? "Already ≤75; scrubbed policy violations / pack-size highlights."
        : "Already compliant; unchanged.",
      review_status: gate.ok ? "auto_approved" : "needs_review",
      gate_result: gate.ok ? "pass" : "fail",
      gate_errors: gate.violations.map((v) => `${v.field}:${v.code}`).join(";"),
      gate_warnings: gate.warnings.join(";"),
      gate,
    };
  }

  // --- full rewrite path ---
  let cleaned = stripPromo(original, rules);
  cleaned = stripProhibited(cleaned, rules);
  cleaned = collapseSpace(cleaned);

  let tokens = tokenize(cleaned, rules);
  // Dedupe while preserving order
  const seen = new Set();
  tokens = tokens.filter((t) => {
    const k = t.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const ctx = { brand, protected: protectedSet };
  // Ensure brand token present at front
  if (brand) {
    tokens = tokens.filter((t) => t.toLowerCase() !== brand.toLowerCase());
    tokens.unshift(brand);
  }

  // Preserve source order for readability; only boost protected + numeric tokens slightly
  // by moving them right after brand without full sort (avoids "brew Cold 24" soup).
  const brandTok = brand ? [brand] : [];
  const rest = tokens.filter((t) => !brand || t.toLowerCase() !== brand.toLowerCase());
  const boosted = [];
  const normal = [];
  for (const t of rest) {
    const p = tokenPriority(t, ctx);
    if (p >= 80 || protectedSet.has(t.toLowerCase())) boosted.push(t);
    else normal.push(t);
  }
  const ordered = [...brandTok, ...boosted, ...normal];
  let title = joinFit(ordered, titleMax);

  // Multi-word protected phrases that exist in source: try to keep contiguous after brand
  for (const phrase of protectedList) {
    if (title.toLowerCase().includes(phrase.toLowerCase())) continue;
    if (!original.toLowerCase().includes(phrase.toLowerCase())) continue;
    const forced = collapseSpace(`${brand} ${phrase}`.trim());
    if (charLen(forced) <= titleMax) {
      const used = new Set(forced.toLowerCase().split(/\s+/));
      const fill = ordered.filter((t) => !used.has(t.toLowerCase()));
      title = joinFit([...forced.split(/\s+/), ...fill], titleMax);
    }
  }

  const titleToks = title.split(/\s+/).filter(Boolean);
  const titleSet = new Set(titleToks.map((t) => t.toLowerCase()));
  const overflow = ordered.filter((t) => !titleSet.has(t.toLowerCase()));

  let highlights = buildHighlights(overflow, scrubHighlights(row.item_highlights), titleToks, hlMax);

  // Gate + one shrink retry if still too long / promo slipped through
  let gate = validateRow({
    row_id: row.row_id,
    sku: row.sku,
    brand,
    title,
    highlights,
    source: original,
    mediaExempt: false,
    mustKeep: protectedList,
  });

  if (!gate.ok && gate.violations.some((v) => v.code === "TITLE_TOO_LONG")) {
    title = joinFit(title.split(/\s+/), Math.max(40, titleMax - 5));
    gate = validateRow({
      row_id: row.row_id,
      sku: row.sku,
      brand,
      title,
      highlights,
      source: original,
      mediaExempt: false,
      mustKeep: protectedList,
    });
  }

  // Drop highlights if they fail gate; keep title
  if (!gate.ok && gate.violations.some((v) => v.field === "highlights")) {
    highlights = "";
    gate = validateRow({
      row_id: row.row_id,
      sku: row.sku,
      brand,
      title,
      highlights,
      source: original,
      mediaExempt: false,
      mustKeep: protectedList,
    });
  }

  const deferred = overflow
    .map((t) => t.toLowerCase())
    .filter((t) => !highlights.toLowerCase().includes(t))
    .slice(0, 20)
    .join(" ");

  const missingProtected = protectedList.filter(
    (p) => !`${title} ${highlights}`.toLowerCase().includes(p.toLowerCase())
  );

  let confidence = "medium";
  if (gate.ok && missingProtected.length === 0 && charLen(title) >= 40) confidence = "high";
  if (!gate.ok || missingProtected.length) confidence = "low";

  const review_status =
    !gate.ok || confidence === "low" || missingProtected.length
      ? "needs_review"
      : "auto_approved";

  return {
    ...base,
    decision: "rewrite",
    new_title: title,
    new_title_chars: charLen(title),
    new_item_highlights: highlights,
    new_item_highlights_chars: charLen(highlights),
    deferred_keywords: deferred,
    confidence,
    notes: missingProtected.length
      ? `Could not fit protected terms: ${missingProtected.join(", ")}`
      : "Allocated brand + head terms to title; overflow → highlights.",
    review_status,
    gate_result: gate.ok ? "pass" : "fail",
    gate_errors: gate.violations.map((v) => `${v.field}:${v.code}`).join(";"),
    gate_warnings: gate.warnings.join(";"),
    gate,
  };
}

export function rewriteBatch(rows, auditResults, rules = loadRules()) {
  const byId = new Map(auditResults.map((a) => [a.row_id, a]));
  const results = rows.map((row) => rewriteRow(row, byId.get(row.row_id), rules));
  const summary = {
    ruleset_version: rules.ruleset_version,
    total: results.length,
    rewrite: results.filter((r) => r.decision === "rewrite").length,
    keep: results.filter((r) => r.decision === "keep").length,
    exempt: results.filter((r) => r.decision === "exempt").length,
    gate_pass: results.filter((r) => r.gate_result === "pass").length,
    gate_fail: results.filter((r) => r.gate_result === "fail").length,
    auto_approved: results.filter((r) => r.review_status === "auto_approved").length,
    needs_review: results.filter((r) => r.review_status === "needs_review").length,
  };
  return { summary, results };
}
