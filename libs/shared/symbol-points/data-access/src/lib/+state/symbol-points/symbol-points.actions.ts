import { Action, createAction, props } from '@ngrx/store';
import { SymbolPointsEntity } from './symbol-points.models';

export enum SymbolPointsActionTypes {
  loadSymbolPointIDs = '[SharedSettings] Load Symbol Point ids',
  loadSymbolPointIDsSuccess = '[SharedSettings] Load Symbol Point ids Success',
  loadSymbolPointIDsFailure = '[SharedSettings] Load Symbol Point ids Failure',

  loadSymbolPoints = '[SharedSettings] Load Symbol Points',
  loadSymbolPointsSuccess = '[SharedSettings] Load Symbol Points Success',
  loadSymbolPointsFailure = '[SharedSettings] Load Symbol Points Failure',
}

export const loadSymbolPointIDs = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDs
);
export class RequestInitialsymbolPoints implements Action {
  readonly type = SymbolPointsActionTypes.loadSymbolPointIDs
}

export const loadSymbolPointIDsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDsSuccess,
  props<{ payload: any[] }>()
);

export const loadSymbolPointIDsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDsFailure,
);

export const loadSymbolPoints = createAction(
  SymbolPointsActionTypes.loadSymbolPoints,
  props<{payload: any[]}>()
);

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{payload: any[]}>()
);

export const loadSymbolPointsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointsFailure
);
