import { createAction, props } from '@ngrx/store';
import {
  IWorkPackage,
  ICreateWorkPackageRequest,
  IUpdateWorkPackageRequest,
  ISearchWorkPackagesRequest,
  WorkPackageCreationDefaults,
  PaginationMetadata,
} from '@hcworkspace/fabui/work-packages/model';

// ─── Query — by project ───────────────────────────────────────────────────────

export const getWorkPackagesByProject = createAction(
  '[FabWorkPackages] Get Work Packages By Project',
  props<{ projectId: string; request: ISearchWorkPackagesRequest; apiMessagesContext?: string }>()
);
export const getWorkPackagesByProjectSuccess = createAction(
  '[FabWorkPackages] Get Work Packages By Project Success',
  props<{ workPackages: IWorkPackage[]; pagination: PaginationMetadata }>()
);
export const getWorkPackagesByProjectFailure = createAction(
  '[FabWorkPackages] Get Work Packages By Project Failure',
  props<{ error: string }>()
);

// ─── Query — all ─────────────────────────────────────────────────────────────

export const getAllWorkPackages = createAction(
  '[FabWorkPackages] Get All Work Packages',
  props<{ request: ISearchWorkPackagesRequest; apiMessagesContext?: string }>()
);
export const getAllWorkPackagesSuccess = createAction(
  '[FabWorkPackages] Get All Work Packages Success',
  props<{ workPackages: IWorkPackage[]; pagination: PaginationMetadata }>()
);
export const getAllWorkPackagesFailure = createAction(
  '[FabWorkPackages] Get All Work Packages Failure',
  props<{ error: string }>()
);

export const getWorkPackage = createAction(
  '[FabWorkPackages] Get Work Package',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const getWorkPackageSuccess = createAction(
  '[FabWorkPackages] Get Work Package Success',
  props<{ workPackage: IWorkPackage }>()
);
export const getWorkPackageFailure = createAction(
  '[FabWorkPackages] Get Work Package Failure',
  props<{ error: string }>()
);

export const getCreationDefaults = createAction(
  '[FabWorkPackages] Get Creation Defaults',
  props<{ projectId: string; prefix?: string; apiMessagesContext?: string }>()
);
export const getCreationDefaultsSuccess = createAction(
  '[FabWorkPackages] Get Creation Defaults Success',
  props<{ defaults: WorkPackageCreationDefaults }>()
);
export const getCreationDefaultsFailure = createAction(
  '[FabWorkPackages] Get Creation Defaults Failure',
  props<{ error: string }>()
);

// ─── CRUD ────────────────────────────────────────────────────────────────────

export const createWorkPackage = createAction(
  '[FabWorkPackages] Create Work Package',
  props<{ request: ICreateWorkPackageRequest; apiMessagesContext?: string }>()
);
export const createWorkPackageSuccess = createAction(
  '[FabWorkPackages] Create Work Package Success',
  props<{ workPackage: IWorkPackage }>()
);
export const createWorkPackageFailure = createAction(
  '[FabWorkPackages] Create Work Package Failure',
  props<{ error: string }>()
);

export const updateWorkPackage = createAction(
  '[FabWorkPackages] Update Work Package',
  props<{ id: string; request: IUpdateWorkPackageRequest; apiMessagesContext?: string }>()
);
export const updateWorkPackageSuccess = createAction(
  '[FabWorkPackages] Update Work Package Success',
  props<{ workPackage: IWorkPackage }>()
);
export const updateWorkPackageFailure = createAction(
  '[FabWorkPackages] Update Work Package Failure',
  props<{ error: string }>()
);

export const deleteWorkPackage = createAction(
  '[FabWorkPackages] Delete Work Package',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const deleteWorkPackageSuccess = createAction(
  '[FabWorkPackages] Delete Work Package Success',
  props<{ id: string }>()
);
export const deleteWorkPackageFailure = createAction(
  '[FabWorkPackages] Delete Work Package Failure',
  props<{ error: string }>()
);

// ─── Lifecycle ───────────────────────────────────────────────────────────────

export const resetWorkPackageMutationState = createAction(
  '[FabWorkPackages] Reset Work Package Mutation State'
);


