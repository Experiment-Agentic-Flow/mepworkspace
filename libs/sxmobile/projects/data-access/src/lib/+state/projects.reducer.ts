import { createReducer, on } from '@ngrx/store';
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import * as projectsActions from "./projects.actions";

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxmobileProjectsState {
    projects: Paginated<ProcurementProject>;
}

export interface ProjectsPartialState {
    readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {
    projects: {
        items: [],
        itemCount: null,
        totalPages: null,
        totalItems: null,
        pageNumber: null,
        pageSize: null,
    },
};

export const reducer = createReducer(
    initialState,
    on(projectsActions.loadProjectsSuccess, (state, action) => ({
        ...state,
        projects: action.projects,
    })),
    on(projectsActions.refreshProjects, state => ({
        ...state,
        projects: undefined,
    })),
);
