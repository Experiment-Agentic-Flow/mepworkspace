import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { revitUniqueIdToIfcGuid } from '@hcworkspace/fabui-design/shared/util';

import { BOMAssembly, BOMItem, WorkPackage } from '../../bom-panel/bom.models';
import { ModelPanelBomPart } from './model-panel-content.models';

export function formatDimensionFromMillimeters(mm: number): string {
  const inches = mm / 25.4;
  const feet = Math.floor(inches / 12);
  const remainingInches = Math.round(inches % 12);

  if (feet > 0) {
    return `${feet}' ${remainingInches}"`;
  }
  return `${remainingInches}"`;
}

export function mapMockBomItemsToPanelParts(items: BOMItem[]): ModelPanelBomPart[] {
  return items.map((item) => ({
    id: item.id,
    externalId: item.globalId,
    modelId: 'mock-model',
    modelName: 'Mock Model',
    partNumber: item.partNumber,
    name: item.name,
    familyName: item.familyName,
    dimensions: item.size || item.length?.toString() || '-',
    size: item.size || '-',
    length: item.length,
    material: String(item.materialSpecification || item.properties?.material || '-'),
    properties: item.properties,
    category: item.category,
    status: item.status,
    workPackageId: item.workPackageId,
    workPackageName: item.workPackageName,
    spoolId: item.spoolId,
    spoolName: item.spoolName,
    assemblyId: item.assemblyId,
    assemblyName: item.assemblyName,
    floor: item.floor,
    area: item.area,
    zone: item.zone,
    type: item.category,
    revitElementIds: item.revitElementIds,
  }));
}

/**
 * Maps schedule/BOM rows (Westminster asset or mock `BOMItem[]`) into filter-panel rows with Revit IDs for 3D visibility.
 */
export function mapWestminsterBomItemsToPanelParts(items: BOMItem[]): ModelPanelBomPart[] {
  return items.map((item) => {
    const props = item.properties ?? {};
    const systemAbbrev =
      (props['systemAbbreviation'] as string | undefined) ||
      (props['System Abbreviation'] as string | undefined) ||
      (props['system'] as string | undefined);

    const systemNameRaw =
      (props['System Name'] as string | undefined) ??
      (props['systemName'] as string | undefined) ??
      (props['SystemName'] as string | undefined);
    const systemName =
      typeof systemNameRaw === 'string' && systemNameRaw.trim() && systemNameRaw.trim() !== 'N/A'
        ? systemNameRaw.trim()
        : undefined;

    const sourceModel = item.sourceModels?.[0];
    return {
      id: item.id,
      globalId: item.globalId,
      externalId: item.globalId,
      modelId: sourceModel?.modelId,
      modelName: sourceModel?.modelName,
      partNumber: item.partNumber,
      name: item.name,
      familyName: item.familyName,
      dimensions: item.size || item.length?.toString() || '-',
      size: item.size || '-',
      length: item.length,
      material: String(item.materialSpecification || props.material || '-'),
      properties: item.properties,
      category: item.category,
      status: item.status,
      workPackageId: item.workPackageId,
      workPackageName: item.workPackageName,
      spoolId: item.spoolId,
      spoolName: item.spoolName,
      assemblyId: item.assemblyId,
      assemblyName: item.assemblyName,
      floor: item.floor,
      area: item.area,
      zone: item.zone,
      type: item.category,
      system: systemAbbrev,
      systemName,
      revitElementIds: item.revitElementIds,
    };
  });
}

/**
 * Lookup interface used by {@link enrichBomPartsWithSystemNames} to resolve a part's
 * Revit `UniqueId`s to a per-instance "System Name" via the viewer's connectivity index.
 *
 * Kept as a small structural type so the BOM utils stay decoupled from `ConnectivityIndexService`.
 */
export interface SystemNameLookup {
  uniqueIdToEntityId: ReadonlyMap<string, number>;
  systemNameCache: ReadonlyMap<number, string>;
}

/**
 * Stamps `systemName` onto each BOM part by walking its `revitElementIds` against the
 * provided lookup. Parts that already carry a `systemName` (from `properties['System Name']`)
 * are left untouched. Skips entirely when the lookup hasn't been built yet.
 */
export function enrichBomPartsWithSystemNames(
  parts: ModelPanelBomPart[],
  lookup: SystemNameLookup,
): ModelPanelBomPart[] {
  if (lookup.systemNameCache.size === 0 || lookup.uniqueIdToEntityId.size === 0) {
    return parts;
  }
  return parts.map((part) => {
    if (part.systemName) return part;
    const ids = part.revitElementIds;
    if (!ids?.length) return part;
    for (const uid of ids) {
      const entityId = uid ? lookup.uniqueIdToEntityId.get(uid) : undefined;
      if (entityId === undefined) continue;
      const systemName = lookup.systemNameCache.get(entityId);
      if (systemName) {
        return { ...part, systemName };
      }
    }
    return part;
  });
}

/**
 * Extract the trailing token of a composite viewer element id
 * (`<fileId>.trb-<guid|entityId>` → `<guid|entityId>`).
 */
function compositeIdToken(elementId: string): string | null {
  const dashIdx = elementId.lastIndexOf('-');
  return dashIdx >= 0 ? elementId.substring(dashIdx + 1) : null;
}

/**
 * Map every itemId token in a fab-item hierarchy (itemIds + children,
 * recursively) to the fab item's id. Tokens are IFC GUIDs after the eager
 * per-load re-key (FAB-611 §8.3); numeric-era tokens are collected too but
 * only GUID tokens can match a BOM row's derived GUID.
 */
function collectItemTokens(item: IFabItem, itemId: string, out: Map<string, string>): void {
  if (item.itemIds) {
    for (const eid of item.itemIds) {
      const token = compositeIdToken(eid);
      if (token) out.set(token, itemId);
    }
  }
  if (item.children) {
    for (const child of item.children) {
      collectItemTokens(child, itemId, out);
    }
  }
}

/**
 * Stamps `workPackageId` onto each BOM part by matching the part's Revit
 * UniqueIds — via the export-id GUID derivation (review A1/A8) — against the
 * GUID tokens of the WP hierarchy's viewer element ids. Replaces the descoped
 * connectivity-index lookup (decision D8), which was permanently empty.
 */
export function enrichBomPartsWithWorkPackages(
  parts: ModelPanelBomPart[],
  workPackages: IFabItem[],
): ModelPanelBomPart[] {
  if (workPackages.length === 0) {
    return parts;
  }

  const tokenToWpId = new Map<string, string>();
  const wpStatusById = new Map<string, string>();
  for (const wp of workPackages) {
    // WP-level itemIds reference assemblies, not elements — only the child
    // hierarchy (lc children) carries viewer element ids.
    for (const child of wp.children ?? []) {
      collectItemTokens(child, wp.id, tokenToWpId);
    }
    const wpStatus = wp.fabDataWorkPackage?.status;
    if (wpStatus) wpStatusById.set(wp.id, wpStatus.toLowerCase());
  }
  if (tokenToWpId.size === 0) return parts;

  return parts.map((part) => {
    if (part.workPackageId) return part;
    const ids = part.revitElementIds;
    if (!ids?.length) return part;
    for (const uid of ids) {
      const guid = uid ? revitUniqueIdToIfcGuid(uid) : null;
      if (!guid) continue;
      const wpId = tokenToWpId.get(guid);
      if (wpId) {
        const status = wpStatusById.get(wpId);
        return { ...part, workPackageId: wpId, ...(status ? { status } : {}) };
      }
    }
    return part;
  });
}

/**
 * Stamps `assemblyId` onto each BOM part by matching derived GUIDs against
 * the assembly hierarchy's viewer element ids, mirroring the WP enrichment.
 */
export function enrichBomPartsWithAssemblies(
  parts: ModelPanelBomPart[],
  assemblies: IFabItem[],
): ModelPanelBomPart[] {
  if (assemblies.length === 0) {
    return parts;
  }

  const tokenToAssyId = new Map<string, string>();
  for (const assy of assemblies) {
    collectItemTokens(assy, assy.id, tokenToAssyId);
  }
  if (tokenToAssyId.size === 0) return parts;

  return parts.map((part) => {
    if (part.assemblyId) return part;
    const ids = part.revitElementIds;
    if (!ids?.length) return part;
    for (const uid of ids) {
      const guid = uid ? revitUniqueIdToIfcGuid(uid) : null;
      if (!guid) continue;
      const assyId = tokenToAssyId.get(guid);
      if (assyId) {
        return { ...part, assemblyId: assyId };
      }
    }
    return part;
  });
}

export function workPackagesToFabItems(workPackages: WorkPackage[]): IFabItem[] {
  return workPackages.map(
    (wp): IFabItem => ({
      fabItemType: 'wp',
      id: wp.id,
      name: wp.name,
      itemIds: wp.itemIds,
    }),
  );
}

export function bomAssembliesToFabItems(assemblies: BOMAssembly[]): IFabItem[] {
  return assemblies.map(
    (a): IFabItem => ({
      fabItemType: 'assembly',
      id: a.id,
      name: a.name,
      itemIds: a.itemIds,
    }),
  );
}

export function getUniquePartTypes(parts: ModelPanelBomPart[]): string[] {
  const types = new Set(parts.map((p) => p.type).filter((type): type is string => Boolean(type)));
  return Array.from(types).sort();
}

export function groupPartsByModelName(parts: ModelPanelBomPart[]): Map<string, ModelPanelBomPart[]> {
  const grouped = new Map<string, ModelPanelBomPart[]>();
  for (const part of parts) {
    const modelName = part.modelName || 'Unknown Model';
    if (!grouped.has(modelName)) {
      grouped.set(modelName, []);
    }
    grouped.get(modelName)!.push(part);
  }
  return grouped;
}
