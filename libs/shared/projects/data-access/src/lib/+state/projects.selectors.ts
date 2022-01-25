import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState } from './projects.reducer';

const PROJECTS_FEATURE_KEY = 'projects';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

const getIsLoaded = createSelector(getProjectsState, (state) => state.isLoaded);

const getProjectStatus = createSelector(getProjectsState, (state: ProjectsState) => state.projectStatus);

const getConnectLicenseId = createSelector(getProjectsState, (state: ProjectsState) => state.connectLicenseId);

const getSelectedProjectId = createSelector(getProjectsState, (state: ProjectsState) => state.selectedProjectId);

const getSelectedProject = createSelector(
  getProjectsState,
  getSelectedProjectId,
  (state: ProjectsState, projectId: string) => state.projects?.find((project) => project.id === projectId)
);

const getSelectedProjectUsers = createSelector(getProjectsState, (state: ProjectsState) => state.selectedProjectUsers);

export const projectsQuery = {
  getAllProjects,
  getIsLoaded,
  getProjectStatus,
  getSelectedProjectId,
  getConnectLicenseId,
  getSelectedProject,
  getSelectedProjectUsers,
};
