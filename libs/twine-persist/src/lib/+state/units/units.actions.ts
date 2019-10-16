import { Action } from '@ngrx/store';
import { Entity } from './units.reducer';

export enum UnitsActionTypes {
  LoadUnits = '[Units] Load Units',
  UnitsLoaded = '[Units] Units Loaded',
  UnitsLoadError = '[Units] Units Load Error'
}

export class LoadUnits implements Action {
  readonly type = UnitsActionTypes.LoadUnits;
}

export class UnitsLoadError implements Action {
  readonly type = UnitsActionTypes.UnitsLoadError;
  constructor(public payload: any) {}
}

export class UnitsLoaded implements Action {
  readonly type = UnitsActionTypes.UnitsLoaded;
  constructor(public payload: Entity[]) {}
}

export type UnitsAction = LoadUnits | UnitsLoaded | UnitsLoadError;

export const fromUnitsActions = {
  LoadUnits,
  UnitsLoaded,
  UnitsLoadError
};
