/**
 * Work Package Status - Tracks the lifecycle of a fabrication work package
 */
export type WorkPackageStatus =
  | 'Draft'
  | 'Ready for Fab'
  | 'Released to Shop'
  | 'In Progress'
  | 'Completed';

/** Lifecycle statuses shown as filter chips on the prioritization board (excludes Draft). */
export const BOARD_FILTERABLE_STATUSES: readonly WorkPackageStatus[] = [
  'Ready for Fab',
  'Released to Shop',
  'In Progress',
  'Completed',
] as const;

/** Default status filters when opening the prioritization board. */
export const DEFAULT_BOARD_STATUS_FILTERS: readonly WorkPackageStatus[] = [
  'Released to Shop',
  'In Progress',
] as const;

export type DepartmentStatus = 'Not Started' | 'In Progress' | 'Complete';

export interface WorkPackageDepartmentStatus {
  fabrication: DepartmentStatus;
  shipping: DepartmentStatus;
  field: DepartmentStatus;
}

export const DEFAULT_DEPARTMENT_STATUS: WorkPackageDepartmentStatus = {
  fabrication: 'Not Started',
  shipping: 'Not Started',
  field: 'Not Started',
};

export const DEPARTMENT_STATUS_COLORS: Record<DepartmentStatus, { bg: string; text: string }> = {
  'Not Started': { bg: '#e0e1e9', text: '#464b52' },
  'In Progress': { bg: '#fbad26', text: '#171c1e' },
  Complete: { bg: '#1e8a44', text: '#ffffff' },
};

/**
 * Material types used in pipe fabrication
 */
export type Material = 'Carbon' | 'Stainless' | 'Copper' | 'Malleable' | 'Aluminum' | 'PVC' | 'Alloy';

/**
 * Available tags for categorization
 */
export const AVAILABLE_TAGS = [
  'Urgent',
  'HVAC',
  'Critical Path',
  'Plumbing',
  'Commercial',
  'Structural',
  'Heavy Duty',
  'Municipal',
  'Fire Protection',
  'MEP',
  'Residential',
  'Electrical',
  'Piping',
  'Threaded',
  'Welded',
  'Solvent Weld',
  'Pro Press',
  'Soldered',
  'Support',
  'Hangers',
] as const;

export type Tag = (typeof AVAILABLE_TAGS)[number];

/**
 * Summary of a group within a work package (table / board / filters).
 * Distinct from viewer `IFabItem` group nodes but mirrors the same concept.
 */
export interface WorkPackageGroupSummary {
  id: string;
  workPackageId: string;
  name: string;
  assemblyCount: number;
  loosePartCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Workshop assignment - tracks which workshop a package is assigned to.
 *
 * @deprecated Prefer using `workAreaSlugs` on WorkPackage instead.
 * Since work areas are strictly nested under workshops, the workshop
 * is derivable from the work area via ShopStructureService.
 * This field is maintained for backward compatibility and will be
 * auto-populated when assigning to work areas.
 */
export interface WorkshopAssignment {
  workshopSlug: string;
  assignedAt: Date;
  assignedBy?: string;
  /** Indicates if this is the primary workshop for the package */
  isPrimary?: boolean;
}

/**
 * Work Package - A unit of fabrication work to be completed
 */
export interface WorkPackage {
  /** Unique identifier */
  id: string;

  /** Human-readable name for the work package */
  name: string;

  /** Optional description */
  description?: string;

  /** Global priority for ordering (1 = highest) */
  priority: number;

  /** Display ID shown to users (e.g., "WP-1024") */
  packageId: string;

  /** Reference to the associated project */
  projectId: string;

  /** Current status in the fabrication workflow */
  status: WorkPackageStatus;

  /** Workshop assignments (can be assigned to multiple workshops) */
  workshopAssignments: WorkshopAssignment[];

  /** Target completion date (required before release to shop) */
  needByDate?: Date;

  /** Due date for display (alias for needByDate) */
  dueDate?: Date;

  /** VDC coordination due date (typically before fabrication start) */
  vdcDueDate?: Date;

  /** Date fabrication is scheduled to begin */
  fabricationStartDate?: Date;

  /** Number of assemblies associated with this work package */
  assemblyCount: number;

  /** Progress percentage (0-100) */
  progress: number;

  /** Number of completed items in the package */
  completedItems: number;

  /** Total number of items in the package */
  totalItems: number;

  /** Categorization tags */
  tags: string[];

  /** Work area slugs - fabrication discipline/material categories (e.g. copper, carbon-steel, pvc) */
  workAreaSlugs: string[];

  /** Required materials for fabrication */
  materials: Material[];

  /** When the package was created */
  createdAt: Date;

  /** When the package was last modified */
  updatedAt: Date;

  /** Optional notes or comments */
  notes?: string;

  /** Whether the WP has been released to the shop floor (derived from lifecycle status). */
  isReleasedToShop: boolean;

  /** Orthogonal condition: work is paused regardless of lifecycle status. */
  isOnHold: boolean;

  /** Orthogonal condition: work is at risk regardless of lifecycle status. */
  isAtRisk: boolean;

  /** When the WP was released to shop */
  releasedAt?: Date;

  /** Who released it */
  releasedBy?: string;

  /** If this WP was split from another, indicates it's a split portion */
  isSplit?: boolean;

  /** Original WP ID if this is a split (for linking sibling cards) */
  splitFromId?: string;

  /** Number of groups under this work package (for list/board chips). */
  groupCount: number;

  /** Optional detail rows for groups (mock / future API). */
  groups?: WorkPackageGroupSummary[];

  /** Multi-track department progress (Fabrication / Shipping / Field). */
  departmentStatus: WorkPackageDepartmentStatus;

  /**
   * Prototype demo: workshop card assembly progress for WPs without model-linked assemblies.
   * Real WPs with assemblies in MODEL_WP_SEED derive progress from checkpoint status instead.
   */
  seedAssemblyProgress?: { completed: number; total: number };

  /** Estimated labor hours by work area slug; used on prioritization board only. */
  estimatedHoursByWorkArea?: Partial<Record<string, number>>;
}

/** Map key for estimated hours on work packages in the Unassigned column. */
export const UNASSIGNED_ESTIMATED_HOURS_KEY = '_unassigned';

/** Work-area slugs on a WP that belong to the currently selected prioritize-board workshop. */
export function getBoardAssignedWorkAreaSlugs(
  workPackage: WorkPackage,
  boardWorkAreaSlugs: ReadonlySet<string>
): string[] {
  return workPackage.workAreaSlugs?.filter((slug) => boardWorkAreaSlugs.has(slug)) ?? [];
}

/** True when the WP has no work-area assignment for the selected workshop (prioritize board unassigned column). */
export function isWorkPackageUnassignedOnBoard(
  workPackage: WorkPackage,
  boardWorkAreaSlugs: ReadonlySet<string>
): boolean {
  return getBoardAssignedWorkAreaSlugs(workPackage, boardWorkAreaSlugs).length === 0;
}

/** Whether a WP can be split on the prioritize board (unassigned for current workshop, not already split). */
export function canSplitWorkPackageOnBoard(
  workPackage: WorkPackage,
  boardWorkAreaSlugs: ReadonlySet<string>
): boolean {
  return !workPackage.isSplit && isWorkPackageUnassignedOnBoard(workPackage, boardWorkAreaSlugs);
}

/** Read estimated hours for a work area column (or unassigned when slug is omitted). */
export function getEstimatedHoursForArea(workPackage: WorkPackage, workAreaSlug?: string): number {
  const map = workPackage.estimatedHoursByWorkArea ?? {};
  const key = workAreaSlug ?? UNASSIGNED_ESTIMATED_HOURS_KEY;
  return map[key] ?? 0;
}

/** Sum estimated hours for a board column, excluding placeholder work packages. */
export function sumEstimatedHoursForColumn(workPackages: WorkPackage[], workAreaSlug?: string): number {
  return workPackages.reduce((sum, wp) => {
    if (isWorkPackagePendingModelDefinition(wp)) {
      return sum;
    }
    return sum + getEstimatedHoursForArea(wp, workAreaSlug);
  }, 0);
}

/** Compact label for estimated hours chips (e.g. "0 hrs", "1 hr", "25 hrs"). */
export function formatEstimatedHoursLabel(hours: number, compact = false): string {
  const rounded = Math.max(0, Math.round(hours));
  if (compact) {
    return `${rounded} h`;
  }
  return rounded === 1 ? '1 hr' : `${rounded} hrs`;
}

/**
 * Status configuration for UI display
 */
export interface StatusConfig {
  label: string;
  color: 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
  icon: string;
  bgColor: string;
  textColor: string;
}

/**
 * Status to UI configuration mapping.
 * Solid badges: saturated bgColor per lifecycle stage (gray → teal → blue → amber → green).
 */
export const STATUS_CONFIG: Record<WorkPackageStatus, StatusConfig> = {
  Draft: {
    label: 'Draft',
    color: 'secondary',
    icon: 'edit',
    bgColor: '#6a6e79',
    textColor: '#ffffff',
  },
  'Ready for Fab': {
    label: 'Ready for Fab',
    color: 'tertiary',
    icon: 'bolt',
    bgColor: '#0891b2',
    textColor: '#ffffff',
  },
  'Released to Shop': {
    label: 'Released to Shop',
    color: 'primary',
    icon: 'factory',
    bgColor: '#0063a3',
    textColor: '#ffffff',
  },
  'In Progress': {
    label: 'In Progress',
    color: 'warning',
    icon: 'play_circle',
    bgColor: '#fbad26',
    textColor: '#171c1e',
  },
  Completed: {
    label: 'Completed',
    color: 'success',
    icon: 'check_circle',
    bgColor: '#1e8a44',
    textColor: '#ffffff',
  },
};

/** True when the lifecycle status indicates the WP has been released to the shop floor. */
export function isReleasedToShopStatus(status: WorkPackageStatus): boolean {
  return status === 'Released to Shop' || status === 'In Progress' || status === 'Completed';
}

/** Sync `isReleasedToShop` from lifecycle status after status transitions. */
export function syncWorkPackageReleasedFlag(workPackage: WorkPackage): WorkPackage {
  return {
    ...workPackage,
    isReleasedToShop: isReleasedToShopStatus(workPackage.status),
  };
}

/** Assembly completion summary for compact kanban cards. */
export interface WorkPackageAssemblyProgress {
  completed: number;
  total: number;
  percent: number;
}

/** Fallback assembly progress from work package fields (seed data, assemblies, or items). */
export function getWorkPackageAssemblyProgressSummary(
  workPackage: WorkPackage
): WorkPackageAssemblyProgress {
  if (workPackage.seedAssemblyProgress) {
    const { completed, total } = workPackage.seedAssemblyProgress;
    return {
      completed,
      total,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }

  if (workPackage.assemblyCount > 0) {
    const total = workPackage.assemblyCount;
    const completed = workPackage.status === 'Completed' ? total : 0;
    return {
      completed,
      total,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }

  if (workPackage.totalItems > 0) {
    const total = workPackage.totalItems;
    const completed = workPackage.completedItems;
    return {
      completed,
      total,
      percent: Math.round((completed / total) * 100),
    };
  }

  return { completed: 0, total: 1, percent: 0 };
}

/**
 * Material color mapping for badges
 */
export const MATERIAL_COLORS: Record<Material, string> = {
  Carbon: '#374151', // Dark gray
  Stainless: '#6b7280', // Medium gray
  Copper: '#ea580c', // Orange
  Malleable: '#0284c7', // Blue
  Aluminum: '#64748b', // Slate
  PVC: '#16a34a', // Green
  Alloy: '#7c3aed', // Purple
};

/**
 * True when this work package has no fabrication scope tied to model content yet.
 * Used for UX copy until the Work Packages page can link a 3D model and selections.
 * When model linking exists, extend this (e.g. explicit linked-element count) instead of only counts.
 */
export function isWorkPackagePendingModelDefinition(workPackage: WorkPackage): boolean {
  return workPackage.assemblyCount === 0 && workPackage.totalItems === 0;
}

/** True when the WP has fabrication scope, a known runtime model assignment, or a static seed entry. */
export function canOpenWorkPackageFocusView(
  workPackage: WorkPackage,
  runtimeModelKey?: string | null,
  hasSeedModel?: boolean
): boolean {
  if (!isWorkPackagePendingModelDefinition(workPackage)) {
    return true;
  }
  return !!runtimeModelKey || !!hasSeedModel;
}

/**
 * Check if a work package is urgent (due within 7 days)
 */
export function isUrgent(workPackage: WorkPackage): boolean {
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
  return workPackage.needByDate <= sevenDaysFromNow;
}

/**
 * Check if a work package is past due
 */
export function isPastDue(workPackage: WorkPackage): boolean {
  return workPackage.needByDate < new Date();
}

/**
 * Get the primary workshop slug (first assignment)
 */
export function getPrimaryWorkshop(workPackage: WorkPackage): string | null {
  return workPackage.workshopAssignments[0]?.workshopSlug ?? null;
}

/**
 * Check if package is assigned to a specific workshop
 */
export function isAssignedToWorkshop(workPackage: WorkPackage, workshopSlug: string): boolean {
  return workPackage.workshopAssignments.some((a) => a.workshopSlug === workshopSlug);
}
