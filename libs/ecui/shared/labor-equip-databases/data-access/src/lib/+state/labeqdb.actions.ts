import { Action, createAction, props } from '@ngrx/store';
import { LabEqDbDto, LabEqType } from '../models/dto/lab-eq-db-dto';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';

export enum LabEqDbsActionTypes {
  LoadLabEqDbs = '[LabEqDbs] Load LabEqDbs',
  LabEqDbsLoaded = '[LabEqDbs] LabEqDbs Loaded',
  LabEqDbsLoadError = '[LabEqDbs] LabEqDbs Load Error',

  CreateLabEqDb = '[LabEqDbs] LabEqDbs Create',
  LabEqDbCreated = '[LabEqDbs] LabEqDbs Created',
  LabEqDbCreateError = '[LabEqDbs] LabEqDbs Create Error',

  SelectedDbIdChanged = '[LabEqDbs] Set Selected DB ID',

  LabEqDbUpdated = '[LabEqDbs] LabEqDbs Updated',
  LabEqDbUpdate = '[LabEqDbs] LabEqDbs Update',
  LabEqDbUpdateError = '[LabEqDbs] LabEqDbs Update Error',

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

  LabEqDbHardDelete = '[LabEqDbs] LabEqDbs Hard Delete',
  LabEqDbHardDeleted = '[LabEqDbs] LabEqDbs Hard Deleted',
  LabEqDbHardDeleteError = '[LabEqDbs] LabEqDbs Hard Delete Error',

  //Trades
  LoadTrades = '[LabEqDbs] Load Trades',
  TradesLoaded = '[LabEqDbs] Trades Loaded',
  TradesLoadError = '[LabEqDbs] Trades Load Error',

  CreateTrade = '[LabEqDbs] Trade Create',
  TradeCreated = '[LabEqDbs] Trade Created',
  TradeCreateError = '[LabEqDbs] Trade Create Error',

  TradeUpdated = '[LabEqDbs] Trade Updated',
  TradeUpdate = '[LabEqDbs] Trade Update',
  TradeUpdateError = '[LabEqDbs] Trade Update Error',

  TradeDelete = '[LabEqDbs] Trade Delete',
  TradeDeleted = '[LabEqDbs] Trade Deleted',
  TradeDeleteError = '[LabEqDbs] Trade Delete Error',

  // Crews
  LoadCrews = '[LabEqDbs] Load Crews',
  CrewsLoaded = '[LabEqDbs] Crews Loaded',
  CrewsLoadError = '[LabEqDbs] Crews Load Error',

  CreateCrew = '[LabEqDbs] Crew Create',
  CrewCreated = '[LabEqDbs] Crew Created',
  CrewCreateError = '[LabEqDbs] Crew Create Error',

  CrewUpdate = '[LabEqDbs] Crew Update',
  CrewUpdated = '[LabEqDbs] Crew Updated',
  CrewUpdateError = '[LabEqDbs] Crew Update Error',

  CrewDelete = '[LabEqDbs] Crew Delete',
  CrewDeleted = '[LabEqDbs] Crew Deleted',
  CrewDeleteError = '[LabEqDbs] Crew Delete Error',

  // Blends
  LoadBlendedRateTable = '[LabEqDbs] Load BlendedRateTable',
  BlendedRateTablesLoaded = '[LabEqDbs] BlendedRateTables Loaded',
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

  // RateTable
  LoadRateTable = '[LabEqDbs] Load RateTables',
  RateTablesLoaded = '[LabEqDbs] RateTables Loaded',
  RateTableLoadError = '[LabEqDbs] RateTables Load Error',
  SelectedRateTableIdChanged = '[LabEqDbs] Set Selected RateTable Id',

  CreateRateTable = '[LabEqDbs] RateTable Create',
  RateTableCreated = '[LabEqDbs] RateTable Created',
  RateTableCreateError = '[LabEqDbs] RateTable Create Error',

  RateTableUpdate = '[LabEqDbs] RateTable Update',
  RateTableUpdated = '[LabEqDbs] RateTable Updated',
  RateTableUpdateError = '[LabEqDbs] RateTable Update Error',

  RateTableDelete = '[LabEqDbs] RateTable Delete',
  RateTableDeleted = '[LabEqDbs] RateTable Deleted',
  RateTableDeleteError = '[LabEqDbs] RateTable Delete Error',

  // RateTableMembers
  LoadRateTableMembers = '[LabEqDbs] Load RateTable Members',
  RateTableMembersLoaded = '[LabEqDbs] RateTable Members Loaded',
  RateTableMembersLoadError = '[LabEqDbs] RateTable Members Load Error',

  CreateRateTableMember = '[LabEqDbs] RateTable Member Create',
  RateTableMemberCreated = '[LabEqDbs] RateTable Member Created',
  RateTableMemberCreateError = '[LabEqDbs] RateTable Member Create Error',

  RateTableMemberUpdate = '[LabEqDbs] RateTable Member Update',
  RateTableMemberUpdated = '[LabEqDbs] RateTable Member Updated',
  RateTableMemberUpdateError = '[LabEqDbs] RateTable Member Update Error',

  RateTableMembersDelete = '[LabEqDbs] RateTable Members Delete',
  RateTableMembersDeleted = '[LabEqDbs] RateTable Members Deleted',
  RateTableMembersDeleteError = '[LabEqDbs] RateTable Members Delete Error',

  // BaseRateColumn
  BaseRateColumnAdd = '[LabEqDbs] Add Base Rate Column',
  BaseRateColumnAdded = '[LabEqDbs] Base Rate Column Added',
  BaseRateColumnAddError = '[LabEqDbs] Add Base Rate Column Error',

  BaseRateColumnRemove = '[LabEqDbs] Remove Base Rate Column',
  BaseRateColumnRemoved = '[LabEqDbs] Base Rate Column Removed',
  BaseRateColumnRemoveError = '[LabEqDbs] Remove Base Rate Column Error',

  // UserRateColumn
  UserRateColumnAdd = '[LabEqDbs] Add User Rate Column',
  UserRateColumnAdded = '[LabEqDbs] User Rate Column Added',
  UserRateColumnAddError = '[LabEqDbs] Add User Rate Column Error',

  UserRateColumnRemove = '[LabEqDbs] Remove User Rate Column',
  UserRateColumnRemoved = '[LabEqDbs] User Rate Column Removed',
  UserRateColumnRemoveError = '[LabEqDbs] Remove User Rate Column Error',
}

//Load LabEqDb
export const LoadLabEqDbs = createAction(LabEqDbsActionTypes.LoadLabEqDbs);

export const LabEqDbsLoadError = createAction(LabEqDbsActionTypes.LabEqDbsLoadError, props<{ error: any }>());

export const LabEqDbsLoaded = createAction(LabEqDbsActionTypes.LabEqDbsLoaded, props<{ payload: LabEqDbDto[] }>());

export const SelectedDbIdChanged = createAction(LabEqDbsActionTypes.SelectedDbIdChanged, props<{ id: string }>());

export const SelectedDbChanged = createAction(
  LabEqDbsActionTypes.SelectedDbIdChanged,
  props<{ payload: LabEqDbDto }>()
);

//Create LabEqDb
export const CreateLabEqDb = createAction(LabEqDbsActionTypes.CreateLabEqDb, props<{ payload: LabEqDbDto }>());

export const LabEqDbCreated = createAction(LabEqDbsActionTypes.LabEqDbCreated, props<{ payload: LabEqDbDto }>());

export const LabEqDbCreateError = createAction(
  LabEqDbsActionTypes.LabEqDbUpdateError,
  props<{ payload: LabEqDbDto; error: any }>()
);

//Update LabEqDb
export const LabEqDbUpdate = createAction(LabEqDbsActionTypes.LabEqDbUpdate, props<{ payload: LabEqDbDto }>());

export const LabEqDbUpdated = createAction(LabEqDbsActionTypes.LabEqDbUpdated, props<{ payload: LabEqDbDto }>());

export const LabEqDbUpdateError = createAction(
  LabEqDbsActionTypes.LabEqDbUpdateError,
  props<{ payload: LabEqDbDto; error: any }>()
);

//Delete LabEqDb
export const LabEqDbDelete = createAction(LabEqDbsActionTypes.LabEqDbDelete, props<{ id: string }>());

export const LabEqDbDeleted = createAction(LabEqDbsActionTypes.LabEqDbDeleted, props<{ id: string }>());

export const LabEqDbDeleteError = createAction(LabEqDbsActionTypes.LabEqDbDeleteError, props<{ error: any }>());

/** Load Crew */
export const LoadCrews = createAction(LabEqDbsActionTypes.LoadCrews, props<{ payload: string }>());
export const CrewLoadError = createAction(LabEqDbsActionTypes.CrewsLoadError, props<{ error: any }>());
export const CrewsLoaded = createAction(LabEqDbsActionTypes.CrewsLoaded, props<{ payload: LabEqCrewDto[] }>());

/** Create LabEqCrew */
export const CreateCrew = createAction(LabEqDbsActionTypes.CreateCrew, props<{ payload: LabEqCrewDto }>());
export const CrewCreated = createAction(LabEqDbsActionTypes.CrewCreated, props<{ payload: LabEqCrewDto }>());
export const CrewCreateError = createAction(
  LabEqDbsActionTypes.CrewCreateError,
  props<{ payload: LabEqCrewDto; error: any }>()
);

/** Update LabEqCrew */
export const CrewUpdate = createAction(LabEqDbsActionTypes.CrewUpdate, props<{ payload: LabEqCrewDto }>());
export const CrewUpdated = createAction(LabEqDbsActionTypes.CrewUpdated, props<{ payload: LabEqCrewDto }>());
export const CrewUpdateError = createAction(
  LabEqDbsActionTypes.CrewUpdateError,
  props<{ payload: LabEqCrewDto; error: any }>()
);

/** Delete LabEqCrew */
export const CrewDelete = createAction(LabEqDbsActionTypes.CrewDelete, props<{ id: string }>());
export const CrewDeleted = createAction(LabEqDbsActionTypes.CrewDeleted, props<{ id: string }>());
export const CrewDeleteError = createAction(LabEqDbsActionTypes.CrewDeleteError, props<{ error: any }>());

//BlendedRateTable
export const LoadBlendedRateTable = createAction(
  LabEqDbsActionTypes.LoadBlendedRateTable,
  props<{ payload: string }>()
);
export const BlendedRateTablesLoaded = createAction(
  LabEqDbsActionTypes.BlendedRateTablesLoaded,
  props<{ payload: LabEqBlendedRateTableDto[] }>()
);
export const BlendedRateTableLoadError = createAction(
  LabEqDbsActionTypes.BlendedRateTableLoadError,
  props<{ error: any }>()
);

/** Create BlendedRateTable */
export const CreateBlendedRateTable = createAction(
  LabEqDbsActionTypes.CreateBlendedRateTable,
  props<{ payload: LabEqBlendedRateTableDto }>()
);
export const BlendedRateTableCreated = createAction(
  LabEqDbsActionTypes.BlendedRateTableCreated,
  props<{ payload: LabEqBlendedRateTableDto }>()
);
export const BlendedRateTableCreateError = createAction(
  LabEqDbsActionTypes.BlendedRateTableCreateError,
  props<{ payload: LabEqBlendedRateTableDto; error: any }>()
);

/** Update BlendedRateTable */
export const BlendedRateTableUpdate = createAction(
  LabEqDbsActionTypes.UpdateBlendedRateTable,
  props<{ payload: LabEqBlendedRateTableDto }>()
);
export const BlendedRateTableUpdated = createAction(
  LabEqDbsActionTypes.BlendedRateTableUpdated,
  props<{ payload: LabEqBlendedRateTableDto }>()
);
export const BlendedRateTableUpdateError = createAction(
  LabEqDbsActionTypes.BlendedRateTableUpdateError,
  props<{ payload: LabEqBlendedRateTableDto; error: any }>()
);

/** Delete BlendedRateTable */
export const BlendedRateTableDelete = createAction(LabEqDbsActionTypes.BlendedRateTableDelete, props<{ id: string }>());
export const BlendedRateTableDeleted = createAction(
  LabEqDbsActionTypes.BlendedRateTableDeleted,
  props<{ id: string }>()
);
export const BlendedRateTableDeleteError = createAction(
  LabEqDbsActionTypes.BlendedRateTableDeleteError,
  props<{ error: any }>()
);

//Duplicate LabEqDb
export class DuplicateLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.DuplicateLabEqDb;
  constructor(public payload: string) {}
}

export class LabEqDbDuplicated implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDuplicated;
  constructor(public payload: LabEqDbDto) {}
}

export class LabEqDbDuplicateError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbDuplicateError;
  constructor(public payload: any) {}
}

export class ClearDuplicatedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearDuplicatedLabEqDb;
}

// Restore LabEqDb
export class RestoreLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.RestoreLabEqDb;
  constructor(public payload: string) {}
}

export class LabEqDbRestored implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbRestored;
  constructor(public payload: LabEqDbDto) {}
}

export class LabEqDbRestoreError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbRestoreError;
  constructor(public payload: any) {}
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
  constructor(public id: string) {}
}

export class LabEqDbHardDeleted implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbHardDeleted;
  constructor(public id: string) {}
}

export class LabEqDbHardDeleteError implements Action {
  readonly type = LabEqDbsActionTypes.LabEqDbHardDeleteError;
  constructor(public payload: any) {}
}

export class ClearUpdatedLabEqDb implements Action {
  readonly type = LabEqDbsActionTypes.ClearUpdatedLabEqDb;
}
//Load Trades
export const LoadTrades = createAction(LabEqDbsActionTypes.LoadTrades, props<{ payload: string }>());
export const TradesLoadError = createAction(LabEqDbsActionTypes.TradesLoadError, props<{ error: any }>());
export const TradesLoaded = createAction(LabEqDbsActionTypes.TradesLoaded, props<{ payload: LabEqTradeDto[] }>());

//Create Trade
export const CreateTrade = createAction(LabEqDbsActionTypes.CreateTrade, props<{ payload: LabEqTradeDto }>());
export const TradeCreated = createAction(LabEqDbsActionTypes.TradeCreated, props<{ payload: LabEqTradeDto }>());
export const TradeCreateError = createAction(
  LabEqDbsActionTypes.TradeCreateError,
  props<{ payload: LabEqTradeDto; error: any }>()
);

//Update Trade
export const TradeUpdate = createAction(LabEqDbsActionTypes.TradeUpdate, props<{ payload: LabEqTradeDto }>());
export const TradeUpdated = createAction(LabEqDbsActionTypes.TradeUpdated, props<{ payload: LabEqTradeDto }>());
export const TradeUpdateError = createAction(
  LabEqDbsActionTypes.TradeUpdateError,
  props<{ payload: LabEqTradeDto; error: any }>()
);

//Delete Trade
export const TradeDelete = createAction(LabEqDbsActionTypes.TradeDelete, props<{ id: string }>());
export const TradeDeleted = createAction(LabEqDbsActionTypes.TradeDeleted, props<{ id: string }>());
export const TradeDeleteError = createAction(LabEqDbsActionTypes.TradeDeleteError, props<{ error: any }>());

/** Load RateTable */
export const LoadRateTables = createAction(LabEqDbsActionTypes.LoadRateTable, props<{ payload: string }>());
export const RateTablesLoadError = createAction(LabEqDbsActionTypes.RateTableLoadError, props<{ error: any }>());
export const RateTablesLoaded = createAction(
  LabEqDbsActionTypes.RateTablesLoaded,
  props<{ payload: LabEqRateTableDto[] }>()
);
export const SelectedRateTableIdChanged = createAction(
  LabEqDbsActionTypes.SelectedRateTableIdChanged,
  props<{ id: string }>()
);

/** Create RateTable */
export const CreateRateTable = createAction(
  LabEqDbsActionTypes.CreateRateTable,
  props<{ payload: LabEqRateTableDto }>()
);
export const RateTableCreated = createAction(
  LabEqDbsActionTypes.RateTableCreated,
  props<{ payload: LabEqRateTableDto }>()
);
export const RateTableCreateError = createAction(
  LabEqDbsActionTypes.RateTableCreateError,
  props<{ payload: LabEqRateTableDto; error: any }>()
);

/** Update RateTable */
export const RateTableUpdate = createAction(
  LabEqDbsActionTypes.RateTableUpdate,
  props<{ payload: LabEqRateTableDto }>()
);
export const RateTableUpdated = createAction(
  LabEqDbsActionTypes.RateTableUpdated,
  props<{ payload: LabEqRateTableDto }>()
);
export const RateTableUpdateError = createAction(
  LabEqDbsActionTypes.RateTableUpdateError,
  props<{ payload: LabEqRateTableDto; error: any }>()
);

/** Delete RateTable */
export const RateTableDelete = createAction(LabEqDbsActionTypes.RateTableDelete, props<{ id: string }>());
export const RateTableDeleted = createAction(LabEqDbsActionTypes.RateTableDeleted, props<{ id: string }>());
export const RateTableDeleteError = createAction(LabEqDbsActionTypes.RateTableDeleteError, props<{ error: any }>());

/** Load RateTableMembers */
export const LoadRateTableMembers = createAction(
  LabEqDbsActionTypes.LoadRateTableMembers,
  props<{ payload: string }>()
);
export const RateTableMembersLoadError = createAction(
  LabEqDbsActionTypes.RateTableMembersLoadError,
  props<{ error: any }>()
);
export const RateTableMembersLoaded = createAction(
  LabEqDbsActionTypes.RateTableMembersLoaded,
  props<{ payload: LabEqRateTableMemberDto[] }>()
);

/** Create RateTableMember */
export const CreateRateTableMember = createAction(
  LabEqDbsActionTypes.CreateRateTableMember,
  props<{ payload: LabEqRateTableMemberDto }>()
);
export const RateTableMemberCreated = createAction(
  LabEqDbsActionTypes.RateTableMemberCreated,
  props<{ payload: LabEqRateTableMemberDto }>()
);
export const RateTableMemberCreateError = createAction(
  LabEqDbsActionTypes.RateTableMemberCreateError,
  props<{ payload: LabEqRateTableMemberDto; error: any }>()
);

/** Update RateTableMember */
export const RateTableMemberUpdate = createAction(
  LabEqDbsActionTypes.RateTableMemberUpdate,
  props<{ payload: LabEqRateTableMemberDto[] }>()
);
export const RateTableMemberUpdated = createAction(
  LabEqDbsActionTypes.RateTableMemberUpdated,
  props<{ payload: LabEqRateTableMemberDto[] }>()
);
export const RateTableMemberUpdateError = createAction(
  LabEqDbsActionTypes.RateTableMemberUpdateError,
  props<{ payload: LabEqRateTableMemberDto; error: any }>()
);

/** Delete RateTableMembers */
export const RateTableMembersDelete = createAction(
  LabEqDbsActionTypes.RateTableMembersDelete,
  props<{ ids: string[] }>()
);
export const RateTableMembersDeleted = createAction(
  LabEqDbsActionTypes.RateTableMembersDeleted,
  props<{ ids: string[] }>()
);
export const RateTableMembersDeleteError = createAction(
  LabEqDbsActionTypes.RateTableMembersDeleteError,
  props<{ error: any }>()
);

/** Add BaseRateColumn */
export const BaseRateColumnAdd = createAction(
  LabEqDbsActionTypes.BaseRateColumnAdd,
  props<{ rateTableId: string; payload: BaseRateColumn }>()
);
export const BaseRateColumnAdded = createAction(
  LabEqDbsActionTypes.BaseRateColumnAdded,
  props<{ payload: LabEqRateTableDto }>()
);
export const BaseRateColumnAddError = createAction(
  LabEqDbsActionTypes.BaseRateColumnAddError,
  props<{ error: unknown }>()
);

/** Remove BaseRateColumn */
export const BaseRateColumnRemove = createAction(
  LabEqDbsActionTypes.BaseRateColumnRemove,
  props<{ rateTableId: string; payload: BaseRateColumn }>()
);
export const BaseRateColumnRemoved = createAction(
  LabEqDbsActionTypes.BaseRateColumnRemoved,
  props<{ payload: LabEqRateTableDto }>()
);
export const BaseRateColumnRemoveError = createAction(
  LabEqDbsActionTypes.BaseRateColumnRemoveError,
  props<{ error: unknown }>()
);

/** Add UserRateColumn */
export const UserRateColumnAdd = createAction(
  LabEqDbsActionTypes.UserRateColumnAdd,
  props<{ rateTableId: string; payload: UserRateColumn }>()
);
export const UserRateColumnAdded = createAction(
  LabEqDbsActionTypes.UserRateColumnAdded,
  props<{ payload: LabEqRateTableDto }>()
);
export const UserRateColumnAddError = createAction(
  LabEqDbsActionTypes.UserRateColumnAddError,
  props<{ error: unknown }>()
);

/** Remove UserRateColumn */
export const UserRateColumnRemove = createAction(
  LabEqDbsActionTypes.UserRateColumnRemove,
  props<{ rateTableId: string; payload: UserRateColumn }>()
);
export const UserRateColumnRemoved = createAction(
  LabEqDbsActionTypes.UserRateColumnRemoved,
  props<{ payload: LabEqRateTableDto }>()
);
export const UserRateColumnRemoveError = createAction(
  LabEqDbsActionTypes.UserRateColumnRemoveError,
  props<{ error: unknown }>()
);

export type LabEqDbsAction =
  | DuplicateLabEqDb
  | LabEqDbDuplicated
  | LabEqDbDuplicateError
  | ClearLabEqDbUpdateError
  | ClearCreatedLabEqDb
  | RestoreLabEqDb
  | LabEqDbRestored
  | LabEqDbRestoreError
  | LabEqDbHardDelete
  | LabEqDbHardDeleted
  | LabEqDbHardDeleteError
  | ClearRestoredLabEqDb
  | ClearDeletedLabEqDb
  | ClearLabEqDb
  | ClearDuplicatedLabEqDb
  | ClearUpdatedLabEqDb;
export const fromLabEqDbsActions = {
  CreateLabEqDb,
  LabEqDbCreated,
  SelectedDbChanged,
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
  CreateRateTable: CreateRateTable,
  RateTableCreated: RateTableCreated,
  RateTableUpdate: RateTableUpdate,
  RateTableUpdated: RateTableUpdated,
  RateTableUpdateError: RateTableUpdateError,
  RateTableDelete: RateTableDelete,
  RateTableDeleted: RateTableDeleted,
  RateTableDeleteError: RateTableDeleteError,
  BaseRateColumnAdd,
  BaseRateColumnRemove,
  UserRateColumnAdd,
  UserRateColumnRemove,
};
