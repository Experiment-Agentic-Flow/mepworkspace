import {
  AddressResponse,
  ProjectResponse,
  ProjectStatus,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { Action, createReducer, on } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';

import * as ProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface ProjectsState {
  projects: ProjectResponse[];
  loaded:boolean;
  projectStatus: ProjectStatus;
  selectedProjectId: string;
  selectedProject: ProjectResponse;
  connectLicenseId: string;
  selectedProjectUsers: UserDetailsResponse[];
  filesAndFolders: FSObject[];
  address: AddressResponse;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: ProjectsState;
}

export const initialState: ProjectsState = {
  projects: [],
  loaded: false,
  projectStatus: ProjectStatus.Undefined,
  selectedProjectId: undefined,
  selectedProject: undefined,
  connectLicenseId: '',
  selectedProjectUsers: undefined,
  filesAndFolders: [],
  address: undefined,
};

export const reducer = createReducer(
  initialState,
  on(ProjectsActions.projectsEffectsInit, (state) => {
    state = { ...state };

    // restore initial values for keys that are not already in state
    // (otherwise state restored from local storage may not contain those properties leading to runtime errors)
    Object.keys(initialState).forEach((key) => {
      if (!(key in state)) {
        state[key] = initialState[key];
      }
    });

    return state;
  }),
  on(ProjectsActions.loadProjectsSuccess, (state, action) => ({
    ...state,
    projects: action.projects ?? [],
    loaded: true,
  })),
  on(ProjectsActions.createProjectSuccess, (state, action) => ({
    ...state,
    projects: [...(state.projects ?? []), action.payload],
    projectStatus: ProjectStatus.CreateProjectSuccess,
    selectedProjectId: action.payload.id,
    selectedProject: { ...state.projects?.find((p) => p.id === action.payload.id), ...action.payload },
    filesAndFolders: [],
  })),
  on(ProjectsActions.createProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.CreateProjectPending,
  })),
  on(ProjectsActions.createProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.CreateProjectFailed,
  })),
  on(ProjectsActions.editProjectSuccess, (state, action) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== action.payload.id), action.payload],
    selectedProject: { ...state.projects.find((p) => p.id === action.payload.id), ...action.payload },
    projectStatus: ProjectStatus.EditProjectSuccess,
  })),
  on(ProjectsActions.editProjectSuccessNotReseted, (state, action) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== action.payload.id), action.payload],
    selectedProject: { ...state.projects.find((p) => p.id === action.payload.id), ...action.payload },
    projectStatus: ProjectStatus.EditProjectSuccess,
  })),
  on(ProjectsActions.editProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectPending,
  })),
  on(ProjectsActions.editProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectFailed,
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, action) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== action.payload)],
    projectStatus: ProjectStatus.DeleteProjectSuccess,
  })),
  on(ProjectsActions.deleteProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.DeleteProjectPending,
  })),
  on(ProjectsActions.deleteProjectFinished, (state) => ({
    ...state,
    projectStatus: ProjectStatus.Undefined,
  })),
  on(ProjectsActions.deleteProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.DeleteProjectFailed,
  })),
  on(ProjectsActions.setCustomersConnectLicenseIdSuccess, (state, action) => ({
    ...state,
    connectLicenseId: action.licenseId,
  })),
  on(ProjectsActions.selectProject, (state, action) => ({
    ...state,
    selectedProjectId: action.projectId,
    selectedProject: { ...state.projects.find((p) => p.id === action.projectId) },
    filesAndFolders: [],
  })),
  on(ProjectsActions.resetSelectedProject, (state) => ({
    ...state,
    selectedProjectId: undefined,
    selectedProject: undefined,
  })),
  on(ProjectsActions.getFilesAndFoldersSuccess, (state, action) => ({
    ...state,
    filesAndFolders: action.filesAndFolders,
  })),
  on(ProjectsActions.loadUsersForProjectSuccess, (state, action) => ({
    ...state,
    selectedProjectUsers: action.users,
  })),
  on(ProjectsActions.clearSelectedProjectUsers, (state) => ({
    ...state,
    selectedProjectUsers: undefined,
  })),
  on(ProjectsActions.getProjectSuccess, (state, action) => ({
    ...state,
    selectedProjectId: action.project.id,
    selectedProject: { ...state.projects.find((p) => p.id === action.project.id), ...action.project },
    filesAndFolders: [],
  })),
  on(ProjectsActions.loadAddressSuccess, (state, { addressResponse }) => ({
    ...state,
    address: addressResponse,
  })),
  on(ProjectsActions.loadAddressFailure, (state) => ({ ...state, address: undefined })),
  on(ProjectsActions.deleteAddressSuccess, (state) => ({
    ...state,
    address: undefined,
  })),
  on(ProjectsActions.selectProjectOnDuplicate, (state, action) => ({
    ...state,
    projects: [...(state.projects ?? []), action.project as ProjectResponse],
    projectStatus: ProjectStatus.CreateProjectSuccess,
    selectedProjectId: action.project.id,
    selectedProject: action.project as ProjectResponse,
    filesAndFolders: [],
  }))
);

export function projectsReducer(state: ProjectsState | undefined, action: Action) {
  return reducer(state, action);
}
