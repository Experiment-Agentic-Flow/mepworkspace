import { createAction, props } from '@ngrx/store';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

export enum StylesActionTypes {
  loadCompanyStyles = '[Styles] Load Company Styles',
  loadCompanyStylesSuccess = '[Styles] Load Company Styles Success',
  loadCompanyStylesError = '[Styles] Load Company Styles Failure',

  loadJobStyles = '[Styles] Load Job Styles',
  loadJobStylesSuccess = '[Styles] Load Job Styles Success',
  loadJobStylesError = '[Styles] Load Job Styles Failure',

  toggleCreateStyleDialog = '[Styles] Toggle Create Style Dialog',
  toggleCreateStyleForLayerDialog = '[Styles] Toggle Create Style Dialog For Layer',

  createCompanyStyleForNewLayer = '[Styles] Create Company Style For New Layer',
  createCompanyStyleForNewLayerSuccess = '[Styles] Create Company Style For New Layer Success',
  createCompanyStyleForNewLayerError = '[Styles] Create Company Style For New Layer Failure',

  createJobStyleForNewLayer = '[Styles] Create Job Style For New Layer',
  createJobStyleForNewLayerSuccess = '[Styles] Create Job Style For New Layer Success',
  createJobStyleForNewLayerError = '[Styles] Create Job Style For New Layer Failure',

  createStyle = '[Styles] Create Style',
  createStyleSuccess = '[Styles] Create Style Success',
  createStyleError = '[Styles] Create Style Failure',

  setSelectedStyle = '[Styles] Set Selected Style',
  clearSelectedStyle = '[Styles] Clear Selected Style',

  setActiveStyle = '[Styles] Set Active Style',
  resetActiveStyle = '[Styles] Reset Active Style',

  clearJobStyles = '[Styles] Clear Job Styles',

  editStyle = '[Styles] Edit Style',
  editStyleSuccess = '[Styles] Edit Style Success',
  editStyleError = '[Styles] Edit Style Failure',

  deleteStyle = '[Style] Delete Style',
  deleteStyleSuccess = '[Style] Delete Style Success',
  deleteStyleError = '[Style] Delete Style Failure',
}

export const loadCompanyStyles = createAction(StylesActionTypes.loadCompanyStyles);

export const loadCompanyStylesSuccess = createAction(
  StylesActionTypes.loadCompanyStylesSuccess,
  props<{ payload: Style[] }>()
);

export const loadCompanyStylesError = createAction(StylesActionTypes.loadCompanyStylesError);

export const loadJobStyles = createAction(StylesActionTypes.loadJobStyles, props<{ jobId: string }>());

export const loadJobStylesSuccess = createAction(StylesActionTypes.loadJobStylesSuccess, props<{ payload: Style[] }>());

export const loadJobStylesError = createAction(StylesActionTypes.loadJobStylesError);

export const toggleCreateStyleDialog = createAction(
  StylesActionTypes.toggleCreateStyleDialog,
  props<{ payload: boolean }>()
);

export const toggleCreateStyleForLayerDialog = createAction(
  StylesActionTypes.toggleCreateStyleForLayerDialog,
  props<{ toggleDialog: boolean; layerId: string; layerName: string }>()
);

export const createStyle = createAction(StylesActionTypes.createStyle, props<{ style: Style }>());

export const createStyleSuccess = createAction(StylesActionTypes.createStyleSuccess, props<{ style: Style }>());

export const createStyleError = createAction(StylesActionTypes.createStyleError);

export const createCompanyStyleForNewLayer = createAction(
  StylesActionTypes.createCompanyStyleForNewLayer,
  props<{ style: Style; layerId: string; layerName: string }>()
);

export const createCompanyStyleForNewLayerSuccess = createAction(
  StylesActionTypes.createCompanyStyleForNewLayerSuccess,
  props<{ style: Style; layerId: string; layerName: string }>()
);

export const createCompanyStyleForNewLayerError = createAction(StylesActionTypes.createCompanyStyleForNewLayerError);

export const createJobStyleForNewLayer = createAction(
  StylesActionTypes.createJobStyleForNewLayer,
  props<{ style: Style; layerId: string; layerName: string }>()
);

export const createJobStyleForNewLayerSuccess = createAction(
  StylesActionTypes.createJobStyleForNewLayerSuccess,
  props<{ style: Style; layerId: string; layerName: string }>()
);

export const createJobStyleForNewLayerError = createAction(StylesActionTypes.createJobStyleForNewLayerError);

export const setActiveStyle = createAction(StylesActionTypes.setActiveStyle, props<{ styleId: string }>());

export const resetActiveStyle = createAction(StylesActionTypes.resetActiveStyle);

export const setSelectedStyle = createAction(StylesActionTypes.setSelectedStyle, props<{ styleId: string }>());

export const clearSelectedStyle = createAction(StylesActionTypes.clearSelectedStyle);

export const clearJobStyles = createAction(StylesActionTypes.clearJobStyles);

export const editStyle = createAction(StylesActionTypes.editStyle, props<{ style: Style }>());

export const editStyleSuccess = createAction(StylesActionTypes.editStyleSuccess, props<{ style: Style }>());

export const editStyleError = createAction(StylesActionTypes.editStyleError);

export const deleteStyle = createAction(StylesActionTypes.deleteStyle);

export const deleteStyleSuccess = createAction(StylesActionTypes.deleteStyleSuccess, props<{ styleId: string }>());

export const deleteStyleError = createAction(StylesActionTypes.deleteStyleError);
