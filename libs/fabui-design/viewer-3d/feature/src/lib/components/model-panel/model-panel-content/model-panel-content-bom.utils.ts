import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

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
