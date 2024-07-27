import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

import { Paginated, ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import * as projectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxmobileProjectsState {
  projectBreadcrumbs: Breadcrumb[];
  projects: Paginated<ProcurementProject>;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {
  projectBreadcrumbs: [],
  projects: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
};

export const projectsReducer = createReducer(
  initialState,
  on(projectsActions.setProjectsBreadcrumbs, (state, { projectBreadcrumbs }) => ({
    ...state,
    projectBreadcrumbs,
  })),
  on(projectsActions.addNewBreadcrumb, (state, { projectBreadcrumb }) => {
    const isAlreadyLast = state.projectBreadcrumbs[state.projectBreadcrumbs.length - 1]?.id === projectBreadcrumb.id;
    return {
      ...state,
      projectBreadcrumbs: isAlreadyLast ? state.projectBreadcrumbs : [...state.projectBreadcrumbs, projectBreadcrumb],
    };
  }),
  on(projectsActions.projectsBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    projectBreadcrumbs: state.projectBreadcrumbs.slice(0, index + 1),
  })),
  on(projectsActions.loadProjectsSuccess, (state, action) => ({
    ...state,
    projects: {
      ...action.projects,
      items: [
        ...state.projects.items,
        ...(action.projects?.items ?? []),
      ]
    },
  })),
  on(projectsActions.refreshProjects, (state) => ({
    ...state,
    projects: initialState.projects,
  }))
);
