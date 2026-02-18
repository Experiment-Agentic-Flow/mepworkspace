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
  loaded: boolean;
  projectStatus: ProjectStatus;
  selectedProjectId: string;
  selectedProject: ProjectResponse;
  connectLicenseId: string;
  selectedProjectUsers: UserDetailsResponse[];
  /** Files and folders of the selected project. */
  filesAndFolders: FSObject[];
  address: AddressResponse;
  deletedProjectsIds: string[];
  /**
   * Ids of projects where the user does not have permissions (probably not invited to the project). A project id
   * will be remembered as having permissions denied only if the user has tried to access somehow (e.g. requested to
   * get its files).
   */
  permissionDeniedProjectsIds: string[];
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
  deletedProjectsIds: [],
  permissionDeniedProjectsIds: [],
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
  on(ProjectsActions.loadFullyLoadedProjectsSuccess, (state, action) => ({
    ...state,
    projects: action.projects,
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
  on(ProjectsActions.editProject, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectPending,
  })),
  on(ProjectsActions.editProjectError, (state) => ({
    ...state,
    projectStatus: ProjectStatus.EditProjectFailed,
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, action) => {
    const deletedProjectId = action.payload;
    state = {
      ...state,
      projects: [...state.projects.filter((p) => p.id !== deletedProjectId)],
      projectStatus: ProjectStatus.DeleteProjectSuccess,
    };
    if (state.selectedProjectId === deletedProjectId) {
      state.selectedProject = undefined;
      state.selectedProjectId = undefined;
      state.selectedProjectUsers = undefined;
    }
    return state;
  }),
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
  on(ProjectsActions.setProjectWithoutAccess, (state, action) => ({
    ...state,
    selectedProjectId: action.projectId,
    selectedProject: {
      id: action.projectId,
      name: undefined,
      rootId: undefined,
      access: 'NO_ACCESS' as 'FULL_ACCESS' | 'NO_ACCESS',
    },
    filesAndFolders: [],
  })),
  on(ProjectsActions.resetSelectedProject, (state) => ({
    ...state,
    selectedProjectId: undefined,
    selectedProject: undefined,
    filesAndFolders: [],
  })),
  on(ProjectsActions.getFilesAndFoldersSuccess, (state, action) => {
    if (state.selectedProjectId !== action.selectedProjectId) {
      return state;
    }

    const permissionDeniedProjectsIds = state.permissionDeniedProjectsIds.includes(state.selectedProjectId)
      ? state.permissionDeniedProjectsIds.filter((id) => id !== state.selectedProjectId)
      : state.permissionDeniedProjectsIds;
    return {
      ...state,
      filesAndFolders: action.filesAndFolders,
      permissionDeniedProjectsIds,
    };
  }),
  on(ProjectsActions.getFilesAndFoldersFailure, (state, action) => {
    if (
      (action.error?.error?.errorcode === 'PERMISSION_DENIED' ||
        action.error?.error?.errorcode === 'OBJECT_NOT_FOUND') &&
      !state.permissionDeniedProjectsIds.includes(state.selectedProjectId)
    ) {
      const permissionDeniedProjectsIds = [...state.permissionDeniedProjectsIds, state.selectedProjectId];
      return {
        ...state,
        permissionDeniedProjectsIds,
      };
    } else {
      return state;
    }
  }),
  on(ProjectsActions.loadUsersForProjectSuccess, (state, action) => ({
    ...state,
    selectedProjectUsers: action.users,
  })),
  on(ProjectsActions.clearSelectedProjectUsers, (state) => ({
    ...state,
    selectedProjectUsers: undefined,
  })),
  on(ProjectsActions.getProjectSuccess, (state, action) => {
    const project = { ...state.projects.find((p) => p.id === action.project.id), ...action.project };
    const projects = addOrReplaceInArray(
      state.projects,
      project,
      (existingProject) => existingProject.id === project.id
    );
    return {
      ...state,
      selectedProjectId: action.project.id,
      selectedProject: project,
      projects,
      filesAndFolders: [],
    };
  }),
  on(ProjectsActions.handleDeletedProject, (state, action) => ({
    ...state,
    selectedProjectId: action.projectId,
    selectedProject: {
      id: action.projectId,
      name: undefined,
      rootId: undefined,
      access: 'NO_ACCESS' as 'FULL_ACCESS' | 'NO_ACCESS',
    },
    filesAndFolders: [],
    projects: state.projects.filter((p) => p.id !== action.projectId),
    deletedProjectsIds: state.deletedProjectsIds.includes(action.projectId)
      ? state.deletedProjectsIds
      : [...state.deletedProjectsIds, action.projectId],
  })),
  on(ProjectsActions.loadAddressSuccess, (state, { addressResponse }) => ({
    ...state,
    address: addressResponse,
  })),
  on(ProjectsActions.loadAddressFailure, (state) => ({ ...state, address: undefined })),
  on(ProjectsActions.deleteAddressSuccess, (state) => ({
    ...state,
    address: undefined,
  }))
);

function addOrReplaceInArray<T>(arr: T[], newItem: T, predicate: (existingItem: T) => boolean): T[] {
  let found = false;
  const result = arr.map((existingItem) => {
    if (predicate(existingItem)) {
      found = true;
      return newItem;
    }
    return existingItem;
  });
  if (!found) {
    result.push(newItem);
  }
  return result;
}

export function projectsReducer(state: ProjectsState | undefined, action: Action) {
  return reducer(state, action);
}
