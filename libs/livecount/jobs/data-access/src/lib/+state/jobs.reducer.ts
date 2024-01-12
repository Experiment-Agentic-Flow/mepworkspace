import { Action, createReducer, on } from '@ngrx/store';
import * as LivecountJobsActions from './jobs.actions';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export const JOBS_FEATURE_KEY = 'jobs';

export interface LivecountJobsState {
  copyJobResult?: any;
  copyJobError?: any;
  pendingJob?: Estimate;
}

export interface LivecountJobsPartialState {
  readonly [JOBS_FEATURE_KEY]: LivecountJobsState;
}

export const initialState: LivecountJobsState = {
  copyJobResult: null,
  copyJobError: null,
  pendingJob: null,
};

const reducer = createReducer(
  initialState,
  on(LivecountJobsActions.copyJobSuccess, (state, action) => {
    return {
      ...state,
      copyJobResult: action.payload,
    };
  }),
  on(LivecountJobsActions.copyJobFailure, (state, action) => {
    return {
      ...state,
      copyJobError: action.error,
    };
  }),
  on(LivecountJobsActions.manageJobWithNewProject, (state, action) => ({
    ...state,
    pendingJob: action.pendingJob,
  }))
);

export function jobsReducer(state: LivecountJobsState | undefined, action: Action) {
  return reducer(state, action);
}
