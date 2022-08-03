import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';
import { MEPEstimateDto } from '../models/dto/estimate';
import { EstimateError } from '../models/model';
import { EstimatesState, initialState } from '@hcworkspace/shared/estimates/data-access';

export const ESTIMATES_FEATURE_KEY = 'estimates';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */


export interface EcuiEstimatesState /* extends EstimatesState */{
  list: MEPEstimateDto[]; // list of Estimates; analogous to a sql normalized table
  selectedEstimate?: MEPEstimateDto; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: EstimateError; // last none error (if any)
  deletedEstimateId?: string;
  createdEstimateId?: string;
  updated?: MEPEstimateDto;
  selectedId?: string;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: EcuiEstimatesState;
}

export const initialEstimatesState: EcuiEstimatesState = {
 /* ...initialState, */
  list: [],
  loaded: false,
  selectedId: null,
};

export function estimatesReducer(state: EcuiEstimatesState = initialEstimatesState, action: EstimatesAction): EcuiEstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        updated: null
      };
      break;
    }

    case EstimatesActionTypes.EstimatesLoadError: {
      state = {
        ...state,
        error: new EstimateError('load', action.payload.error)
      };
      break;
    }

    case EstimatesActionTypes.EstimateCreated: {
      if (action.payload) {
        state = {
          ...state,
          createdEstimateId: action.payload.id,
          list: [...state.list, action.payload],
          selectedId: action.payload.id,
        }
      }
      else {
        state = {
          ...state,
          createdEstimateId: undefined,
          selectedId: null,
          error: new EstimateError("create", "estimateAlreadyExists")
        }
      }
      break;
    }

    case EstimatesActionTypes.CreateEstimateError: {
      state = {
        ...state,
        error: new EstimateError('create', action.payload.error)
      };
      break;
    }

    case EstimatesActionTypes.EstimateUpdated: {
      const estimateIndex = state.list.findIndex(l => l.id === action.payload.id);

      const updatedEstimate = {
        ...state.list[estimateIndex],
        ...action.payload
      }

      const estimates = [...state.list];
      estimates[estimateIndex] = updatedEstimate;

      state = {
        ...state,
        list: [...estimates],
        updated: action.payload
      };
      break;
    }

    case EstimatesActionTypes.UpdateEstimateError: {
      state = {
        ...state,
        error: new EstimateError('update', action.payload.error)
      };
      break;
    }

    case EstimatesActionTypes.EstimateDeleted: {
      const estimateIndex = state.list.findIndex(l => l.id === action.payload);

      const deletedEstimate = {
        ...state.list[estimateIndex],
        isDeleted: true
      };

      const estimates = [...state.list];
      estimates[estimateIndex] = deletedEstimate;

      state = {
        ...state,
        deletedEstimateId: action.payload,
        list: [...estimates]
      };
      break;
    }

    case EstimatesActionTypes.DeleteEstimateError: {
      state = {
        ...state,
        error: new EstimateError('delete', action.payload.error)
      };
      break;
    }

    // case EstimatesActionTypes.SelectEstimate: {
    //   state = {
    //     ...state,
    //     selectedId: action.payload
    //   };
    //   break;
    // }

    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.payload.id,
        selectedEstimate: action.payload
      };
      break;
    }

    case EstimatesActionTypes.SelectEstimateError: {
      state = {
        ...state,
        error: new EstimateError('select', action.payload.error)
      };
      break;
    }

    case EstimatesActionTypes.ClearEstimatesState: {
      state = {
        ...initialEstimatesState
      };
      break;
    }

    case EstimatesActionTypes.ClearDeletedEstimate: {
      state = {
        ...state,
        deletedEstimateId: undefined
      };
      break;
    }
  }
  return state;
}
