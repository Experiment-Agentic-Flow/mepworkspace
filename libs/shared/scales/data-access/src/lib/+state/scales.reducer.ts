import  * as scalesActions from './scales.actions';
import { createReducer, on, Action } from '@ngrx/store';
import { Scale } from '@hcworkspace/data-models/estimate-models';
export const SCALES_FEATURE_KEY = 'scales';
export interface ScalesState {
  scales: any;
  scalesLoaded: boolean;
  error: boolean,
  createSuccess: boolean,
  createError: boolean 
}

export const initialState: ScalesState = {
  scales: [],
  scalesLoaded: false,
  error: false,
  createSuccess: false,
  createError: false 
};

export interface ScalesPartialState {
  readonly [SCALES_FEATURE_KEY]: ScalesState;
}

const scalesReducer = createReducer(
  initialState,
  on(scalesActions.loadScalesSuccess, (state, action) => {
    return {
      ...state,
      scales: action.payload,
      scalesLoaded: true
    };
  }),
 
  on(scalesActions.loadScalesError, (state) => {
    return {
      ...state,
      error: true
    };
  }),

  on(scalesActions.createScalesSuccess, (state, action) => {
    return {
      ...state,
      scales: [ ...state.scales, action.payload ],
      createSuccess: true,
      createError: false 
    };
  }),
 
  on(scalesActions.createScalesError, (state) => {
    return {
      ...state,
      createSuccess: false,
      createError: true,
    };
  }),
);

export function reducer(state: ScalesState | undefined, action: Action) {
  return scalesReducer(state, action);
}


