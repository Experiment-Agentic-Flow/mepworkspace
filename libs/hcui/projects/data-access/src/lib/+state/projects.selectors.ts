import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PROJECTS_FEATURE_KEY, ProjectsState } from './projects.reducer';

export enum ProjectStatus {
  CreateProjectPending,
  CreateProjectSuccess,
  CreateProjectFailed,
  Undefined
}

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

const getCreateProjectStatus = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.createProjectStatus
);

export const projectsQuery = {
  getAllProjects,
  getCreateProjectStatus
};
