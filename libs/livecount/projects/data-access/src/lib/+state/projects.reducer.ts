import {
  initialState,
  ProjectsState,
  reducer as sharedProjectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as LivecountProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface LivecountProjectsState extends ProjectsState {}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: LivecountProjectsState;
}

export const LivecountInitialState: LivecountProjectsState = {
  ...initialState,
};

const projectsReducer = createReducer(
  LivecountInitialState,
  on(LivecountProjectsActions.createProjectFromJobCreationSuccess, (state, action) => ({
    ...state,
    projects: [...(state.projects ?? []), action.payload],
    projectStatus: ProjectStatus.CreateProjectSuccess,
  }))
);

export function reducer(state: LivecountProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);

  return projectsReducer(baseProjectsState, action);
}
