import type { IFabItem } from '../models/assembly.model';

/** Subset returned from IFabItem(wp) — structurally compatible with Corsa `WorkPackage` in work-packages lib. */
export type FabMappedWorkPackage = {
  id: string;
  name: string;
  description?: string;
  priority: number;
  packageId: string;
  projectId: string;
  status:
    | 'Draft'
    | 'Ready'
    | 'In Progress'
    | 'At Risk'
    | 'Complete'
    | 'Hold';
  workshopAssignments: { workshopSlug: string; assignedAt: Date; isPrimary?: boolean }[];
  needByDate?: Date;
  dueDate?: Date;
  vdcDueDate?: Date;
  fabricationStartDate?: Date;
  assemblyCount: number;
  progress: number;
  completedItems: number;
  totalItems: number;
  tags: string[];
  workAreaSlugs: string[];
  materials: string[];
  createdAt: Date;
  updatedAt: Date;
  notes?: undefined;
  isReleasedToShop: boolean;
  releasedAt?: undefined;
  releasedBy?: undefined;
  isSplit?: undefined;
  splitFromId?: undefined;
  groupCount: number;
  groups?: undefined;
  departmentStatus: {
    fabrication: 'Not Started' | 'In Progress' | 'Complete';
    shipping: 'Not Started' | 'In Progress' | 'Complete';
    field: 'Not Started' | 'In Progress' | 'Complete';
  };
};

const WP_PRIORITY_FROM_MODEL = 5;

/** Corsa material tags derived from common MEP system name prefixes when WP has no explicit materials. */
const SYSTEM_PREFIX_MATERIALS: Record<string, string[]> = {
  HWS: ['Copper'],
  HWR: ['Copper'],
  CWS: ['Copper'],
  CWR: ['Copper'],
  RFS: ['Copper'],
  RFL: ['Copper'],
  GAS: ['Carbon'],
  VNT: ['Aluminum'],
  HNG: ['Carbon', 'Stainless'],
};

function deriveMaterialsFromName(name: string): string[] {
  const prefix = name.split('-')[0]?.toUpperCase() ?? '';
  return SYSTEM_PREFIX_MATERIALS[prefix] ?? [];
}

function mapFabricStatusToWorkPackageStatus(raw: string | undefined): FabMappedWorkPackage['status'] {
  const s = (raw ?? '').trim().toLowerCase();
  switch (s) {
    case 'draft':
      return 'Draft';
    case 'ready':
    case 'released':
      return 'Ready';
    case 'in progress':
    case 'active':
    case 'fabricating':
      return 'In Progress';
    case 'at risk':
      return 'At Risk';
    case 'complete':
    case 'completed':
      return 'Complete';
    case 'hold':
    case 'on hold':
      return 'Hold';
    default:
      return 'In Progress';
  }
}

function countWpAssemblyChildren(wp: IFabItem): number {
  const children = wp.children ?? [];
  return children.filter((c) => c.fabItemType === 'assembly').length;
}

function sumItemIdsFromChildren(wp: IFabItem): number {
  let total = 0;
  for (const c of wp.children ?? []) {
    total += c.itemIds?.length ?? 0;
    total += sumItemIdsFromChildren(c);
  }
  return total;
}

function derivePackageId(wp: IFabItem): string {
  const name = wp.name?.trim();
  if (name && /^wp[\s_-]?[\w.-]+$/i.test(name)) return name;
  const suffix = wp.id.includes('::') ? wp.id.split('::').pop() : wp.id;
  return suffix && suffix !== wp.id ? `WP-${suffix}` : wp.name || wp.id;
}

const now = () => new Date();

/**
 * Map viewer fabrication `IFabItem` (wp) to Corsa-shaped work package list row.
 */
export function mapFabItemToCorsaWorkPackage(wp: IFabItem, corsaProjectId: string): FabMappedWorkPackage {
  if (wp.fabItemType !== 'wp') {
    throw new Error('mapFabItemToCorsaWorkPackage expects fabItemType "wp"');
  }

  const status = mapFabricStatusToWorkPackageStatus(wp.fabDataWorkPackage?.status);
  const needBy = wp.deliveryDate ?? wp.createdDate ?? now();

  const workshopAssignments: FabMappedWorkPackage['workshopAssignments'] = wp.workshopSlug
    ? [{ workshopSlug: wp.workshopSlug, assignedAt: wp.createdDate ?? now(), isPrimary: true }]
    : [];

  return {
    id: wp.id,
    name: wp.name,
    description: wp.description,
    priority: WP_PRIORITY_FROM_MODEL,
    packageId: derivePackageId(wp),
    projectId: corsaProjectId,
    status,
    workshopAssignments,
    needByDate: needBy,
    dueDate: needBy,
    vdcDueDate: wp.vdcDueDate,
    fabricationStartDate: wp.fabricationStartDate ?? wp.startDate,
    assemblyCount: countWpAssemblyChildren(wp),
    progress: 0,
    completedItems: 0,
    totalItems: sumItemIdsFromChildren(wp),
    tags: wp.tags ?? [],
    workAreaSlugs: [],
    materials: ((wp.materials?.length ? wp.materials : deriveMaterialsFromName(wp.name)) as FabMappedWorkPackage['materials']),
    createdAt: wp.createdDate ?? now(),
    updatedAt: wp.createdDate ?? now(),
    notes: undefined,
    isReleasedToShop: false,
    releasedAt: undefined,
    releasedBy: undefined,
    isSplit: undefined,
    splitFromId: undefined,
    groupCount: (wp.children ?? []).filter((c) => c.fabItemType === 'group').length,
    groups: undefined,
    departmentStatus: {
      fabrication: 'Not Started',
      shipping: 'Not Started',
      field: 'Not Started',
    },
  };
}
