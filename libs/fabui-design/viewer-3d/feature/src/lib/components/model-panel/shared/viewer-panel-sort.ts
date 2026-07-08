import { IFabItem, AssemblyStatusType } from '@hcworkspace/fabui-design/shared/data-access';

/** Ascending vs descending applies to the selected sort dimension. */
export type ViewerSortDirection = 'asc' | 'desc';

export type ViewerWpSortDimension = 'name' | 'delivery' | 'created' | 'status' | 'parts';

export type ViewerAssemblySortDimension = 'name' | 'parts' | 'status' | 'material' | 'created';

export interface ViewerSortOption {
  label: string;
  /** Dimension key (passed to sort functions). */
  value: string;
  icon?: string;
}

export const VIEWER_WP_SORT_DIMENSION_OPTIONS: ViewerSortOption[] = [
  { label: 'Name', value: 'name', icon: 'text_underlined' },
  { label: 'Due date', value: 'delivery', icon: 'calendar_today' },
  { label: 'Created', value: 'created', icon: 'clock' },
  { label: 'Status', value: 'status', icon: 'flag' },
  { label: 'Part count', value: 'parts', icon: 'list_numbered' },
];

export const VIEWER_ASSEMBLY_SORT_DIMENSION_OPTIONS: ViewerSortOption[] = [
  { label: 'Name', value: 'name', icon: 'text_underlined' },
  { label: 'Parts', value: 'parts', icon: 'list_numbered' },
  { label: 'Status', value: 'status', icon: 'flag' },
  // `icons_shapes` (Modus Icons "Icons Shapes") is not in bundled @trimble-oss/modus-icons v1; `widgets` is the shipped outlined alternative with a similar multi-shape motif.
  { label: 'Material', value: 'material', icon: 'widgets' },
  { label: 'Created', value: 'created', icon: 'clock' },
];

/** WP lifecycle order for Status sort — ascending walks this list top-to-bottom. */
const WP_STATUS_RANK: Record<string, number> = {
  Completed: 0,
  'In Progress': 1,
  'Released to Shop': 2,
  'Ready for Fab': 3,
  Draft: 4,
};

const ASSEMBLY_STATUS_ORDER = Object.values(AssemblyStatusType);

function assemblyStatusRank(status: string | undefined): number {
  if (!status) return ASSEMBLY_STATUS_ORDER.length;
  const idx = ASSEMBLY_STATUS_ORDER.indexOf(status as AssemblyStatusType);
  return idx === -1 ? ASSEMBLY_STATUS_ORDER.length : idx;
}

function timestamp(d: Date | string | undefined): number | null {
  if (d === undefined || d === null) return null;
  const t = d instanceof Date ? d.getTime() : new Date(d).getTime();
  return Number.isFinite(t) ? t : null;
}

/** Sum element IDs nested under a WP tree (loose / assemblies / groups). */
export function sumDescendantItemIdsUnderWp(wp: IFabItem): number {
  let total = 0;
  const walk = (node: IFabItem): void => {
    total += node.itemIds?.length ?? 0;
    for (const c of node.children ?? []) walk(c);
  };
  for (const c of wp.children ?? []) walk(c);
  return total;
}

function wpStatusRank(wp: IFabItem): number {
  const s = wp.fabDataWorkPackage?.status?.trim();
  if (!s) return WP_STATUS_RANK['Draft'] + 1;
  return WP_STATUS_RANK[s] ?? WP_STATUS_RANK['Draft'] + 2;
}

function compareStrings(a: string, b: string): number {
  return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
}

function assemblyPartsCount(a: IFabItem): number {
  return a.itemIds?.length ?? 0;
}

function assemblyMaterialSortKey(a: IFabItem): string {
  const mats = [...(a.materials ?? [])].sort((x, y) => compareStrings(x, y));
  return mats[0] ?? '';
}

export function sortWorkPackagesForViewer(
  wps: IFabItem[],
  dimension: ViewerWpSortDimension,
  direction: ViewerSortDirection
): IFabItem[] {
  const copy = [...wps];
  const tie = (a: IFabItem, b: IFabItem): number => compareStrings(a.id, b.id);

  copy.sort((a, b) => {
    let cmpAsc = 0;
    switch (dimension) {
      case 'name':
        cmpAsc = compareStrings(a.name ?? '', b.name ?? '');
        break;
      case 'delivery': {
        const ta = timestamp(a.deliveryDate);
        const tb = timestamp(b.deliveryDate);
        const va = ta === null ? Number.POSITIVE_INFINITY : ta;
        const vb = tb === null ? Number.POSITIVE_INFINITY : tb;
        cmpAsc = va - vb;
        break;
      }
      case 'created': {
        const ta = timestamp(a.createdDate);
        const tb = timestamp(b.createdDate);
        const va = ta === null ? Number.POSITIVE_INFINITY : ta;
        const vb = tb === null ? Number.POSITIVE_INFINITY : tb;
        cmpAsc = va - vb;
        break;
      }
      case 'status':
        cmpAsc = wpStatusRank(a) - wpStatusRank(b);
        if (cmpAsc === 0) cmpAsc = compareStrings(a.name ?? '', b.name ?? '');
        break;
      case 'parts':
        cmpAsc = sumDescendantItemIdsUnderWp(a) - sumDescendantItemIdsUnderWp(b);
        break;
      default:
        cmpAsc = 0;
    }

    const cmp = direction === 'asc' ? cmpAsc : -cmpAsc;
    if (cmp !== 0) return cmp;
    return tie(a, b);
  });

  return copy;
}

export function sortAssembliesForViewer(
  assemblies: IFabItem[],
  dimension: ViewerAssemblySortDimension,
  direction: ViewerSortDirection
): IFabItem[] {
  const copy = [...assemblies];
  const tie = (a: IFabItem, b: IFabItem): number => compareStrings(a.id, b.id);

  copy.sort((a, b) => {
    let cmpAsc = 0;
    switch (dimension) {
      case 'name':
        cmpAsc = compareStrings(a.name ?? '', b.name ?? '');
        break;
      case 'parts':
        cmpAsc = assemblyPartsCount(a) - assemblyPartsCount(b);
        break;
      case 'status':
        cmpAsc =
          assemblyStatusRank(a.fabDataAssembly?.assemblyStatus) -
          assemblyStatusRank(b.fabDataAssembly?.assemblyStatus);
        if (cmpAsc === 0) cmpAsc = compareStrings(a.name ?? '', b.name ?? '');
        break;
      case 'material':
        cmpAsc = compareStrings(assemblyMaterialSortKey(a), assemblyMaterialSortKey(b));
        break;
      case 'created': {
        const ta = timestamp(a.createdDate);
        const tb = timestamp(b.createdDate);
        const va = ta === null ? Number.POSITIVE_INFINITY : ta;
        const vb = tb === null ? Number.POSITIVE_INFINITY : tb;
        cmpAsc = va - vb;
        break;
      }
      default:
        cmpAsc = 0;
    }

    const cmp = direction === 'asc' ? cmpAsc : -cmpAsc;
    if (cmp !== 0) return cmp;
    return tie(a, b);
  });

  return copy;
}
