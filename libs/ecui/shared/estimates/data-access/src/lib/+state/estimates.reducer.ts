import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';
import { EstimateError } from '../models/model';
import { EstimatesState, initialEstimatesState } from './estimates-state.interface';

export function estimatesReducer(
  state: EstimatesState = initialEstimatesState,
  action: EstimatesAction
): EstimatesState {
  switch (action.type) {
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        estimateList: action.payload,
        loaded: true,
        updated: null,
      };
      break;
    }

    case EstimatesActionTypes.EstimatesLoadError: {
      state = {
        ...state,
        error: new EstimateError('load', action.payload.error),
      };
      break;
    }

    case EstimatesActionTypes.EstimateCreated: {
      if (action.payload) {
        state = {
          ...state,
          createdEstimateId: action.payload.id,
          estimateList: [...state.estimateList, action.payload],
          selectedId: action.payload.id,
          selectedEstimate: action.payload,
        };
      } else {
        state = {
          ...state,
          createdEstimateId: undefined,
          selectedId: null,
          error: new EstimateError('create', 'estimateAlreadyExists'),
        };
      }
      break;
    }

    case EstimatesActionTypes.CreateEstimateError: {
      state = {
        ...state,
        error: new EstimateError('create', action.payload.error),
      };
      break;
    }

    case EstimatesActionTypes.EstimateUpdated: {
      const estimateIndex = state.estimateList.findIndex((l) => l.id === action.payload.id);

      const updatedEstimate = {
        ...state.estimateList[estimateIndex],
        ...action.payload,
      };

      const estimates = [...state.estimateList];
      estimates[estimateIndex] = updatedEstimate;

      state = {
        ...state,
        estimateList: [...estimates],
        updated: action.payload,
        selectedEstimate: action.payload,
      };
      break;
    }

    case EstimatesActionTypes.UpdateEstimateError: {
      state = {
        ...state,
        error: new EstimateError('update', action.payload.error),
      };
      break;
    }

    case EstimatesActionTypes.EstimateDeleted: {
      const estimateIndex = state.estimateList.findIndex((l) => l.id === action.payload);

      const deletedEstimate = {
        ...state.estimateList[estimateIndex],
        isDeleted: true,
      };

      const estimates = [...state.estimateList];
      estimates[estimateIndex] = deletedEstimate;

      state = {
        ...state,
        deletedEstimateId: action.payload,
        estimateList: [...estimates],
      };
      break;
    }

    case EstimatesActionTypes.DeleteEstimateError: {
      state = {
        ...state,
        error: new EstimateError('delete', action.payload.error),
      };
      break;
    }

    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.payload.id,
        selectedEstimate: action.payload,
      };
      break;
    }

    case EstimatesActionTypes.SelectEstimateError: {
      state = {
        ...state,
        error: new EstimateError('select', action.payload.error),
      };
      break;
    }

    case EstimatesActionTypes.ClearEstimatesState: {
      state = {
        ...initialEstimatesState,
      };
      break;
    }

    case EstimatesActionTypes.ClearDeletedEstimate: {
      state = {
        ...state,
        deletedEstimateId: undefined,
      };
      break;
    }

    case EstimatesActionTypes.ClearCreatedEstimate: {
      state = {
        ...state,
        createdEstimateId: undefined,
        error: undefined,
      };
      break;
    }
    case EstimatesActionTypes.ClearUpdatedEstimate: {
      state = {
        ...state,
        updated: undefined,
        error: undefined,
      };
      break;
    }

    case EstimatesActionTypes.OpeningCanvasTab: {
      state = {
        ...state,
        isCanvasTabOpening: action.payload,
      };
    }
  }
  return state;
}
