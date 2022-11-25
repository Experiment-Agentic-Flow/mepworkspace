import { Action } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';

export enum LabEqDbsActionTypes {
  LoadLabEqDbs = '[LabEqDbs] Load LabEqDbs',
  LabEqDbsLoaded = '[LabEqDbs] LabEqDbs Loaded',
  LabEqDbsLoadError = '[LabEqDbs] LabEqDbs Load Error',

  CreateLabEqDb = '[LabEqDbs] LabEqDbs Create',
  LabEqDbCreated = "[LabEqDbs] LabEqDbs Created",

  LabEqDbUpdated = "[LabEqDbs] LabEqDbs Updated",
  LabEqDbUpdate = "[LabEqDbs] LabEqDbs Update",
  LabEqDbUpdateError = "[LabEqDbs] LabEqDbs Update Error",

  LabEqDbDelete = '[LabEqDb] LabEqDb Delete',
  LabEqDbDeleted = '[LabEqDb] LabEqDb Deleted',
  LabEqDbDeleteError = '[LabEqDb] LabEqDb Delete Error',

  DuplicateLabEqDb = '[LabEqDb] LabEqDb Duplicate',
  LabEqDbDuplicated = '[LabEqDb] LabEqDb Duplicated',
  LabEqDbDuplicateError = '[LabEqDb] LabEqDb Duplicate Error',

  RestoreLabEqDb = '[LabEqDb] LabEqDb Restore',
  LabEqDbRestored = '[LabEqDb] LabEqDb Restored',
  LabEqDbRestoreError = '[LabEqDb] LabEqDb Restore Error',

  ClearRestoredLabEqDb = '[LabEqDb] Clear Restored LabEqDb',
  ClearDeletedLabEqDb = '[LabEqDb] Clear Deleted LabEqDb',
  ClearLabEqDbUpdateError = '[LabEqDb] Clear LabEqDb Update Error',
  ClearLabEqDb = '[LabEqDb] Clear LabEqDb',
  ClearLabEqDbError = '[LabEqDb] Clear LabEqDb Error',
  ClearDuplicatedLabEqDb = '[LabEqDb] Clear Duplicated LabEqDb',
  ClearCreatedLabEqDb = '[LabEqDb] Clear Created LabEqDb',
  ClearUpdatedLabEqDb = '[LabEqDb] Clear Updated LabEqDb',

  LabEqDbHardDelete = "[LabEqDbs] LabEqDbs Hard Delete",
  LabEqDbHardDeleted = "[LabEqDbs] LabEqDbs Hard Deleted",
  LabEqDbHardDeleteError = "[LabEqDbs] LabEqDbs Hard Delete Error",
}

//Load all LabEqDbs (labor or equipment)
export class LoadLabEqDbs implements Action {
  readonly type = LabEqDbsActionTypes.LoadLabEqDbs;
  constructor(public labEqType: LabEqType) { }
}

export class LabEqDbsLoadError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbsLoadError;
  constructor(public payload: any) { }
}

export class LabEqDbsLoaded implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbsLoaded;
  constructor(public payload: LabEqDbDto[]) { }
}

//Create LabEqDb
export class CreateLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.CreateLabEqDb;
  constructor(public payload: LabEqDbDto) { }
}

export class LabEqDbCreated implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbCreated;
  constructor(public payload: LabEqDbDto) { }
}
//Update LabEqDb
export class LabEqDbUpdate implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbUpdate;
  constructor(public payload: LabEqDbDto, public patch: JsonPatch) { }
}

export class LabEqDbUpdated implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbUpdated;
  constructor(public payload: LabEqDbDto) { }
}

export class LabEqDbUpdateError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbUpdateError;
  constructor(public payload: { id: string, error: HttpErrorResponse }) { }
}

//Delete LabEqDb
export class LabEqDbDelete implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDelete;
  constructor(public id: string) { }
}

export class LabEqDbDeleted implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDeleted;
  constructor(public payload: string) { }
}

export class LabEqDbDeleteError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDeleteError;
  constructor(public payload: any) { }
}

//Duplicate LabEqDb
export class DuplicateLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.DuplicateLabEqDb;
  constructor(public payload: string) { }
}

export class LabEqDbDuplicated implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDuplicated;
  constructor(public payload: LabEqDbDto) { };
}

export class LabEqDbDuplicateError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDuplicateError;
  constructor(public payload: any) { }
}

export class ClearDuplicatedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearDuplicatedLabEqDb;
}

// Restore LabEqDb
export class RestoreLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.RestoreLabEqDb;
  constructor(public payload: string) { }
}

export class LabEqDbRestored implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbRestored;
  constructor(public payload: LabEqDbDto) { };
}

export class LabEqDbRestoreError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbRestoreError;
  constructor(public payload: any) { }
}

export class ClearRestoredLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearRestoredLabEqDb;
}

export class ClearDeletedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearDeletedLabEqDb;
}

export class ClearLabEqDbUpdateError implements Action {
  readonly type = LabEqDbsActionTypes.ClearLabEqDbUpdateError;
}

export class ClearLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearLabEqDb;
}

export class ClearCreatedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearCreatedLabEqDb;
}
//Hard Delete LabEqDb
export class LabEqDbHardDelete implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbHardDelete;
  constructor(public id: string) { }
}

export class LabEqDbHardDeleted implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbHardDeleted;
  constructor(public id: string) { }
}

export class LabEqDbHardDeleteError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbHardDeleteError;
  constructor(public payload: any) { }
}

export class ClearUpdatedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearUpdatedLabEqDb;
}

export type LabEqDbsAction = LoadLabEqDbs | LabEqDbsLoaded | LabEqDbsLoadError | CreateLabEqDb | LabEqDbCreated | LabEqDbUpdate | LabEqDbUpdated | LabEqDbUpdateError
  | LabEqDbDelete | LabEqDbDeleted | LabEqDbDeleteError | DuplicateLabEqDb | LabEqDbDuplicated | LabEqDbDuplicateError | ClearLabEqDbUpdateError | ClearCreatedLabEqDb |
  RestoreLabEqDb | LabEqDbRestored | LabEqDbRestoreError | LabEqDbHardDelete | LabEqDbHardDeleted | LabEqDbHardDeleteError | ClearRestoredLabEqDb | ClearDeletedLabEqDb | ClearLabEqDb | ClearDuplicatedLabEqDb | ClearUpdatedLabEqDb;

export const fromLabEqDbsActions = {
  LoadLabEqDbs,
  LabEqDbsLoaded,
  LabEqDbsLoadError,
  CreateLabEqDb,
  LabEqDbCreated,
  LabEqDbUpdate: LabEqDbUpdate,
  LabEqDbUpdated: LabEqDbUpdated,
  LabEqDbUpdateError: LabEqDbUpdateError,
  LabEqDbDelete,
  LabEqDbDeleted,
  LabEqDbDeleteError,
  DuplicateLabEqDb,
  LabEqDbDuplicated,
  LabEqDbDuplicateError,
  RestoreLabEqDb,
  LabEqDbRestored,
  LabEqDbRestoreError,
  ClearUpdatedLabEqDb,
  ClearLabEqDbUpdateError: ClearLabEqDbUpdateError,
  LabEqDbHardDelete,
  LabEqDbHardDeleted,
  LabEqDbHardDeleteError,
  ClearRestoredLabEqDb,
  ClearDeletedLabEqDb,
  ClearLabEqDb,
  ClearDuplicatedLabEqDb,
  ClearCreatedLabEqDb
};
