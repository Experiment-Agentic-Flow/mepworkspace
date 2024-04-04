import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  EstimateInfo,
  EstimateWithCustomerId,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as EstimateActions from './estimates.actions';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface EstimatesState {
  allEstimatesInfo: EstimateInfo[];
  selectedEstimate: Estimate;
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
  selectedEstimate: null,
  loaded: false,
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
  on(EstimateActions.loadAllEstimatesInfo, (state) => ({ ...state, loaded: false, estimateLaborChangeSaving: false })),
  on(EstimateActions.loadAllEstimatesInfoSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: action.estimates,
    loaded: true,
  })),
  on(EstimateActions.selectEstimate, (state) => ({
    ...state,
    selectedEstimateLoaded: false,
    selectedEstimate: null,
    selectedPhysicalDrawingId: null,
    selectedSubJob: null,
  })),
  on(EstimateActions.selectEstimateSuccess, (state, action) => {
    const index = state.allEstimatesInfo.findIndex((estimate) => estimate.id === action.estimateInfo.id);
    const loadedEstimates = [...state.allEstimatesInfo];
    loadedEstimates.splice(index, 1, action.estimateInfo);

    return {
      ...state,
      allEstimatesInfo: loadedEstimates,
      selectedEstimateLoaded: true,
      selectedEstimate: action.estimate,
    };
  }),
  on(EstimateActions.updateEstimate, (state, action) => ({ ...state, selectedEstimate: action.updatedEstimate })),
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
    //TODO: map
    selectedEstimate: action.estimate,
    selectedPhysicalDrawingId: null,
    isSpinnerVisible: false,
    isActionResultSuccessfull: true,
  })),
  on(EstimateActions.createEstimateFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(EstimateActions.selectNextEstimate, (state, action) => {
    if (!state.nextEstimate) {
      return state;
    }
    return {
      ...state,
      loaded: true,
      selectedEstimateLoaded: true,
      nextEstimate: null,
      selectedEstimate: state.nextEstimate,
      selectedPhysicalDrawingId: null,
    };
  }),
  on(EstimateActions.deleteEstimateSuccess, (state, action) => {
    const estimateInfoIndex = state.allEstimatesInfo.findIndex((estimate: Estimate) => estimate.id === action.id);

    const oldEstimatesInfo = [...state.allEstimatesInfo];

    oldEstimatesInfo.splice(estimateInfoIndex, 1);

    return {
      ...state,
      selectedEstimate: null,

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
    selectedEstimate: null,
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
