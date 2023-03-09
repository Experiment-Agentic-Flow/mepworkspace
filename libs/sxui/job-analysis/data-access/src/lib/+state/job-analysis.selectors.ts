import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_ANALYSIS_FEATURE_KEY, JobAnalysisState } from './job-analysis.reducer';

// Lookup the 'JobAnalysis' feature state managed by NgRx
export const getJobAnalysisState = createFeatureSelector<JobAnalysisState>(JOB_ANALYSIS_FEATURE_KEY);

export const isCrossRefPopupVisible = createSelector(getJobAnalysisState, (state) => state.crossRefPopupVisible);

export const getCrossReferencepData = createSelector(getJobAnalysisState, (state) => state.crossReferenecePopupData);
