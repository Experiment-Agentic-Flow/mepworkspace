import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus, HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import {
  EstimatesState,
  initialState,
  reducer as sharedEstimatesReducer,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimatesState extends EstimatesState {
  estimatesForProjectStatus?: HcuiProjectStatus;
  pendingEstimate?: HcuiEstimate;
  pendingEstimateMode?: PendingEstimateMode;
  hasEstimatesWithoutProject?: boolean;
  duplicateEstimateInformation?: { success: boolean; estimate?: Estimate; errorMessage?: string };
  isOnManageEstimate?: boolean;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: HcuiEstimatesState;
}

export const hcuiInitialState: HcuiEstimatesState = {
  ...initialState,
  estimatesForProjectStatus: null,
  pendingEstimate: null,
  pendingEstimateMode: PendingEstimateMode.None,
  hasEstimatesWithoutProject: false,
  duplicateEstimateInformation: null,
  isOnManageEstimate: false,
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
  on(HcuiEstimateActions.manageEstimateWithNewProject, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    pendingEstimate: action.pendingEstimate,
    pendingEstimateMode: action.pendingEstimateMode,
  })),
  on(HcuiEstimateActions.failedProjectCreationFromManageEstimate, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
  })),
  on(HcuiEstimateActions.addProjectDetailsToEditedEstimate, (state, action) => {
    const updatedAllEstimatesInfo = state.allEstimatesInfo.map((item) =>
      item.id === action.estimate.id ? { ...item, ...action.estimate } : item
    );
    return {
      ...state,
      allEstimatesInfo: updatedAllEstimatesInfo,
    };
  }),
  on(HcuiEstimateActions.setHasEstimatesWithoutProject, (state, action) => ({
    ...state,
    hasEstimatesWithoutProject: action.hasEstimatesWithoutProject,
  })),
  on(HcuiEstimateActions.duplicateEstimate, (state) => ({
    ...state,
    duplicateEstimateInformation: undefined,
    isSpinnerVisible: true,
  })),
  on(HcuiEstimateActions.duplicateEstimateSuccess, (state, action) => ({
    ...state,
    duplicateEstimateInformation: action.duplicateEstimateInformation,
    allEstimatesInfo: [...state.allEstimatesInfo, action.duplicateEstimateInformation.estimate],
    selectedId: action.duplicateEstimateInformation.estimate.id,
    selectedEstimate: action.duplicateEstimateInformation.estimate,
    selectedProjectId: action.duplicateEstimateInformation.estimate.projectId,
    selectedPhysicalDrawingId: null,
    isSpinnerVisible: false,
    isActionResultSuccessfull: true,
  })),
  on(HcuiEstimateActions.duplicateEstimateFailed, (state, action) => ({
    ...state,
    duplicateEstimateInformation: action.duplicateEstimateInformation,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),
  on(HcuiEstimateActions.setIsOnManageEstimate, (state, action) => ({
    ...state,
    isOnManageEstimate: action.isOnManageEstimate,
  })),
  on(HcuiEstimateActions.createEstimateWithWbs, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(HcuiEstimateActions.failedEstimateWithWbsCreation, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  }))
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
