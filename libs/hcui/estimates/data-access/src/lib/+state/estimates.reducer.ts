import { HcuiEstimate, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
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
  //TODO: this is a hack to edit estimate from the all estimates page because EstimateInfo model is different from the Estimate model. This managedEstimate should be removed in this refactor HON-25732.
  managedEstimate?: Estimate;
  //TODO: this is a hack to edit estimate from the all estimates page. This managedEstimatePageFrom should be removed in this refactor HON-25732.
  managedEstimatePageFrom?: ManageEstimatePageFrom | null;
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
  managedEstimate: null,
  managedEstimatePageFrom: null,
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
    managedEstimatePageFrom : action.managedEstimatePageFrom,
  })),
  on(HcuiEstimateActions.failedProjectCreationFromManageEstimate, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
    managedEstimatePageFrom: null,
  })),
  on(EstimateActions.createEstimateSuccess, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
    pendingEstimate: null,
    pendingEstimateMode: PendingEstimateMode.None,
    managedEstimatePageFrom: null,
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
    managedEstimatePageFrom: null,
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
    managedEstimatePageFrom: ManageEstimatePageFrom.AllEstimates,
    isActionResultSuccessfull: false,
  })),
  on(HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess, (state, action) => {
    const updatedAllEstimatesInfo = state.allEstimatesInfo.map((item) =>
      item.id === action.estimate.id ? { ...item, ...action.estimate } : item
    );

    return {
      ...state,
      managedEstimatePageFrom: null,
      allEstimatesInfo: updatedAllEstimatesInfo,
      isActionResultSuccessfull: true,
      isSpinnerVisible: false,
    };
  }),

  on(HcuiEstimateActions.editEstimateFromAllEstimatesPageFailure, (state) => ({
    ...state,
    managedEstimatePageFrom: null,
    estimateLaborChangeSaving: false,
    isSpinnerVisible: false,
    isActionResultSuccessfull: false,
  })),

  on(HcuiEstimateActions.getEstimateData, (state, action) => ({
    ...state,
    selectedEstimateLoaded: false,
  })),
  on(HcuiEstimateActions.getEstimateDataSuccess, (state, action) => {
    const loadedEstimates = [action.estimate];

    return {
      ...state,
      loadedEstimates: [...loadedEstimates],
      selectedEstimateLoaded: true,
    };
  }),
  on(HcuiEstimateActions.createEstimateWithWbs, (state, action) => ({
    ...state,
    isSpinnerVisible: true
  })),
  on(HcuiEstimateActions.failedEstimateWithWbsCreation, (state, action) => ({
    ...state,
    isSpinnerVisible: false
  })),
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
