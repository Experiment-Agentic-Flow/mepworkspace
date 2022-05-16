
import { Action, createReducer, on } from '@ngrx/store';
import { CopyJobResult } from '../models/copy-job-result';
import * as LivecountJobsActions from './jobs.actions';

export const JOBS_FEATURE_KEY = 'jobs';

export interface LivecountJobsState {
  copyJobResult?: any;
  copyJobError?: any;
}

export interface LivecountJobsPartialState {
  readonly [JOBS_FEATURE_KEY]: LivecountJobsState;
}

export const initialJobsState: LivecountJobsState = {
  copyJobResult: null,
  copyJobError: null
};

const jobsReducer = createReducer(
  initialJobsState,
  on(LivecountJobsActions.copyJobSuccess, (state,action) => {
    return {
      ...state,
      copyJobResult: action.payload
    }
  }), 
  on(LivecountJobsActions.copyJobFailure, (state, action) => {
    console.log("error")
    return {
      ...state,
      copyJobError: action.error
    }
  }), 
);

export function reducer(state: LivecountJobsState | undefined, action: Action) {
  return jobsReducer(state, action);
}

