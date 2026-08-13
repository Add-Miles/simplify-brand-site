import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

export function loadJson(relPath) {
  return JSON.parse(readFileSync(join(ROOT, relPath), "utf8"));
}

/** Normalize header: lowercase, strip spaces/underscores/hyphens. */
export function normalizeHeader(header) {
  return String(header ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_\-]+/g, "");
}

/**
 * Map raw CSV headers → standard fields.
 * Returns { mapping, unmatched, conflicts }
 */
export function mapHeaders(rawHeaders, aliases = loadJson("config/header-aliases.json")) {
  const mapping = {}; // standardField -> rawHeader
  const usedRaw = new Set();
  const conflicts = [];

  const normalizedToRaw = new Map();
  for (const h of rawHeaders) {
    const n = normalizeHeader(h);
    if (!n) continue;
    if (!normalizedToRaw.has(n)) normalizedToRaw.set(n, h);
  }

  for (const [field, synonymList] of Object.entries(aliases)) {
    for (const syn of synonymList) {
      const hit = normalizedToRaw.get(normalizeHeader(syn));
      if (!hit) continue;
      if (mapping[field] && mapping[field] !== hit) {
        conflicts.push({ field, kept: mapping[field], ignored: hit });
        continue;
      }
      if (usedRaw.has(hit) && mapping[field] !== hit) {
        // same column already claimed by another field — first field wins via order
        continue;
      }
      mapping[field] = hit;
      usedRaw.add(hit);
      break;
    }
  }

  const unmatched = rawHeaders.filter((h) => h && !usedRaw.has(h));
  return { mapping, unmatched, conflicts };
}

export function applyRowMapping(rawRow, mapping) {
  const out = {};
  for (const [field, rawHeader] of Object.entries(mapping)) {
    const v = rawRow[rawHeader];
    out[field] = v == null ? "" : String(v).trim();
  }
  return out;
}
