import { ScalesActionsUnion, loadScalesSuccess, loadScales } from './scales.actions';
export const SCALES_FEATURE_KEY = 'scales';
export interface ScalesState {
  scales: any;
  scalesLoaded: boolean;
}

export const initialState: ScalesState = {
  scales: null,
  scalesLoaded: false,
};

export interface ScalesPartialState {
  readonly [SCALES_FEATURE_KEY]: ScalesState;
}

export function scalesReducer(state: ScalesState = initialState, action: ScalesActionsUnion): ScalesState {
  switch (action.type) {
    case loadScales.type: {
      state = initialState;
      break;
    }
    case loadScalesSuccess.type: {
      state = {
        ...state,
        scales: action.payload,
        scalesLoaded: true
      };
      break;
    }
  }
  return state;
}


