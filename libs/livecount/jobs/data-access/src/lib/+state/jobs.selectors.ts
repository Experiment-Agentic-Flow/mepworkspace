import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOBS_FEATURE_KEY, LivecountJobsPartialState, LivecountJobsState } from './jobs.reducer';

const getJobsState = createFeatureSelector<LivecountJobsPartialState, LivecountJobsState>(JOBS_FEATURE_KEY);

export const getCopyJobResult = createSelector(getJobsState, (state) => state.copyJobResult);
export const getCopyJobError = createSelector(getJobsState, (state) => state.copyJobError);
export const getPendingJobToCreate = createSelector(getJobsState, (state) => state.pendingJobToCreate);
export const getIsOnEditJob = createSelector(getJobsState, (state) => state.isOnEditJob);
