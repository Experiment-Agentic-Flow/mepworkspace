import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { createAction, props } from '@ngrx/store';

export enum SymbolPointsActionTypes {
  loadAllSymbolPoints = '[Symbol Points] Load All Symbol Points',
  loadAllSymbolPointsSuccess = '[Symbol Points] Load All Symbol Points Success',
  loadAllSymbolPointsFailure = '[Symbol Points] Load All Symbol Points Failure',

  loadCompanySettings = '[Symbol Points] Load Company Settings',
  loadCompanySettingsSuccess = '[Symbol Points] Load Company Settings Success',
  loadCompanySettingsFailure = '[Symbol Points] Load Company Settings Failure',

  saveCompanySelectedSymbolPointIds = '[Symbol Points] Save Company Selected Symbol Points Ids',
  saveCompanySelectedSymbolPointIdsSuccess = '[Symbol Points] Save Company Selected Symbol Points Ids Success',
  saveCompanySelectedSymbolPointIdsFailure = '[Symbol Points] Save Company Selected Symbol Points Ids Failure',

  createCustomCompanySymbolPoint = '[Symbol Points] Create Custom Company Symbol Point',
  createCustomCompanySymbolPointSuccess = '[Symbol Points] Create Custom Company Symbol Point Success',
  createCustomCompanySymbolPointFailure = '[Symbol Points] Create Custom Company Symbol Point Failure',
}

export const loadSymbolPoints = createAction(SymbolPointsActionTypes.loadAllSymbolPoints);

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadAllSymbolPointsSuccess,
  props<{ payload: SymbolPoint[] }>()
);

export const loadSymbolPointsFailure = createAction(SymbolPointsActionTypes.loadAllSymbolPointsFailure);

export const loadCompanySelectedSymbolPointIds = createAction(
  SymbolPointsActionTypes.loadCompanySettings
);

export const loadCompanySelectedSymbolPointIdsSuccess = createAction(
  SymbolPointsActionTypes.loadCompanySettingsSuccess,
  props<{ chosenSymbolPointIds: string[]; chosenDefaultSymbolPointIds: string[] }>()
);

export const loadCompanySelectedSymbolPointIdsFailure = createAction(
  SymbolPointsActionTypes.loadCompanySettingsFailure
);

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

