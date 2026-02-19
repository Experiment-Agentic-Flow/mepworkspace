import { Observable } from 'rxjs';
import { WbsHierarchy, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { EstimateExportData, EstimateLoadData } from './estimate-load-data';

/**
 * Serialises an `EstimateLoadData` snapshot to a JSON file and triggers a
 * browser download named `estimate-load-data.json`.
 *
 * WBS view-model objects are reduced to their circular-reference-free backing
 * DTOs so the result can be round-tripped via `importEstimateData`.
 */
export function exportEstimateData(data: EstimateLoadData): void {
  // WbsHierarchy VM objects carry circular back-references
  // (WbsType.wbsHierarchy, WbsItem.wbsType, WbsItem.parentWbsItem, …).
  // Extract the underlying flat DTOs which are circular-reference-free and
  // can reconstruct the full VM via WbsHierarchy.getHierarchiesFromWbsTypeDtos()
  // + WbsItem.buildHierarchy().
  const allWbsTypeDtos = data.wbsHierarchies.flatMap(h => [
    h.wbsHierarchyTypeDto,
    ...h.wbsTypes.map(t => t.wbsTypeDto),
  ]);
  const allWbsItemDtos = data.wbsHierarchies.flatMap(h =>
    h.wbsTypes.flatMap(t => t.wbsItems?.map(i => i.wbsItemDto) ?? [])
  );

  const estimateItems: EstimateItemDto[] = data.estimateItems ?? [];

  // ── wbsItemDtos: only items referenced by estimate items + their ancestors ──
  const wbsItemDtoById = new Map(allWbsItemDtos.map(i => [i.id, i]));
  const neededWbsItemIds = new Set<string>();
  estimateItems.forEach(ei => {
    Object.values(ei.workBreakDownIds ?? {}).filter(Boolean).forEach(id => {
      let current = wbsItemDtoById.get(id);
      while (current && !neededWbsItemIds.has(current.id)) {
        neededWbsItemIds.add(current.id);
        current = current.parentWorkBreakDownId
          ? wbsItemDtoById.get(current.parentWorkBreakDownId)
          : undefined;
      }
    });
  });
  const wbsItemDtos = allWbsItemDtos.filter(i => neededWbsItemIds.has(i.id));

  // ── wbsTypeDtos: types for referenced items + ancestor types up to root ──
  const wbsTypeDtoById = new Map(allWbsTypeDtos.map(t => [t.id, t]));
  const neededWbsTypeIds = new Set<string>();
  wbsItemDtos.forEach(wi => neededWbsTypeIds.add(wi.workBreakDownTypeId));
  // Walk each seed up to its root (root type is self-referential: parentId === id)
  [...neededWbsTypeIds].forEach(startId => {
    let id = startId;
    while (id) {
      const dto = wbsTypeDtoById.get(id);
      if (!dto) {
        break;
      }
      neededWbsTypeIds.add(dto.id);
      const parentId = dto.parentWorkBreakDownTypeId;
      if (!parentId || parentId === dto.id) {
        break; // reached root
      }
      id = parentId;
    }
  });
  const wbsTypeDtos = allWbsTypeDtos.filter(t => neededWbsTypeIds.has(t.id));
  wbsTypeDtos.forEach(t => {
    t.wbses.clear(); // clear circular back-references to WbsHierarchyVM
  });

  // ── costTypes: only those referenced by estimate item cost rows ──
  const neededCostTypeIds = new Set<string>();
  estimateItems.forEach(ei =>
    Object.values(ei.costs ?? {}).forEach(c => { if (c.costTypeId) neededCostTypeIds.add(c.costTypeId); })
  );
  const costTypes = data.costTypes.filter(ct => neededCostTypeIds.has(ct.id));

  // ── keyQuantityTypes: only those referenced by estimate items ──
  const neededKqtIds = new Set<string>(
    estimateItems.map(ei => ei.keyQuantityType).filter(Boolean)
  );
  const keyQuantityTypes = data.keyQuantityTypes.filter(kqt => neededKqtIds.has(kqt.name));

  // ── labEqAllData: only databases actually used by estimate item costs, plus their dependants ──
  const neededLabEqDbIds = new Set<string>();
  estimateItems.forEach(ei =>
    Object.values(ei.costs ?? {}).forEach(c => { if (c.labEqDatabaseId) neededLabEqDbIds.add(c.labEqDatabaseId); })
  );
  const labEqDatabases = (data.labEqAllData?.databases ?? []).filter(db => neededLabEqDbIds.has(db.id));
  const labEqTrades = (data.labEqAllData?.trades ?? []).filter(t => neededLabEqDbIds.has(t.databaseId));
  const labEqCrews = (data.labEqAllData?.crews ?? []).filter(c => neededLabEqDbIds.has(c.databaseId));
  const labEqRateTables = (data.labEqAllData?.rateTables ?? []).filter(rt => neededLabEqDbIds.has(rt.databaseId));
  const neededRateTableIds = new Set(labEqRateTables.map(rt => rt.id));
  const labEqRateTableMembers = (data.labEqAllData?.rateTableMembers ?? []).filter(m => neededRateTableIds.has(m.rateTableId));
  const labEqAllData = { databases: labEqDatabases, trades: labEqTrades, crews: labEqCrews, rateTables: labEqRateTables, rateTableMembers: labEqRateTableMembers };

  const exportData: EstimateExportData = {
    costTypes,
    keyQuantityTypes,
    wbsTypeDtos,
    wbsItemDtos,
    wbsEstimateIntersects: data.wbsEstimateIntersects,
    estimateItems: data.estimateItems,
    projectViews: data.projectViews,
    estimateTotals: data.estimateTotals,
    labEqAllData: labEqAllData,
  };

  const auditKeys = new Set(['lastModified', 'lastModifiedBy', 'lastModifiedById', 'created', 'createdBy', 'createdById']);
  const json = JSON.stringify(exportData, (key, value) => {
    if (auditKeys.has(key)) {
      return undefined;
    }
    if (value === null) {
      return undefined;
    }
    return value;
  }, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'estimate-load-data.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * Prompts the user to select a JSON file previously produced by `exportEstimateData`
 * and reconstructs a fully-hydrated `EstimateLoadData` from it.
 *
 * WBS view-model objects (`WbsHierarchy[]`) are rebuilt from the flat DTOs
 * stored in the file using `WbsHierarchy.getHierarchiesFromWbsTypeDtos` and
 * `WbsItem.buildHierarchy`, mirroring the reconstruction pattern noted in
 * `EstimateExportData`.
 *
 * @returns Observable that emits a single `EstimateLoadData` and then completes,
 *          or errors if no file is chosen or the JSON is malformed.
 */
export function importEstimateData(): Observable<EstimateLoadData> {
  return new Observable<EstimateLoadData>(observer => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';

    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        observer.error(new Error('No file selected'));
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        try {
          const auditDefaults = {
            lastModified: '2020-01-01T00:00:00.000Z',
            lastModifiedBy: 'Trimble',
            lastModifiedById: '00000000-0000-0000-0000-000000000001',
            created: '2020-01-01T00:00:00.000Z',
            createdBy: 'Trimble',
            createdById: '00000000-0000-0000-0000-000000000001',
          };
          const auditKeySet = new Set(Object.keys(auditDefaults));
          const exportData = JSON.parse(reader.result as string, (_key, value) => {
            if (value && typeof value === 'object' && !Array.isArray(value)) {
              const hasAuditField = Object.keys(value).some(k => auditKeySet.has(k));
              if (hasAuditField) {
                return { ...auditDefaults, ...value };
              }
            }
            return value;
          }) as EstimateExportData;

          // Reconstruct WBS view-model objects from the flat DTOs.
          const wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(exportData.wbsTypeDtos);
          const wbsItemVMs = exportData.wbsItemDtos.map(dto => new WbsItem(dto));
          WbsItem.buildHierarchy(
            wbsHierarchies.flatMap(h => h.wbsTypes),
            wbsItemVMs
          );

          const loadData: EstimateLoadData = {
            costTypes: exportData.costTypes,
            keyQuantityTypes: exportData.keyQuantityTypes,
            wbsHierarchies,
            wbsEstimateIntersects: exportData.wbsEstimateIntersects,
            estimateItems: exportData.estimateItems,
            projectViews: exportData.projectViews,
            estimateTotals: exportData.estimateTotals,
            labEqAllData: exportData.labEqAllData,
          };

          observer.next(loadData);
          observer.complete();
        } catch (e) {
          observer.error(e);
        }
      };

      reader.onerror = () => observer.error(reader.error);
      reader.readAsText(file);
    };

    input.click();
  });
}
