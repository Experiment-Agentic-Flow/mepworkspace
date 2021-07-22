import { Action, createAction, props } from '@ngrx/store';
import { Scales } from "@hcworkspace/data-models/estimate-models";

export enum ScalesActionTypes {
  loadScales = '[Scales] Load scales Points',
  loadScalesSuccess = '[Scales] Load Scales Success',
  loadScalesError = '[Scales] Load Scales Failure',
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
