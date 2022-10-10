import { Action, createAction, props } from '@ngrx/store';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';

export enum SymbolPointsActionTypes {
  loadSymbolPoints = '[Symbol Points] Load Symbol Points',
  loadSymbolPointsSuccess = '[Symbol Points] Load Symbol Points Success',
  loadSymbolPointsFailure = '[Symbol Points] Load Symbol Points Failure',

  loadSelectedSymbolPointIds = '[Symbol Points] Load User Selected Symbol Points',
  loadSelectedSymbolPointIdsSuccess = '[Symbol Points] Load User Selected Symbol Points Success',
  loadSelectedSymbolPointIdsFailure = '[Symbol Points] Load User Selected Symbol Points Failure',

  loadUpdatedSymbolPointIds = '[Symbol Points] Load User Updated Symbol Points',
  loadUpdatedSymbolPointIdsSuccess = '[Symbol Points] Load User Updated Symbol Points Success',
  loadUpdatedSymbolPointIdsFailure = '[Symbol Points] Load User Updated Symbol Points Failure',
}

export const loadSymbolPoints = createAction(SymbolPointsActionTypes.loadSymbolPoints);

export class RequestSymbolPoints implements Action {
  readonly type = SymbolPointsActionTypes.loadSymbolPoints;
}

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{ payload: SymbolPoint[] }>()
);

export const loadSymbolPointsFailure = createAction(SymbolPointsActionTypes.loadSymbolPointsFailure);

export const loadSelectedSymbolPointIds = createAction(SymbolPointsActionTypes.loadSelectedSymbolPointIds);
export class RequestSelectedSymbolPointIDs implements Action {
  readonly type = SymbolPointsActionTypes.loadSelectedSymbolPointIds;
}
export const loadSelectedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.loadSelectedSymbolPointIdsSuccess,
  props<{ payload: string[] }>()
);

export const loadSelectedSymbolPointIdsFailure = createAction(
  SymbolPointsActionTypes.loadSelectedSymbolPointIdsFailure
);

export const loadUpdatedSymbolPointIds = createAction(
  SymbolPointsActionTypes.loadUpdatedSymbolPointIds,
  props<{ payload: string[] }>()
);

export const loadUpdatedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.loadUpdatedSymbolPointIdsSuccess,
  props<{ payload: string[] }>()
);

export const loadUpdatedSymbolPointIdsFailure = createAction(SymbolPointsActionTypes.loadUpdatedSymbolPointIdsFailure);
