import { Action } from '@ngrx/store';
import { UnitTypeDto } from 'libs/twine-persist/src/lib/units/models/dto/unittype';

export enum UnittypesActionTypes {
  LoadUnittypes = '[Unittypes] Load Unittypes',
  UnittypesLoaded = '[Unittypes] Unittypes Loaded',
  UnittypesLoadError = '[Unittypes] Unittypes Load Error',

  ClearUnitTypes = '[Unittypes] Clear Unittypes'
}

export class LoadUnittypes implements Action {
  readonly type = UnittypesActionTypes.LoadUnittypes;
}

export class UnittypesLoadError implements Action {
  readonly type = UnittypesActionTypes.UnittypesLoadError;
  constructor(public payload: any) {}
}

export class UnittypesLoaded implements Action {
  readonly type = UnittypesActionTypes.UnittypesLoaded;
  constructor(public payload: UnitTypeDto[]) {}
}

export class ClearUnitTypes implements Action {
  readonly type = UnittypesActionTypes.ClearUnitTypes;
}

export type UnittypesAction = LoadUnittypes | UnittypesLoaded | UnittypesLoadError | ClearUnitTypes;

export const fromUnittypesActions = {
  LoadUnittypes,
  UnittypesLoaded,
  UnittypesLoadError,
  ClearUnitTypes
};
