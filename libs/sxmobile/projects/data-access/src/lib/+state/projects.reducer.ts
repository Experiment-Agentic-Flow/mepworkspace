import { Action, createReducer } from '@ngrx/store';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxmobileProjectsState {
}

export interface ProjectsPartialState {
    readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {};

const projectsReducer = createReducer(
    initialState,
);

export const reducer = (state: SxmobileProjectsState | undefined, action: Action) => {
    const sxmobileProjectsState = {};
    return projectsReducer(sxmobileProjectsState, action);
};
