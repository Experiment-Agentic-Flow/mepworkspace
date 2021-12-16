import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus, HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import {
  reducer as sharedEstimatesReducer,
  EstimatesState,
  initialState,
} from '@hcworkspace/shared/estimates/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimatesState extends EstimatesState {
  estimatesForProjectStatus?: HcuiProjectStatus;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: HcuiEstimatesState;
}

export const hcuiInitialState: HcuiEstimatesState = {
  ...initialState,
  estimatesForProjectStatus: null,
};

const estimatesReducer = createReducer(
  hcuiInitialState,
  on(HcuiEstimateActions.deleteAllEstimatesForProject, (state) => ({
    ...state,
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectPending,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess, (state, action) => ({
    ...state,
    estimateList: [
      ...state.estimateList.filter((estimate) => (estimate as HcuiEstimate).projectId !== action.projectId),
    ],
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectFailure, (state) => ({
    ...state,
    estimatesForProjectStatus: DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectFailed,
  }))
);

export function reducer(state: HcuiEstimatesState | undefined, action: Action) {
  const baseEstimateState = sharedEstimatesReducer(state, action);

  return estimatesReducer(baseEstimateState, action);
}
