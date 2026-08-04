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
