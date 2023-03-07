import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import { JobAnalysisEntity } from './job-analysis.models';

export const JOB_ANALYSIS_FEATURE_KEY = 'jobAnalysis';

export interface JobAnalysisState extends EntityState<JobAnalysisEntity> {
  selectedId?: string | number; // which JobAnalysis record has been selected
  loaded: boolean; // has the JobAnalysis list been loaded
  error?: string | null; // last known error (if any)
}

export interface JobAnalysisPartialState {
  readonly [JOB_ANALYSIS_FEATURE_KEY]: JobAnalysisState;
}

export const jobAnalysisAdapter: EntityAdapter<JobAnalysisEntity> = createEntityAdapter<JobAnalysisEntity>();

export const initialJobAnalysisState: JobAnalysisState = jobAnalysisAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialJobAnalysisState,
  on(JobAnalysisActions.initJobAnalysis, (state) => ({ ...state, loaded: false, error: null })),
  on(JobAnalysisActions.loadJobAnalysisSuccess, (state, { jobAnalysis }) =>
    jobAnalysisAdapter.setAll(jobAnalysis, { ...state, loaded: true })
  ),
  on(JobAnalysisActions.loadJobAnalysisFailure, (state, { error }) => ({ ...state, error }))
);

export function jobAnalysisReducer(state: JobAnalysisState | undefined, action: Action) {
  return reducer(state, action);
}
