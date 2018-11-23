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
        loaded: true};
        break;
      }
      case EstimatesActionTypes.EstimateCreated: {
        state = {
          ...state,
         estimateList: [...state.estimateList, action.payload],
         loaded: true,
         selectedId: action.payload.id
        };
        break;
      }
      case EstimatesActionTypes.EstimateSelected: {
        state = {
          ...state,
         loaded: true,
         selectedId: action.id
        };
        break;
      }
      case EstimatesActionTypes.EstimateDelete: {
        const oldEstimates = [...state.estimateList];
        oldEstimates.splice(action.selectedIndex, 1);
        state = {
          ...state,
        estimateList: oldEstimates,
        loaded: true,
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
