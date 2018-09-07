import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';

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
  estimatatorname: string;
  estimatatebegindate: Date;
}

export interface EstimatesState {
  estimateList: Estimate[]; // list of Estimates; analogous to a sql normalized table
  selectedId?: string | number; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: any; // last none error (if any)
}

export const initialState: EstimatesState = {
  estimateList: [],
  loaded: false, 
  selectedId: null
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
        // estimateList: [...state.estimateList, action.payload],
         loaded: true,
         selectedId: action.estimateId
        };
        break;
      }
    }
    return state;
  }
