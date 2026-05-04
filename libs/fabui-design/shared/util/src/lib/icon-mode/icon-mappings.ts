import type { IconDecisionPayload } from './icon-decisions.types';

import payload from './accepted-icon-decisions.json';

/**
 * Builds legacy Modus WC `name` -> Modus CSS kebab-case slug (`modus-icon-*` without prefix).
 * Tie-break when counts equal: slug that appears earliest in `decisions[]` wins.
 */

/**
 * Some `selectedIcon` entries in the source JSON were authored as raw HTML like
 * `<i class="modus-icon-hard-hat"></i>` or `<i-class="modus-icon-browsers"></i>` instead of
 * a plain slug. Recover the slug from any `modus-icon-{slug}` substring; otherwise return null.
 */
function normalizeSelectedSlug(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const m = trimmed.match(/modus-icon-([a-z0-9-]+)/i);
  if (m) return m[1].toLowerCase();
  // Reject if the value looks like markup or has invalid characters.
  if (/[<>="\s]/.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

function aggregateLegacyToNew(items: IconDecisionPayload['decisions']): {
  map: ReadonlyMap<string, string>;
  warnings: readonly string[];
} {
  const tally = new Map<string, Map<string, number>>();
  const orderMap = new Map<string, string[]>();

  for (const row of items) {
    const legacy = row.currentIcon?.trim();
    const rawNext = row.selectedIcon;
    if (!legacy || !rawNext) continue;
    const next = normalizeSelectedSlug(rawNext);
    if (!next) continue;

    let bySlug = tally.get(legacy);
    if (!bySlug) {
      bySlug = new Map();
      tally.set(legacy, bySlug);
    }
    bySlug.set(next, (bySlug.get(next) ?? 0) + 1);

    const ord = orderMap.get(legacy) ?? [];
    if (!ord.includes(next)) {
      ord.push(next);
    }
    orderMap.set(legacy, ord);
  }

  const result = new Map<string, string>();
  const warnings: string[] = [];

  for (const legacyKey of tally.keys()) {
    const slugCounts = tally.get(legacyKey)!;
    const order = orderMap.get(legacyKey) ?? [];
    let max = -1;
    for (const c of slugCounts.values()) {
      if (c > max) max = c;
    }

    const top = [...slugCounts.entries()].filter(([, c]) => c === max);
    const winner =
      order.find((candidate) => top.some(([slug]) => slug === candidate)) ??
      [...top].sort((a, b) => a[0].localeCompare(b[0]))[0]?.[0] ??
      '';

    if (top.length > 1) {
      warnings.push(
        `[fabui-design icon mode] Tie for legacy "${legacyKey}": ${top.map(([s]) => `${s}(×${max})`).join(', ')} — picked "${winner}"`,
      );
    }
    result.set(legacyKey, winner);
  }

  return { map: result, warnings };
}

const raw = (payload as unknown as IconDecisionPayload | undefined) ?? { decisions: [] };
const aggregated = aggregateLegacyToNew(raw.decisions ?? []);

export const FABUI_LEGACY_ICON_AGGREGATION_WARNINGS: readonly string[] = aggregated.warnings;

export const FABUI_LEGACY_ICON_MAP: ReadonlyMap<string, string> = aggregated.map;
