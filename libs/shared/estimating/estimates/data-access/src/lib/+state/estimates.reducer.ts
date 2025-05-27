import { Estimate, EstimateInfo, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as EstimateActions from './estimates.actions';
export const ESTIMATES_FEATURE_KEY = 'estimates';

/**
 *  see: https://github.com/btroncone/ngrx-store-localstorage?tab=readme-ov-file#target-depth-configuration
 */
export const ESTIMATES_LOCAL_STORAGE_SYNC_KEYS: {
  [ESTIMATES_FEATURE_KEY]: (keyof EstimatesState)[];
} = {
  [ESTIMATES_FEATURE_KEY]: ['selectedEstimate', 'selectedSubJob', 'loaded'],
};

export interface EstimatesState {
  allEstimatesInfo: EstimateInfo[];
  selectedEstimate: Estimate;
  loaded: boolean;
  selectedEstimateLoaded: boolean;
  error?: any;
  selectedPhysicalDrawingId?: string;
  isSpinnerVisible: boolean;
  isActionResultSuccessfull: boolean;
  selectedSubJob?: SubJob;
}

export interface EstimatePartialState {
  readonly [ESTIMATES_FEATURE_KEY]: EstimatesState;
}

export const initialState: EstimatesState = {
  allEstimatesInfo: [],
  selectedEstimate: null,
  loaded: false,
  selectedEstimateLoaded: false,
  selectedPhysicalDrawingId: null,
  isSpinnerVisible: false,
  isActionResultSuccessfull: false,
  selectedSubJob: null,
};

const estimatesReducer = createReducer(
  initialState,
  on(EstimateActions.estimatesEffectsInit, (state) => {
    state = { ...state };

    // restore initial values for keys that are not already in state
    // (otherwise state restored from local storage may not contain those properties leading to runtime errors)
    Object.keys(initialState).forEach((key) => {
      if (!(key in state)) {
        state[key] = initialState[key];
      }
    });

    state.isSpinnerVisible = false;

    return state;
  }),
  on(EstimateActions.loadAllEstimatesInfo, (state) => ({ ...state, loaded: false, isSpinnerVisible: true })),
  on(EstimateActions.loadAllEstimatesInfoSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: action.estimates,
    loaded: true,
    isSpinnerVisible: false,
  })),

  on(EstimateActions.loadAllEstimatesInfoFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(EstimateActions.loadAndSelectEstimate, (state) => ({
    ...state,
    selectedEstimateLoaded: false,
    selectedEstimate: null,
    selectedPhysicalDrawingId: null,
    selectedSubJob: null,
  })),
  on(EstimateActions.loadAndSelectEstimateSuccess, (state, action) => {
    return {
      ...state,
      selectedEstimateLoaded: true,
      selectedEstimate: action.estimate,
    };
  }),
  on(EstimateActions.updateEstimate, (state, action) => ({ ...state, selectedEstimate: action.updatedEstimate })),
  on(EstimateActions.createEstimate, (state) => ({
    ...state,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.createEstimateSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: [...state.allEstimatesInfo, action.estimate as EstimateInfo],
    selectedEstimate: action.estimate,
    selectedPhysicalDrawingId: null,
    isSpinnerVisible: false,
    isActionResultSuccessfull: true,
  })),
  on(EstimateActions.createEstimateFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),

  on(EstimateActions.selectEstimate, (state, action) => {
    const { estimate } = action;

    const loadedEstimates = [...state.allEstimatesInfo];
    const indexOfNext = loadedEstimates.findIndex((x) => x.id === estimate.id);
    if (indexOfNext < 0) {
      loadedEstimates.push(estimate);
    } else {
      loadedEstimates[indexOfNext] = estimate;
    }

    return {
      ...state,
      allEstimatesInfo: loadedEstimates,
      loaded: true,
      selectedEstimateLoaded: true,
      selectedEstimate: estimate,
      selectedPhysicalDrawingId: null,
    };
  }),
  on(EstimateActions.deleteEstimateSuccess, (state, action) => {
    const estimateInfoIndex = state.allEstimatesInfo.findIndex((estimate: Estimate) => estimate.id === action.id);

    const currentEstimatesInfo = [...state.allEstimatesInfo];
    currentEstimatesInfo.splice(estimateInfoIndex, 1);

    return {
      ...state,
      selectedEstimate: null,
      allEstimatesInfo: currentEstimatesInfo,
    };
  }),
  on(EstimateActions.updateSelectedEstimate, (state) => ({
    ...state,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.updateSelectedEstimateSuccess, (state, action) => {
    const targetEstimateIndex = state.allEstimatesInfo.findIndex((x) => x.id === action.estimate.id);
    const estimate = state.allEstimatesInfo[targetEstimateIndex];
    const updatedEstimate: EstimateInfo = {
      ...estimate,
      ...action.estimate,
    } as EstimateInfo;

    const loadedEstimates = [...state.allEstimatesInfo];
    loadedEstimates[targetEstimateIndex] = updatedEstimate;

    return {
      ...state,
      selectedEstimate: action.estimate,
      allEstimatesInfo: loadedEstimates,
      isSpinnerVisible: false,
      isActionResultSuccessfull: true,
    };
  }),
  on(EstimateActions.updateSelectedEstimateFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.selectPhysicalDrawing, (state, action) => ({
    ...state,
    selectedPhysicalDrawingId: action.drawingId,
  })),
  on(EstimateActions.clearSelectedEstimate, (state) => ({
    ...state,
    selectedEstimate: null,
    selectedEstimateLoaded: false,
  })),
  on(EstimateActions.selectSubJob, (state, action) => ({
    ...state,
    selectedSubJob: { ...action.subJob },
  })),
  on(EstimateActions.clearSelectedSubJob, (state) => ({
    ...state,
    selectedSubJob: null,
  }))
);

export function reducer(state: EstimatesState | undefined, action: Action) {
  return estimatesReducer(state, action);
}
