import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import { LivecountJobsActions } from './jobs.actions';
import { PendingJobOperation } from '../models/pending-job-operation';

export const JOBS_FEATURE_KEY = 'jobs';

export interface LivecountJobsState {
  copyJobResult?: any;
  copyJobError?: any;
  pendingJobToSave?: Estimate;
  pendingJobOperation?: PendingJobOperation;
  isOnEditJob: boolean;
}

export interface LivecountJobsPartialState {
  readonly [JOBS_FEATURE_KEY]: LivecountJobsState;
}

export const initialState: LivecountJobsState = {
  copyJobResult: null,
  copyJobError: null,
  isOnEditJob: false,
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
on(
  LivecountJobsActions.manageJobWithNewProject,
  LivecountJobsActions.updateJobWithNewProject,
  (state, action) => ({
    ...state,
    pendingJobToSave: action.pendingJobToSave,
    pendingJobOperation: action.operation,
  })
),
  on(LivecountJobsActions.setIsOnEditJob, (state, action) => ({
    ...state,
    isOnEditJob: action.isOnEditJob,
  })),
  on(LivecountJobsActions.clearPendingJobToSave, (state) => ({
    ...state,
    pendingJobToSave: null,
    pendingJobOperation: null,
  }))
);

export function jobsReducer(state: LivecountJobsState | undefined, action: Action) {
  return reducer(state, action);
}
