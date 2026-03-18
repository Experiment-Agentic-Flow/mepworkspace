import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState, PROJECTS_FEATURE_KEY } from './projects.reducer';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);
const getProjects = createSelector(getProjectsState, (state) => state.projects);
const getPagination = createSelector(getProjectsState, (state) => state.pagination);
const getStats = createSelector(getProjectsState, (state) => state.stats);
const getLoading = createSelector(getProjectsState, (state) => state.loading);
const getError = createSelector(getProjectsState, (state) => state.error);
export const projectsQuery = {
  getProjects,
  getPagination,
  getStats,
  getLoading,
  getError,
};
