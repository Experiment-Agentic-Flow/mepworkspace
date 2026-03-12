import { BOMItem } from '../../bom-panel/bom.models';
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
  }));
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
