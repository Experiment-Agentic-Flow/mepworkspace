import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  EstimateInfo,
  EstimateWithCustomerId,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as EstimateActions from './estimates.actions';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface EstimatesState {
  allEstimatesInfo: EstimateInfo[];
  currentEstimate: Estimate;
  selectedId?: string;
  loaded: boolean;
  selectedEstimateLoaded: boolean;
  error?: any;
  estimateLaborChangeSaving: boolean; //provides the busy spinner when user change labor units in editing estimate ?
  selectedPhysicalDrawingId?: string;
  estimatesNavigationList: { [estimateId: string]: string };
  isSpinnerVisible: boolean;
  isActionResultSuccessfull: boolean;
  selectedSubJob?: SubJob;
  nextEstimate?: EstimateWithCustomerId;
  pendingUpdate?: {
    estimateId: string;
    subJobs?: SubJob[];
    systemOfMeasurement?: MeasurementSystem;
    industry?: DiscriminatorIndustry;
  };
}

export interface EstimatePartialState {
  readonly [ESTIMATES_FEATURE_KEY]: EstimatesState;
}

export const initialState: EstimatesState = {
  allEstimatesInfo: [],
  currentEstimate: null,
  loaded: false,
  selectedId: null,
  selectedEstimateLoaded: false,
  estimateLaborChangeSaving: false,
  selectedPhysicalDrawingId: null,
  estimatesNavigationList: {},
  isSpinnerVisible: false,
  isActionResultSuccessfull: false,
  selectedSubJob: null,
  nextEstimate: null,
};

const estimatesReducer = createReducer(
  initialState,
  on(EstimateActions.estimatesEffectsInit, (state) => {
    state = { ...state };

    // restore initial values for keys that are not already in state
    // (otherwise state restored from local storage may not contain those properties leading to runtime errors)
    Object.keys(initialState).forEach((key) => {
      if (!(key in state)) {
        state[key] = initialState[key];
      }
    });

    return state;
  }),
  on(EstimateActions.loadEstimates, (state) => ({ ...state, loaded: false, estimateLaborChangeSaving: false })),
  on(EstimateActions.loadEstimatesSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: action.estimates,
    loaded: true,
  })),
  on(EstimateActions.loadEstimate, (state, action) => ({
    ...state,
    selectedEstimateLoaded: false,
  })),
  on(EstimateActions.loadEstimateSuccess, (state, action) => {
    const index = state.allEstimatesInfo.findIndex((estimate) => estimate.id === action.estimate.id);
    const loadedEstimates = [...state.allEstimatesInfo];
    loadedEstimates.splice(index, 1, action.estimate);

    return {
      ...state,
      allEstimatesInfo: loadedEstimates,
      selectedEstimateLoaded: true,
      currentEstimate: action.estimate,
    };
  }),
  on(EstimateActions.updateEstimates, (state, action) => ({ ...state, loadedEstimates: action.updatedEstimates })),
  // on(EstimateActions.loadEstimateFirstDrawingSuccess, (state, action) => {
  //   const index = state.loadedEstimates.findIndex((estimate: Estimate) => estimate.id === action.drawing.estimateId);
  //   const loadedEstimates = [...state.loadedEstimates];
  //   loadedEstimates[index] = {
  //     ...loadedEstimates[index],
  //     firstDrawingThumbUri: action.drawing.thumbnailPath,
  //     firstDrawingRotation: action.drawing.rotation,
  //   };

  //   return { ...state, loadedEstimates };
  // }),
  // on(EstimateActions.loadThumbNailsSuccess, (state, action) => {
  //   const loadedEstimates = cloneDeep(state.loadedEstimates);
  //   action.drawingViews.forEach((a) => {
  //     const target = loadedEstimates.find((p) => p.id === a.estimateId);
  //     if (target) {
  //       target.firstDrawingThumbUri = a.thumbnailPath;
  //       target.firstDrawingRotation = a.rotation;
  //     }
  //   });

  //   return { ...state, loadedEstimates };
  // }),
  on(EstimateActions.createEstimate, (state) => ({
    ...state,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.createEstimateSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: [...state.allEstimatesInfo, action.estimate],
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
    selectedSubJob: null,
  })),
  on(EstimateActions.selectNextEstimate, (state, action) => {
    if (!state.nextEstimate) {
      return state;
    }

    const estimate = applyPendingUpdate(state.nextEstimate, state.pendingUpdate);

    const loadedEstimates = [...state.allEstimatesInfo];
    const indexOfNext = loadedEstimates.findIndex((x) => x.id === estimate.id);
    if (indexOfNext < 0) {
      loadedEstimates.push(estimate);
    } else {
      loadedEstimates[indexOfNext] = estimate;
    }

    return {
      ...state,
      loadedEstimates,
      loaded: true,
      selectedEstimateLoaded: true,
      nextEstimate: null,
      selectedId: state.nextEstimate.id,
      selectedPhysicalDrawingId: null,
    };
  }),
  on(EstimateActions.deleteEstimateSuccess, (state, action) => {
    const estimateInfoIndex = state.allEstimatesInfo.findIndex((estimate: Estimate) => estimate.id === action.id);

    const oldEstimatesInfo = [...state.allEstimatesInfo];

    oldEstimatesInfo.splice(estimateInfoIndex, 1);

    return {
      ...state,
      selectedId: null,

      allEstimatesInfo: oldEstimatesInfo,
    };
  }),
  on(EstimateActions.editEstimate, (state) => ({
    ...state,
    estimateLaborChangeSaving: true,
    isSpinnerVisible: true,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.editEstimateSuccess, (state, action) => {
    const targetEstimateIndex = state.allEstimatesInfo.findIndex((x) => x.id === action.estimate.id);
    const estimate = state.allEstimatesInfo[targetEstimateIndex];
    const updatedEstimate = {
      ...estimate,
      ...action.estimate,
    };

    const loadedEstimates = [...state.allEstimatesInfo];
    if (action.removeFromActiveEstimates) {
      loadedEstimates.splice(targetEstimateIndex, 1);
    } else {
      loadedEstimates[targetEstimateIndex] = updatedEstimate;
    }

    const pendingUpdate = state.pendingUpdate?.estimateId === action.estimate.id ? null : state.pendingUpdate;

    return {
      ...state,
      allEstimatesInfo: loadedEstimates,
      isSpinnerVisible: false,
      isActionResultSuccessfull: true,
      pendingUpdate,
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
  on(EstimateActions.setNextSubJob, (state, action) => {
    const { estimateId, subJob } = action;

    const pendingUpdate: EstimatesState['pendingUpdate'] =
      state.pendingUpdate?.estimateId == estimateId ? { ...state.pendingUpdate } : { estimateId };
    pendingUpdate.subJobs = [...(pendingUpdate.subJobs || [])];
    pendingUpdate.subJobs.push(subJob);

    return {
      ...state,
      selectedSubJob: { ...subJob },
      pendingUpdate,
    };
  }),
  on(EstimateActions.selectSubJob, (state, action) => ({
    ...state,
    selectedSubJob: { ...action.subJob },
  })),
  on(EstimateActions.clearSelectedSubJob, (state) => ({
    ...state,
    selectedSubJob: null,
  })),
  on(EstimateActions.setNextEstimate, (state, action) => ({
    ...state,
    nextEstimate: action.estimate,
  })),
  on(EstimateActions.updateMeasurementAndIndustry, (state, action) => {
    const { estimateId, systemOfMeasurement, industry } = action;

    const pendingUpdate: EstimatesState['pendingUpdate'] =
      state.pendingUpdate?.estimateId == estimateId ? { ...state.pendingUpdate } : { estimateId };
    pendingUpdate.systemOfMeasurement = systemOfMeasurement;
    pendingUpdate.industry = industry;

    return {
      ...state,
      pendingUpdate,
    };
  })
);

export function reducer(state: EstimatesState | undefined, action: Action) {
  return estimatesReducer(state, action);
}

function applyPendingUpdate(nextEstimate: Estimate, pendingUpdate: EstimatesState['pendingUpdate']): Estimate {
  if (nextEstimate.id !== pendingUpdate?.estimateId) {
    return nextEstimate;
  }

  const estimate = cloneDeep(nextEstimate);
  if (pendingUpdate.subJobs) {
    estimate.subJobs ||= [];
    pendingUpdate.subJobs.forEach((subJob) => {
      const existingIndex = estimate.subJobs.findIndex((s) => s.id === subJob.id);
      if (existingIndex < 0) {
        estimate.subJobs.push(subJob);
      } else {
        estimate.subJobs[existingIndex].name = subJob.name;
      }
    });
  }

  if (pendingUpdate.industry || pendingUpdate.systemOfMeasurement) {
    estimate.measurementSystem = pendingUpdate.systemOfMeasurement;
    estimate.industry = pendingUpdate.industry;
  }

  return estimate;
}
