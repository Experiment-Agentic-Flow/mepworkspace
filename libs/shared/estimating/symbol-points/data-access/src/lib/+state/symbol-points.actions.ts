import {
  SymbolPoint,
  SymbolPointCompanySetting,
  SymbolPointUpdateRequest,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { createAction, props } from '@ngrx/store';

export enum SymbolPointsActionTypes {
  loadAllSymbolPoints = '[Symbol Points] Load All Symbol Points',
  loadAllSymbolPointsSuccess = '[Symbol Points] Load All Symbol Points Success',
  loadAllSymbolPointsFailure = '[Symbol Points] Load All Symbol Points Failure',

  loadCompanySettings = '[Symbol Points] Load Company Settings',
  loadCompanySettingsSuccess = '[Symbol Points] Load Company Settings Success',
  loadCompanySettingsFailure = '[Symbol Points] Load Company Settings Failure',

  saveCompanySettings = '[Symbol Points] Save Company Settings',
  saveCompanySettingsSuccess = '[Symbol Points] Save Company Settings Success',
  saveCompanySettingsFailure = '[Symbol Points] Save Company Settings Failure',

  toggleCompanySelectedSymbolPoint = '[Symbol Points] Toggle Company Selected Symbol Point',

  createCustomCompanySymbolPoint = '[Symbol Points] Create Custom Company Symbol Point',
  createCustomCompanySymbolPointSuccess = '[Symbol Points] Create Custom Company Symbol Point Success',
  createCustomCompanySymbolPointFailure = '[Symbol Points] Create Custom Company Symbol Point Failure',

  deleteCompanySymbolPoints = '[Symbol Points] Delete Company Symbol Points',
  deleteCompanySymbolPointsSuccess = '[Symbol Points] Delete Company Symbol Points Success',
  deleteCompanySymbolPointsFailure = '[Symbol Points] Delete Company Symbol Points Failure',

  updateCustomCompanySymbolPoint = '[Symbol Points] Update Custom Company Symbol Point',
  updateCustomCompanySymbolPointSuccess = '[Symbol Points] Update Custom Company Symbol Point Success',
  updateCustomCompanySymbolPointFailure = '[Symbol Points] Update Custom Company Symbol Point Failure',
}

export const loadSymbolPoints = createAction(SymbolPointsActionTypes.loadAllSymbolPoints);

export const loadSymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.loadAllSymbolPointsSuccess,
  props<{ payload: SymbolPoint[] }>()
);

export const loadSymbolPointsFailure = createAction(SymbolPointsActionTypes.loadAllSymbolPointsFailure);

export const loadCompanySettings = createAction(SymbolPointsActionTypes.loadCompanySettings);

export const loadCompanySettingsSuccess = createAction(
  SymbolPointsActionTypes.loadCompanySettingsSuccess,
  props<SymbolPointCompanySetting>()
);

export const loadCompanySettingsFailure = createAction(SymbolPointsActionTypes.loadCompanySettingsFailure);

export const saveCompanySettings = createAction(SymbolPointsActionTypes.saveCompanySettings);

export const saveCompanySettingsSuccess = createAction(SymbolPointsActionTypes.saveCompanySettingsSuccess);

export const saveCompanySettingsFailure = createAction(SymbolPointsActionTypes.saveCompanySettingsFailure);

export const toggleCompanySelectedSymbolPoint = createAction(
  SymbolPointsActionTypes.toggleCompanySelectedSymbolPoint,
  props<{ symbolPointId: string; selected: boolean }>()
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

export const deleteCompanySymbolPoints = createAction(
  SymbolPointsActionTypes.deleteCompanySymbolPoints,
  props<{ symbolPointIds: string[] }>()
);

export const deleteCompanySymbolPointsSuccess = createAction(
  SymbolPointsActionTypes.deleteCompanySymbolPointsSuccess,
  props<{ symbolPointIds: string[] }>()
);

export const deleteCompanySymbolPointsFailure = createAction(SymbolPointsActionTypes.deleteCompanySymbolPointsFailure);

export const updateCustomCompanySymbolPoint = createAction(
  SymbolPointsActionTypes.updateCustomCompanySymbolPoint,
  props<{ symbolPointUpdateRequest: SymbolPointUpdateRequest }>()
);

export const updateCustomCompanySymbolPointSuccess = createAction(
  SymbolPointsActionTypes.updateCustomCompanySymbolPointSuccess,
  props<{ symbolPointUpdateRequest: SymbolPointUpdateRequest }>()
);

export const updateCustomCompanySymbolPointFailure = createAction(
  SymbolPointsActionTypes.updateCustomCompanySymbolPointFailure
);
