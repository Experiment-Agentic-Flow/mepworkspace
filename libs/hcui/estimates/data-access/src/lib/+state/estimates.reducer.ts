import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus, HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import {
  EstimateActions,
  EstimatesState,
  initialState,
  reducer as sharedEstimatesReducer,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimatesState extends EstimatesState {
  estimatesForProjectStatus?: HcuiProjectStatus;
  pendingEstimate?: HcuiEstimate;
  pendingEstimateMode?: PendingEstimateMode;
  hasEstimatesWithoutProject?: boolean;
  duplicateEstimateInformation?: { success: boolean; estimate?: Estimate; errorMessage?: string };
  managedEstimate?: Estimate;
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
  managedEstimate: null
};

const estimatesReducer = createReducer(
  hcuiInitialState,
  on(HcuiEstimateActions.deleteAllEstimatesForProject, (state) => ({
    ...state,
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess, (state, action) => ({
    ...state,
    loadedEstimates: [
      ...state.loadedEstimates.filter((estimate) => (estimate as HcuiEstimate).projectId !== action.projectId),
    ],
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
  on(EstimateActions.createEstimateSuccess, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
    allEstimatesInfo: [
      ...state.allEstimatesInfo,
      { id: action.estimate.id, name: action.estimate.name, projectId: action.estimate.projectId },
    ],
  })),
  on(EstimateActions.editEstimateSuccess, (state, action) => {
    const updatedAllEstimatesInfo = state.allEstimatesInfo.map((item) =>
      item.id === action.estimate.id ? { ...item, ...action.estimate } : item
    );
    return {
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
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
    loadedEstimates: [...state.loadedEstimates, action.duplicateEstimateInformation.estimate],
    allEstimatesInfo: [
      ...state.allEstimatesInfo,
      {
        id: action.duplicateEstimateInformation.estimate.id,
        name: action.duplicateEstimateInformation.estimate.name,
        projectId: action.duplicateEstimateInformation.estimate.projectId,
      },
    ],
    selectedId: action.duplicateEstimateInformation.estimate.id,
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
  on(HcuiEstimateActions.loadCustomerEstimates, (state) => ({ ...state, loaded: false })),
  on(HcuiEstimateActions.loadCustomerEstimatesSuccess, (state, action) => ({
    ...state,
    allEstimatesInfo: action.allEstimates,
    loaded: true,
  })),
  on(HcuiEstimateActions.manageEstimateSuccess, (state, action) => ({
    ...state,
    managedEstimate: action.managedEstimate,
  })),
  on(HcuiEstimateActions.clearManagedEstimate, (state, action) => ({
    ...state,
    managedEstimate: null,
  })),
  on(HcuiEstimateActions.editEstimateFromAllEstimatesPage, (state, action) => ({
    ...state,
    isActionResultSuccessfull: false,
  })),
  on(HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess, (state, action) => {
    const updatedAllEstimatesInfo = state.allEstimatesInfo.map((item) =>
      item.id === action.estimate.id ? { ...item, ...action.estimate } : item
    );

    return {
      ...state,
      allEstimatesInfo: updatedAllEstimatesInfo,
      isActionResultSuccessfull: true,
    };
  }),
  
  on(HcuiEstimateActions.loadAllEstimateData, (state, action) => ({
    ...state,
    selectedEstimateLoaded: false,
  })),
  on(HcuiEstimateActions.loadAllEstimateDataSuccess, (state, action) => {
    const loadedEstimates = [action.estimate];

    return {
      ...state,
      loadedEstimates: [...loadedEstimates],
      selectedEstimateLoaded: true,
    };
  }),
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
