import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { EstimateLoadData } from './estimate-load-data.test-utils';
import { EstimateComponent, EstimateItem } from '../../../..';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

/**
 * Serialises an `EstimateLoadData` snapshot to a JSON string and returns it.
 *
 * WBS view-model objects are reduced to their circular-reference-free backing
 * DTOs so the result can be round-tripped via `importEstimateData`.
 */
export function exportEstimateLoadData(data: EstimateLoadData): string {
  // WbsHierarchy VM objects carry circular back-references
  // (WbsType.wbsHierarchy, WbsItem.wbsType, WbsItem.parentWbsItem, …).
  // Extract the underlying flat DTOs which are circular-reference-free and
  // can reconstruct the full VM via WbsHierarchy.getHierarchiesFromWbsTypeDtos()
  // + WbsItem.buildHierarchy().
  const allWbsTypeDtos: WbsTypeDto[] = [];
  for (let hierarchy of data.wbsHierarchies) {
    const rootWbsType = { ...hierarchy.wbsHierarchyTypeDto };
    rootWbsType.rootWorkBreakDownTypeId = rootWbsType.id;
    rootWbsType.wbses = null; // clear circular back-reference to WbsHierarchyVM
    allWbsTypeDtos.push(rootWbsType);

    let first = true;
    for (let descendantWbsType of hierarchy.wbsTypes) {
      let cloneWbsTypeDto = { ...descendantWbsType.wbsTypeDto };
      cloneWbsTypeDto.wbses = null; // clear circular back-reference to WbsHierarchyVM
      if (first) {
        cloneWbsTypeDto.parentWorkBreakDownTypeId = rootWbsType.id;
        first = false;
      }
      allWbsTypeDtos.push(cloneWbsTypeDto);
    }
  }

  const allWbsItemDtos = data.wbsHierarchies.flatMap((h) =>
    h.wbsTypes.flatMap((t) => t.wbsItems?.map((i) => i.wbsItemDto) ?? [])
  );

  const estimateItems: EstimateItemDto[] = data.estimateItems ?? [];

  // ── wbsItemDtos: only items referenced by estimate items + their ancestors ──
  const wbsItemDtoById = new Map(allWbsItemDtos.map((i) => [i.id, i]));
  const neededWbsItemIds = new Set<string>();
  estimateItems.forEach((ei) => {
    Object.values(ei.workBreakDownIds ?? {})
      .filter(Boolean)
      .forEach((id) => {
        let current = wbsItemDtoById.get(id);
        while (current && !neededWbsItemIds.has(current.id)) {
          neededWbsItemIds.add(current.id);
          current = current.parentWorkBreakDownId ? wbsItemDtoById.get(current.parentWorkBreakDownId) : undefined;
        }
      });
  });
  const wbsItemDtos = allWbsItemDtos.filter((i) => neededWbsItemIds.has(i.id));

  // ── wbsTypeDtos: types for referenced items + ancestor types up to root ──
  const wbsTypeDtoById = new Map(allWbsTypeDtos.map((t) => [t.id, t]));
  const neededWbsTypeIds = new Set<string>();
  wbsItemDtos.forEach((wi) => neededWbsTypeIds.add(wi.workBreakDownTypeId));
  //wbsItemDtos.forEach(wi => neededWbsTypeIds.add(wi.rootWorkBreakDownTypeId));
  // Walk each seed up to its root (root type is self-referential: parentId === id)
  [...neededWbsTypeIds].forEach((startId) => {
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
  const wbsTypeDtos = allWbsTypeDtos.filter((t) => neededWbsTypeIds.has(t.id));

  // ── costTypes: only those referenced by estimate item cost rows ──
  const neededCostTypes = new Set<string>();
  estimateItems.forEach((ei) => {
    Object.keys(ei.costs ?? {}).forEach((key) => {
      const c = ei.costs[key];
      const hasData = c.conversion || c.rate || c.unitCost || c.quantity;

      if (hasData) {
        neededCostTypes.add(key);
      }
    });
  });

  const costTypes = data.costTypes.filter((ct) => neededCostTypes.has(ct.code));

  // ── keyQuantityTypes: only those referenced by estimate items ──
  const neededKqtIds = new Set<string>(estimateItems.map((ei) => ei.keyQuantityType).filter(Boolean));
  const keyQuantityTypes = data.keyQuantityTypes.filter((kqt) => neededKqtIds.has(kqt.name));

  // ── labEqAllData: only databases actually used by estimate item costs, plus their dependants ──
  const neededLabEqDbIds = new Set<string>();
  estimateItems.forEach((ei) =>
    Object.values(ei.costs ?? {}).forEach((c) => {
      if (c.rateTableDatabaseId) {
        neededLabEqDbIds.add(c.rateTableDatabaseId);
      }
    })
  );
  const labEqDatabases = (data.labEqAllData?.databases ?? []).filter((db) => neededLabEqDbIds.has(db.id));
  const labEqTrades = (data.labEqAllData?.trades ?? []).filter((t) => neededLabEqDbIds.has(t.databaseId));
  const labEqCrews = (data.labEqAllData?.crews ?? []).filter((c) => neededLabEqDbIds.has(c.databaseId));
  const labEqRateTables = (data.labEqAllData?.rateTables ?? []).filter((rt) => neededLabEqDbIds.has(rt.databaseId));
  const neededRateTableIds = new Set(labEqRateTables.map((rt) => rt.id));
  const labEqRateTableMembers = (data.labEqAllData?.rateTableMembers ?? []).filter((m) =>
    neededRateTableIds.has(m.rateTableId)
  );
  const labEqAllData = {
    databases: labEqDatabases,
    trades: labEqTrades,
    crews: labEqCrews,
    rateTables: labEqRateTables,
    rateTableMembers: labEqRateTableMembers,
  };

  const exportData: EstimateLoadData = {
    costTypes,
    keyQuantityTypes,
    wbsHierarchies: [], // not serialized directly, reconstructed from wbsTypeDtos + wbsItemDtos
    wbsTypeDtos,
    wbsItemDtos,
    wbsEstimateIntersects: data.wbsEstimateIntersects,
    estimateItems: data.estimateItems,
    projectViews: data.projectViews,
    estimateTotals: data.estimateTotals,
    labEqAllData: labEqAllData,
  };

  const keysToRemove = new Set([
    'lastModified',
    'lastModifiedBy',
    'lastModifiedById',
    'created',
    'createdBy',
    'createdById',
    'customerId',
    'applicationId',
    'wbsItemsByCode',
  ]);
  const json = JSON.stringify(
    exportData,
    (key, value) => {
      if (keysToRemove.has(key)) {
        return undefined;
      }
      if (value === null) {
        return undefined;
      }
      return value;
    },
    2
  );

  return json;
}

export function importEstimateLoadData(jsonText: string): EstimateLoadData {
  const auditDefaults = {
    lastModified: '2020-01-01T00:00:00.000Z',
    lastModifiedBy: 'Trimble',
    lastModifiedById: '00000000-0000-0000-0000-000000000001',
    created: '2020-01-01T00:00:00.000Z',
    createdBy: 'Trimble',
    createdById: '00000000-0000-0000-0000-000000000001',
    customerId: 'DummyCustomerId',
    applicationId: 'EstimationConstruct',
  };
  const auditKeySet = new Set(Object.keys(auditDefaults));

  const exportData = JSON.parse(jsonText, (_key, value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (Object.keys(value).some((k) => auditKeySet.has(k))) {
        return { ...auditDefaults, ...value };
      }
    }
    return value;
  }) as EstimateLoadData;

  return exportData;
}

export function getEstimateFieldsToExport(estimateComponent: EstimateComponent): {
  metadataKeys: Set<string>;
  circularKeys: Set<string>;
  nonCalculationKeys: Set<string>;
  transientKeys: Set<string>;
  output: unknown;
} {
  const metadataKeys = new Set([
    'lastModified',
    'lastModifiedBy',
    'lastModifiedById',
    'created',
    'createdBy',
    'createdById',
    'lastModifiedOn',
    'createdOn',
  ]);

  // Properties that carry circular back-references into the Estimate object graph.
  const circularKeys = new Set(['estimate', 'estimateItems']);

  const nonCalculationKeys = new Set([
    EstimateItem.nameof('wbsItemsByCode'), // We don't need these for the calculations validation, can be readded for other use cases if needed
  ]);

  // Properties that are transient
  const transientKeys = new Set([EstimateItem.nameof('grossTotal'), EstimateItem.nameof('grossUnitCost')]);

  const totals = estimateComponent.statusbarEntries.map((entry) => {
    return {
      field: entry.fieldName,
      text: estimateComponent.statusbarEntryTextGetter(entry), // this getter may have side effects of calculating totals for the entry, which we want to include in the export
    };
  });
  const output = {
    items: estimateComponent.estimate.estimateItems.getAll(),
    total: estimateComponent.estimate.total,
    totals: totals,
    footer: estimateComponent.viewState.getFooterRow().dataItem,
  };
  return { metadataKeys, circularKeys, nonCalculationKeys, transientKeys, output };
}

export function exportEstimateOutput(estimateComponent: EstimateComponent): string {
  const { metadataKeys, circularKeys, nonCalculationKeys, transientKeys, output } =
    getEstimateFieldsToExport(estimateComponent);

  const json = JSON.stringify(
    output,
    (key, value) => {
      if (metadataKeys.has(key) || circularKeys.has(key) || nonCalculationKeys.has(key) || transientKeys.has(key)) {
        return undefined;
      }
      if (value === null) {
        return undefined;
      }
      return value;
    },
    2
  );

  return json;
}
