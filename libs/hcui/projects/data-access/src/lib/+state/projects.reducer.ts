import { ProjectResponse } from '@hcworkspace/hcui/projects/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';
import { ProjectStatus } from './projects.selectors';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface ProjectsState {
  projects: ProjectResponse[];
  projectStatus: ProjectStatus,
  selectedProjectId: string,
  connectLicenseId: string
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: ProjectsState;
}

export const initialState: ProjectsState = {
  projects: undefined,
  projectStatus: ProjectStatus.Undefined,
  selectedProjectId: undefined,
  connectLicenseId: ""
};

export const reducer = createReducer(
  initialState,
  on(ProjectsActions.loadUserProjectsSuccess, (state, action) => ({
    ...state,
    projects: action.projects
  })),
  on(ProjectsActions.createProjectSuccess, (state, action) => ({
    ...state,
    projects: [...state.projects, action.payload],
    projectStatus: ProjectStatus.CreateProjectSuccess,
    selectedProjectId: action.payload.id
  })),
  on(ProjectsActions.createProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.CreateProjectPending
  })),
  on(ProjectsActions.createProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.CreateProjectFailed
  })),
  on(ProjectsActions.editProjectSuccess, (state, action) => ({
    ...state,
    projects: [...state.projects.filter(p => p.id !== action.payload.id), action.payload],
    projectStatus: ProjectStatus.EditProjectSuccess
  })),
  on(ProjectsActions.editProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectPending
  })),
  on(ProjectsActions.editProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectFailed
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, action) => ({
    ...state,
    projects: [...state.projects.filter(p => p.id !== action.payload)],
    projectStatus: ProjectStatus.DeleteProjectSuccess
  })),
  on(ProjectsActions.deleteProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.DeleteProjectPending
  })),
  on(ProjectsActions.deleteProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.DeleteProjectFailed
  })),
  on(ProjectsActions.setCustomersConnectLicenseIdSuccess, (state, action) => ({
    ...state,
    connectLicenseId: action.licenseId
  })),
  on(ProjectsActions.selectProject, (state, action) => ({
    ...state,
    selectedProjectId: action.projectId
  }))
);

export function projectsReducer(state: ProjectsState | undefined, action: Action) {
  return reducer(state, action);
}
