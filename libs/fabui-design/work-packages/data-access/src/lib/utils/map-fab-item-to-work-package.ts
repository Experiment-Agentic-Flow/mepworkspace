import type { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import type { Material, WorkPackage, WorkPackageStatus } from '../models/work-package.model';

const WP_PRIORITY_FROM_MODEL = 5;

function mapFabricStatusToWorkPackageStatus(raw: string | undefined): WorkPackageStatus {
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

export function mapFabItemToWorkPackage(wp: IFabItem, corsaProjectId: string): WorkPackage {
  if (wp.fabItemType !== 'wp') {
    throw new Error('mapFabItemToWorkPackage expects fabItemType "wp"');
  }

  const status = mapFabricStatusToWorkPackageStatus(wp.fabDataWorkPackage?.status);
  const needBy = wp.deliveryDate ?? wp.createdDate ?? now();

  return {
    id: wp.id,
    name: wp.name,
    description: wp.description,
    priority: WP_PRIORITY_FROM_MODEL,
    packageId: derivePackageId(wp),
    projectId: corsaProjectId,
    status,
    workshopAssignments: [],
    needByDate: needBy,
    dueDate: needBy,
    vdcDueDate: undefined,
    fabricationStartDate: wp.startDate,
    assemblyCount: countWpAssemblyChildren(wp),
    progress: 0,
    completedItems: 0,
    totalItems: sumItemIdsFromChildren(wp),
    tags: [],
    workAreaSlugs: [],
    materials: [] as Material[],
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
  };
}
