import { Action } from '@ngrx/store';
import { UnitTypeDto } from 'apps/twineui/src/app/dto/unittype';

export enum UnittypesActionTypes {
  LoadUnittypes = '[Unittypes] Load Unittypes',
  UnittypesLoaded = '[Unittypes] Unittypes Loaded',
  UnittypesLoadError = '[Unittypes] Unittypes Load Error'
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

export type UnittypesAction = LoadUnittypes | UnittypesLoaded | UnittypesLoadError;

export const fromUnittypesActions = {
  LoadUnittypes,
  UnittypesLoaded,
  UnittypesLoadError
};
