import { EstimatesAction, EstimatesActionTypes, EstimateDelete } from './estimates.actions';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and
 *  - estimatesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Estimate {
  id: string; //uniqueid
  name: string;
  isDeleted: boolean;
  systemOfMeasurement: string;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
}

export interface EstimatesState {
  estimateList: Estimate[]; // list of Estimates; analogous to a sql normalized table
  selectedId?: string; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: any; // last none error (if any) 
}

export const initialStateEst: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null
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
    }
    case EstimatesActionTypes.EstimateFirstDrawingLoaded: {
      const index = state.estimateList.findIndex(estimate => estimate.id === action.drawing.estimateId);
      const estimateList = [...state.estimateList];
      estimateList[index] = { ...estimateList[index], firstDrawingThumbUri: action.drawing.thumbnailPath  };

      state = { ...state, estimateList };
      break;
    }
    case EstimatesActionTypes.EstimateCreated: {
      state = {
        ...state,
        estimateList: [...state.estimateList, action.payload],
        selectedId: action.payload.id
      };
      break;
    }
    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.id
      };
      break;
    }
    case EstimatesActionTypes.EstimateDelete: {
      const oldEstimates = [...state.estimateList];
      oldEstimates.splice(action.selectedIndex, 1);
      state = {
        ...state,
        selectedId: null,
        estimateList: oldEstimates,
      };
      break;
    }
    case EstimatesActionTypes.SaveEstimates: {
      state = {
        ...state,
        estimateList: action.payload,
      };
      break;
    }
    case EstimatesActionTypes.EditEstimate: {
      const targetEstimateIndex = state.estimateList.findIndex(x => x.id === action.payload.id);
      const estimate = state.estimateList[targetEstimateIndex];
      const updatedEstimate = {
        ...estimate,
        ...action.payload
      };

      const estimatelist = [...state.estimateList];
      estimatelist[targetEstimateIndex] = updatedEstimate;

      state = {
        ...state,
        estimateList: estimatelist,
      };
      break;
    }
  }
  return state;
}
