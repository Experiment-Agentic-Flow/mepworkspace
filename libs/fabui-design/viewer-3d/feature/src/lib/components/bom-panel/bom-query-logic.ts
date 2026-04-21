/**
 * Pure BOM filter/sort/summary logic shared by the Web Worker and (optionally) tests.
 * Kept free of Angular DI.
 */
import type { SortDescriptor } from 'devextreme/data';
import { DISCIPLINE_CATEGORIES } from '../model-panel/filters-tab/filter.models';
import type { ModelFilterState } from '../model-panel/filters-tab/filter.models';
import type {
  BOMCategory,
  BOMItem,
  BOMItemStatus,
  BOMSummary,
  MaterialTotalBySize,
} from './bom.models';
import type { BomQueryFilterPack } from './bom-query-filter-pack';

const EMPTY_CATEGORY = {} as Record<BOMCategory, number>;
const EMPTY_STATUS = {} as Record<BOMItemStatus, number>;

export function filterBomItemsForPack(source: BOMItem[], pack: BomQueryFilterPack): BOMItem[] {
  const externalFilter = pack.externalFilter;
  const search = pack.searchTerm.toLowerCase();
  const internalCategory = pack.filterCategory;
  const internalWp = pack.filterWorkPackage;
  const internalSpool = pack.filterSpool;
  const internalStatus = pack.filterStatus;

  let disciplineAllowed: Set<BOMCategory> | undefined;
  if (externalFilter && externalFilter.disciplines.length > 0) {
    disciplineAllowed = new Set();
    for (const d of externalFilter.disciplines) {
      const cats = DISCIPLINE_CATEGORIES[d];
      if (cats) {
        for (const c of cats) {
          disciplineAllowed.add(c);
        }
      }
    }
  }

  const extCatSet =
    externalFilter && externalFilter.categories.length > 0 ? new Set(externalFilter.categories) : undefined;
  const extStatusSet =
    externalFilter && externalFilter.statuses.length > 0 ? new Set(externalFilter.statuses) : undefined;
  const extFloorSet =
    externalFilter && externalFilter.floors.length > 0 ? new Set(externalFilter.floors) : undefined;
  const extAreaSet =
    externalFilter && externalFilter.areas.length > 0 ? new Set(externalFilter.areas) : undefined;
  const extZoneSet =
    externalFilter && externalFilter.zones.length > 0 ? new Set(externalFilter.zones) : undefined;

  const out: BOMItem[] = [];
  for (const item of source) {
    if (disciplineAllowed && !disciplineAllowed.has(item.category)) {
      continue;
    }
    if (extCatSet && !extCatSet.has(item.category)) {
      continue;
    }
    if (extStatusSet && !extStatusSet.has(item.status)) {
      continue;
    }

    if (
      externalFilter &&
      (externalFilter.workPackages.length > 0 || externalFilter.includeUnassignedWorkPackage)
    ) {
      const isUnassigned = !item.workPackageId;
      if (isUnassigned) {
        if (!externalFilter.includeUnassignedWorkPackage) {
          continue;
        }
      } else if (!externalFilter.workPackages.includes(item.workPackageId || '')) {
        continue;
      }
    }

    if (externalFilter && (externalFilter.assemblies.length > 0 || externalFilter.includeUnassignedAssembly)) {
      const isUnassigned = !item.spoolId;
      if (isUnassigned) {
        if (!externalFilter.includeUnassignedAssembly) {
          continue;
        }
      } else if (!externalFilter.assemblies.includes(item.spoolId || '')) {
        continue;
      }
    }

    if (extFloorSet) {
      if (!item.floor || !extFloorSet.has(item.floor)) {
        continue;
      }
    }
    if (extAreaSet) {
      if (!item.area || !extAreaSet.has(item.area)) {
        continue;
      }
    }
    if (extZoneSet) {
      if (!item.zone || !extZoneSet.has(item.zone)) {
        continue;
      }
    }

    if (search) {
      const mat = item.properties['material']?.toString().toLowerCase() ?? '';
      if (
        !item.partNumber.toLowerCase().includes(search) &&
        !item.name.toLowerCase().includes(search) &&
        !item.familyName.toLowerCase().includes(search) &&
        !(item.workPackageName?.toLowerCase().includes(search) ?? false) &&
        !(item.spoolName?.toLowerCase().includes(search) ?? false) &&
        !mat.includes(search)
      ) {
        continue;
      }
    }

    if (!externalFilter?.categories.length && internalCategory !== 'all' && item.category !== internalCategory) {
      continue;
    }
    if (
      !externalFilter?.workPackages.length &&
      !externalFilter?.includeUnassignedWorkPackage &&
      internalWp !== 'all' &&
      item.workPackageId !== internalWp
    ) {
      continue;
    }
    if (
      !externalFilter?.assemblies.length &&
      !externalFilter?.includeUnassignedAssembly &&
      internalSpool !== 'all' &&
      item.spoolId !== internalSpool
    ) {
      continue;
    }
    if (!externalFilter?.statuses.length && internalStatus !== 'all' && item.status !== internalStatus) {
      continue;
    }

    if (pack.panelFilterAssemblyId && item.assemblyId !== pack.panelFilterAssemblyId) {
      continue;
    }
    if (pack.panelFilterWorkPackageId && item.workPackageId !== pack.panelFilterWorkPackageId) {
      continue;
    }

    out.push(item);
  }
  return out;
}

function getBomFieldByPath(item: BOMItem, path: string): unknown {
  if (path.startsWith('properties.')) {
    const k = path.slice('properties.'.length);
    return item.properties[k];
  }
  return (item as unknown as Record<string, unknown>)[path];
}

function compareBomSortValues(a: unknown, b: unknown): number {
  if (a === b) {
    return 0;
  }
  if (a == null) {
    return -1;
  }
  if (b == null) {
    return 1;
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function sortBomItemsForGrid(
  items: BOMItem[],
  sort: SortDescriptor<BOMItem> | Array<SortDescriptor<BOMItem>> | undefined,
): BOMItem[] {
  if (!sort) {
    return items;
  }
  const descriptors = (Array.isArray(sort) ? sort : [sort]).filter((s) => s != null);
  if (descriptors.length === 0) {
    return items;
  }
  const copy = [...items];
  copy.sort((a, b) => {
    for (const raw of descriptors) {
      let desc = false;
      let va: unknown;
      let vb: unknown;
      if (typeof raw === 'string') {
        va = getBomFieldByPath(a, raw);
        vb = getBomFieldByPath(b, raw);
      } else if (typeof raw === 'function') {
        va = raw(a);
        vb = raw(b);
      } else if (raw && typeof raw === 'object' && 'selector' in raw) {
        const o = raw as { selector: string | ((row: BOMItem) => unknown); desc?: boolean };
        desc = Boolean(o.desc);
        if (typeof o.selector === 'function') {
          va = o.selector(a);
          vb = o.selector(b);
        } else {
          va = getBomFieldByPath(a, o.selector);
          vb = getBomFieldByPath(b, o.selector);
        }
      } else {
        continue;
      }
      const cmp = compareBomSortValues(va, vb);
      if (cmp !== 0) {
        return desc ? -cmp : cmp;
      }
    }
    return 0;
  });
  return copy;
}

function getStandardLength(category: BOMCategory, _size: string, materialSpec: string): number {
  if (category === 'Pipe') {
    if (materialSpec.toLowerCase().includes('carbon steel') || materialSpec.toLowerCase().includes('stainless')) {
      return 21;
    }
    if (materialSpec.toLowerCase().includes('copper')) {
      return 20;
    }
    if (materialSpec.toLowerCase().includes('pvc') || materialSpec.toLowerCase().includes('cpvc')) {
      return 20;
    }
    return 20;
  }
  if (category === 'Ductwork') {
    return 20;
  }
  return 20;
}

export function computeSummaryFromItems(items: BOMItem[]): BOMSummary {
  const categoryCounts = { ...EMPTY_CATEGORY };
  const statusCounts = { ...EMPTY_STATUS };
  const workPackageCounts: Record<string, number> = {};

  let totalQuantity = 0;
  let totalWeight = 0;
  let totalCost = 0;

  const materialGroups = new Map<string, MaterialTotalBySize>();

  for (const item of items) {
    totalQuantity += item.quantity;
    totalWeight += item.totalWeight || 0;
    totalCost += item.totalCost || 0;

    categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
    if (item.workPackageName) {
      workPackageCounts[item.workPackageName] = (workPackageCounts[item.workPackageName] || 0) + 1;
    }

    if (item.size && item.length && ['Pipe', 'Ductwork'].includes(item.category)) {
      const materialSpec = item.materialSpecification || (item.properties['material'] as string) || 'Unknown';
      const groupKey = `${item.size}|${item.category}|${materialSpec}`;

      if (!materialGroups.has(groupKey)) {
        const standardLength = getStandardLength(item.category, item.size, materialSpec);

        materialGroups.set(groupKey, {
          size: item.size,
          category: item.category,
          materialSpec,
          totalLength: 0,
          totalQuantity: 0,
          totalWeight: 0,
          fullLengths: 0,
          standardLength,
        });
      }

      const group = materialGroups.get(groupKey)!;
      const itemLength = item.length * item.quantity;
      group.totalLength += itemLength;
      group.totalQuantity += item.quantity;
      group.totalWeight += item.totalWeight || 0;

      if (group.standardLength) {
        group.fullLengths = Math.ceil(group.totalLength / group.standardLength);
      }
    }
  }

  return {
    totalItems: items.length,
    totalQuantity,
    totalWeight: Math.round(totalWeight * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100,
    categoryCounts,
    statusCounts,
    workPackageCounts,
    materialTotalsBySize: Array.from(materialGroups.values()),
  };
}

export function buildCsvFromItems(items: BOMItem[]): string {
  const headers = [
    'Part Number',
    'Name',
    'Category',
    'Family',
    'Size',
    'Length',
    'Quantity',
    'Unit Weight',
    'Total Weight',
    'Work Package',
    'Assembly',
    'Status',
    'Material',
  ];

  const rows = items.map((item) => [
    item.partNumber,
    item.name,
    item.category,
    item.familyName,
    item.size || '-',
    item.length ? `${item.length}'` : '-',
    item.quantity.toString(),
    item.weight ? `${item.weight.toFixed(2)} lb` : '-',
    item.totalWeight ? `${item.totalWeight.toFixed(2)} lb` : '-',
    item.workPackageName || '-',
    item.spoolName || '-',
    item.status,
    (item.properties['material'] as string) || '-',
  ]);

  return [headers.join(','), ...rows.map((row) => row.map((cell) => `"${String(cell)}"`).join(','))].join('\n');
}
