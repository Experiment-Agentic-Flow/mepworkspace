import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { IndustryType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { createAction, props } from '@ngrx/store';

export enum StylesActionTypes {
  stylesEffectsInit = '[Styles] Init',

  loadCompanyStyles = '[Styles] Load Company Styles',
  loadCompanyStylesSuccess = '[Styles] Load Company Styles Success',
  loadCompanyStylesError = '[Styles] Load Company Styles Failure',

  loadJobStyles = '[Styles] Load Job Styles',
  loadJobStylesSuccess = '[Styles] Load Job Styles Success',
  loadJobStylesError = '[Styles] Load Job Styles Failure',

  copyCompanyStylesToJob = '[Styles] Copy Company Styles To Job',
  copyCompanyStylesToJobSuccess = '[Styles] Copy Company Styles To Job Success',
  copyCompanyStylesToJobFailure = '[Styles] Copy Company Styles To Job Failure',

  toggleCreateStyleDialog = '[Styles] Toggle Create Style Dialog',
  toggleAddCompanyStylesDialog = '[Styles] Toggle Add Company Styles Dialog',
  toggleCreateStyleForLayerDialog = '[Styles] Toggle Create Style Dialog For Layer',
  forceClosePopupDialogs = '[Styles] Force Close Popup Dialogs',

  createCompanyStyleForNewLayer = '[Styles] Create Company Style For New Layer',
  createCompanyStyleForNewLayerSuccess = '[Styles] Create Company Style For New Layer Success',
  createCompanyStyleForNewLayerError = '[Styles] Create Company Style For New Layer Failure',

  createJobStyleForNewLayer = '[Styles] Create Job Style For New Layer',
  createJobStyleForNewLayerSuccess = '[Styles] Create Job Style For New Layer Success',
  createJobStyleForNewLayerError = '[Styles] Create Job Style For New Layer Failure',

  createCompanyStyle = '[Styles] Create Company Style',
  createCompanyStyleSuccess = '[Styles] Create Company Style Success',
  createCompanyStyleError = '[Styles] Create Company Style Failure',

  createJobStyle = '[Styles] Create Job Style',
  createJobStyleSuccess = '[Styles] Create Job Style Success',
  createJobStyleError = '[Styles] Create Job Style Failure',

  setSelectedStyle = '[Styles] Set Selected Style',
  clearSelectedStyle = '[Styles] Clear Selected Style',

  setActiveStyle = '[Styles] Set Active Style',
  resetActiveStyle = '[Styles] Reset Active Style',

  clearJobStyles = '[Styles] Clear Job Styles',

  editCompanyStyle = '[Styles] Edit Company Style',
  editCompanyStyleSuccess = '[Styles] Edit Company Style Success',
  editCompanyStyleError = '[Styles] Edit Company Style Failure',

  editJobStyle = '[Styles] Edit Job Style',
  editJobStyleSuccess = '[Styles] Edit Job Style Success',
  editJobStyleError = '[Styles] Edit Job Style Failure',

  deleteCompanyStyle = '[Style] Delete Company Style',
  deleteCompanyStyleSuccess = '[Style] Delete Company Style Success',
  deleteCompanyStyleError = '[Style] Delete Company Style Failure',

  deleteJobStyle = '[Style] Delete Job Style',
  deleteJobStyleSuccess = '[Style] Delete Job Style Success',
  deleteJobStyleError = '[Style] Delete Job Style Failure',

  addCompanyStylesToJob = '[Styles] Add Company Styles To Job',
  addCompanyStylesToJobSuccess = '[Styles] Add Company Styles To Job Success',
  addCompanyStylesToJobError = '[Styles] Add Company Styles To Job Failure',
}

export const stylesEffectsInit = createAction(StylesActionTypes.stylesEffectsInit);

export const loadCompanyStyles = createAction(StylesActionTypes.loadCompanyStyles, props<{ region: Region }>());

export const loadCompanyStylesSuccess = createAction(
  StylesActionTypes.loadCompanyStylesSuccess,
  props<{ payload: Style[] }>()
);

export const loadCompanyStylesError = createAction(StylesActionTypes.loadCompanyStylesError);

export const loadJobStyles = createAction(
  StylesActionTypes.loadJobStyles,
  props<{ jobId: string; industry: DiscriminatorIndustry }>()
);

export const loadJobStylesSuccess = createAction(
  StylesActionTypes.loadJobStylesSuccess,
  props<{ payload: Style[]; jobId: string; industry: DiscriminatorIndustry }>()
);

export const loadJobStylesError = createAction(StylesActionTypes.loadJobStylesError);

export const copyCompanyStylesToJob = createAction(
  StylesActionTypes.copyCompanyStylesToJob,
  props<{ jobId: string; industry: IndustryType }>()
);

export const copyCompanyStylesToJobSuccess = createAction(
  StylesActionTypes.copyCompanyStylesToJobSuccess,
  props<{
    /**
     *  Key: old style id, Value: new style id
     */
    stylesMap: Record<string, string>;
    styles: Style[];
  }>()
);

export const copyCompanyStylesToJobFailure = createAction(StylesActionTypes.copyCompanyStylesToJobFailure);

export const toggleCreateStyleDialog = createAction(StylesActionTypes.toggleCreateStyleDialog);

export const toggleAddCompanyStylesDialog = createAction(StylesActionTypes.toggleAddCompanyStylesDialog);

export const toggleCreateStyleForLayerDialog = createAction(
  StylesActionTypes.toggleCreateStyleForLayerDialog,
  props<{ layerId: string; layerName: string }>()
);

export const forceClosePopupDialogs = createAction(StylesActionTypes.forceClosePopupDialogs);

export const createCompanyStyle = createAction(StylesActionTypes.createCompanyStyle, props<{ style: Style }>());

export const createCompanyStyleSuccess = createAction(
  StylesActionTypes.createCompanyStyleSuccess,
  props<{ style: Style }>()
);

export const createCompanyStyleError = createAction(StylesActionTypes.createCompanyStyleError);

export const createJobStyle = createAction(StylesActionTypes.createJobStyle, props<{ style: Style }>());

export const createJobStyleSuccess = createAction(StylesActionTypes.createJobStyleSuccess, props<{ style: Style }>());

export const createJobStyleError = createAction(StylesActionTypes.createJobStyleError);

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

export const editCompanyStyle = createAction(StylesActionTypes.editCompanyStyle, props<{ style: Style }>());

export const editCompanyStyleSuccess = createAction(
  StylesActionTypes.editCompanyStyleSuccess,
  props<{ style: Style }>()
);

export const editCompanyStyleError = createAction(StylesActionTypes.editCompanyStyleError);

export const editJobStyle = createAction(StylesActionTypes.editJobStyle, props<{ style: Style }>());

export const editJobStyleSuccess = createAction(StylesActionTypes.editJobStyleSuccess, props<{ style: Style }>());

export const editJobStyleError = createAction(StylesActionTypes.editJobStyleError);

export const deleteCompanyStyle = createAction(StylesActionTypes.deleteCompanyStyle);

export const deleteCompanyStyleSuccess = createAction(
  StylesActionTypes.deleteCompanyStyleSuccess,
  props<{ styleId: string }>()
);

export const deleteCompanyStyleError = createAction(StylesActionTypes.deleteCompanyStyleError);

export const deleteJobStyle = createAction(StylesActionTypes.deleteJobStyle);

export const deleteJobStyleSuccess = createAction(
  StylesActionTypes.deleteJobStyleSuccess,
  props<{ styleId: string }>()
);

export const deleteJobStyleError = createAction(StylesActionTypes.deleteJobStyleError);

export const addCompanyStylesToJob = createAction(
  StylesActionTypes.addCompanyStylesToJob,
  props<{ styleIds: string[]; jobId: string }>()
);

export const addCompanyStylesToJobSuccess = createAction(
  StylesActionTypes.addCompanyStylesToJobSuccess,
  props<{ styles: Style[] }>()
);

export const addCompanyStylesToJobError = createAction(StylesActionTypes.addCompanyStylesToJobError);
