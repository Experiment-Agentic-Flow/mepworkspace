import { routerNavigatedAction } from '@ngrx/router-store';
import { Action, createReducer, on } from '@ngrx/store';
import { cloneDeep } from 'lodash';

import { ProjectStatus } from '@hcworkspace/hcui/projects/model';

import * as EstimateActions from './estimates.actions';
import { Estimate } from '../models';

export const ESTIMATE_FEATURE_KEY = 'estimates';

export interface EstimatesState {
  estimateList: Estimate[];
  selectedId?: string;
  loaded: boolean;
  selectedEstimateLoaded: boolean;
  error?: any;
  estimateLaborChangeSaving: boolean; //provides the busy spinner when user change labor units in editing estimate ?
  selectedPhysicalDrawingId?: string;
  estimatesNavigationList: { [estimateId: string]: string };
  isSpinnerVisible: boolean;
  isActionResultSuccessfull: boolean;
  estimatesForProjectStatus?: ProjectStatus;
}

export interface EstimatePartialState {
  readonly [ESTIMATE_FEATURE_KEY]: EstimatesState;
}

export const initialState: EstimatesState = {
  estimateList: [],
  loaded: false,
  selectedId: null,
  selectedEstimateLoaded: false,
  estimateLaborChangeSaving: false,
  selectedPhysicalDrawingId: null,
  estimatesNavigationList: {},
  isSpinnerVisible: false,
  isActionResultSuccessfull: false,
  estimatesForProjectStatus: null,
};

const reducer = createReducer(
  initialState,
  on(EstimateActions.loadEstimates, (state) => ({ ...state, loaded: false, estimateLaborChangeSaving: false })),
  on(EstimateActions.loadEstimatesSuccess, (state, action) => ({
    ...state,
    estimateList: action.estimates,
    loaded: true,
  })),
  on(EstimateActions.loadEstimate, (state, action) => ({
    ...state,
    selectedEstimateLoaded: false,
  })),
  on(EstimateActions.loadEstimateSuccess, (state, action) => {
    const index = state.estimateList.findIndex((estimate) => estimate.id === action.estimate.id);
    const estimateList = [...state.estimateList];
    estimateList.splice(index, 1, action.estimate);

    return {
      ...state,
      estimateList: [...estimateList],
      selectedEstimateLoaded: true,
    };
  }),
  on(EstimateActions.updateEstimates, (state, action) => ({ ...state, estimateList: action.updatedEstimates })),
  on(EstimateActions.loadEstimateFirstDrawingSuccess, (state, action) => {
    const index = state.estimateList.findIndex((estimate: Estimate) => estimate.id === action.drawing.estimateId);
    const estimateList = [...state.estimateList];
    estimateList[index] = {
      ...estimateList[index],
      firstDrawingThumbUri: action.drawing.thumbnailPath,
      firstDrawingRotation: action.drawing.rotation,
    };

    return { ...state, estimateList };
  }),
  on(EstimateActions.loadThumbNailsSuccess, (state, action) => {
    const estimateList = cloneDeep(state.estimateList);
    action.drawingViews.forEach((a) => {
      const target = estimateList.find((p) => p.id === a.estimateId);
      if (target) {
        target.firstDrawingThumbUri = a.thumbnailPath;
        target.firstDrawingRotation = a.rotation;
      }
    });

    return { ...state, estimateList };
  }),
  on(EstimateActions.createEstimate, (state) => ({
    ...state,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.createEstimateSuccess, (state, action) => ({
    ...state,
    estimateList: [...state.estimateList, action.estimate],
    selectedId: action.estimate.id,
    selectedPhysicalDrawingId: null,
    isSpinnerVisible: false,
    isActionResultSuccessfull: true,
  })),
  on(EstimateActions.createEstimateFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.selectEstimate, (state, action) => ({
    ...state,
    selectedId: action.id,
    selectedPhysicalDrawingId: null,
  })),
  on(EstimateActions.deleteEstimateSuccess, (state, action) => {
    const index = state.estimateList.findIndex((estimate: Estimate) => estimate.id === action.id);
    const oldEstimates = [...state.estimateList];
    oldEstimates.splice(index, 1);

    return {
      ...state,
      selectedId: null,
      estimateList: oldEstimates,
    };
  }),
  on(EstimateActions.deleteAllEstimatesForProject, (state) => ({
    ...state,
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectPending,
  })),
  on(EstimateActions.deleteAllEstimatesForProjectSuccess, (state, action) => ({
    ...state,
    estimateList: [...state.estimateList.filter((estimate) => estimate.projectId !== action.projectId)],
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectSuccess,
  })),
  on(EstimateActions.deleteAllEstimatesForProjectFailure, (state) => ({
    ...state,
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectFailed,
  })),
  on(EstimateActions.editEstimate, (state) => ({
    ...state,
    estimateLaborChangeSaving: true,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.editEstimateSuccess, (state, action) => {
    const targetEstimateIndex = state.estimateList.findIndex((x) => x.id === action.estimate.id);
    const estimate = state.estimateList[targetEstimateIndex];
    const updatedEstimate = {
      ...estimate,
      ...action.estimate,
    };

    const estimatelist = [...state.estimateList];
    estimatelist[targetEstimateIndex] = updatedEstimate;

    return {
      ...state,
      estimateList: estimatelist,
      isSpinnerVisible: false,
      isActionResultSuccessfull: true,
    };
  }),
  on(EstimateActions.editEstimateFailure, (state) => ({
    ...state,
    estimateLaborChangeSaving: false,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.selectPhysicalDrawing, (state, action) => ({
    ...state,
    selectedPhysicalDrawingId: action.drawingId,
  })),
  on(EstimateActions.changeLaborSavingStatus, (state, action) => ({
    ...state,
    estimateLaborChangeSaving: action.change,
  })),
  on(EstimateActions.clearSelectedEstimate, (state) => ({
    ...state,
    selectedId: null,
    selectedEstimateLoaded: false,
  })),
  on(routerNavigatedAction, (state, action) => {
    if (action.payload.routerState.url.startsWith('/estimate-setup') && state.selectedId != null) {
      return {
        ...state,
        estimatesNavigationList: {
          ...state.estimatesNavigationList,
          [state.selectedId]: action.payload.routerState.url,
        },
      };
    }

    return state;
  })
);

export function estimatesReducer(state: EstimatesState | undefined, action: Action) {
  return reducer(state, action);
}
