import type { Material } from '../models/work-package.model';
import { DEFAULT_ROUTING_RULES, DEFAULT_WORKSHOPS } from '../models/workshop.model';

const CARBON_STEEL_DEFAULT_MATERIALS: Material[] = ['Carbon', 'Stainless', 'Malleable', 'Alloy'];

/** Materials that route to each work area (union of per-area + global material rules). */
function buildWorkAreaPrimaryMaterials(): ReadonlyMap<string, readonly Material[]> {
  const byArea = new Map<string, Material[]>();
  const seen = new Set<string>();

  const rules = [
    ...DEFAULT_WORKSHOPS.flatMap((ws) => ws.workAreas.flatMap((wa) => wa.routingRules ?? [])),
    ...DEFAULT_ROUTING_RULES,
  ].filter((rule) => rule.enabled && rule.conditionType === 'material');

  for (const rule of rules) {
    const key = `${rule.targetWorkAreaSlug}:${rule.conditionValue}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const material = rule.conditionValue as Material;
    const list = byArea.get(rule.targetWorkAreaSlug) ?? [];
    list.push(material);
    byArea.set(rule.targetWorkAreaSlug, list);
  }

  const carbonSteel = [...(byArea.get('carbon-steel') ?? [])];
  for (const material of CARBON_STEEL_DEFAULT_MATERIALS) {
    if (!carbonSteel.includes(material)) {
      carbonSteel.push(material);
    }
  }
  byArea.set('carbon-steel', carbonSteel);

  return byArea;
}

const WORK_AREA_PRIMARY_MATERIALS = buildWorkAreaPrimaryMaterials();

/**
 * Reorder materials so those routed to the given work area appear first.
 * Preserves relative order within primary and secondary groups.
 */
export function orderMaterialsForWorkArea(
  materials: readonly Material[],
  workAreaSlug?: string | null,
): Material[] {
  if (!materials.length) {
    return [];
  }
  if (!workAreaSlug) {
    return [...materials];
  }

  const primaryOrder = WORK_AREA_PRIMARY_MATERIALS.get(workAreaSlug) ?? [];
  if (!primaryOrder.length) {
    return [...materials];
  }

  const primary = new Set(primaryOrder);
  const primaryMatches: Material[] = [];
  const rest: Material[] = [];

  for (const material of primaryOrder) {
    if (materials.includes(material)) {
      primaryMatches.push(material);
    }
  }

  for (const material of materials) {
    if (!primary.has(material)) {
      rest.push(material);
    }
  }

  return [...primaryMatches, ...rest];
}

export function getDisplayMaterialsForWorkArea(
  materials: readonly Material[],
  workAreaSlug: string | null | undefined,
  maxDisplay: number,
): { display: Material[]; overflow: number; overflowMaterials: Material[] } {
  const ordered = orderMaterialsForWorkArea(materials, workAreaSlug);
  return {
    display: ordered.slice(0, maxDisplay),
    overflow: Math.max(0, ordered.length - maxDisplay),
    overflowMaterials: ordered.slice(maxDisplay),
  };
}
