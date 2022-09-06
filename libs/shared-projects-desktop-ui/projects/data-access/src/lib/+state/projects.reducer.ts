import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer } from '@ngrx/store';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SharedProjectsDesktopUiProjectsState extends ProjectsState {
};

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SharedProjectsDesktopUiProjectsState;
};

export const initialState: SharedProjectsDesktopUiProjectsState = {
  ...sharedProjectsInitialState,
};

const projectsReducer = createReducer(
  initialState
);

export const reducer = (state: SharedProjectsDesktopUiProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const SharedProjectsDesktopUiProjectState = {
    ...baseProjectsState
  };
  return projectsReducer(SharedProjectsDesktopUiProjectState, action);
};
