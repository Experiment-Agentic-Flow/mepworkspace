import { Action } from '@ngrx/store';
import { UnitSystemDto } from 'libs/twine-persist/src/lib/units/models/dto/unitsystem';

export enum UnitsystemsActionTypes {
  LoadUnitsystems = '[Unitsystems] Load Unitsystems',
  UnitsystemsLoaded = '[Unitsystems] Unitsystems Loaded',
  UnitsystemsLoadError = '[Unitsystems] Unitsystems Load Error',
  ClearUnitSystems = '[Unitsystems] Clear Unitsystems'
}

export class LoadUnitsystems implements Action {
  readonly type = UnitsystemsActionTypes.LoadUnitsystems;
}

export class UnitsystemsLoadError implements Action {
  readonly type = UnitsystemsActionTypes.UnitsystemsLoadError;
  constructor(public payload: any) {}
}

export class UnitsystemsLoaded implements Action {
  readonly type = UnitsystemsActionTypes.UnitsystemsLoaded;
  constructor(public payload: UnitSystemDto[]) {}
}

export class ClearUnitSystems implements Action {
  readonly type = UnitsystemsActionTypes.ClearUnitSystems;
}

export type UnitsystemsAction = LoadUnitsystems | UnitsystemsLoaded | UnitsystemsLoadError | ClearUnitSystems;

export const fromUnitsystemsActions = {
  LoadUnitsystems,
  UnitsystemsLoaded,
  UnitsystemsLoadError,
  ClearUnitSystems
};
