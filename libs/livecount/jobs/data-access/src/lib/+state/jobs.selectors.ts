import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOBS_FEATURE_KEY, LivecountJobsPartialState, LivecountJobsState } from './jobs.reducer';

const getJobsState = createFeatureSelector<LivecountJobsPartialState,LivecountJobsState>(JOBS_FEATURE_KEY);

export const getCopyJobResults = createSelector(getJobsState, (state) => state.copyJobResults);
