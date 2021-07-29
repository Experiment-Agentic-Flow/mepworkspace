import  * as scalesActions from './scales.actions';
import { createReducer, on, Action } from '@ngrx/store';

export const SCALES_FEATURE_KEY = 'scales';
export interface ScalesState {
  scales: any;
  scalesLoaded: boolean;
  error: boolean
}

export const initialState: ScalesState = {
  scales: [],
  scalesLoaded: false,
  error: false,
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
);

export function reducer(state: ScalesState | undefined, action: Action) {
  return scalesReducer(state, action);
}


