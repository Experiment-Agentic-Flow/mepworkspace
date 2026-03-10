import { Project } from '@hcworkspace/shared/platform/projects/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectsState } from './projects.reducer';

const PROJECTS_FEATURE_KEY = 'projects';

const getProjectsState = createFeatureSelector<ProjectsState>(PROJECTS_FEATURE_KEY);

// All projects for the user
const getAllProjects = createSelector(getProjectsState, (state) => state.projects);

const getLoaded = createSelector(getProjectsState, (state) => state.loaded);

const getProjectStatus = createSelector(getProjectsState, (state: ProjectsState) => state.projectStatus);

const getConnectLicenseId = createSelector(getProjectsState, (state: ProjectsState) => state.connectLicenseId);

const getSelectedProjectId = createSelector(getProjectsState, (state: ProjectsState) => state.selectedProjectId);

const getFilesAndFolders = createSelector(getProjectsState, (state: ProjectsState) => state.filesAndFolders);

const getSelectedProject = createSelector(
  getAllProjects,
  getSelectedProjectId,
  (projects: Project[], selectedProjectId: string) => {
    if (!selectedProjectId) {
      return undefined;
    }

    const selectedProject = projects.find((project) => project.id === selectedProjectId);

    if (!selectedProject) {
      return {
        id: selectedProjectId,
        name: undefined,
        rootId: undefined,
        currentUserRole: undefined,
        access: 'NO_ACCESS' as 'FULL_ACCESS' | 'NO_ACCESS',
      };
    }

    return selectedProject;
  }
);

const getSelectedProjectUsers = createSelector(getProjectsState, (state: ProjectsState) => state.selectedProjectUsers);

const getAddress = createSelector(getProjectsState, (state: ProjectsState) => state.address);

const getDeletedProjectsIds = createSelector(getProjectsState, (state) => state.deletedProjectsIds);

const getPermissionDeniedProjectsIds = createSelector(getProjectsState, (state) => state.permissionDeniedProjectsIds);

export const projectsQuery = {
  getAllProjects,
  getLoaded,
  getProjectStatus,
  getSelectedProjectId,
  getConnectLicenseId,
  getSelectedProject,
  getSelectedProjectUsers,
  getFilesAndFolders,
  getAddress,
  getDeletedProjectsIds,
  getPermissionDeniedProjectsIds,
};
