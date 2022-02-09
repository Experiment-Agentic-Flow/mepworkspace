import { initialState, ProjectsState, reducer as sharedProjectsReducer } from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer } from '@ngrx/store';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface CxuiProjectsState extends ProjectsState {
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: CxuiProjectsState;
}

export const CxuiInitialState: CxuiProjectsState = {
  ...initialState,
};

const projectsReducer = createReducer(
  CxuiInitialState,
);

export function reducer(state: CxuiProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);
  return projectsReducer(baseProjectsState, action);
}
