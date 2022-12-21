import { Action, createAction, props } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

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
  LoadTrades = '[LabEqDbs] Load Trades',
  TradesLoaded = '[LabEqDbs] Trades Loaded',
  TradesLoadError = '[LabEqDbs] Trades Load Error',
  
  CreateTrade = '[LabEqDbs] Trade Create',
  TradeCreated = "[LabEqDbs] Trade Created",
  TradeCreateError = "[LabEqDbs] Trade Create Error",
  
  TradeUpdated = "[LabEqDbs] Trade Updated",
  TradeUpdate = "[LabEqDbs] Trade Update",
  TradeUpdateError = "[LabEqDbs] Trade Update Error",

  TradeDelete = '[LabEqDbs] Trade Delete',
  TradeDeleted = '[LabEqDbs] Trade Deleted',
  TradeDeleteError = '[LabEqDbs] Trade Delete Error',

  // Crews
  LoadCrews = '[LabEqDbs] Load Crews',
  CrewsLoaded = '[LabEqDbs] Crews Loaded',
  CrewsLoadError = '[LabEqDbs] Crews Load Error',

  CreateCrew = '[LabEqDbs] Crew Create',
  CrewCreated = "[LabEqDbs] Crew Created",
  CrewCreateError = "[LabEqDbs] Crew Create Error",

  CrewUpdate = "[LabEqDbs] Crew Update",
  CrewUpdated = "[LabEqDbs] Crew Updated",
  CrewUpdateError = "[LabEqDbs] Crew Update Error",

  CrewDelete = '[LabEqDbs] Crew Delete',
  CrewDeleted = '[LabEqDbs] Crew Deleted',
  CrewDeleteError = '[LabEqDbs] Crew Delete Error',

  // Blends
  LoadBlendedRateTable = '[LabEqDbs] Load BlendedRateTable',
  BlendedRateTableLoaded = '[LabEqDbs] BlendedRateTable Loaded',
  BlendedRateTableLoadError = '[LabEqDbs] BlendedRateTable Load Error',

  CreateBlendedRateTable = '[LabEqDbs] BlendedRateTable Create',
  BlendedRateTableCreated = '[LabEqDbs] BlendedRateTable Created',
  BlendedRateTableCreateError = '[LabEqDbs] BlendedRateTable Create Error',

  UpdateBlendedRateTable = '[LabEqDbs] BlendedRateTable Update',
  BlendedRateTableUpdated = '[LabEqDbs] BlendedRateTable Updated',
  BlendedRateTableUpdateError = '[LabEqDbs] BlendedRateTable Update Error',

  BlendedRateTableDelete = '[LabEqDbs] BlendedRateTable Delete',
  BlendedRateTableDeleted = '[LabEqDbs] BlendedRateTable Deleted',
  BlendedRateTableDeleteError = '[LabEqDbs] BlendedRateTable Delete Error',  

  // Ratetable
  LoadRatetable = '[LabEqDbs] Load Ratetables',
  RatetableLoaded = '[LabEqDbs] Ratetables Loaded',
  RatetableLoadError = '[LabEqDbs] Ratetables Load Error',
  SelectedRatetableIdChanged = '[LabEqDbs] Set Selected Ratetable Id',

  CreateRatetable = '[LabEqDbs] Ratetable Create',
  RatetableCreated = "[LabEqDbs] Ratetable Created",
  RatetableCreateError = "[LabEqDbs] Ratetable Create Error",

  RatetableUpdate = "[LabEqDbs] Ratetable Update",
  RatetableUpdated = "[LabEqDbs] Ratetable Updated",
  RatetableUpdateError = "[LabEqDbs] Ratetable Update Error",

  RatetableDelete = '[LabEqDbs] Ratetable Delete',
  RatetableDeleted = '[LabEqDbs] Ratetable Deleted',
  RatetableDeleteError = '[LabEqDbs] Ratetable Delete Error',

  // RatetableMembers
  LoadRatetableMembers = '[LabEqDbs] Load Ratetable Members',
  RatetableMembersLoaded = '[LabEqDbs] Ratetable Members Loaded',
  RatetableMembersLoadError = '[LabEqDbs] Ratetable Members Load Error',

  CreateRatetableMembers = '[LabEqDbs] Ratetable Members Create',
  RatetableMembersCreated = "[LabEqDbs] Ratetable Members Created",
  RatetableMembersCreateError = "[LabEqDbs] Ratetable Members Create Error",

  RatetableMembersUpdate = "[LabEqDbs] Ratetable Members Update",
  RatetableMembersUpdated = "[LabEqDbs] Ratetable Members Updated",
  RatetableMembersUpdateError = "[LabEqDbs] Ratetable Members Update Error",

  RatetableMembersDelete = '[LabEqDbs] Ratetable Members Delete',
  RatetableMembersDeleted = '[LabEqDbs] Ratetable Members Deleted',
  RatetableMembersDeleteError = '[LabEqDbs] Ratetable Members Delete Error',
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

/** Load Crew */
export const LoadCrews = createAction(LabEqDbsActionTypes.LoadCrews, props<{ payload:string}>());
export const CrewLoadError = createAction(LabEqDbsActionTypes.CrewsLoadError, props<{ error: any }>());
export const CrewsLoaded = createAction(LabEqDbsActionTypes.CrewsLoaded, props<{ payload: LabEqCrewDto[] }>());

/** Create LabEqCrew */
export const CreateCrew = createAction(LabEqDbsActionTypes.CreateCrew, props<{ payload: LabEqCrewDto }>());
export const CrewCreated = createAction(LabEqDbsActionTypes.CrewCreated, props<{ payload: LabEqCrewDto }>());
export const CrewCreateError  = createAction(LabEqDbsActionTypes.CrewCreateError , props<{ payload: LabEqCrewDto, error: any }>());

/** Update LabEqCrew */
export const CrewUpdate  = createAction(LabEqDbsActionTypes.CrewUpdate , props<{ payload: LabEqCrewDto }>());
export const CrewUpdated  = createAction(LabEqDbsActionTypes.CrewUpdated , props<{ payload: LabEqCrewDto }>());
export const CrewUpdateError  = createAction(LabEqDbsActionTypes.CrewUpdateError , props<{ payload: LabEqCrewDto, error: any }>());

/** Delete LabEqCrew */
export const CrewDelete  = createAction(LabEqDbsActionTypes.CrewDelete , props<{ id: string }>());
export const CrewDeleted  = createAction(LabEqDbsActionTypes.CrewDeleted , props<{ id: string }>());
export const CrewDeleteError  = createAction(LabEqDbsActionTypes.CrewDeleteError , props<{ error: any }>());

//BlendedRateTable
export const LoadBlendedRateTable = createAction(LabEqDbsActionTypes.LoadBlendedRateTable , props<{ payload: string}>());
export const BlendedRateTableLoaded = createAction(LabEqDbsActionTypes.BlendedRateTableLoaded , props<{ payload: LabEqBlendedRateTableDto[]}>());
export const BlendedRateTableLoadError = createAction(LabEqDbsActionTypes.BlendedRateTableLoadError , props<{ error: any}>());

/** Create BlendedRateTable */
export const CreateBlendedRateTable = createAction(LabEqDbsActionTypes.CreateBlendedRateTable, props<{ payload: LabEqBlendedRateTableDto }>());
export const BlendedRateTableCreated = createAction(LabEqDbsActionTypes.BlendedRateTableCreated, props<{ payload: LabEqBlendedRateTableDto }>());
export const BlendedRateTableCreateError  = createAction(LabEqDbsActionTypes.BlendedRateTableCreateError , props<{ payload: LabEqBlendedRateTableDto, error: any }>());

/** Update BlendedRateTable */
export const BlendedRateTableUpdate  = createAction(LabEqDbsActionTypes.UpdateBlendedRateTable , props<{ payload: LabEqBlendedRateTableDto }>());
export const BlendedRateTableUpdated  = createAction(LabEqDbsActionTypes.BlendedRateTableUpdated , props<{ payload: LabEqBlendedRateTableDto }>());
export const BlendedRateTableUpdateError  = createAction(LabEqDbsActionTypes.BlendedRateTableUpdateError , props<{ payload: LabEqBlendedRateTableDto, error: any }>());

/** Delete BlendedRateTable */
export const BlendedRateTableDelete  = createAction(LabEqDbsActionTypes.BlendedRateTableDelete , props<{ id: string }>());
export const BlendedRateTableDeleted  = createAction(LabEqDbsActionTypes.BlendedRateTableDeleted , props<{ id: string }>());
export const BlendedRateTableDeleteError  = createAction(LabEqDbsActionTypes.BlendedRateTableDeleteError , props<{ error: any }>());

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

/** Load Ratetable */
export const LoadRatetables = createAction(LabEqDbsActionTypes.LoadRatetable, props<{ payload:string}>());
export const RatetablesLoadError = createAction(LabEqDbsActionTypes.RatetableLoadError, props<{ error: any }>());
export const RatetablesLoaded = createAction(LabEqDbsActionTypes.RatetableLoaded, props<{ payload: LabEqRateTableDto[] }>());
export const SelectedRatetableIdChanged = createAction(LabEqDbsActionTypes.SelectedRatetableIdChanged, props<{ id: string }>());

/** Create Ratetable */
export const CreateRatetable = createAction(LabEqDbsActionTypes.CreateRatetable, props<{ payload: LabEqRateTableDto }>());
export const RatetableCreated = createAction(LabEqDbsActionTypes.RatetableCreated, props<{ payload: LabEqRateTableDto }>());
export const RatetableCreateError  = createAction(LabEqDbsActionTypes.RatetableCreateError , props<{ payload: LabEqRateTableDto, error: any }>());

/** Update Ratetable */
export const RatetableUpdate  = createAction(LabEqDbsActionTypes.RatetableUpdate , props<{ payload: LabEqRateTableDto }>());
export const RatetableUpdated  = createAction(LabEqDbsActionTypes.RatetableUpdated , props<{ payload: LabEqRateTableDto }>());
export const RatetableUpdateError  = createAction(LabEqDbsActionTypes.RatetableUpdateError , props<{ payload: LabEqRateTableDto, error: any }>());

/** Delete Ratetable */
export const RatetableDelete  = createAction(LabEqDbsActionTypes.RatetableDelete , props<{ id: string }>());
export const RatetableDeleted  = createAction(LabEqDbsActionTypes.RatetableDeleted , props<{ id: string }>());
export const RatetableDeleteError  = createAction(LabEqDbsActionTypes.RatetableDeleteError , props<{ error: any }>());

/** Load RatetableMembers */
export const LoadRatetableMembers = createAction(LabEqDbsActionTypes.LoadRatetableMembers, props<{ payload:string}>());
export const RatetableMembersLoadError = createAction(LabEqDbsActionTypes.RatetableMembersLoadError, props<{ error: any }>());
export const RatetableMembersLoaded = createAction(LabEqDbsActionTypes.RatetableMembersLoaded, props<{ payload: LabEqRateTableMemberDto[] }>());

/** Create RatetableMembers */
export const CreateRatetableMembers = createAction(LabEqDbsActionTypes.CreateRatetableMembers, props<{ payload: LabEqRateTableMemberDto }>());
export const RatetableMembersCreated = createAction(LabEqDbsActionTypes.RatetableMembersCreated, props<{ payload: LabEqRateTableMemberDto }>());
export const RatetableMembersCreateError  = createAction(LabEqDbsActionTypes.RatetableMembersCreateError , props<{ payload: LabEqRateTableMemberDto, error: any }>());

/** Update RatetableMembers */
export const RatetableMembersUpdate  = createAction(LabEqDbsActionTypes.RatetableMembersUpdate , props<{ payload: LabEqRateTableMemberDto }>());
export const RatetableMembersUpdated  = createAction(LabEqDbsActionTypes.RatetableMembersUpdated , props<{ payload: LabEqRateTableMemberDto }>());
export const RatetableMembersUpdateError  = createAction(LabEqDbsActionTypes.RatetableMembersUpdateError , props<{ payload: LabEqRateTableMemberDto, error: any }>());

/** Delete RatetableMembers */
export const RatetableMembersDelete  = createAction(LabEqDbsActionTypes.RatetableMembersDelete , props<{ ids: string[] }>());
export const RatetableMembersDeleted  = createAction(LabEqDbsActionTypes.RatetableMembersDeleted , props<{ ids: string[] }>());
export const RatetableMembersDeleteError  = createAction(LabEqDbsActionTypes.RatetableMembersDeleteError , props<{ error: any }>());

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
  ClearCreatedLabEqDb,
  CreateRatetable,
  RatetableCreated,
  RatetableUpdate,
  RatetableUpdated,
  RatetableUpdateError,
  RatetableDelete,
  RatetableDeleted,
  RatetableDeleteError,
};
