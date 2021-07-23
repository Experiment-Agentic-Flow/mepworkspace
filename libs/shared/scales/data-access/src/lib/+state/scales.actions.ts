import { Action, createAction, props } from '@ngrx/store';
import { Scales, Scale } from "@hcworkspace/data-models/estimate-models";

export enum ScalesActionTypes {
  loadScales = '[Scales] Load scales Points',
  loadScalesSuccess = '[Scales] Load Scales Success',
  loadScalesError = '[Scales] Load Scales Failure',

  createScales = '[Scales] create scale',
  createScalesSuccess = '[Scales] create Scale Success',
  createScalesError = '[Scales] create Scale Failure',
}

export const loadScales = createAction(
  ScalesActionTypes.loadScales
);
export class RequestScales implements Action {
  readonly type = ScalesActionTypes.loadScales
}

export const loadScalesSuccess = createAction(
  ScalesActionTypes.loadScalesSuccess,
  props<{ payload: Scales[] }>()
);

export const loadScalesError = createAction(
  ScalesActionTypes.loadScalesError
);

export const createScale = createAction(
  ScalesActionTypes.createScales,
  props<{payload: Scale}>()
);

export const createScalesSuccess = createAction(
  ScalesActionTypes.createScalesSuccess,
  props<{payload: Scale}>()
)

export const createScalesError = createAction(
  ScalesActionTypes.createScalesError
);