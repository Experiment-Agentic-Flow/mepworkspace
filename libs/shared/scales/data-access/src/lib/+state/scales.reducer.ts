import  * as scalesActions from './scales.actions';
import { createReducer, on, Action } from '@ngrx/store';
export const SCALES_FEATURE_KEY = 'scales';
export interface ScalesState {
  scales: any;
  scalesLoaded: boolean;
  error: boolean,
  isSavingScale: boolean,
  selectedScale: string,
  createSuccess: boolean,
  createError: boolean,
  popupVisible: boolean
}

export const initialState: ScalesState = {
  scales: [],
  scalesLoaded: false,
  error: false,
  isSavingScale: false,
  createSuccess: false,
  selectedScale: null,
  createError: false,
  popupVisible: false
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

  on(scalesActions.openCreateScaleDialog, (state) => {
    return {
      ...state,
      popupVisible: true
    }
  }),

  on(scalesActions.cancelCreateScaleDialog, (state) => {
    return {
      ...state,
      popupVisible: false
    }
  }),

  on(scalesActions.createScale,(state) => {
    return {
      ...state,
      isSavingScale: true
    };
  }),

  on(scalesActions.createScaleSuccess, (state, action) => {
    return {
      ...state,
      scales: [ ...state.scales, action.payload ],
      createSuccess: true,
      isSavingScale: false,
      createError: false,
      popupVisible: false
    };
  }),

  on(scalesActions.createScaleError, (state) => {
    return {
      ...state,
      createSuccess: false,
      isSavingScale: false,
      createError: true,
      popupVisible: false
    };
  }),

  on(scalesActions.selectScale, (state, action) => {
      return {
        ...state,
        selectedScale: action.scaleId
      };
  }),

  on(scalesActions.clearSelectedScale, (state) => {
    return {
      ...state,
      selectedScale: null
    };
  }),

    on(scalesActions.deleteScaleSuccess, (state, action) => {
      return {
        ...state,
        scales: state.scales.filter((scale) => scale.id !== action.scaleId),
        selectedScale: null
      };
  }),
);

export function reducer(state: ScalesState | undefined, action: Action) {
  return scalesReducer(state, action);
}


