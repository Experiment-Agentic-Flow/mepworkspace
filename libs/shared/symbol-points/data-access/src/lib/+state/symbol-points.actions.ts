import { Action, createAction, props } from '@ngrx/store';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models'; 
export enum SymbolPointsActionTypes {
  loadSymbolPointIDs = '[Symbol Points] Load Symbol Points',
  
  loadSymbolPointsSuccess = '[Symbol Points] Load Symbol Points Success',
  loadSymbolPointsFailure = '[Symbol Points] Load Symbol Points Failure',
}

export const loadSymbolPointIDs = createAction(
  SymbolPointsActionTypes.loadSymbolPointIDs
);
export class RequestSymbolPoints implements Action {
  readonly type = SymbolPointsActionTypes.loadSymbolPointIDs
}

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{payload: SymbolPoint[]}>()
);

export const loadSymbolPointsFailure = createAction(
  SymbolPointsActionTypes.loadSymbolPointsFailure
);
