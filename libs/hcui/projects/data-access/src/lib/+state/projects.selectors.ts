import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState } from './projects.reducer';

export enum ProjectStatus {
  CreateProjectPending,
  CreateProjectSuccess,
  CreateProjectFailed,
  EditProjectPending,
  EditProjectSuccess,
  EditProjectFailed,
  DeleteProjectPending,
  DeleteProjectSuccess,
  DeleteProjectFailed,
  Undefined
}

const PROJECTS_FEATURE_KEY = 'projects';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

const getProjectStatus = createSelector(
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

const getSelectedProject = createSelector(
  getProjectsState,
  getSelectedProjectId,
  (state: ProjectsState, projectId: string) => state.projects?.find(project => project.id === projectId)
);

export const projectsQuery = {
  getAllProjects,
  getProjectStatus,
  getSelectedProjectId,
  getConnectLicenseId,
  getSelectedProject
};
