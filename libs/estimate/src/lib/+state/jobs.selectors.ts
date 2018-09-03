import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JobState } from './jobs.reducer';

// Lookup the 'JobEntity' feature state managed by NgRx
const getJobEntityState = createFeatureSelector<JobState>('jobs');

const getLoaded = createSelector(
  getJobEntityState,
  (state: JobState) => state.loaded
);
const getError = createSelector(
  getJobEntityState,
  (state: JobState) => state.error
);

const getAllJobs = createSelector(
  getJobEntityState,
  getLoaded,
  (state: JobState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getJobEntityState,
  (state: JobState) => state.selectedId
);
const getSelectedJob= createSelector(
  getAllJobs,
  getSelectedId,
  (job, id) => {
    const result = job.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

export const jobQuery = {
  getLoaded,
  getError,
  getAllJobs,
  getSelectedJob 
};
