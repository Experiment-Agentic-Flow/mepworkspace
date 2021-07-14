import { Action, createAction, props } from '@ngrx/store';
import { SymbolPoint } from './symbol-points.models';

export enum SymbolPointsActionTypes {
  loadSymbolPointIDs = '[Symbol Points] Load Symbol Points',
  loadSymbolPointIDsSuccess = '[Symbol Points] Load Symbol Point ids Success',
  loadSymbolPointIDsFailure = '[Symbol Points] Load Symbol Point ids Failure',

  loadSymbolPointsSuccess = '[Symbol Points] Load Symbol Points Success',
  loadSymbolPointsFailure = '[Symbol Points] Load Symbol Points Failure',
}

export const loadSymbolPointIDs = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDs
);
export class RequestSymbolPoints implements Action {
  readonly type = SymbolPointsActionTypes.loadSymbolPointIDs
}

export const loadSymbolPointIDsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDsSuccess,
  props<{ payload: string[] }>()
);

export const loadSymbolPointIDsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDsFailure,
);

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{payload: SymbolPoint[]}>()
);

export const loadSymbolPointsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointsFailure
);
