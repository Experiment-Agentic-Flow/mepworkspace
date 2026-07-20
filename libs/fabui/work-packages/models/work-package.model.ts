import { IProjectAssociation } from '@hcworkspace/fabui/shared/common/models';

export type { IProjectAssociation };

// ─── Associations ────────────────────────────────────────────────────────────

export interface IWorkshopAssociation {
  id: string;
  name: string;
}

export interface IWorkPackageAssemblyInfo {
  id: string | null;
  name: string | null;
}

export interface IWorkPackagePartInfo {
  id: string | null;
  name: string | null;
}

export interface IAuditInfo {
  timestamp: string | null;
  trimbleId: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
}

// ─── Status ──────────────────────────────────────────────────────────────────

// Important: These must match the Corsa API picklists 'workpackageStatus' values
export enum WorkPackageStatus {
  draft = 'draft',
  ready = 'ready',
  released = 'released',
  inProgress = 'in-progress',
  complete = 'complete',
  // atRisk = 'at-risk',
}

export const STATUS_CONFIG: Record<WorkPackageStatus, { /*label: string;*/ color: string; textColor: string }> = {
  [WorkPackageStatus.draft]: {
    color: 'var(--fab-color-text-secondary, #6a6e79)',
    textColor: '#ffffff',
  },
  [WorkPackageStatus.ready]: {
    color: 'var(--fab-color-status-info-alt, #0891b2)',
    textColor: '#ffffff',
  },
  [WorkPackageStatus.released]: {
    color: 'var(--fab-color-status-info-alt, #0063a3)',
    textColor: '#ffffff',
  },
  [WorkPackageStatus.inProgress]: {
    color: 'var(--fab-color-status-info, #fbad26)',
    textColor: '#171c1e',
  },
  [WorkPackageStatus.complete]: {
    color: 'var(--fab-color-status-success, #1e8a44)',
    textColor: '#ffffff',
  },
  // [WorkPackageStatus.atRisk]: {
  //   label: 'At Risk',
  //   color: 'var(--fab-color-status-warning, #e87722)',
  //   textColor: '#ffffff',
  // },
};

// ─── Core Model ──────────────────────────────────────────────────────────────

export interface IWorkPackage {
  id: string;
  /** Immutable after creation. */
  prefix: string;
  /** Integer; immutable after creation. */
  number: number;
  /** Incremented by the API on every update. */
  version: number;
  /** Computed by API as {prefix}-{number}; immutable after creation. */
  name: string;
  /** Nested association — replaces flat projectId/projectName/projectColor. Immutable after creation. */
  project: IProjectAssociation;
  description: string | null;
  status: WorkPackageStatus;
  /** Resolved association object; null = unassigned. */
  workshop: IWorkshopAssociation | null;
  /** ISO 8601. Form layer maps to/from Date. */
  dueDate: string | null;
  /** ISO 8601. */
  vdcDueDate: string | null;
  /** ISO 8601. */
  fabricationStartDate: string | null;
  tags: string[];
  /** Assembly groups assigned to this work package. */
  assemblies: IWorkPackageAssemblyInfo[] | null;
  /** Loose (ungrouped) parts assigned to this work package. */
  looseParts: IWorkPackagePartInfo[] | null;
  /** Who created this record and when. */
  createInfo: IAuditInfo | null;
  /** Who last updated this record and when. */
  updateInfo: IAuditInfo | null;
}

// ─── Request Models ───────────────────────────────────────────────────────────

/**
 * Max 5 tags; each tag max 20 chars.
 * prefix: max 10 chars, no '-' allowed.
 * number: auto-computed by API if omitted.
 * workshopId: required if status = 'Ready'.
 * dueDate: required if status = 'Ready'.
 */
export interface ICreateWorkPackageRequest {
  projectId: string;
  prefix: string;
  number?: number | null;
  dueDate?: string | null;
  status?: string;
  workshopId?: string | null;
  description?: string | null;
  vdcDueDate?: string | null;
  fabricationStartDate?: string | null;
  tags?: string[];
}

/**
 * Same as ICreateWorkPackageRequest minus projectId, prefix, and number (read-only after creation).
 * Full-replacement semantics: null = clear the field.
 */
export interface IUpdateWorkPackageRequest {
  dueDate?: string | null;
  status?: string;
  workshopId?: string | null;
  description?: string | null;
  vdcDueDate?: string | null;
  fabricationStartDate?: string | null;
  tags?: string[];
}

// ─── Search / Pagination ─────────────────────────────────────────────────────

export interface WorkPackageCreationDefaults {
  lastPrefix: string;
  nextNumber: number;
}
