import { Action } from '@ngrx/store';
//import { CostType } from './costtypes.reducer';
//import { CostType } from './costtypes.reducer';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { HttpErrorResponse } from '@angular/common/http';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';

export enum CosttypesActionTypes {
  LoadCosttypes = '[Costtypes] Load Costtypes',
  CosttypesLoaded = '[Costtypes] Costtypes Loaded',
  CosttypesLoadError = '[Costtypes] Costtypes Load Error',

  CreateCostType = '[Costtypes] Costtypes Create',
  CostTypeCreated = '[Costtypes] Costtypes Created',

  CostTypeEdited = '[Costtypes] Costtypes Edited',
  CostTypeEdit = '[Costtypes] Costtypes Edit',
  CostTypeEditError = '[Costtypes] Costtypes Edit Error',

  CostTypeDelete = '[CostType] CostType Delete',
  CostTypeDeleted = '[CostType] CostType Deleted',
  CostTypeDeleteError = '[CostType] CostType Delete Error',

  DuplicateCostType = '[CostType] CostType Duplicate',
  CostTypeDuplicated = '[CostType] CostType Duplicated',
  CostTypeDuplicateError = '[CostType] CostType Duplicate Error',

  RestoreCostType = '[CostType] CostType Restore',
  CostTypeRestored = '[CostType] CostType Restored',
  CostTypeRestoreError = '[CostType] CostType Restore Error',

  ClearRestoredCostType = '[CostType] Clear Restored CostType',
  ClearDeletedCostType = '[CostType] Clear Deleted CostType',
  ClearCostTypeEditError = '[CostType] Clear CostType Edit Error',
  ClearCostTypeLoadError = '[CostType] Clear CostType Load Error',
  ClearCostType = '[CostType] Clear CostType',
  ClearCostTypeError = '[CostType] Clear CostType Error',
  ClearDuplicatedCostType = '[CostType] Clear Duplicated CostType',
  ClearCreatedCostType = '[CostType] Clear Created CostType',
  ClearUpdatedCostType = '[CostType] Clear Updated CostType',

  CostTypeHardDelete = '[Costtypes] Costtypes Hard Delete',
  CostTypeHardDeleted = '[Costtypes] Costtypes Hard Deleted',
  CostTypeHardDeleteError = '[Costtypes] Costtypes Hard Delete Error',
}

//Load all costtypes
export class LoadCosttypes implements Action {
  readonly type = CosttypesActionTypes.LoadCosttypes;
  constructor() {}
}

export class CosttypesLoadError implements Action {
  readonly type = CosttypesActionTypes.CosttypesLoadError;
  constructor(public payload: any) {}
}

export class CosttypesLoaded implements Action {
  readonly type = CosttypesActionTypes.CosttypesLoaded;
  constructor(public payload: CostTypeDto[]) {}
}

//Create costtype
export class CreateCostType implements Action {
  readonly type = CosttypesActionTypes.CreateCostType;
  constructor(public payload: CostTypeDto) {}
}

export class CostTypeCreated implements Action {
  readonly type = CosttypesActionTypes.CostTypeCreated;
  constructor(public payload: CostTypeDto) {}
}
//Edit costtype
export class CostTypeEdit implements Action {
  readonly type = CosttypesActionTypes.CostTypeEdit;
  constructor(
    public payload: CostTypeDto,
    public patch: JsonPatch
  ) {}
}

export class CostTypeEdited implements Action {
  readonly type = CosttypesActionTypes.CostTypeEdited;
  constructor(public payload: CostTypeDto) {}
}

export class CostTypeEditError implements Action {
  readonly type = CosttypesActionTypes.CostTypeEditError;
  constructor(public payload: { id: string; error: HttpErrorResponse }) {}
}

//Delete costtype
export class CostTypeDelete implements Action {
  readonly type = CosttypesActionTypes.CostTypeDelete;
  constructor(public id: string) {}
}

export class CostTypeDeleted implements Action {
  readonly type = CosttypesActionTypes.CostTypeDeleted;
  constructor(public payload: string) {}
}

export class CostTypeDeleteError implements Action {
  readonly type = CosttypesActionTypes.CostTypeDeleteError;
  constructor(public payload: any) {}
}

//Duplicate costtype
export class DuplicateCostType implements Action {
  readonly type = CosttypesActionTypes.DuplicateCostType;
  constructor(public payload: string) {}
}

export class CostTypeDuplicated implements Action {
  readonly type = CosttypesActionTypes.CostTypeDuplicated;
  constructor(public payload: CostTypeDto) {}
}

export class CostTypeDuplicateError implements Action {
  readonly type = CosttypesActionTypes.CostTypeDuplicateError;
  constructor(public payload: any) {}
}

export class ClearDuplicatedCostType implements Action {
  readonly type = CosttypesActionTypes.ClearDuplicatedCostType;
}

// Restore costtype
export class RestoreCostType implements Action {
  readonly type = CosttypesActionTypes.RestoreCostType;
  constructor(public payload: string) {}
}

export class CostTypeRestored implements Action {
  readonly type = CosttypesActionTypes.CostTypeRestored;
  constructor(public payload: CostTypeDto) {}
}

export class CostTypeRestoreError implements Action {
  readonly type = CosttypesActionTypes.CostTypeRestoreError;
  constructor(public payload: any) {}
}

export class ClearRestoredCostType implements Action {
  readonly type = CosttypesActionTypes.ClearRestoredCostType;
}

export class ClearDeletedCostType implements Action {
  readonly type = CosttypesActionTypes.ClearDeletedCostType;
}

export class ClearCostTypeEditError implements Action {
  readonly type = CosttypesActionTypes.ClearCostTypeEditError;
}

export class ClearCostTypeLoadError implements Action {
  readonly type = CosttypesActionTypes.ClearCostTypeLoadError;
}

export class ClearCostType implements Action {
  readonly type = CosttypesActionTypes.ClearCostType;
}

export class ClearCreatedCostType implements Action {
  readonly type = CosttypesActionTypes.ClearCreatedCostType;
}
//Hard Delete costtype
export class CostTypeHardDelete implements Action {
  readonly type = CosttypesActionTypes.CostTypeHardDelete;
  constructor(public id: string) {}
}

export class CostTypeHardDeleted implements Action {
  readonly type = CosttypesActionTypes.CostTypeHardDeleted;
  constructor(public id: string) {}
}

export class CostTypeHardDeleteError implements Action {
  readonly type = CosttypesActionTypes.CostTypeHardDeleteError;
  constructor(public payload: any) {}
}

export class ClearUpdatedCostType implements Action {
  readonly type = CosttypesActionTypes.ClearUpdatedCostType;
}

export type CosttypesAction =
  | LoadCosttypes
  | CosttypesLoaded
  | CosttypesLoadError
  | CreateCostType
  | CostTypeCreated
  | CostTypeEdit
  | CostTypeEdited
  | CostTypeEditError
  | CostTypeDelete
  | CostTypeDeleted
  | CostTypeDeleteError
  | DuplicateCostType
  | CostTypeDuplicated
  | CostTypeDuplicateError
  | ClearCostTypeEditError
  | ClearCostTypeLoadError
  | ClearCreatedCostType
  | RestoreCostType
  | CostTypeRestored
  | CostTypeRestoreError
  | CostTypeHardDelete
  | CostTypeHardDeleted
  | CostTypeHardDeleteError
  | ClearRestoredCostType
  | ClearDeletedCostType
  | ClearCostType
  | ClearDuplicatedCostType
  | ClearUpdatedCostType;

export const fromCosttypesActions = {
  LoadCosttypes,
  CosttypesLoaded,
  CosttypesLoadError,
  ClearCostTypeLoadError,
  CreateCostType,
  CostTypeCreated,
  CostTypeEdit,
  CostTypeEdited,
  CostTypeEditError,
  CostTypeDelete,
  CostTypeDeleted,
  CostTypeDeleteError,
  DuplicateCostType,
  CostTypeDuplicated,
  CostTypeDuplicateError,
  RestoreCostType,
  CostTypeRestored,
  CostTypeRestoreError,
  ClearUpdatedCostType,
  ClearCostTypeEditError,
  CostTypeHardDelete,
  CostTypeHardDeleted,
  CostTypeHardDeleteError,
  ClearRestoredCostType,
  ClearDeletedCostType,
  ClearCostType,
  ClearDuplicatedCostType,
  ClearCreatedCostType,
};
