import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_ANALYSIS_FEATURE_KEY, JobAnalysisState, jobAnalysisAdapter } from './job-analysis.reducer';

// Lookup the 'JobAnalysis' feature state managed by NgRx
export const getJobAnalysisState = createFeatureSelector<JobAnalysisState>(JOB_ANALYSIS_FEATURE_KEY);

const { selectAll, selectEntities } = jobAnalysisAdapter.getSelectors();

export const getJobAnalysisLoaded = createSelector(getJobAnalysisState, (state: JobAnalysisState) => state.loaded);

export const getJobAnalysisError = createSelector(getJobAnalysisState, (state: JobAnalysisState) => state.error);

export const getAllJobAnalysis = createSelector(getJobAnalysisState, (state: JobAnalysisState) => selectAll(state));

export const getJobAnalysisEntities = createSelector(getJobAnalysisState, (state: JobAnalysisState) =>
  selectEntities(state)
);

export const getSelectedId = createSelector(getJobAnalysisState, (state: JobAnalysisState) => state.selectedId);

export const getSelected = createSelector(getJobAnalysisEntities, getSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);
