import { createAction, props } from '@ngrx/store';
import { Scale } from "@hcworkspace/data-models/estimate-models";

export enum ScalesActionTypes {
  loadScales = '[Scales] Load Scales',
  loadScalesSuccess = '[Scales] Load Scales Success',
  loadScalesError = '[Scales] Load Scales Failure',

  openCreateScaleDialog = '[Scales] Open Create Scale Dialog',
  cancelCreateScaleDialog = '[Scales] Cancel Create Scale Dialog',
  createScale = '[Scales] Create Scale',
  createScaleSuccess = '[Scales] Create Scale Success',
  createScaleError = '[Scales] Create Scale Failure',
  setSelectedScale = '[Scales] Set Selected Scale',
  clearSelectedScale = '[Scales] Clear Selected Scale',
  deleteScale = '[Scales] Delete Scale',
  deleteScaleSuccess = '[Scales] Delete Scale Success',
  deleteScaleFailed = '[Scales] Delete Scale Failed'
}

export const loadScales = createAction(
  ScalesActionTypes.loadScales
);

export const loadScalesSuccess = createAction(
  ScalesActionTypes.loadScalesSuccess,
  props<{ payload: Scale[] }>()
);

export const loadScalesError = createAction(
  ScalesActionTypes.loadScalesError
);

export const openCreateScaleDialog = createAction(
    ScalesActionTypes.openCreateScaleDialog
);

export const cancelCreateScaleDialog = createAction(
    ScalesActionTypes.cancelCreateScaleDialog
);

export const createScale = createAction(
  ScalesActionTypes.createScale,
  props<{payload: Scale}>()
);

export const createScaleSuccess = createAction(
  ScalesActionTypes.createScaleSuccess,
  props<{payload: Scale}>()
)

export const createScaleError = createAction(
  ScalesActionTypes.createScaleError
);

export const setSelectedScale = createAction(
  ScalesActionTypes.setSelectedScale,
  props<{ scaleId: string }>()
);

export const clearSelectedScale = createAction(
  ScalesActionTypes.clearSelectedScale,
);

export const deleteScale = createAction(
  ScalesActionTypes.deleteScale,
  props<{ scaleId: string }>()
);

export const deleteScaleSuccess = createAction(
  ScalesActionTypes.deleteScaleSuccess,
  props<{ scaleId: string }>()
);

export const deleteScaleFailed = createAction(
  ScalesActionTypes.deleteScaleFailed
);