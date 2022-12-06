import { Action, createAction, props } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

export enum LabEqDbsActionTypes {
  LoadLabEqDbs = '[LabEqDbs] Load LabEqDbs',
  LabEqDbsLoaded = '[LabEqDbs] LabEqDbs Loaded',
  LabEqDbsLoadError = '[LabEqDbs] LabEqDbs Load Error',

  CreateLabEqDb = '[LabEqDbs] LabEqDbs Create',
  LabEqDbCreated = "[LabEqDbs] LabEqDbs Created",
  LabEqDbCreateError = "[LabEqDbs] LabEqDbs Create Error",

  SelectedDbIdChanged = '[LabEqDbs] Set Selected DB ID',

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
    //Trades
  LoadTrades = '[Trades] Load Trades',
  TradesLoaded = '[Trades] Trades Loaded',
  TradesLoadError = '[Trades] Trades Load Error',
  
  CreateTrade = '[Trades] Trade Create',
  TradeCreated = "[Trades] Trade Created",
  TradeCreateError = "[Trade] Trade Create Error",
  
  TradeUpdated = "[Trade] Trade Updated",
  TradeUpdate = "[Trade] Trade Update",
  TradeUpdateError = "[Trade] Trade Update Error",

  TradeDelete = '[Trade] Trade Delete',
  TradeDeleted = '[Trade] Trade Deleted',
  TradeDeleteError = '[Trade] Trade Delete Error',

  /** ********************************************************************* ******************
  |   *                          CREW ACTION EVENT BEGIN                                 *   |
  *** ********************************************************************* *****************/  
  LoadLabEqCrews = '[LabEqCrew] Load LabEqCrew',
  LabEqCrewLoaded = '[LabEqCrew] LabEqCrew Loaded',
  LabEqCrewLoadError = '[LabEqCrew] LabEqCrew Load Error',

  CreateLabEqCrew = '[LabEqCrew] LabEqCrew Create',
  LabEqCrewCreated = "[LabEqCrew] LabEqCrew Created",
  LabEqCrewCreatError = "[LabEqCrew] LabEqCrew Create Error",

  LabEqCrewUpdated = "[LabEqCrew] LabEqCrew Updated",
  LabEqCrewUpdate = "[LabEqCrew] LabEqCrew Update",
  LabEqCrewUpdateError = "[LabEqCrew] LabEqCrew Update Error",

  LabEqCrewDelete = '[LabEqCrew] LabEqCrew Delete',
  LabEqCrewDeleted = '[LabEqCrew] LabEqCrew Deleted',
  LabEqCrewDeleteError = '[LabEqCrew] LabEqCrew Delete Error',
  /** ********************************************************************* ******************
  |   *                          CREW ACTION EVENT END                                   *   |
  *** ********************************************************************* *****************/

}

//Load LabEqDb
export const LoadLabEqDbs = createAction(LabEqDbsActionTypes.LoadLabEqDbs);

export const LabEqDbsLoadError = createAction(LabEqDbsActionTypes.LabEqDbsLoadError, props<{ error: any }>());

export const LabEqDbsLoaded = createAction(LabEqDbsActionTypes.LabEqDbsLoaded, props<{ payload: LabEqDbDto[] }>());

export const SelectedDbIdChanged = createAction(LabEqDbsActionTypes.SelectedDbIdChanged, props<{ id: string }>());

//Create LabEqDb
export const CreateLabEqDb = createAction(LabEqDbsActionTypes.CreateLabEqDb, props<{ payload: LabEqDbDto }>());

export const LabEqDbCreated = createAction(LabEqDbsActionTypes.LabEqDbCreated, props<{ payload: LabEqDbDto }>());

export const LabEqDbCreateError = createAction(LabEqDbsActionTypes.LabEqDbUpdateError, props<{ payload: LabEqDbDto, error: any }>());

//Update LabEqDb
export const LabEqDbUpdate = createAction(LabEqDbsActionTypes.LabEqDbUpdate, props<{ payload: LabEqDbDto }>());

export const LabEqDbUpdated = createAction(LabEqDbsActionTypes.LabEqDbUpdated, props<{ payload: LabEqDbDto }>());

export const LabEqDbUpdateError = createAction(LabEqDbsActionTypes.LabEqDbUpdateError, props<{ payload: LabEqDbDto, error: any }>());

//Delete LabEqDb
export const LabEqDbDelete = createAction(LabEqDbsActionTypes.LabEqDbDelete, props<{ id: string }>());

export const LabEqDbDeleted = createAction(LabEqDbsActionTypes.LabEqDbDeleted, props<{ id: string }>());

export const LabEqDbDeleteError = createAction(LabEqDbsActionTypes.LabEqDbDeleteError, props<{ error: any }>());

/** ********************************************************************* ******************
|   *                          CREW ACTION BEGIN                                       *   |
*** ********************************************************************* *****************/
/** Load LabEqCrew */
export const LoadLabEqCrews = createAction(LabEqDbsActionTypes.LoadLabEqCrews, props<{ payload:string}>());
export const LabEqCrewLoadError = createAction(LabEqDbsActionTypes.LabEqCrewLoadError, props<{ error: any }>());
export const LabEqCrewLoaded = createAction(LabEqDbsActionTypes.LabEqCrewLoaded, props<{ payload: LabEqCrewDto[] }>());

/** Create LabEqCrew */
export const CreateLabEqCrew = createAction(LabEqDbsActionTypes.CreateLabEqCrew, props<{ payload: LabEqCrewDto }>());
export const LabEqCrewCreated = createAction(LabEqDbsActionTypes.LabEqCrewCreated, props<{ payload: LabEqCrewDto }>());
export const LabEqCrewCreateError  = createAction(LabEqDbsActionTypes.LabEqCrewCreatError , props<{ payload: LabEqCrewDto, error: any }>());

/** Update LabEqCrew */
export const LabEqCrewUpdate  = createAction(LabEqDbsActionTypes.LabEqCrewUpdate , props<{ payload: LabEqCrewDto }>());
export const LabEqCrewUpdated  = createAction(LabEqDbsActionTypes.LabEqCrewUpdated , props<{ payload: LabEqCrewDto }>());
export const LabEqCrewUpdateError  = createAction(LabEqDbsActionTypes.LabEqCrewUpdateError , props<{ payload: LabEqCrewDto, error: any }>());

/** Delete LabEqCrew */
export const LabEqCrewDelete  = createAction(LabEqDbsActionTypes.LabEqCrewDelete , props<{ id: string }>());
export const LabEqCrewDeleted  = createAction(LabEqDbsActionTypes.LabEqCrewDeleted , props<{ id: string }>());
export const LabEqCrewDeleteError  = createAction(LabEqDbsActionTypes.LabEqCrewDeleteError , props<{ error: any }>());
/** ********************************************************************* ******************
|   *                          CREW ACTION END                                         *   |
*** ********************************************************************* *****************/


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
//Load Trades
export const LoadTrades = createAction(LabEqDbsActionTypes.LoadTrades, props<{ payload:string}>());
export const TradesLoadError = createAction(LabEqDbsActionTypes.TradesLoadError, props<{ error: any }>());
export const TradesLoaded = createAction(LabEqDbsActionTypes.TradesLoaded, props<{ payload: LabEqTradeDto[] }>());

//Create Trade
export const CreateTrade = createAction(LabEqDbsActionTypes.CreateTrade, props<{ payload: LabEqTradeDto }>());
export const TradeCreated = createAction(LabEqDbsActionTypes.TradeCreated, props<{ payload: LabEqTradeDto }>());
export const TradeCreateError  = createAction(LabEqDbsActionTypes.TradeCreateError , props<{ payload: LabEqTradeDto, error: any }>());

//Update Trade
export const TradeUpdate  = createAction(LabEqDbsActionTypes.TradeUpdate , props<{ payload: LabEqTradeDto }>());
export const TradeUpdated  = createAction(LabEqDbsActionTypes.TradeUpdated , props<{ payload: LabEqTradeDto }>());
export const TradeUpdateError  = createAction(LabEqDbsActionTypes.TradeUpdateError , props<{ payload: LabEqTradeDto, error: any }>());

//Delete Trade
export const TradeDelete  = createAction(LabEqDbsActionTypes.TradeDelete , props<{ id: string }>());
export const TradeDeleted  = createAction(LabEqDbsActionTypes.TradeDeleted , props<{ id: string }>());
export const TradeDeleteError  = createAction(LabEqDbsActionTypes.TradeDeleteError , props<{ error: any }>());


export type LabEqDbsAction = DuplicateLabEqDb | LabEqDbDuplicated | LabEqDbDuplicateError | ClearLabEqDbUpdateError | ClearCreatedLabEqDb |
  RestoreLabEqDb | LabEqDbRestored | LabEqDbRestoreError | LabEqDbHardDelete | LabEqDbHardDeleted | LabEqDbHardDeleteError | ClearRestoredLabEqDb | ClearDeletedLabEqDb | ClearLabEqDb | ClearDuplicatedLabEqDb | ClearUpdatedLabEqDb;

export const fromLabEqDbsActions = {
  CreateLabEqDb,
  LabEqDbCreated,
  SelectedDbIdChanged,
  LabEqDbUpdate: LabEqDbUpdate,
  LabEqDbUpdated: LabEqDbUpdated,
  LabEqDbUpdateError: LabEqDbUpdateError,
  LabEqDbDelete,
  LabEqDbDeleted,
  LabEqDbDeleteError,
  CreateTrade,
  TradeCreated,
  TradeUpdate,
  TradeUpdated,
  TradeUpdateError,
  TradeDelete,
  TradeDeleted,
  TradeDeleteError,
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
