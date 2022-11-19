import { Action } from '@ngrx/store';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { HttpErrorResponse } from '@angular/common/http';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';

export enum LabEqTradesActionTypes {
  LoadLabEqTrades = '[LabEqTrades] Load LabEqTrades',
  LabEqTradesLoaded = '[LabEqTrades] LabEqTrades Loaded',
  LabEqTradesLoadError = '[LabEqTrades] LabEqTrades Load Error',

  CreateLabEqTrade = '[LabEqTrades] LabEqTrades Create',
  LabEqTradeCreated = "[LabEqTrades] LabEqTrades Created",

  LabEqTradeUpdated = "[LabEqTrades] LabEqTrades Updated",
  LabEqTradeUpdate = "[LabEqTrades] LabEqTrades Update",
  LabEqTradeUpdateError = "[LabEqTrades] LabEqTrades Update Error",

  LabEqTradeDelete = '[LabEqTrade] LabEqTrade Delete',
  LabEqTradeDeleted = '[LabEqTrade] LabEqTrade Deleted',
  LabEqTradeDeleteError = '[LabEqTrade] LabEqTrade Delete Error',

  DuplicateLabEqTrade = '[LabEqTrade] LabEqTrade Duplicate',
  LabEqTradeDuplicated = '[LabEqTrade] LabEqTrade Duplicated',
  LabEqTradeDuplicateError = '[LabEqTrade] LabEqTrade Duplicate Error',

  RestoreLabEqTrade = '[LabEqTrade] LabEqTrade Restore',
  LabEqTradeRestored = '[LabEqTrade] LabEqTrade Restored',
  LabEqTradeRestoreError = '[LabEqTrade] LabEqTrade Restore Error',

  ClearRestoredLabEqTrade = '[LabEqTrade] Clear Restored LabEqTrade',
  ClearDeletedLabEqTrade = '[LabEqTrade] Clear Deleted LabEqTrade',
  ClearLabEqTradeUpdateError = '[LabEqTrade] Clear LabEqTrade Update Error',
  ClearLabEqTrade = '[LabEqTrade] Clear LabEqTrade',
  ClearLabEqTradeError = '[LabEqTrade] Clear LabEqTrade Error',
  ClearDuplicatedLabEqTrade = '[LabEqTrade] Clear Duplicated LabEqTrade',
  ClearCreatedLabEqTrade = '[LabEqTrade] Clear Created LabEqTrade',
  ClearUpdatedLabEqTrade = '[LabEqTrade] Clear Updated LabEqTrade',

  LabEqTradeHardDelete = "[LabEqTrades] LabEqTrades Hard Delete",
  LabEqTradeHardDeleted = "[LabEqTrades] LabEqTrades Hard Deleted",
  LabEqTradeHardDeleteError = "[LabEqTrades] LabEqTrades Hard Delete Error",
}

//Load all LabEqTrades
export class LoadLabEqTrades implements Action {
  readonly type = LabEqTradesActionTypes.LoadLabEqTrades;
  constructor(public databaseId: string) { }
}

export class LabEqTradesLoadError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradesLoadError;
  constructor(public payload: any) { }
}

export class LabEqTradesLoaded implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradesLoaded;
  constructor(public payload: LabEqTradeDto[]) { }
}

//Create LabEqTrade
export class CreateLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.CreateLabEqTrade;
  constructor(public payload: LabEqTradeDto) { }
}

export class LabEqTradeCreated implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeCreated;
  constructor(public payload: LabEqTradeDto) { }
}
//Update LabEqTrade
export class LabEqTradeUpdate implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeUpdate;
  constructor(public payload: LabEqTradeDto, public patch: JsonPatch) { }
}

export class LabEqTradeUpdated implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeUpdated;
  constructor(public payload: LabEqTradeDto) { }
}

export class LabEqTradeUpdateError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeUpdateError;
  constructor(public payload: { id: string, error: HttpErrorResponse }) { }
}

//Delete LabEqTrade
export class LabEqTradeDelete implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeDelete;
  constructor(public id: string) { }
}

export class LabEqTradeDeleted implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeDeleted;
  constructor(public payload: string) { }
}

export class LabEqTradeDeleteError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeDeleteError;
  constructor(public payload: any) { }
}

//Duplicate LabEqTrade
export class DuplicateLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.DuplicateLabEqTrade;
  constructor(public payload: string) { }
}

export class LabEqTradeDuplicated implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeDuplicated;
  constructor(public payload: LabEqTradeDto) { };
}

export class LabEqTradeDuplicateError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeDuplicateError;
  constructor(public payload: any) { }
}

export class ClearDuplicatedLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearDuplicatedLabEqTrade;
}

// Restore LabEqTrade
export class RestoreLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.RestoreLabEqTrade;
  constructor(public payload: string) { }
}

export class LabEqTradeRestored implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeRestored;
  constructor(public payload: LabEqTradeDto) { };
}

export class LabEqTradeRestoreError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeRestoreError;
  constructor(public payload: any) { }
}

export class ClearRestoredLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearRestoredLabEqTrade;
}

export class ClearDeletedLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearDeletedLabEqTrade;
}

export class ClearLabEqTradeUpdateError implements Action {
  readonly type = LabEqTradesActionTypes.ClearLabEqTradeUpdateError;
}

export class ClearLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearLabEqTrade;
}

export class ClearCreatedLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearCreatedLabEqTrade;
}
//Hard Delete LabEqTrade
export class LabEqTradeHardDelete implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeHardDelete;
  constructor(public id: string) { }
}

export class LabEqTradeHardDeleted implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeHardDeleted;
  constructor(public id: string) { }
}

export class LabEqTradeHardDeleteError implements Action {
  readonly type = LabEqTradesActionTypes.LabEqTradeHardDeleteError;
  constructor(public payload: any) { }
}

export class ClearUpdatedLabEqTrade implements Action {
  readonly type = LabEqTradesActionTypes.ClearUpdatedLabEqTrade;
}

export type LabEqTradesAction = LoadLabEqTrades | LabEqTradesLoaded | LabEqTradesLoadError | CreateLabEqTrade | LabEqTradeCreated | LabEqTradeUpdate | LabEqTradeUpdated | LabEqTradeUpdateError
  | LabEqTradeDelete | LabEqTradeDeleted | LabEqTradeDeleteError | DuplicateLabEqTrade | LabEqTradeDuplicated | LabEqTradeDuplicateError | ClearLabEqTradeUpdateError | ClearCreatedLabEqTrade |
  RestoreLabEqTrade | LabEqTradeRestored | LabEqTradeRestoreError | LabEqTradeHardDelete | LabEqTradeHardDeleted | LabEqTradeHardDeleteError | ClearRestoredLabEqTrade | ClearDeletedLabEqTrade | ClearLabEqTrade | ClearDuplicatedLabEqTrade | ClearUpdatedLabEqTrade;

export const fromLabEqTradesActions = {
  LoadLabEqTrades,
  LabEqTradesLoaded,
  LabEqTradesLoadError,
  CreateLabEqTrade,
  LabEqTradeCreated,
  LabEqTradeUpdate: LabEqTradeUpdate,
  LabEqTradeUpdated: LabEqTradeUpdated,
  LabEqTradeUpdateError: LabEqTradeUpdateError,
  LabEqTradeDelete,
  LabEqTradeDeleted,
  LabEqTradeDeleteError,
  DuplicateLabEqTrade,
  LabEqTradeDuplicated,
  LabEqTradeDuplicateError,
  RestoreLabEqTrade,
  LabEqTradeRestored,
  LabEqTradeRestoreError,
  ClearUpdatedLabEqTrade,
  ClearLabEqTradeUpdateError: ClearLabEqTradeUpdateError,
  LabEqTradeHardDelete,
  LabEqTradeHardDeleted,
  LabEqTradeHardDeleteError,
  ClearRestoredLabEqTrade,
  ClearDeletedLabEqTrade,
  ClearLabEqTrade,
  ClearDuplicatedLabEqTrade,
  ClearCreatedLabEqTrade
};
