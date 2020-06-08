import { Action } from '@ngrx/store';

import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';
import { JsonPatch } from '../../CrudService';

export enum UnitsActionTypes {
  LoadUnits = '[Units] Load Units',
  UnitsLoaded = '[Units] Units Loaded',
  UnitsError = '[Units] Units Error',
  CreateUnit = '[Units] Units Create',
  UnitCreated = '[Units] Units Created',
  UnitEdit = '[Units] Units Edit',
  UnitEdited = '[Units] Units Edited',
  DeleteUnit = '[Units] Delete Unit',
  UnitDeleted = '[Units] Unit Deleted',
  RestoreUnit = '[Units] Unit Restore',
  UnitRestored = '[Units] Unit Restored',
  ClearCreatedUnit = '[Units] Clear Created Unit',
  ClearUpdatedUnit = '[Units] Clear Updated Unit',
  ClearUnits = '[Units] Clear Units',
  ClearUnitsError = '[Units] Clear Units Error',
  ClearDeletedUnit = '[Units] Clear Deleted Unit',
  ClearRestoredUnit = '[Units] Clear Restored Unit'
}

export class LoadUnits implements Action {
  readonly type = UnitsActionTypes.LoadUnits;
}

export class UnitsError implements Action {
  readonly type = UnitsActionTypes.UnitsError;
  constructor(public payload: { id: string, message: string, type: string }) { }
}

export class UnitsLoaded implements Action {
  readonly type = UnitsActionTypes.UnitsLoaded;
  constructor(public payload: UnitDto[]) { }
}

//Create Units
export class CreateUnit implements Action {
  readonly type = UnitsActionTypes.CreateUnit;
  constructor(public payload: UnitDto) { }
}

export class UnitCreated implements Action {
  readonly type = UnitsActionTypes.UnitCreated;
  constructor(public payload: UnitDto) { }
}

//Edit Units
export class UnitEdit implements Action {
  readonly type = UnitsActionTypes.UnitEdit;
  constructor(public payload: UnitDto, public patch: JsonPatch) { }
}

export class UnitEdited implements Action {
  readonly type = UnitsActionTypes.UnitEdited;
  constructor(public payload: UnitDto) { }
}

export class DeleteUnit implements Action {
  readonly type = UnitsActionTypes.DeleteUnit;
  constructor(public payload: string) { }
}

export class UnitDeleted implements Action {
  readonly type = UnitsActionTypes.UnitDeleted;
  constructor(public payload: string) { }
}

export class RestoreUnit implements Action {
  readonly type = UnitsActionTypes.RestoreUnit;
  constructor(public payload: string) { };
}

export class UnitRestored implements Action {
  readonly type = UnitsActionTypes.UnitRestored;
  constructor(public payload: UnitDto) { }
}

export class ClearUnits implements Action {
  readonly type = UnitsActionTypes.ClearUnits;
}

export class ClearUnitsError implements Action {
  readonly type = UnitsActionTypes.ClearUnitsError;
}

export class ClearDeletedUnit implements Action {
  readonly type = UnitsActionTypes.ClearDeletedUnit;
}

export class ClearCreatedUnit implements Action {
  readonly type = UnitsActionTypes.ClearCreatedUnit;
}

export class ClearUpdatedUnit implements Action {
  readonly type = UnitsActionTypes.ClearUpdatedUnit;
}
export class ClearRestoredUnit implements Action {
  readonly type = UnitsActionTypes.ClearRestoredUnit;
}


export type UnitsAction = LoadUnits |
  UnitsLoaded |
  UnitsError |
  CreateUnit |
  UnitCreated |
  UnitEdit |
  UnitEdited |
  DeleteUnit |
  UnitDeleted |
  RestoreUnit |
  UnitRestored |
  ClearCreatedUnit |
  ClearUpdatedUnit |
  ClearUnitsError |
  ClearDeletedUnit |
  ClearRestoredUnit |
  ClearUnits;

export const fromUnitsActions = {
  LoadUnits,
  UnitsLoaded,
  UnitsError,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
  ClearCreatedUnit,
  ClearUpdatedUnit,
  ClearUnitsError,
  ClearDeletedUnit,
  ClearRestoredUnit,
  ClearUnits
};
