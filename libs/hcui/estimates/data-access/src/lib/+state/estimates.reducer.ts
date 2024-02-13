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
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimatesState extends EstimatesState {
  estimatesForProjectStatus?: HcuiProjectStatus;
  pendingEstimate?: HcuiEstimate;
  pendingEstimateMode?: PendingEstimateMode;
  hasEstimatesWithoutProject?: boolean;
  duplicateEstimateInformation?: { success: boolean; estimate?: Estimate; errorMessage?: string };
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
    allEstimatesInfo: [
      ...state.allEstimatesInfo.filter((estimate) => estimate.projectId !== action.projectId),
    ],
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
    allEstimatesInfo: [...state.allEstimatesInfo, {id: action.estimate.id, name: action.estimate.name, projectId: action.estimate.projectId}],
  })),
  on(EstimateActions.editEstimateSuccess, (state, action) => {
    const actionEstimateInfo: EstimateInfo = {
      id: action.estimate.id,
      name: action.estimate.name,
      estimatorName: action.estimate.estimatorName,
      dueDate: action.estimate.dueDate,
      createdDate: action.estimate.createdDate,
      status: action.estimate.status,
      projectId: action.estimate.projectId,
      projectName: action.estimate.projectName,
    };
    const updatedEstimatesInfo = state.allEstimatesInfo.map((x) =>
      x.id === action.estimate.id ? actionEstimateInfo : x
    );
    return {
      ...state,
      isSpinnerVisible: false,
      pendingEstimate: null,
      pendingEstimateMode: PendingEstimateMode.None,
      allEstimatesInfo: updatedEstimatesInfo,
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
    allEstimatesInfo: [...state.allEstimatesInfo, {id: action.duplicateEstimateInformation.estimate.id, name: action.duplicateEstimateInformation.estimate.name, projectId: action.duplicateEstimateInformation.estimate.projectId}],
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
  }))
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
