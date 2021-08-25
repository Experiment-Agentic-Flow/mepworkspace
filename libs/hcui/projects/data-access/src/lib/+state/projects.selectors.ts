import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, ProjectsState } from './projects.reducer';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

export const projectsQuery = {
  getAllProjects
};
