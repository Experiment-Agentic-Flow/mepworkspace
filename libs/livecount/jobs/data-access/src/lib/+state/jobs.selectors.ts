import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOBS_FEATURE_KEY, LivecountJobsPartialState, LivecountJobsState } from './jobs.reducer';

const getJobsState = createFeatureSelector<LivecountJobsPartialState, LivecountJobsState>(JOBS_FEATURE_KEY);

export const getPendingJobToSave = createSelector(getJobsState, (state) => state.pendingJobToSave);
export const getPendingJobOperation = createSelector(getJobsState, (state) => state.pendingJobOperation);
export const getIsOnEditJob = createSelector(getJobsState, (state) => state.isOnEditJob);
