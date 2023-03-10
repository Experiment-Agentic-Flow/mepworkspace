import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_ANALYSIS_FEATURE_KEY, JobAnalysisState } from './job-analysis.reducer';

// Lookup the 'JobAnalysis' feature state managed by NgRx
export const getJobAnalysisState = createFeatureSelector<JobAnalysisState>(JOB_ANALYSIS_FEATURE_KEY);

export const iscrossReferencePopupVisible = createSelector(getJobAnalysisState, (state) => state.crossReferencePopupVisible);

export const getCrossReferenceData = createSelector(getJobAnalysisState, (state) => state.crossReferencePopupData);
