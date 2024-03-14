import {
  ProjectsActions,
  ProjectsState,
  initialState,
  reducer as sharedProjectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as HcuiProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface HcuiProjectsState extends ProjectsState {
  isProjectDeleted?: boolean;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: HcuiProjectsState;
}

export const HcuiInitialState: HcuiProjectsState = {
  ...initialState,
  isProjectDeleted: false,
};

const projectsReducer = createReducer(
  HcuiInitialState,
  on(HcuiProjectsActions.createProjectFromEstimateCreationSuccess, (state, action) => ({
    ...state,
    projects: [...(state.projects ?? []), action.payload],
    projectStatus: ProjectStatus.CreateProjectSuccess,
  })),
  on(ProjectsActions.getProject, (state) => ({
    ...state,
    isProjectDeleted: false,
  })),
  on(ProjectsActions.getProjectFailure, (state, action) => {
    return {
      ...state,
      isProjectDeleted: action.errorMessage?.error.errorcode === 'PROJECT_DELETED',
    };
  }),
  on(ProjectsActions.resetSelectedProject, (state) => ({
    ...state,
    isProjectDeleted: false,
  }))
);

export function reducer(state: HcuiProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);

  return projectsReducer(baseProjectsState, action);
}
