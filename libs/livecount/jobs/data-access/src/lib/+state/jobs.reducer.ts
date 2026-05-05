import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Action, createReducer, on } from '@ngrx/store';
import { PendingJobOperation } from '../models/pending-job-operation';
import { LivecountJobsActions } from './jobs.actions';

export const JOBS_FEATURE_KEY = 'jobs';

export interface LivecountJobsState {
  pendingJobToSave?: Estimate;
  pendingJobOperation?: PendingJobOperation;
  isOnEditJob: boolean;
}

export interface LivecountJobsPartialState {
  readonly [JOBS_FEATURE_KEY]: LivecountJobsState;
}

export const initialState: LivecountJobsState = {
  isOnEditJob: false,
};

const reducer = createReducer(
  initialState,
  on(LivecountJobsActions.manageJobWithNewProject, LivecountJobsActions.updateJobWithNewProject, (state, action) => ({
    ...state,
    pendingJobToSave: action.pendingJobToSave,
    pendingJobOperation: action.operation,
  })),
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
