import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';
import { EstimateDto } from 'apps/twineui/src/app/dto/estimate';

export const ESTIMATES_FEATURE_KEY = 'estimates';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */


export interface EstimatesState {
  list: EstimateDto[]; // list of Estimates; analogous to a sql normalized table
  selectedEstimate?: EstimateDto; // which Estimates record has been selected
  loaded: boolean; // has the Estimates list been loaded
  error?: EstimateError; // last none error (if any)
  deletedEstimateId?: string;
  createdEstimateId?: string;
}

export class EstimateError {
  type: string;
  message: string;

  constructor(_type: string, _message: string) {
    this.message = _message;
    this.type = _type;
  }
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: EstimatesState;
}

export const initialEstimatesState: EstimatesState = {
  list: [],
  loaded: false
};

export function estimatesReducer(state: EstimatesState = initialEstimatesState, action: EstimatesAction): EstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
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
          list: [...state.list, action.payload]
        }
      }
      else {
        state = {
          ...state,
          createdEstimateId: undefined,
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
      let estimateIndex = state.list.findIndex(l => l.id === action.payload.id);

      const updatedEstimate = {
        ...state.list[estimateIndex],
        ...action.payload
      }

      const estimates = [...state.list];
      estimates[estimateIndex] = updatedEstimate;

      state = {
        ...state,
        list: [...estimates]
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
      let estimateIndex = state.list.findIndex(l => l.id === action.payload);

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

    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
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
