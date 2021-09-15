import { ROUTER_NAVIGATED, RouterNavigatedAction } from '@ngrx/router-store';
import { cloneDeep } from 'lodash';

import { EstimatesAction, EstimatesActionTypes } from './estimates.actions';
import { Estimate } from '../models';
import { filter } from 'rxjs/operators';

/**
 * Interface for the 'Estimates' data used in
 *  - EstimatesState, and
 *  - estimatesReducer
 *
 *  Note: replace if already defined in another module
 */

export enum EstimatesStatus {
  DeleteAllEstimatesForProjectPending,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectFailed
}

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
  estimateLaborChangeSaving: boolean; //provices the busy spinner when user change labor units in editing estimate
  selectedPhysicalDrawingId?: string;
  estimatesNavigationList: { [estimateId: string]: string };
  isSpinnerVisible: boolean;
  isActionResultSuccessfull: boolean;
  estimateStatus?: EstimatesStatus;
}

export const initialStateEst: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null,
  selectedEstimateLoaded: false,
  estimateLaborChangeSaving: false,
  selectedPhysicalDrawingId: null,
  estimatesNavigationList: {},
  isSpinnerVisible: false,
  isActionResultSuccessfull: false,
  estimateStatus: null
};

export function estimatesReducer(
  state: EstimatesState = initialStateEst,
  action: EstimatesAction | RouterNavigatedAction
): EstimatesState {
  switch (action.type) {
    case ROUTER_NAVIGATED: {
      if (action.payload.routerState.url.startsWith('/estimate-setup') && state.selectedId != null) {
        state = {
          ...state,
          estimatesNavigationList: {
            ...state.estimatesNavigationList,
            [state.selectedId]: action.payload.routerState.url,
          },
        };
      }
      break;
    }
    case EstimatesActionTypes.LoadEstimates: {
      state = {
        ...state,
        loaded: false,
        estimateLaborChangeSaving: false,
        isSpinnerVisible: false,
      };
      break;
    }
    case EstimatesActionTypes.EstimatesLoaded: {
      state = {
        ...state,
        estimateList: action.payload,
        loaded: true,
      };
      break;
    }

    case EstimatesActionTypes.EstimatesUpdated: {
      state = {
        ...state,
        estimateList: action.updatedEstimates,
      };
      break;
    }

    case EstimatesActionTypes.EstimateFirstDrawingLoaded: {
      const index = state.estimateList.findIndex((estimate) => estimate.id === action.drawing.estimateId);
      const estimateList = [...state.estimateList];
      estimateList[index] = {
        ...estimateList[index],
        firstDrawingThumbUri: action.drawing.thumbnailPath,
        firstDrawingRotation: action.drawing.rotation,
      };

      state = { ...state, estimateList };
      break;
    }

    case EstimatesActionTypes.ThumbNailsLoaded: {
      const estimateList = cloneDeep(state.estimateList);
      action.payload.forEach((a) => {
        const target = estimateList.find((p) => p.id === a.estimateId);
        if (target) {
          target.firstDrawingThumbUri = a.thumbnailPath;
          target.firstDrawingRotation = a.rotation;
        }
      });
      state = { ...state, estimateList };
      break;
    }

    case EstimatesActionTypes.EstimateCreated: {
      state = {
        ...state,
        estimateList: [...state.estimateList, action.payload],
        selectedId: action.payload.id,
        selectedPhysicalDrawingId: null,
        isSpinnerVisible: false,
        isActionResultSuccessfull: true,
      };
      break;
    }

    case EstimatesActionTypes.CreateEstimate: {
      state = {
        ...state,
        isSpinnerVisible: true,
        isActionResultSuccessfull: false,
      };
      break;
    }

    case EstimatesActionTypes.EstimateSelected: {
      state = {
        ...state,
        selectedId: action.id,
        selectedPhysicalDrawingId: null,
      };
      break;
    }

    case EstimatesActionTypes.EstimateDeleted: {
      const index = state.estimateList.findIndex((estimate) => estimate.id === action.id);
      const oldEstimates = [...state.estimateList];
      oldEstimates.splice(index, 1);

      state = {
        ...state,
        selectedId: null,
        estimateList: oldEstimates,
      };
      break;
    }

    case EstimatesActionTypes.DeleteAllEstimatesForProject: {
      state = {
        ...state,        
        estimateStatus: EstimatesStatus.DeleteAllEstimatesForProjectPending
      };
      break;
    }

    case EstimatesActionTypes.DeleteAllEstimatesForProjectSuccess: {
      state = {
        ...state,        
        estimateList: [...state.estimateList.filter((estimate) => estimate.projectId !== action.projectId)],
        estimateStatus: EstimatesStatus.DeleteAllEstimatesForProjectSuccess
      };
      break;
    }

    case EstimatesActionTypes.DeleteAllEstimatesForProjectError: {
      state = {
        ...state,        
        estimateStatus: EstimatesStatus.DeleteAllEstimatesForProjectFailed
      };
      break;
    }

    case EstimatesActionTypes.EstimateDuplicated: {
      state = {
        ...state,
        estimateList: [...state.estimateList, action.duplicateEstimate],
        selectedId: action.duplicateEstimate.id,
      };
      break;
    }

    case EstimatesActionTypes.EditEstimate: {
      state = {
        ...state,
        estimateLaborChangeSaving: true,
        isSpinnerVisible: true,
        isActionResultSuccessfull: false,
      };
      break;
    }

    case EstimatesActionTypes.SelectPhysicalDrawing: {
      state = {
        ...state,
        selectedPhysicalDrawingId: action.drawingId,
      };
      break;
    }

    case EstimatesActionTypes.EstimateEdited: {
      const targetEstimateIndex = state.estimateList.findIndex((x) => x.id === action.payload.id);
      const estimate = state.estimateList[targetEstimateIndex];

      const updatedEstimate = {
        ...estimate,
        ...action.payload,
      };

      const estimatelist = [...state.estimateList];
      estimatelist[targetEstimateIndex] = updatedEstimate;

      state = {
        ...state,
        estimateList: estimatelist,
        isSpinnerVisible: false,
        isActionResultSuccessfull: true,
      };
      break;
    }

    case EstimatesActionTypes.EditEstimateError: {
      state = {
        ...state,
        estimateLaborChangeSaving: false,
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
      };
      break;
    }

    case EstimatesActionTypes.EstimateCreateError: {
      state = {
        ...state,
        isSpinnerVisible: false,
        isActionResultSuccessfull: false,
      };
      break;
    }

    case EstimatesActionTypes.LoadEstimate: {
      state = {
        ...state,
        estimateList: [...state.estimateList],
        selectedEstimateLoaded: false,
      };

      const index = state.estimateList.findIndex((estimate) => estimate.id === action.payload);
      const estimate = state.estimateList[index];
      state.estimateList.splice(index, 1, estimate);
      break;
    }

    case EstimatesActionTypes.LoadEstimateSuccess: {
      state = {
        ...state,
        estimateList: [...state.estimateList],
        selectedEstimateLoaded: true,
      };

      const index = state.estimateList.findIndex((estimate) => estimate.id === action.payload.id);
      state.estimateList.splice(index, 1, action.payload);
      break;
    }

    case EstimatesActionTypes.ChangeLaborSavingStatus: {
      state = {
        ...state,
        estimateLaborChangeSaving: action.payload,
      };
      break;
    }

    case EstimatesActionTypes.ClearSelectedEstimate: {
      state = {
        ...state,
        selectedId: null,
        selectedEstimateLoaded: false,
      };
      break;
    }
  }
  return state;
}
