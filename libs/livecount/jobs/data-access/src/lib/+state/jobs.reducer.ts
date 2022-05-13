
import { Action, createReducer, on } from '@ngrx/store';
import * as LivecountJobsActions from './jobs.actions';

export const JOBS_FEATURE_KEY = 'estimates';

export interface LivecountJobsState {
  copyJobResults: any;
}

export interface LivecountJobsPartialState {
  readonly [JOBS_FEATURE_KEY]: LivecountJobsState;
}

export const initialState: LivecountJobsState = {
  copyJobResults: null
};

const reducer = createReducer(
  initialState,
  on(LivecountJobsActions.copyJobSuccess, (state) => ({
    ...state
  }))
);

export function jobsReducer(state: LivecountJobsState | undefined, action: Action) {
  return reducer(state, action);
}

