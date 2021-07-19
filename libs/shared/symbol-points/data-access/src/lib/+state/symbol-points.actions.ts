import { Action, createAction, props } from '@ngrx/store';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';

export enum SymbolPointsActionTypes {
  loadSymbolPoints = '[Symbol Points] Load Symbol Points',
  loadSymbolPointsSuccess = '[Symbol Points] Load Symbol Points Success',
  loadSymbolPointsFailure = '[Symbol Points] Load Symbol Points Failure',
}

export const loadSymbolPoints = createAction(
  SymbolPointsActionTypes.loadSymbolPoints
);
export class RequestSymbolPoints implements Action {
  readonly type = SymbolPointsActionTypes.loadSymbolPoints
}

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{ payload: SymbolPoint[] }>()
);

export const loadSymbolPointsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointsFailure
);
