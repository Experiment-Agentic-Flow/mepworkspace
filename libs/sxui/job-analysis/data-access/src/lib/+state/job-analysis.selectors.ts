import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_ANALYSIS_FEATURE_KEY, JobAnalysisState } from './job-analysis.reducer';

// Lookup the 'JobAnalysis' feature state managed by NgRx
export const getJobAnalysisState = createFeatureSelector<JobAnalysisState>(JOB_ANALYSIS_FEATURE_KEY);

export const iscrossReferencePopUpVisible = createSelector(
  getJobAnalysisState,
  (state) => state.crossReferencePopUpVisible
);

export const getCrossReferenceData = createSelector(getJobAnalysisState, (state) => state.crossReferencePopUpData);

export const isImportCrossReferencePopUpVisible = createSelector(
  getJobAnalysisState,
  (state) => state.importCrossReferencePopUpVisible
);

export const getImportCrossReferenceData = createSelector(
  getJobAnalysisState,
  (state) => state.importCrossReferencePopUpData
);

export const getJobsByPriceRequestId = createSelector(getJobAnalysisState, (state) => state.jobs);

export const getJobsByPriceRequestIdErrorMessage = createSelector(getJobAnalysisState, (state) => state.errorMessage);

export const getSelectedPriceRequestId = createSelector(getJobAnalysisState, (state) => state.selectedPriceRequestId);
