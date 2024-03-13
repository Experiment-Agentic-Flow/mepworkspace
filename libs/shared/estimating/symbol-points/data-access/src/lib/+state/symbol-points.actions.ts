import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { createAction, props } from '@ngrx/store';

export enum SymbolPointsActionTypes {
  loadSymbolPoints = '[Symbol Points] Load Symbol Points',
  loadSymbolPointsSuccess = '[Symbol Points] Load Symbol Points Success',
  loadSymbolPointsFailure = '[Symbol Points] Load Symbol Points Failure',

  loadSelectedSymbolPointIds = '[Symbol Points] Load User Selected Symbol Points',
  loadSelectedSymbolPointIdsSuccess = '[Symbol Points] Load User Selected Symbol Points Success',
  loadSelectedSymbolPointIdsFailure = '[Symbol Points] Load User Selected Symbol Points Failure',

  loadCompanySelectedSymbolPointIds = '[Symbol Points] Load Company Selected Symbol Points',
  loadCompanySelectedSymbolPointIdsSuccess = '[Symbol Points] Load Company Selected Symbol Points Success',
  loadCompanySelectedSymbolPointIdsFailure = '[Symbol Points] Load Company Selected Symbol Points Failure',

  loadUpdatedSymbolPointIds = '[Symbol Points] Load User Updated Symbol Points',
  loadUpdatedSymbolPointIdsSuccess = '[Symbol Points] Load User Updated Symbol Points Success',
  loadUpdatedSymbolPointIdsFailure = '[Symbol Points] Load User Updated Symbol Points Failure',

  saveCompanySelectedSymbolPointIds = '[Symbol Points] Save Company Selected Symbol Points Ids',
  saveCompanySelectedSymbolPointIdsSuccess = '[Symbol Points] Save Company Selected Symbol Points Ids Success',
  saveCompanySelectedSymbolPointIdsFailure = '[Symbol Points] Save Company Selected Symbol Points Ids Failure',

  createCustomCompanySymbolPoint = '[Symbol Points] Create Custom Company Symbol Point',
  createCustomCompanySymbolPointSuccess = '[Symbol Points] Create Custom Company Symbol Point Success',
  createCustomCompanySymbolPointFailure = '[Symbol Points] Create Custom Company Symbol Point Failure',
}

export const loadSymbolPoints = createAction(SymbolPointsActionTypes.loadSymbolPoints);

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadSymbolPointsSuccess,
  props<{ payload: SymbolPoint[] }>()
);

export const loadSymbolPointsFailure = createAction(SymbolPointsActionTypes.loadSymbolPointsFailure);

export const loadSelectedSymbolPointIds = createAction(SymbolPointsActionTypes.loadSelectedSymbolPointIds);

export const loadSelectedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.loadSelectedSymbolPointIdsSuccess,
  props<{ payload: string[] }>()
);

export const loadSelectedSymbolPointIdsFailure = createAction(
  SymbolPointsActionTypes.loadSelectedSymbolPointIdsFailure
);

export const loadCompanySelectedSymbolPointIds = createAction(
  SymbolPointsActionTypes.loadCompanySelectedSymbolPointIds
);

export const loadCompanySelectedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.loadCompanySelectedSymbolPointIdsSuccess,
  props<{ chosenSymbolPointIds: string[]; chosenDefaultSymbolPointIds: string[] }>()
);

export const loadCompanySelectedSymbolPointIdsFailure = createAction(
  SymbolPointsActionTypes.loadCompanySelectedSymbolPointIdsFailure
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

export const saveCompanySelectedSymbolPointIds = createAction(
  SymbolPointsActionTypes.saveCompanySelectedSymbolPointIds,
  props<{ chosenSymbolPointIds: string[]; areDefaultSymbolPointIds: boolean }>()
);

export const saveCompanySelectedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.saveCompanySelectedSymbolPointIdsSuccess,
  props<{ chosenSymbolPointIds: string[]; chosenDefaultSymbolPointIds: string[] }>()
);

export const saveCompanySelectedSymbolPointIdsFailure = createAction(
  SymbolPointsActionTypes.saveCompanySelectedSymbolPointIdsFailure
);

export const createCustomCompanySymbolPoint = createAction(
  SymbolPointsActionTypes.createCustomCompanySymbolPoint,
  props<{ name: string; svgSymbolContent: string }>()
);

export const createCustomCompanySymbolPointSuccess = createAction(
  SymbolPointsActionTypes.createCustomCompanySymbolPointSuccess,
  props<{ symbolPoint: SymbolPoint }>()
);

export const createCustomCompanySymbolPointFailure = createAction(
  SymbolPointsActionTypes.createCustomCompanySymbolPointFailure
);

