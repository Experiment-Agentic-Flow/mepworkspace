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