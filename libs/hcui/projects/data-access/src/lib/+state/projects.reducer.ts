import { Action, createReducer, on } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface ProjectsState {
  projects: any[];
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: ProjectsState;
}

export const initialState: ProjectsState = {
  projects: undefined
};

export const reducer = createReducer(
  initialState,
  on(ProjectsActions.loadUserProjectsSuccess, (state, action) => ({
    ...state,
    projects: action.projects
  }))
);

export function projectsReducer(state: ProjectsState | undefined, action: Action) {
  return reducer(state, action);
}
