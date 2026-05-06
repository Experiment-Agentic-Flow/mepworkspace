/**
 * Work Package Status - Tracks the lifecycle of a fabrication work package
 */
export type WorkPackageStatus = 'Draft' | 'Ready' | 'In Progress' | 'At Risk' | 'Complete' | 'Hold';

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

  /** Whether the WP has been released to the shop floor */
  isReleasedToShop: boolean;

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
 * Status to UI configuration mapping
 */
export const STATUS_CONFIG: Record<WorkPackageStatus, StatusConfig> = {
  Draft: {
    label: 'Draft',
    color: 'secondary',
    icon: 'edit',
    bgColor: 'rgba(106, 110, 121, 0.15)',
    textColor: '#6a6e79',
  },
  Ready: {
    label: 'Ready',
    color: 'primary',
    icon: 'check_circle',
    bgColor: 'rgba(0, 99, 163, 0.15)',
    textColor: '#0063a3',
  },
  'In Progress': {
    label: 'In Progress',
    color: 'tertiary',
    icon: 'play_circle',
    bgColor: 'rgba(25, 118, 210, 0.15)',
    textColor: '#1976d2',
  },
  'At Risk': {
    label: 'At Risk',
    color: 'warning',
    icon: 'warning',
    bgColor: 'rgba(251, 173, 38, 0.15)',
    textColor: '#b77a00',
  },
  Complete: {
    label: 'Complete',
    color: 'success',
    icon: 'check_circle',
    bgColor: 'rgba(30, 138, 68, 0.15)',
    textColor: '#1e8a44',
  },
  Hold: {
    label: 'Hold',
    color: 'secondary',
    icon: 'pause_circle',
    bgColor: 'rgba(218, 33, 44, 0.15)',
    textColor: '#da212c',
  },
};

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
