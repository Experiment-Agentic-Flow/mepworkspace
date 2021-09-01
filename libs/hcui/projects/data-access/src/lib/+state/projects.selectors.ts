import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState } from './projects.reducer';

export enum ProjectStatus {
  CreateProjectPending,
  CreateProjectSuccess,
  CreateProjectFailed,
  EditProjectPending,
  EditProjectSuccess,
  EditProjectFailed,
  Undefined
}

const PROJECTS_FEATURE_KEY = 'projects';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

const getCreateProjectStatus = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.projectStatus
);

const getEditProjectStatus = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.projectStatus
);

const getConnectLicenseId = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.connectLicenseId
);

const getSelectedProjectId = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.selectedProjectId
);

export const projectsQuery = {
  getAllProjects,
  getCreateProjectStatus,
  getEditProjectStatus,
  getSelectedProjectId,
  getConnectLicenseId
};
