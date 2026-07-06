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
    | 'Ready for Fab'
    | 'Released to Shop'
    | 'In Progress'
    | 'Completed';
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
  isOnHold: boolean;
  isAtRisk: boolean;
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
  estimatedHoursByWorkArea?: Partial<Record<string, number>>;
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

function mapFabricStatusToWorkPackageStatus(raw: string | undefined): {
  status: FabMappedWorkPackage['status'];
  isOnHold: boolean;
  isAtRisk: boolean;
} {
  const s = (raw ?? '').trim().toLowerCase();
  switch (s) {
    case 'draft':
      return { status: 'Draft', isOnHold: false, isAtRisk: false };
    case 'ready':
    case 'ready for fab':
      return { status: 'Ready for Fab', isOnHold: false, isAtRisk: false };
    case 'released':
    case 'released to shop':
      return { status: 'Released to Shop', isOnHold: false, isAtRisk: false };
    case 'in progress':
    case 'active':
    case 'fabricating':
      return { status: 'In Progress', isOnHold: false, isAtRisk: false };
    case 'at risk':
      return { status: 'In Progress', isOnHold: false, isAtRisk: true };
    case 'complete':
    case 'completed':
      return { status: 'Completed', isOnHold: false, isAtRisk: false };
    case 'hold':
    case 'on hold':
      return { status: 'In Progress', isOnHold: true, isAtRisk: false };
    default:
      return { status: 'In Progress', isOnHold: false, isAtRisk: false };
  }
}

function countWpAssemblyChildren(wp: IFabItem): number {
  const children = wp.children ?? [];
  return children.filter((c) => c.fabItemType === 'assembly').length;
}

/** Count assemblies linked to this WP from seed registry list or nested wp children. */
function countAssembliesForWorkPackage(wp: IFabItem, assemblies: IFabItem[]): number {
  const linked = assemblies.filter(
    (asm) => asm.workPackageId === wp.id && asm.fabItemType === 'assembly'
  ).length;
  const nested = countWpAssemblyChildren(wp);
  return Math.max(linked, nested);
}

function sumItemIdsFromChildren(wp: IFabItem): number {
  let total = 0;
  for (const c of wp.children ?? []) {
    total += c.itemIds?.length ?? 0;
    total += sumItemIdsFromChildren(c);
  }
  return total;
}

/** Collect distinct materials from assemblies linked to this WP by workPackageId. */
function collectMaterialsFromAssemblies(wpId: string, assemblies: IFabItem[]): string[] {
  const materials = new Set<string>();
  for (const asm of assemblies) {
    if (asm.workPackageId === wpId && asm.materials?.length) {
      asm.materials.forEach((m) => materials.add(m));
    }
  }
  return Array.from(materials);
}

/** Derive WP materials: explicit WP-level + rolled-up from linked assemblies, falling back to name prefix. */
function rollupMaterials(wp: IFabItem, assemblies: IFabItem[]): string[] {
  const wpLevel = wp.materials ?? [];
  const fromAssemblies = collectMaterialsFromAssemblies(wp.id, assemblies);
  const combined = new Set([...wpLevel, ...fromAssemblies]);
  if (combined.size > 0) {
    return Array.from(combined);
  }
  return deriveMaterialsFromName(wp.name);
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
export function mapFabItemToCorsaWorkPackage(
  wp: IFabItem,
  corsaProjectId: string,
  assemblies: IFabItem[] = [],
): FabMappedWorkPackage {
  if (wp.fabItemType !== 'wp') {
    throw new Error('mapFabItemToCorsaWorkPackage expects fabItemType "wp"');
  }

  const { status, isOnHold, isAtRisk } = mapFabricStatusToWorkPackageStatus(wp.fabDataWorkPackage?.status);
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
    assemblyCount: countAssembliesForWorkPackage(wp, assemblies),
    progress: 0,
    completedItems: 0,
    totalItems: sumItemIdsFromChildren(wp),
    tags: wp.tags ?? [],
    workAreaSlugs: [],
    materials: ((rollupMaterials(wp, assemblies)) as FabMappedWorkPackage['materials']),
    createdAt: wp.createdDate ?? now(),
    updatedAt: wp.createdDate ?? now(),
    notes: undefined,
    isReleasedToShop: status === 'Released to Shop' || status === 'In Progress' || status === 'Completed',
    isOnHold,
    isAtRisk,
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
    estimatedHoursByWorkArea: {},
  };
}
