import { Action } from '@ngrx/store';

import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { JsonPatch } from '../../CrudService';

export enum UnitsActionTypes {
  LoadUnits = '[Units] Load Units',
  UnitsLoaded = '[Units] Units Loaded',
  UnitsLoadError = '[Units] Units Load Error',
  CreateUnit = '[Units] Units Create',
  UnitCreated = '[Units] Units Created',
  UnitEdit = '[Units] Units Edit',
  UnitEdited = '[Units] Units Edited',
  DeleteUnit = '[Units] Delete Unit',
  UnitDeleted = '[Units] Unit Deleted'
}

export class LoadUnits implements Action {
  readonly type = UnitsActionTypes.LoadUnits;
}

export class UnitsLoadError implements Action {
  readonly type = UnitsActionTypes.UnitsLoadError;
  constructor(public payload: any) { }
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
  constructor(public payload: UnitDto) {}
}

export class DeleteUnit implements Action {
  readonly type = UnitsActionTypes.DeleteUnit;
  constructor(public payload: string) { }
}

export class UnitDeleted implements Action {
  readonly type = UnitsActionTypes.UnitDeleted;
  constructor(public payload: string) { }
}

export type UnitsAction = LoadUnits |
  UnitsLoaded | 
  UnitsLoadError | 
  CreateUnit | 
  UnitCreated | 
  UnitEdit | 
  UnitEdited |
  DeleteUnit |
  UnitDeleted;

export const fromUnitsActions = {
  LoadUnits,
  UnitsLoaded,
  UnitsLoadError,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted
};
