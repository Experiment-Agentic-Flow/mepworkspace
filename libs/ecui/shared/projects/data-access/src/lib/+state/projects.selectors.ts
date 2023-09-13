import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ECUI_PROJECTS_FEATURE_KEY, ProjectsState } from './projects.reducer';

// Lookup the 'Projects' feature state managed by NgRx
const getProjectsState = createFeatureSelector<ProjectsState>(ECUI_PROJECTS_FEATURE_KEY);

const getLoaded = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.loaded
);
const getError = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.error
);

const getAllProjects = createSelector(
  getProjectsState,
  getLoaded,
  (state: ProjectsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.selectedId
);
const getSelectedProject = createSelector(
  getAllProjects,
  getSelectedId,
  (projects, id) => {
    const result = projects.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getAllProjectTypes = createSelector(
  getProjectsState,
  getLoaded,
  (state: ProjectsState, isLoaded) => {
    return isLoaded ? state.projectType : [];
  }
);

const getConnectLicenses = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.connectLicenses
)

const getCreatedProject = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.createdProject
)

const getProjectDetails = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.projectDetails
)

const getProjectDetailsError = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.projectDetailsError
)

const getFolderItems = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.folderItems
)

const getUpdatedItem = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.getUpdatedItem
)

const getProjectUpdated = createSelector(getProjectsState,
  (state: ProjectsState) => state.projectUpdated);

const getProjectUpdateError = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.projectUpdateError
);

const getCreateProjectError = createSelector(
  getProjectsState,
  (state: ProjectsState) => state.createProjectError
);

export const projectsQuery = {
  getLoaded,
  getError,
  getAllProjects,
  getSelectedProject,
  getAllProjectTypes,
  getConnectLicenses,
  getCreatedProject,
  getProjectDetails,
  getProjectDetailsError,
  getFolderItems,
  getUpdatedItem,
  getProjectUpdated,
  getProjectUpdateError,
  getCreateProjectError
};
