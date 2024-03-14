import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HcuiProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<HcuiProjectsState>(PROJECTS_FEATURE_KEY);

export const getHasProjectDeletedError = createSelector(getProjectsState, (state) => state.isProjectDeleted);

export const projectsQuery = {
  getHasProjectDeletedError,
};
