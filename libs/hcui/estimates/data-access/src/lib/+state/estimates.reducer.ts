import { EstimateToCreate, HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus, HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import {
  EstimatesState,
  initialState,
  reducer as sharedEstimatesReducer,
  EstimateActions as SharedEstimatesActions,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimatesState extends EstimatesState {
  estimatesForProjectStatus?: HcuiProjectStatus;
  pendingEstimate?: HcuiEstimate;
  pendingEstimateMode?: PendingEstimateMode;
  createEstimateInformation?: { success: boolean; estimate?: Estimate; errorMessage?: string };
  isOnManageEstimate?: boolean;
  isOnCopyEstimateTakeoff?: boolean;
  isInvalidMcaaToken?: boolean;
  estimateToCreate?: EstimateToCreate;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: HcuiEstimatesState;
}

export const hcuiInitialState: HcuiEstimatesState = {
  ...initialState,
  estimatesForProjectStatus: null,
  pendingEstimate: null,
  pendingEstimateMode: PendingEstimateMode.None,
  createEstimateInformation: null,
  isOnManageEstimate: false,
  estimateToCreate: null,
  isOnCopyEstimateTakeoff: false,
  isInvalidMcaaToken: false,
};

const estimatesReducer = createReducer(
  hcuiInitialState,
  on(HcuiEstimateActions.deleteAllEstimatesForProject, (state) => ({
    ...state,
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: [...state.allEstimatesInfo.filter((estimate) => estimate.projectId !== action.projectId)],
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectFailure, (state) => ({
    ...state,
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed,
  })),
  on(HcuiEstimateActions.failedProjectCreationFromManageEstimate, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
  })),
  on(HcuiEstimateActions.createEstimateByOrchestratorSuccess, (state, action) => ({
    ...state,
    createEstimateInformation: action.createEstimateInformation,
    allEstimatesInfo: [...state.allEstimatesInfo, action.createEstimateInformation.estimate],
    selectedEstimate: action.createEstimateInformation.estimate,
    selectedPhysicalDrawingId: null,
    isSpinnerVisible: false,
    isActionResultSuccessfull: true,
  })),
  on(HcuiEstimateActions.startCreateEstimate, (state, action) => ({
    ...state,
    estimateToCreate: action.estimateToCreate,
    isSpinnerVisible: true,
  })),
  on(HcuiEstimateActions.clearEstimateToCreate, (state) => ({
    ...state,
    estimateToCreate: null,
  })),
  on(HcuiEstimateActions.setEstimateToCreateForCopy, (state, action) => ({
    ...state,
    estimateToCreate: action.estimateToCreate,
  })),
  on(HcuiEstimateActions.createEstimateByOrchestratorFailed, (state, action) => ({
    ...state,
    createEstimateInformation: action.createEstimateInformation,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(HcuiEstimateActions.setIsOnManageEstimate, (state, action) => ({
    ...state,
    isOnManageEstimate: action.isOnManageEstimate,
  })),
  on(HcuiEstimateActions.setIsOnCopyEstimateTakeoff, (state, action) => ({
    ...state,
    isOnCopyEstimateTakeoff: action.isOnCopyEstimateTakeoff,
  })),
  on(HcuiEstimateActions.setIsInvalidMcaaToken, (state, action) => ({
    ...state,
    isInvalidMcaaToken: action.invalid,
  })),
  on(HcuiEstimateActions.copyEstimateWithTakeoffSuccess, (state, action) => ({
    ...state,
    isOnCopyEstimateTakeoff: false,
  })),
  on(HcuiEstimateActions.createEstimateWithTakeoffSuccess, (state, action) => ({
    ...state,
    createEstimateInformation: action.createEstimateInformation,
    allEstimatesInfo: [...state.allEstimatesInfo, action.createEstimateInformation.estimate],
    selectedEstimate: action.createEstimateInformation.estimate,
  })),
  on(HcuiEstimateActions.copyEstimateWithTakeoffFailed, (state, action) => ({
    ...state,
    isOnCopyEstimateTakeoff: false,
    isInvalidMcaaToken: false,
  })),
  on(HcuiEstimateActions.createEstimateWithTakeoffFailed, (state, action) => ({
    ...state,
    createEstimateInformation: action.createEstimateInformation,
  })),
  on(SharedEstimatesActions.selectEstimate, (state, action) => ({
    ...state,
    isInvalidMcaaToken: false,
  })),
  on(SharedEstimatesActions.selectEstimateFailure, (state, action) => ({
    ...state, 
    isOnCopyEstimateTakeoff: false,
  })),
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
