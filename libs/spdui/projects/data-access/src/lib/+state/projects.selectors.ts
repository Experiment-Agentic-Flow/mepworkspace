import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, SharedProjectsDesktopUiProjectsState } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
export const getProjectsState = createFeatureSelector<SharedProjectsDesktopUiProjectsState>(PROJECTS_FEATURE_KEY);

const getSelectedProjectEvent = createSelector(
  getProjectsState,
  (state: SharedProjectsDesktopUiProjectsState) => state.selectedProjectEvent
);

export const projectsQuery = {
  getSelectedProjectEvent,
};
