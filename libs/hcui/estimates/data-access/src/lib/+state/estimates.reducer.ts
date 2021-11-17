import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimatesState, initialState } from '@hcworkspace/shared/estimates/data-access';
import { Action, combineReducers, createReducer, on } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import { estimatesReducer as sharedEstimatesReducer } from '@hcworkspace/shared/estimates/data-access';

export const ESTIMATES_FEATURE_KEY = 'estimates';

export interface HcuiEstimateState extends EstimatesState {
  estimatesForProjectStatus?: ProjectStatus;
}

export interface EstimatesPartialState {
  readonly [ESTIMATES_FEATURE_KEY]: HcuiEstimateState;
}

export const hcuiInitialState: HcuiEstimateState = {
  ...initialState,
  estimatesForProjectStatus: null,
};

const estimatesReducer = createReducer(
  initialState,
  on(HcuiEstimateActions.deleteAllEstimatesForProject, (state) => ({
    ...state,
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectPending,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess, (state, action) => ({
    ...state,
    estimateList: [
      ...state.estimateList.filter((estimate) => (estimate as HcuiEstimate).projectId !== action.projectId),
    ],
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectSuccess,
  })),
  on(HcuiEstimateActions.deleteAllEstimatesForProjectFailure, (state) => ({
    ...state,
    estimatesForProjectStatus: ProjectStatus.DeleteAllEstimatesForProjectFailed,
  }))
);

export function reducer(state: HcuiEstimateState | undefined, action: Action) {
  const currentState = sharedEstimatesReducer(state, action);

  return estimatesReducer(currentState, action);
}
