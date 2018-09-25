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
  createdDate: Date;
  modifiedDate: Date;
  isDeleted: boolean;
  systemOfMeasurement: string;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  deletedDate: Date;
}

export interface EstimatesState {
  estimateList: Estimate[]; // list of Estimates; analogous to a sql normalized table
  selectedId?: string; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: any; // last none error (if any) 
  deletedEstimateIndex: number;
}

export const initialState: EstimatesState = {
  estimateList: [],
  loaded: false, 
  selectedId: null,
  deletedEstimateIndex: -1
};

export function estimatesReducer(
  state: EstimatesState = initialState,
  action: EstimatesAction
): EstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        estimateList: action.payload,
        loaded: true};
        break;
      }
      case EstimatesActionTypes.EstimateCreated: {
        state = {
          ...state,
         estimateList: [...state.estimateList, action.payload],
         loaded: true
        };
        break;
      }
      case EstimatesActionTypes.EstimateSelected: {
        state = {
          ...state,
         loaded: true,
         selectedId: action.estimateId
        };
        break;
      }
      case EstimatesActionTypes.EstimateDelete: {
        const oldEstimates = [...state.estimateList];
        oldEstimates.splice(state.deletedEstimateIndex, 1);
        state = {
          ...state,
        estimateList: oldEstimates,
        deletedEstimateIndex: -1,
        loaded: false,
        selectedId: null  
        };
        break;
      }
      case EstimatesActionTypes.SaveEstimates: {
        state = {
          ...state,
          estimateList: action.payload,
          loaded: true};
          break;
        }
        
    }
    return state;
  }
