import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, HcuiProjectsState } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<HcuiProjectsState>(PROJECTS_FEATURE_KEY);

export const getHasDeletedProjectError= createSelector(getProjectsState, (state) => state.hasDeletedProjectError)

export const projectsQuery = {
  getHasDeletedProjectError
};
