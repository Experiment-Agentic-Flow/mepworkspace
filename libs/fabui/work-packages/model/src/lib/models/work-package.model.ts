// ─── Associations ────────────────────────────────────────────────────────────

export interface IProjectAssociation {
  id: string;
  name: string;
  color: string;
}

export interface IWorkshopAssociation {
  id: string;
  name: string;
}

// ─── Status ──────────────────────────────────────────────────────────────────

/** 'Hold' is intentionally excluded — reserved for a future story with a separate isOnHold flag. */
export type WorkPackageStatus = 'Draft' | 'Ready' | 'In Progress' | 'At Risk' | 'Complete';

export const STATUS_CONFIG: Record<WorkPackageStatus, { label: string; color: string }> = {
  Draft: { label: 'Draft', color: 'secondary' },
  Ready: { label: 'Ready', color: 'primary' },
  'In Progress': { label: 'In Progress', color: 'tertiary' },
  'At Risk': { label: 'At Risk', color: 'warning' },
  Complete: { label: 'Complete', color: 'success' },
};

// ─── Core Model ──────────────────────────────────────────────────────────────

export interface IWorkPackage {
  id: string;
  /** Immutable after creation. */
  prefix: string;
  /** Integer; immutable after creation. */
  number: number;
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
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601. */
  updatedAt: string;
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

export interface PaginationOptions {
  pageNumber: number;
  pageSize: number;
}

export interface WorkPackageCreationDefaults {
  lastPrefix: string;
  nextNumber: number;
}

export interface ISearchWorkPackagesRequest {
  keyword?: string | null;
  /** Maps to project.id server-side. */
  projectId?: string | null;
  statuses?: string[] | null;
  workshopIds?: string[] | null;
  tags?: string[] | null;
  dueDateFrom?: string | null;
  dueDateTo?: string | null;
  vdcDueDateFrom?: string | null;
  vdcDueDateTo?: string | null;
  fabricationStartFrom?: string | null;
  fabricationStartTo?: string | null;
  /** Main list only; resolved server-side via API-6a. */
  projectType?: string | null;
  /** Main list only. */
  generalContractor?: string | null;
  /** Main list only. */
  projectManager?: string | null;
  /** Main list only. */
  shopForeman?: string | null;
  /** Main list only. */
  siteSuperintendent?: string | null;
  pagination: PaginationOptions;
  sort?: { field: string; direction: 'asc' | 'desc' } | null;
}
