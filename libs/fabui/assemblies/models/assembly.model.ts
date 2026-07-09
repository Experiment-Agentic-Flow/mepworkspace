import { IJsonPatchOperation } from '@hcworkspace/fabui/shared/common/models';
import { IProjectAssociation } from '@hcworkspace/fabui/shared/common/models';
import { IWorkPackageAssociation } from '@hcworkspace/fabui/shared/common/models';
import { PaginationMetadata } from './pagination-metadata.model';

// ─── Audit ───────────────────────────────────────────────────────────────────

export interface IAuditInfo {
  timestamp: string | null;
  trimbleId: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
}

// ─── Status ──────────────────────────────────────────────────────────────────

export type AssemblyStatus =
  | 'none'
  | 'ready-for-fabrication'
  | 'in-fabrication'
  | 'fabricated'
  | 'shipped'
  | 'installed'
  | 'mixed';

export const ASSEMBLY_STATUS_CONFIG: Record<AssemblyStatus, { label: string; color: string }> = {
  none: {
    label: 'None',
    color: 'var(--fab-color-text-secondary, #6a6e79)',
  },
  'ready-for-fabrication': {
    label: 'Ready for Fabrication',
    color: 'var(--fab-color-status-info, #0063a3)',
  },
  'in-fabrication': {
    label: 'In Fabrication',
    color: 'var(--fab-color-status-info-alt, #0891b2)',
  },
  fabricated: {
    label: 'Fabricated',
    color: 'var(--fab-color-status-success, #2e7d32)',
  },
  shipped: {
    label: 'Shipped',
    color: 'var(--fab-color-status-warning, #e87722)',
  },
  installed: {
    label: 'Installed',
    color: 'var(--fab-color-status-complete, #1b5e20)',
  },
  mixed: {
    label: 'Mixed',
    color: 'var(--fab-color-text-secondary, #6a6e79)',
  },
};

// ─── Source ──────────────────────────────────────────────────────────────────

export type AssemblySource = 'user' | 'revit' | 'trimbim';

// ─── Parts ───────────────────────────────────────────────────────────────────

/** Matches `AssemblyPartInfo` from the Corsa API */
export interface IPartAssociation {
  /** Part.Id (MongoDB primary key) */
  partId: string;
  version: number;
}

// ─── Core entity ─────────────────────────────────────────────────────────────

export interface IAssembly {
  id: string;
  project: IProjectAssociation;
  prefix: string;
  number: number;
  name: string;
  /** Optimistic-concurrency version from the API */
  version: number;
  source: AssemblySource;
  /** Always set; never null for user-created assemblies */
  color: string;
  status: AssemblyStatus;
  domain: string | null;
  parts: IPartAssociation[];
  reviewRequired: boolean;
  partCount: number;
  workPackage: IWorkPackageAssociation | null;
  createInfo: IAuditInfo;
  updateInfo: IAuditInfo;
}

// ─── Request/response shapes ──────────────────────────────────────────────────

export interface ICreateAssemblyRequest {
  projectId: string;
  prefix: string;
  number?: number;
  /** part IDs to include (matches API `partIds` field) */
  partIds: string[];
  color: string;
  status?: AssemblyStatus;
  domain?: string;
  source?: string;
  workPackageId?: string;
}

export interface IPatchAssemblyRequest {
  operations: IJsonPatchOperation[];
}

export interface ISearchAssembliesRequest {
  keyword?: string;
  projectId?: string;
  statuses?: AssemblyStatus[];
  sources?: AssemblySource[];
  pagination: PaginationMetadata;
  sort?: {
    field: string;
    direction: 'asc' | 'desc';
  };
}

export interface IAssemblyCreationDefaults {
  prefix: string;
  nextNumber: number;
}

export interface IPaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetadata;
}
