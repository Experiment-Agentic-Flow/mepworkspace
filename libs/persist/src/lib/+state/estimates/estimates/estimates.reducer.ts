import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';
import { Estimate } from './models/estimate';
import * as _ from 'lodash';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and
 *  - estimatesReducer
 *
 *  Note: replace if already defined in another module
 */

export const ESTIMATE_FEATURE_KEY = 'estimates';
export interface EstimatePartialState {
  readonly [ESTIMATE_FEATURE_KEY]: EstimatesState;
}

export interface EstimatesState {
  estimateList: Estimate[]; // list of Estimates; analogous to a sql normalized table
  selectedId?: string; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded?
  selectedEstimateLoaded: boolean; // has the selected estimate been loaded?
  error?: any; // last none error (if any)
}

export const initialStateEst: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null,
  selectedEstimateLoaded: false
};

export function estimatesReducer(
  state: EstimatesState = initialStateEst,
  action: EstimatesAction
): EstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        estimateList: action.payload,
        loaded: true
      };
      break;
    };

    case EstimatesActionTypes.EstimateFirstDrawingLoaded: {
      const index = state.estimateList.findIndex(estimate => estimate.id === action.drawing.estimateId);
      const estimateList = _.cloneDeep(state.estimateList);
      estimateList[index] = { ...estimateList[index], firstDrawingThumbUri: action.drawing.thumbnailPath };

      state = { ...state, estimateList };
      break;
    };

    case EstimatesActionTypes.EstimateCreated: {
      state = {
        ...state,
        estimateList: [_.cloneDeep(state.estimateList), action.payload],
        selectedId: action.payload.id
      };
      break;
    };

    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.id
      };
      break;
    };

    case EstimatesActionTypes.EstimateDeleted: {
      const index = state.estimateList.findIndex(estimate => estimate.id === action.id);
      const oldEstimates = _.cloneDeep(state.estimateList);
      oldEstimates.splice(index, 1);

      state = {
        ...state,
        selectedId: null,
        estimateList: oldEstimates,
      };
      break;
    };

    case EstimatesActionTypes.EstimateDuplicated: {
      state = {
        ...state,
        estimateList: [_.cloneDeep(state.estimateList), action.duplicateEstimate],
        selectedId: action.duplicateEstimate.id
      };
      break;
    };

    case EstimatesActionTypes.EditEstimate: {
      const targetEstimateIndex = state.estimateList.findIndex(x => x.id === action.payload.id);
      const estimate = state.estimateList[targetEstimateIndex];
      const updatedEstimate = {
        ...estimate,
        ...action.payload
      };

      const estimatelist = _.cloneDeep(state.estimateList);
      estimatelist[targetEstimateIndex] = updatedEstimate;

      state = {
        ...state,
        estimateList: estimatelist,
      };
      break;
    };

    case EstimatesActionTypes.LoadEstimate: {
      state = {
        ...state,
        estimateList: _.cloneDeep(state.estimateList),
        selectedEstimateLoaded: false
      };

      const index = state.estimateList.findIndex(estimate => estimate.id === action.payload);
      const estimate = state.estimateList[index];
      state.estimateList.splice(index, 1, estimate);
      break;
    };

    case EstimatesActionTypes.LoadEstimateSuccess: {
      state = {
        ...state,
        estimateList: _.cloneDeep(state.estimateList),
        selectedEstimateLoaded: true
      };

      const index = state.estimateList.findIndex(estimate => estimate.id === action.payload.id);
      state.estimateList.splice(index, 1, action.payload);
      break;
    };
  }
  return state;
}